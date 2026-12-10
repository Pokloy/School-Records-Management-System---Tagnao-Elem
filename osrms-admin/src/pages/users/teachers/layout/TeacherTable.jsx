import { useState } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { Button } from "@/components/ui/button";
import TableRefreshButton from "@/components/common/TableRefreshButton";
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
    Search,
    SearchAlert,
    Loader,
    DatabaseX,
    Archive
} from "lucide-react";
import AddAccountForm from "./AddAccountForm";
import ViewProfile from "./ViewProfile";
import CardMetrics from "./CardMetrics";
import RestoreAccount from "./RestoreAccount";
import TeacherRowActions from "./TeacherRowActions";
import { GetTeachers } from "@/services/teacherService";

const TeacherAccount = () => {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [showArchived, setShowArchived] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const queryClient = useQueryClient();

    // Only fire the API request 400 ms after the user stops typing.
    const debouncedSearch = useDebounce(search, 400);

    const { data, isLoading, isError, isFetching, refetch } = useQuery({
        queryKey: ["teachers", { page, search: debouncedSearch, trashed: showArchived }],
        queryFn: () => GetTeachers({ page, search: debouncedSearch, trashed: showArchived }),
        placeholderData: keepPreviousData,
    });

    const teachers = data?.data ?? [];
    const lastPage = data?.last_page ?? 1;
    const currentPage = data?.current_page ?? 1;

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    return (
        <div className="grid gap-4">
            <CardMetrics />
            <div className="grid gap-2">
                {/* Search Section */}
                <div className="flex flex-wrap items-center justify-end gap-2">
                    <InputGroup className="h-9 w-full sm:w-80">
                        <InputGroupInput
                            id="search"
                            placeholder={showArchived ? "Search archived teacher accounts" : "Search teacher's account"}
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                        />
                        <InputGroupAddon><Search /></InputGroupAddon>
                    </InputGroup>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                            variant={showArchived ? "default" : "outline"}
                            className="h-9"
                            onClick={() => {
                                setShowArchived((v) => !v);
                                setPage(1);
                            }}
                        >
                            <Archive className="h-4 w-4" />
                            {showArchived ? "Back to Accounts" : "Archives"}
                        </Button>
                        {!showArchived && (
                            <AddAccountForm onCreated={() => {
                                setPage(1);
                                queryClient.invalidateQueries({ queryKey: ["teachers"] });
                                queryClient.invalidateQueries({ queryKey: ["teacher-metrics"] });
                            }} />
                        )}
                        <TableRefreshButton
                            onRefresh={() => {
                                refetch();
                                queryClient.invalidateQueries({ queryKey: ["teacher-metrics"] });
                            }}
                            isRefreshing={isFetching}
                        />
                    </div>
                </div>

                {/* Table Section */}
                <div className="overflow-x-auto rounded-md border bg-white">
                    <Table className="min-w-[980px] p-0">
                        <TableHeader className="bg-[#00601c]">
                            <TableRow className="hover:bg-[#00601c]">
                                <TableHead className="text-white">ID</TableHead>
                                <TableHead className="text-white">First Name</TableHead>
                                <TableHead className="text-white">Middle Name</TableHead>
                                <TableHead className="text-white">Last Name</TableHead>
                                <TableHead className="text-white">Username</TableHead>
                                <TableHead className="text-white">Position</TableHead>
                                <TableHead className="text-white">Status</TableHead>
                                <TableHead className="text-white">{showArchived ? "Archived At" : "Date Added"}</TableHead>
                                <TableHead className="text-right text-white">Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={9} className="text-center text-muted-foreground">
                                        <Loader className="mx-auto animate-spin" />
                                        {showArchived ? "Loading archived teacher accounts..." : "Loading teacher accounts..."}
                                    </TableCell>
                                </TableRow>
                            ) : isError ? (
                                <TableRow>
                                    <TableCell colSpan={9} className="text-center text-destructive">
                                        <DatabaseX className="mx-auto" />
                                        {showArchived ? "Failed to load archived teacher accounts." : "Failed to load teacher accounts."}
                                    </TableCell>
                                </TableRow>
                            ) : teachers.length > 0 ? (
                                teachers.map((teacher) => (
                                    <TableRow
                                        key={teacher.id}
                                        className="cursor-pointer"
                                        onClick={() => setSelectedTeacher(teacher)}
                                    >
                                        <TableCell>{teacher.teacher_id}</TableCell>
                                        <TableCell>{teacher.first_name}</TableCell>
                                        <TableCell>{teacher.middle_name === "N/A" ? "" : teacher.middle_name}</TableCell>
                                        <TableCell>{teacher.last_name}</TableCell>
                                        <TableCell>{teacher.username}</TableCell>
                                        <TableCell>{teacher.position}</TableCell>
                                        <TableCell>{teacher.status}</TableCell>
                                        <TableCell>
                                            {showArchived
                                                ? (teacher.deleted_at ? new Date(teacher.deleted_at).toLocaleDateString() : "—")
                                                : new Date(teacher.created_at).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                            {showArchived ? (
                                                <RestoreAccount teacher={teacher} />
                                            ) : (
                                                <TeacherRowActions teacher={teacher} />
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={9} className="text-center text-muted-foreground">
                                        <SearchAlert className="mx-auto" />
                                        {showArchived ? "No archived teacher accounts found." : "No teacher accounts found."}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {/* Pagination */}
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

            <ViewProfile
                teacher={selectedTeacher}
                open={!!selectedTeacher}
                onOpenChange={(open) => {
                    if (!open) setSelectedTeacher(null);
                }}
            />
        </div>
    );
};

export default TeacherAccount;