import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
    AlertDialogMedia
} from "@/components/ui/alert-dialog";
import { 
    Archive, 
    Loader2 
} from "lucide-react";
import { DeleteStaff } from "@/services/staffService";

const DeleteAccount = ({ staff, open: controlledOpen, onOpenChange, hideTrigger = false }) => {
    const queryClient = useQueryClient();
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;

    const deleteMutation = useMutation({
        mutationFn: () => DeleteStaff(staff.id),
        onSuccess: (data) => {
            toast.success(data?.message || `Staff "${staff.first_name} ${staff.last_name}" moved to Archives.`);
            queryClient.invalidateQueries({ queryKey: ["staffs"] });
            queryClient.invalidateQueries({ queryKey: ["staff-metrics"] });
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to move staff account to Archives.");
        },
    });

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            {!hideTrigger && (
                <AlertDialogTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        disabled={deleteMutation.isPending}
                    >
                        {deleteMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Archive />
                        )}
                    </Button>
                </AlertDialogTrigger>
            )}
            <AlertDialogContent size="sm">
                <AlertDialogHeader>
                    <AlertDialogMedia>
                        <Archive className="text-destructive" />
                    </AlertDialogMedia>
                    <AlertDialogTitle>Move Staff Account to Archives?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to move{" "}
                        <span className="font-semibold">
                            {staff.first_name} {staff.last_name}
                        </span>
                        {" "}to Archives? You can restore the account from Archives later.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        variant="destructive"
                        onClick={() => deleteMutation.mutate()}
                        disabled={deleteMutation.isPending}
                    >
                        {deleteMutation.isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" /> Moving...
                            </>
                        ) : (
                            "Move to Archives"
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default DeleteAccount;
