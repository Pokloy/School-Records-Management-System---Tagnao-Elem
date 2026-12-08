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
import { DeleteTeacher } from "@/services/teacherService";

const DeleteAccount = ({ teacher, open: controlledOpen, onOpenChange, hideTrigger = false }) => {
    const queryClient = useQueryClient();
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;

    const deleteMutation = useMutation({
        mutationFn: () => DeleteTeacher(teacher.id),
        onSuccess: (data) => {
            toast.success(data?.message || `Teacher "${teacher.first_name} ${teacher.last_name}" moved to Archives.`);
            queryClient.invalidateQueries({ queryKey: ["teachers"] });
            queryClient.invalidateQueries({ queryKey: ["teacher-metrics"] });
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to move teacher account to Archives.");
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
                    <AlertDialogTitle>Move Teacher Account to Archives?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to move{" "}
                        <span className="font-semibold">
                            {teacher.first_name} {teacher.last_name}
                        </span>
                        {" "}to Archives? Open submission requests for this teacher will be cancelled. You can restore the account from Archives later.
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
