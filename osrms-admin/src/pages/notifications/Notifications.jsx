import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import TableRefreshButton from "@/components/common/TableRefreshButton";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import {
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PaginationControls } from "@/components/ui/pagination";
import { useNavigate } from "react-router-dom";
import {
    CheckCheck,
    Loader,
    DatabaseX,
    SearchAlert,
} from "lucide-react";
import {
    GetAdminNotifications,
    MarkAdminNotificationAsRead,
    MarkAllAdminNotificationsAsRead,
} from "@/services/documentRequestService";

const Notifications = () => {
    const [filter, setFilter] = useState("all");
    const [page, setPage] = useState(1);
    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const { data, isLoading, isError, isFetching, refetch } = useQuery({
        queryKey: ["admin-notifications", filter, page],
        queryFn: () => GetAdminNotifications({ page, filter }),
        staleTime: 0,
        refetchInterval: 5_000,
        refetchIntervalInBackground: false,
        refetchOnMount: "always",
        refetchOnWindowFocus: true,
    });

    const markReadMutation = useMutation({
        mutationFn: MarkAdminNotificationAsRead,
        onSuccess: ({ notification }) => {
            queryClient.setQueriesData(
                {
                    queryKey: ["admin-notifications"],
                    predicate: (query) => query.queryKey[1] === "all",
                },
                (current) => current && ({
                    ...current,
                    data: current.data.map((item) =>
                        item.id === notification.id ? notification : item
                    ),
                })
            );
            queryClient.invalidateQueries({
                queryKey: ["admin-notifications"],
                predicate: (query) => query.queryKey[1] !== "all",
            });
            queryClient.invalidateQueries({ queryKey: ["admin-unread-count"] });
        },
        onError: () => toast.error("Failed to mark notification as read."),
    });

    const markAllMutation = useMutation({
        mutationFn: MarkAllAdminNotificationsAsRead,
        onSuccess: () => {
            toast.success("All notifications marked as read.");
            queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
            queryClient.invalidateQueries({ queryKey: ["admin-unread-count"] });
        },
        onError: () => toast.error("Failed to mark all as read."),
    });

    const notifications = data?.data ?? [];
    const lastPage = Math.max(1, data?.last_page ?? 1);
    const currentPage = data?.current_page ?? page;

    const handleFilterChange = (value) => {
        setFilter(value);
        setPage(1);
    };

    const handleNotificationClick = (notification, destination) => {
        if (notification.is_unread) {
            markReadMutation.mutate(notification.id);
        }
        navigate(destination);
    };

    const formatDate = (value) => {
        if (!value) return "—";
        try {
            return new Date(value).toLocaleString(undefined, {
                year: "numeric", month: "short", day: "numeric",
                hour: "numeric", minute: "2-digit",
            });
        } catch {
            return "—";
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Tabs value={filter} onValueChange={handleFilterChange}>
                    <TabsList>
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="unread">Unread</TabsTrigger>
                        <TabsTrigger value="read">Read</TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="flex flex-wrap items-center justify-end gap-2">
                    <Button
                        variant="outline"
                        size="lg"
                        className="h-9"
                        onClick={() => markAllMutation.mutate()}
                        disabled={markAllMutation.isPending}
                    >
                        {markAllMutation.isPending ? (
                            <Loader className="animate-spin" />
                        ) : (
                            <CheckCheck />
                        )}
                        Mark all as read
                    </Button>
                    <TableRefreshButton onRefresh={refetch} isRefreshing={isFetching} />
                </div>
            </div>

            <div className="overflow-hidden rounded-md border">
                <Table>
                    <TableHeader className="bg-[#00601c]">
                        <TableRow className="hover:bg-[#00601c]">
                            <TableHead className="text-white">Notification</TableHead>
                            <TableHead className="text-white">Message</TableHead>
                            <TableHead className="text-white">Date</TableHead>
                            <TableHead className="text-center text-white">Status</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center text-muted-foreground">
                                    <Loader className="mx-auto animate-spin" />
                                    Loading notifications...
                                </TableCell>
                            </TableRow>
                        ) : isError ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-32 text-center text-destructive">
                                    <DatabaseX className="mx-auto" />
                                    Failed to load notifications.
                                </TableCell>
                            </TableRow>
                        ) : notifications.length > 0 ? (
                            notifications.map((notification) => {
                                const destination = notification.data?.link;
                                const isNavigable = typeof destination === "string"
                                    && destination.startsWith("/")
                                    && !destination.startsWith("//");

                                return (
                                    <TableRow
                                        key={notification.id}
                                        role={isNavigable ? "link" : undefined}
                                        tabIndex={isNavigable ? 0 : undefined}
                                        onClick={isNavigable ? () => handleNotificationClick(notification, destination) : undefined}
                                        onKeyDown={isNavigable ? (event) => {
                                            if (event.key === "Enter") {
                                                event.preventDefault();
                                                handleNotificationClick(notification, destination);
                                            }
                                        } : undefined}
                                        className={`${notification.is_unread ? "bg-primary/5" : ""} ${isNavigable ? "cursor-pointer hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" : ""}`}
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {notification.is_unread && (
                                                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#3e963f]" />
                                                )}
                                                <span className={`font-medium ${notification.is_unread ? "text-foreground" : "text-muted-foreground"}`}>
                                                    {notification.title}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="max-w-md whitespace-normal text-sm text-muted-foreground">
                                                {notification.message}
                                            </div>
                                        </TableCell>

                                        <TableCell className="whitespace-nowrap text-sm">
                                            {formatDate(notification.created_at)}
                                        </TableCell>

                                        <TableCell className="text-center">
                                            {notification.is_unread ? (
                                                <span className="inline-flex items-center rounded-full border border-[#3e963f]/30 bg-[#3e963f]/10 px-2.5 py-1 text-xs font-medium text-[#3e963f]">
                                                    Unread
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                                    Read
                                                </span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center text-muted-foreground">
                                    <SearchAlert className="mx-auto" />
                                    No notifications found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                <Separator />

                <div className="flex flex-col gap-3 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        Page <span className="font-medium text-foreground">{currentPage}</span> of{" "}
                        <span className="font-medium text-foreground">{lastPage}</span>
                    </p>
                    <PaginationControls
    page={currentPage}
    totalPages={lastPage}
    onPageChange={setPage}
/>
                </div>
            </div>
        </div>
    );
};

export default Notifications;
