import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Field } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import TableRefreshButton from "@/components/common/TableRefreshButton";
import { DatabaseX, Loader, Search, SearchAlert, ShieldAlert, ShieldCheck } from "lucide-react";
import { GetStaffActivityLogs } from "@/services/staffActivityLogService";

const CATEGORIES = [
    "Authentication",
    "User Management",
    "Document Requests",
    "Submission Requests",
    "School Forms",
    "System",
];

function formatDate(value) {
    if (!value) return "—";
    try {
        return format(new Date(value), "MMM d, yyyy h:mm a");
    } catch {
        return value;
    }
}

function ActivityStatus({ status }) {
    return status === "success" ? (
        <Badge className="gap-1 border border-green-200 bg-green-50 text-green-700 hover:bg-green-50">
            <ShieldCheck className="h-3 w-3" />
            Success
        </Badge>
    ) : (
        <Badge className="gap-1 border border-red-200 bg-red-50 text-red-700 hover:bg-red-50">
            <ShieldAlert className="h-3 w-3" />
            Failed
        </Badge>
    );
}

function DetailItem({ label, children }) {
    return (
        <div className="rounded-md border bg-muted/20 p-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
            <div className="mt-1 text-sm break-words">{children}</div>
        </div>
    );
}

export default function StaffActivityLogs() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [status, setStatus] = useState("All");
    const [page, setPage] = useState(1);
    const [debouncedSearch, setDebouncedSearch] = useState(search);
    const [selectedLog, setSelectedLog] = useState(null);

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedSearch(search), 400);
        return () => clearTimeout(timeout);
    }, [search]);

    const { data, isLoading, isError, isFetching, refetch } = useQuery({
        queryKey: ["staff-activity-logs", { search: debouncedSearch, category, status, page }],
        queryFn: () => GetStaffActivityLogs({ search: debouncedSearch, category, status, page }),
        staleTime: 15_000,
    });

    const logs = data?.data ?? [];
    const lastPage = Math.max(1, data?.last_page ?? 1);
    const currentPage = data?.current_page ?? page;
    const total = data?.total ?? 0;

    const updateFilter = (setter) => (value) => {
        setter(value);
        setPage(1);
    };

    return (
        <div className="flex flex-col gap-3">
            <div>
                <h1 className="text-lg font-semibold">My Activity Logs</h1>
                <p className="text-sm text-muted-foreground">
                    Review a history of actions completed in your account.
                </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                <Select value={category} onValueChange={updateFilter(setCategory)}>
                    <SelectTrigger className="h-9 w-full sm:w-[190px]">
                        <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="All">All Categories</SelectItem>
                        {CATEGORIES.map((item) => (
                            <SelectItem key={item} value={item}>{item}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={status} onValueChange={updateFilter(setStatus)}>
                    <SelectTrigger className="h-9 w-full sm:w-[150px]">
                        <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="All">All Statuses</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                </Select>

                <Field className="w-full sm:w-[290px]">
                    <InputGroup className="h-9">
                        <InputGroupInput
                            id="staff-activity-search"
                            placeholder="Search activity or reference"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setPage(1);
                            }}
                            className="h-9 text-sm"
                        />
                        <InputGroupAddon><Search className="h-4 w-4" /></InputGroupAddon>
                    </InputGroup>
                </Field>
                <TableRefreshButton onRefresh={refetch} isRefreshing={isFetching} />
            </div>

            <div className="overflow-hidden rounded-md border">
                <div className="overflow-x-auto">
                    <Table className="min-w-[760px]">
                        <TableHeader className="bg-[#00601c]">
                            <TableRow className="hover:bg-[#00601c]">
                                <TableHead className="whitespace-nowrap text-white">Date &amp; Time</TableHead>
                                <TableHead className="text-white">Activity</TableHead>
                                <TableHead className="text-white">Category</TableHead>
                                <TableHead className="text-white">Reference</TableHead>
                                <TableHead className="text-center text-white">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                                        <Loader className="mx-auto animate-spin" />
                                        Loading activity logs...
                                    </TableCell>
                                </TableRow>
                            ) : isError ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-destructive">
                                        <DatabaseX className="mx-auto mb-2" />
                                        Failed to load activity logs. Please try again.
                                    </TableCell>
                                </TableRow>
                            ) : logs.length > 0 ? logs.map((log) => (
                                <TableRow
                                    key={log.id}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`View activity log ${log.id}`}
                                    onClick={() => setSelectedLog(log)}
                                    onKeyDown={(event) => {
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault();
                                            setSelectedLog(log);
                                        }
                                    }}
                                    className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                                        {formatDate(log.created_at)}
                                    </TableCell>
                                    <TableCell className="max-w-md whitespace-normal break-words text-sm">
                                        {log.description}
                                    </TableCell>
                                    <TableCell>
                                        <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                                            {log.category}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-xs font-mono text-muted-foreground">
                                        {log.subject_label ?? "—"}
                                    </TableCell>
                                    <TableCell className="text-center"><ActivityStatus status={log.status} /></TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                                        <SearchAlert className="mx-auto" />
                                        No activity log entries found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <Separator />
                <div className="flex flex-col gap-3 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        {total > 0
                            ? <>Page <span className="font-medium text-foreground">{currentPage}</span> of{" "}
                                <span className="font-medium text-foreground">{lastPage}</span> ·{" "}
                                <span className="font-medium text-foreground">{total}</span> entries</>
                            : "No entries"}
                    </p>
                    <Pagination className="mx-0 w-auto justify-end">
                        <PaginationContent>
                            <PaginationItem>
                                <PaginationPrevious
                                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                    onClick={() => { if (currentPage > 1) setPage(currentPage - 1); }}
                                />
                            </PaginationItem>
                            {Array.from({ length: lastPage }, (_, index) => index + 1).map((pageNumber) => (
                                <PaginationItem key={pageNumber}>
                                    <PaginationLink
                                        isActive={pageNumber === currentPage}
                                        className="cursor-pointer"
                                        onClick={() => setPage(pageNumber)}
                                    >
                                        {pageNumber}
                                    </PaginationLink>
                                </PaginationItem>
                            ))}
                            <PaginationItem>
                                <PaginationNext
                                    className={currentPage >= lastPage ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                    onClick={() => { if (currentPage < lastPage) setPage(currentPage + 1); }}
                                />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            </div>

            <Dialog open={!!selectedLog} onOpenChange={(open) => !open && setSelectedLog(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Activity Log Details</DialogTitle>
                        <DialogDescription>Review the complete recorded activity.</DialogDescription>
                    </DialogHeader>

                    {selectedLog && (
                        <div className="grid gap-3 sm:grid-cols-2">
                            <DetailItem label="Date & Time">{formatDate(selectedLog.created_at)}</DetailItem>
                            <DetailItem label="Status"><ActivityStatus status={selectedLog.status} /></DetailItem>
                            <DetailItem label="Activity">{selectedLog.action || "—"}</DetailItem>
                            <DetailItem label="Category">{selectedLog.category || "—"}</DetailItem>
                            <DetailItem label="Reference">{selectedLog.subject_label || "—"}</DetailItem>
                            <div className="sm:col-span-2">
                                <DetailItem label="Description">{selectedLog.description || "—"}</DetailItem>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
