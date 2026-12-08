import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Copy, CopyCheck, Download, KeyRound, Loader2, ShieldAlert } from "lucide-react";
import { RegenerateTeacherRecoveryCodes } from "@/services/teacherService";

const RegenerateRecoveryCodes = ({ teacher, open: controlledOpen, onOpenChange, hideTrigger = false }) => {
    const [internalOpen, setInternalOpen] = useState(false);
    const confirmOpen = controlledOpen ?? internalOpen;
    const setConfirmOpen = onOpenChange ?? setInternalOpen;
    const [codes, setCodes] = useState(null);
    const [copied, setCopied] = useState(false);

    const mutation = useMutation({
        mutationFn: () => RegenerateTeacherRecoveryCodes(teacher.id),
        onSuccess: (data) => {
            setConfirmOpen(false);
            setCodes(Array.isArray(data?.recovery_codes) ? data.recovery_codes : []);
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || "Failed to regenerate recovery codes.");
        },
    });

    const handleCopy = async () => {
        if (!codes?.length) return;
        try {
            await navigator.clipboard.writeText(codes.join("\n"));
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Failed to copy recovery codes.");
        }
    };

    const handleDownload = () => {
        if (!codes?.length) return;
        const lines = [
            "Tagnao Elementary School - OSRMS",
            "Teacher Account Recovery Codes (Regenerated)",
            `Account: ${teacher.first_name} ${teacher.last_name} (${teacher.teacher_id})`,
            `Generated: ${new Date().toLocaleString()}`,
            "",
            "IMPORTANT:",
            "- Keep these codes in a safe place.",
            "- Each code can be used only once to reset the password.",
            "- Any previous unused recovery codes for this account are now invalid.",
            "- These codes will not be shown again.",
            "",
            ...codes.map((code, i) => `${i + 1}. ${code}`),
            "",
        ];
        const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `recovery-codes-${String(teacher.teacher_id || "teacher").replace(/[^a-zA-Z0-9_-]/g, "_")}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };

    const closeCodes = () => {
        setCodes(null);
        setCopied(false);
    };

    const disabled = teacher?.status !== "active";

    return (
        <>
            <Dialog open={confirmOpen} onOpenChange={(v) => { if (!mutation.isPending) setConfirmOpen(v); }}>
                {!hideTrigger && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon" disabled={disabled} aria-label="Regenerate recovery codes">
                                        <KeyRound className="h-4 w-4" />
                                    </Button>
                                </DialogTrigger>
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{disabled ? "Available for active accounts only" : "Regenerate recovery codes"}</p>
                        </TooltipContent>
                    </Tooltip>
                )}
                <DialogContent className="sm:max-w-md" onInteractOutside={(e) => { if (mutation.isPending) e.preventDefault(); }}>
                    <DialogHeader>
                        <DialogTitle>Regenerate recovery codes?</DialogTitle>
                        <DialogDescription>
                            This will generate a new set of 10 recovery codes for <span className="font-medium text-foreground">{teacher.first_name} {teacher.last_name}</span>. Any previous unused recovery codes will be invalidated.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)} disabled={mutation.isPending}>Cancel</Button>
                        <Button type="button" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
                            {mutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</> : "Regenerate codes"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={Array.isArray(codes)} onOpenChange={(v) => { if (!v) closeCodes(); }}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <ShieldAlert className="h-5 w-5 text-amber-600" />
                            New Recovery Codes
                        </DialogTitle>
                    </DialogHeader>
                    <Separator />
                    <div className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                            Give these codes to <span className="font-medium text-foreground">{teacher.first_name} {teacher.last_name}</span>. Each code works only once.
                        </p>
                        <div className="rounded-lg border bg-muted/40 p-3">
                            <div className="grid grid-cols-2 gap-2">
                                {codes?.map((code) => (
                                    <div key={code} className="rounded-md border bg-background px-3 py-2 text-center font-mono text-sm tracking-wide">
                                        {code}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="outline" onClick={handleCopy}>
                                {copied ? <CopyCheck className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                                {copied ? "Copied" : "Copy all"}
                            </Button>
                            <Button type="button" variant="outline" onClick={handleDownload}>
                                <Download className="h-4 w-4" />
                                Download (.txt)
                            </Button>
                        </div>
                        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                            These recovery codes will not be shown again. Make sure to copy or download them before closing.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button type="button" onClick={closeCodes}>Done</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default RegenerateRecoveryCodes;
