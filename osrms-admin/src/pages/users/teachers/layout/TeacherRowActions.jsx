import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Archive, KeyRound, MoreHorizontal, SquarePen, UserCheck, UserX } from "lucide-react";
import EditAccountForm from "./EditAccountForm";
import ToggleAccountStatus from "./ToggleAccountStatus";
import RegenerateRecoveryCodes from "./RegenerateRecoveryCodes";
import DeleteAccount from "./DeleteAccount";

const TeacherRowActions = ({ teacher }) => {
    const [editOpen, setEditOpen] = useState(false);
    const [toggleOpen, setToggleOpen] = useState(false);
    const [regenOpen, setRegenOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    const isPending = teacher.status === "pending";
    const isActive = teacher.status === "active";

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Open actions">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                        <SquarePen className="h-4 w-4" />
                        Edit account
                    </DropdownMenuItem>
                    {!isPending && (
                        <DropdownMenuItem onSelect={() => setToggleOpen(true)}>
                            {isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                            {isActive ? "Deactivate account" : "Activate account"}
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onSelect={() => setRegenOpen(true)} disabled={teacher.status !== "active"}>
                        <KeyRound className="h-4 w-4" />
                        Regenerate recovery codes
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => setDeleteOpen(true)}
                    >
                        <Archive className="h-4 w-4" />
                        Move to Archives
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <EditAccountForm teacher={teacher} open={editOpen} onOpenChange={setEditOpen} hideTrigger />
            {!isPending && (
                <ToggleAccountStatus teacher={teacher} open={toggleOpen} onOpenChange={setToggleOpen} hideTrigger />
            )}
            <RegenerateRecoveryCodes teacher={teacher} open={regenOpen} onOpenChange={setRegenOpen} hideTrigger />
            <DeleteAccount teacher={teacher} open={deleteOpen} onOpenChange={setDeleteOpen} hideTrigger />
        </>
    );
};

export default TeacherRowActions;
