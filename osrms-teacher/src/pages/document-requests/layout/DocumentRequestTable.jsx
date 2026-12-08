import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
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
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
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
import { Search, Loader, DatabaseX, SearchX } from "lucide-react";
import TableRefreshButton from "@/components/common/TableRefreshButton";
import { GetDocumentRequests } from "@/services/documentRequestService";
import RequestDetailDialog from "./RequestDetailDialog";

const statusClassName = {
    Pending:      "bg-blue-100 text-blue-800 hover:bg-blue-100",
    Acknowledged: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
    Fulfilled:    "bg-green-100 text-green-800 hover:bg-green-100",
    Unavailable:  "bg-red-100 text-red-800 hover:bg-red-100",
    Cancelled:    "bg-gray-100 text-gray-600 hover:bg-gray-100",
};

const formatDate = (value) => {
    if (!value) return "—";
    try {
        return new Date(value).toLocaleDateString();
    } catch {
        return value;
    }
};

const STATUSES = ["All", "Pending", "Acknowledged", "Fulfilled", "Unavailable", "Cancelled"];

const DocumentRequestTable = () => {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState(null);

    const { data, isLoading, isError, isFetching, refetch } = useQuery({
        queryKey: ["teacher-document-requests", { page, search, status }],
        queryFn: () => GetDocumentRequests({ page, search, status }),
        placeholderData: keepPreviousData,
    });

    // Hide requests cancelled by the admin — teacher should not see those
    const requests = (data?.data ?? []).filter(
        (r) => !(r.status === "Cancelled" && r.cancelled_by === "admin")
    );
    const lastPage = data?.last_page ?? 1;
    const currentPage = data?.current_page ?? 1;

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    const handleStatusChange = (value) => {
        setStatus(value);
        setPage(1);
    };

    return (
        <div className="grid gap-2">
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <Tabs value={status} onValueChange={handleStatusChange}>
                    <TabsList className="flex-wrap">
                        {STATUSES.map((s) => (
                            <TabsTrigger key={s} value={s}>{s}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                <div className="flex flex-wrap items-center justify-end gap-2">
                    <Field className="w-full sm:w-[290px]">
                        <InputGroup className="h-9">
                            <InputGroupInput
                                id="search"
                                placeholder="Search requests..."
                                value={search}
                                onChange={(e) => handleSearchChange(e.target.value)}
                            />
                            <InputGroupAddon align="inline-end">
                                <Search />
                            </InputGroupAddon>
                        </InputGroup>
                    </Field>
                    <TableRefreshButton onRefresh={refetch} isRefreshing={isFetching} />
                </div>
            </div>

            <div className="overflow-hidden rounded-md border">
                <Table>
                    <TableHeader className="bg-[#00601c]">
                        <TableRow className="hover:bg-[#00601c]">
                            <TableHead className="text-white">Request ID</TableHead>
                            <TableHead className="text-white">Document</TableHead>
                            <TableHead className="text-white">Purpose</TableHead>
                            <TableHead className="text-white">Requested Date</TableHead>
                            <TableHead className="text-white">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center text-muted-foreground">
                                    <Loader className="mx-auto animate-spin" />
                                    Loading requests...
                                </TableCell>
                            </TableRow>
                        ) : isError ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center text-destructive">
                                    <DatabaseX className="mx-auto" />
                                    Failed to load requests.
                                </TableCell>
                            </TableRow>
                        ) : requests.length > 0 ? (
                            requests.map((req) => (
                                <TableRow
                                    key={req.id}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`View details for ${req.request_code}`}
                                    onClick={() => setSelectedId(req.id)}
                                    onKeyDown={(event) => {
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault();
                                            setSelectedId(req.id);
                                        }
                                    }}
                                    className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <TableCell className="font-medium">{req.request_code}</TableCell>
                                    <TableCell>{req.document_name}</TableCell>
                                    <TableCell className="max-w-xs truncate text-muted-foreground">
                                        {req.purpose || "—"}
                                    </TableCell>
                                    <TableCell>{formatDate(req.request_date)}</TableCell>
                                    <TableCell>
                                        <Badge className={statusClassName[req.status] || ""}>
                                            {req.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center text-muted-foreground">
                                    <SearchX className="mx-auto" />
                                    No document requests found.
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
                    <Pagination className="mx-0 w-auto justify-end">
                        <PaginationContent>
                            <PaginationItem>
                                <PaginationPrevious
                                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                    onClick={() => currentPage > 1 && setPage(currentPage - 1)}
                                />
                            </PaginationItem>
                            {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
                                <PaginationItem key={p}>
                                    <PaginationLink
                                        isActive={p === currentPage}
                                        className="cursor-pointer"
                                        onClick={() => setPage(p)}
                                    >
                                        {p}
                                    </PaginationLink>
                                </PaginationItem>
                            ))}
                            <PaginationItem>
                                <PaginationNext
                                    className={currentPage >= lastPage ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                    onClick={() => currentPage < lastPage && setPage(currentPage + 1)}
                                />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            </div>

            <RequestDetailDialog
                requestId={selectedId}
                onClose={() => setSelectedId(null)}
            />
        </div>
    );
};

export default DocumentRequestTable;
