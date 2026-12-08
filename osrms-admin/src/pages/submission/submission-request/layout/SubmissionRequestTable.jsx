import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { Button } from "@/components/ui/button";
import TableRefreshButton from "@/components/common/TableRefreshButton";
import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PaginationControls } from "@/components/ui/pagination";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import {
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import {
    Search,
    Loader,
    DatabaseX,
    SearchAlert,
    Plus
} from "lucide-react";
import { GetSubmissionRequests } from "@/services/submissionRequestService";
import SubmissionRequestDetailDialog from "./SubmissionRequestDetailDialog";

const statusVariant = {
    Draft: "outline",
    Requested: "secondary",
    Acknowledged: "default",
    Submitted: "default",
    Overdue: "destructive",
    Cancelled: "outline",
};

const statusClassName = {
    Draft: "bg-slate-100 text-slate-700 hover:bg-slate-100",
    Requested: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    Acknowledged: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
    Submitted: "bg-green-100 text-green-800 hover:bg-green-100",
    Overdue: "bg-red-100 text-red-800 hover:bg-red-100",
    Cancelled: "bg-gray-100 text-gray-600 hover:bg-gray-100",
};

const formatDate = (value) => {
    if (!value) return "—";
    try {
        return new Date(value).toLocaleDateString();
    } catch {
        return value;
    }
};

const SubmissionRequestTable = () => {
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState("");
    const requestedStatus = searchParams.get("status");
    const status = [
        "All",
        "Draft",
        "Requested",
        "Acknowledged",
        "Submitted",
        "Overdue",
        "Cancelled",
    ].includes(requestedStatus)
        ? requestedStatus
        : "All";
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState(null);

    const debouncedSearch = useDebounce(search, 400);

    const { data, isLoading, isError, isFetching, refetch } = useQuery({
        queryKey: ["submission-requests", { page, search: debouncedSearch, status }],
        queryFn: () => GetSubmissionRequests({ page, search: debouncedSearch, status }),
        placeholderData: keepPreviousData,
    });

    const requests = data?.data ?? [];
    const lastPage = data?.last_page ?? 1;
    const currentPage = data?.current_page ?? 1;

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    const handleStatusChange = (value) => {
        const nextSearchParams = new URLSearchParams(searchParams);
        if (value === "All") {
            nextSearchParams.delete("status");
        } else {
            nextSearchParams.set("status", value);
        }
        setSearchParams(nextSearchParams, { replace: true });
        setPage(1);
    };

    return (
        <>
        <div className="grid gap-2">
            {/* Tabs and Search */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Tabs value={status} onValueChange={handleStatusChange}>
                    <TabsList>
                        <TabsTrigger value="All">All</TabsTrigger>
                        <TabsTrigger value="Draft">Draft</TabsTrigger>
                        <TabsTrigger value="Requested">Requested</TabsTrigger>
                        <TabsTrigger value="Acknowledged">Acknowledged</TabsTrigger>
                        <TabsTrigger value="Submitted">Submitted</TabsTrigger>
                        <TabsTrigger value="Overdue">Overdue</TabsTrigger>
                        <TabsTrigger value="Cancelled">Cancelled</TabsTrigger>
                    </TabsList>
                </Tabs>
                <div className="flex flex-wrap items-center justify-end gap-2">
                    <Field className="w-full sm:w-[290px]">
                        <InputGroup className="h-9">
                            <InputGroupInput
                                id="search"
                                placeholder="Search submission requests"
                                value={search}
                                onChange={(event) =>
                                    handleSearchChange(event.target.value)
                                }
                            />
                            <InputGroupAddon>
                                <Search />
                            </InputGroupAddon>
                        </InputGroup>
                    </Field>
                    <Button className="h-9" onClick={() => navigate("/submission-requests/create")}>
                        <Plus />
                        Create Request
                    </Button>
                    <TableRefreshButton onRefresh={refetch} isRefreshing={isFetching} />
                </div>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-md border">
                <Table>
                    <TableHeader className="bg-[#00601c]">
                        <TableRow className="hover:bg-[#00601c]">
                            <TableHead className="text-white">Request ID</TableHead>
                            <TableHead className="text-white">Teacher</TableHead>
                            <TableHead className="text-white">Requested Documents</TableHead>
                            <TableHead className="text-white">Requested Date</TableHead>
                            <TableHead className="text-white">Due Date</TableHead>
                            <TableHead className="text-white">Date Submitted</TableHead>
                            <TableHead className="text-white">Status</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center text-muted-foreground">
                                    <Loader className="mx-auto animate-spin" />
                                    Loading submission requests...
                                </TableCell>
                            </TableRow>
                        ) : isError ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center text-destructive">
                                    <DatabaseX className="mx-auto" />
                                    Failed to load submission requests.
                                </TableCell>
                            </TableRow>
                        ) : requests.length > 0 ? (
                            requests.map((request) => (
                                <TableRow
                                    key={request.id}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Review submission request ${request.request_code}`}
                                    className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() => setSelectedId(request.id)}
                                    onKeyDown={(event) => {
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault();
                                            setSelectedId(request.id);
                                        }
                                    }}
                                >
                                    <TableCell>{request.request_code}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span>{request.teacher?.name ?? "—"}</span>
                                            {request.teacher?.teacher_id && (
                                                <span className="text-muted-foreground text-xs">
                                                    {request.teacher.teacher_id}
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>{request.document_name}</TableCell>
                                    <TableCell>{formatDate(request.request_date)}</TableCell>
                                    <TableCell>{formatDate(request.due_date)}</TableCell>
                                    <TableCell>{formatDate(request.submitted_at)}</TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={statusVariant[request.status] || "secondary"}
                                            className={statusClassName[request.status] || ""}
                                        >
                                            {request.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="text-center text-muted-foreground"
                                >
                                    <SearchAlert className="mx-auto" />
                                    No submission requests found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                <Separator />

                {/* Pagination */}
                <div className="flex flex-col gap-3 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        Page <span className="font-medium text-foreground">{currentPage}</span> of{" "}
                        <span className="font-medium text-foreground">{lastPage}</span>
                    </p>
                    <div>
                        <PaginationControls
    page={currentPage}
    totalPages={lastPage}
    onPageChange={setPage}
/>
                    </div>
                </div>
            </div>
        </div>

        {/* Detail dialog */}
        <SubmissionRequestDetailDialog
            requestId={selectedId}
            onClose={() => setSelectedId(null)}
        />
        </>
    );
};

export default SubmissionRequestTable;