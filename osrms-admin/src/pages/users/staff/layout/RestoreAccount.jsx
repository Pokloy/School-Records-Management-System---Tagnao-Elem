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
import { RotateCcw, Loader2 } from "lucide-react";
import { RestoreStaff } from "@/services/staffService";

const RestoreAccount = ({ staff }) => {
    const queryClient = useQueryClient();

    const restoreMutation = useMutation({
        mutationFn: () => RestoreStaff(staff.id),
        onSuccess: (data) => {
            toast.success(data?.message || `Staff "${staff.first_name} ${staff.last_name}" restored successfully.`);
            queryClient.invalidateQueries({ queryKey: ["staffs"] });
            queryClient.invalidateQueries({ queryKey: ["staff-metrics"] });
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to restore staff account.");
        },
    });

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="text-green-700 hover:text-green-800"
                    disabled={restoreMutation.isPending}
                    title="Restore account"
                >
                    {restoreMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <RotateCcw />
                    )}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent size="sm">
                <AlertDialogHeader>
                    <AlertDialogMedia>
                        <RotateCcw className="text-green-700" />
                    </AlertDialogMedia>
                    <AlertDialogTitle>Restore Staff Account?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Restore{" "}
                        <span className="font-semibold">
                            {staff.first_name} {staff.last_name}
                        </span>
                        {" "}from Archives? The account will be restored as <span className="font-semibold">inactive</span>. You can activate it after reviewing.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={() => restoreMutation.mutate()}
                        disabled={restoreMutation.isPending}
                    >
                        {restoreMutation.isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" /> Restoring...
                            </>
                        ) : (
                            "Restore"
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default RestoreAccount;
