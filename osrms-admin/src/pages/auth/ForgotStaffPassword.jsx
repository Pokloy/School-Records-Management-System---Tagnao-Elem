import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    CircleCheck,
    CircleX,
    Eye,
    EyeOff,
    KeyRound,
    Loader,
    Lock,
    Send,
    User,
    UserStar,
    Check,
    X,
} from "lucide-react";
import { StaffResetLookup, StaffResetPassword } from "@/services/AuthService";
import { getPasswordRequirementStatus, isPasswordValid, getPasswordPolicyError } from "@/lib/passwordPolicy";

const LOOKUP_DEBOUNCE_MS = 600;

const ForgotStaffPassword = () => {
    const [open, setOpen] = useState(false);
    const [staffId, setStaffId] = useState("");
    const [lookedUpName, setLookedUpName] = useState(null);
    const [lookupStatus, setLookupStatus] = useState("idle");
    const [lookupError, setLookupError] = useState("");
    const [recoveryCode, setRecoveryCode] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirm, setPasswordConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const debounceRef = useRef(null);

    const resetForm = () => {
        setStaffId("");
        setLookedUpName(null);
        setLookupStatus("idle");
        setLookupError("");
        setRecoveryCode("");
        setPassword("");
        setPasswordConfirm("");
        setShowPassword(false);
        setShowConfirmPassword(false);
        setFieldErrors({});
    };

    useEffect(() => {
        setLookedUpName(null);
        setLookupError("");
        setFieldErrors((p) => ({ ...p, staffId: undefined }));
        if (!staffId.trim()) {
            setLookupStatus("idle");
            return;
        }
        setLookupStatus("loading");
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
            try {
                const data = await StaffResetLookup(staffId.trim());
                setLookedUpName(data);
                setLookupStatus("found");
            } catch (err) {
                setLookedUpName(null);
                setLookupStatus("not_found");
                setLookupError(err.response?.data?.message || "No active account found for this Staff ID.");
            }
        }, LOOKUP_DEBOUNCE_MS);
        return () => clearTimeout(debounceRef.current);
    }, [staffId]);

    const resetMutation = useMutation({
        mutationFn: StaffResetPassword,
        onSuccess: (data) => {
            toast.success(data?.message || "Password reset successfully. You can now log in.");
            setOpen(false);
            resetForm();
        },
        onError: (err) => {
            const status = err.response?.status;
            const data = err.response?.data;
            if (status === 422 && data?.errors) {
                const mapped = {};
                Object.entries(data.errors).forEach(([k, msgs]) => { mapped[k] = msgs[0]; });
                setFieldErrors(mapped);
                return;
            }
            toast.error(data?.message || "Failed to reset password.");
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setFieldErrors({});
        if (lookupStatus !== "found") {
            setFieldErrors({ staffId: "Please enter a valid Staff ID first." });
            return;
        }
        if (!recoveryCode.trim()) {
            setFieldErrors({ recoveryCode: "Recovery code is required." });
            return;
        }
        if (!isPasswordValid(password)) {
            setFieldErrors({ password: getPasswordPolicyError(password) });
            return;
        }
        if (password !== passwordConfirm) {
            setFieldErrors({ password_confirmation: "Passwords do not match." });
            return;
        }
        resetMutation.mutate({
            staffId: staffId.trim(),
            firstName: lookedUpName.first_name,
            lastName: lookedUpName.last_name,
            recoveryCode: recoveryCode.trim(),
            password,
            password_confirmation: passwordConfirm,
        });
    };

    const restDisabled = lookupStatus !== "found" || resetMutation.isPending;
    const passwordRequirements = getPasswordRequirementStatus(password);

    return (
        <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) resetForm(); }}>
            <DialogTrigger asChild>
                <button type="button" className="text-sm underline-offset-2 hover:underline">
                    Forgot your password?
                </button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle>Reset Password</DialogTitle>
                    <DialogDescription>
                        Enter your Staff ID and one of your recovery codes to set a new password.
                    </DialogDescription>
                </DialogHeader>
                <Separator />
                <form onSubmit={handleSubmit}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="reset-staff-id">Staff ID</FieldLabel>
                            <InputGroup>
                                <InputGroupInput id="reset-staff-id" type="text" autoComplete="off" placeholder="26-0001" value={staffId} onChange={(e) => setStaffId(e.target.value)} required />
                                <InputGroupAddon align="inline-start">
                                    {lookupStatus === "found" ? <CircleCheck className="h-4 w-4 text-green-600" /> : lookupStatus === "not_found" ? <CircleX className="h-4 w-4 text-destructive" /> : <UserStar className="h-4 w-4 text-muted-foreground" />}
                                </InputGroupAddon>
                                {lookupStatus === "loading" && <InputGroupAddon align="inline-end"><Loader className="size-4 animate-spin text-muted-foreground" /></InputGroupAddon>}
                            </InputGroup>
                            {lookupStatus === "not_found" && <FieldDescription className="text-destructive">{lookupError}</FieldDescription>}
                            {fieldErrors.staffId && <FieldDescription className="text-destructive">{fieldErrors.staffId}</FieldDescription>}
                        </Field>

                        <FieldGroup className="grid grid-cols-2">
                            <Field>
                                <FieldLabel>First Name</FieldLabel>
                                <InputGroup>
                                    <InputGroupInput value={lookedUpName?.first_name ?? ""} readOnly placeholder="Auto-filled" className="cursor-not-allowed text-muted-foreground" />
                                    <InputGroupAddon>{lookupStatus === "found" ? <CircleCheck className="h-4 w-4 text-green-600" /> : <User className="text-muted-foreground" />}</InputGroupAddon>
                                </InputGroup>
                            </Field>
                            <Field>
                                <FieldLabel>Last Name</FieldLabel>
                                <InputGroup>
                                    <InputGroupInput value={lookedUpName?.last_name ?? ""} readOnly placeholder="Auto-filled" className="cursor-not-allowed text-muted-foreground" />
                                    <InputGroupAddon>{lookupStatus === "found" ? <CircleCheck className="h-4 w-4 text-green-600" /> : <User className="text-muted-foreground" />}</InputGroupAddon>
                                </InputGroup>
                            </Field>
                        </FieldGroup>

                        <Field>
                            <FieldLabel htmlFor="reset-staff-recovery-code">Recovery Code</FieldLabel>
                            <InputGroup>
                                <InputGroupInput id="reset-staff-recovery-code" type="text" autoComplete="off" placeholder="XXXX-XXXX-XXXX" value={recoveryCode} onChange={(e) => { setRecoveryCode(e.target.value); setFieldErrors((p) => ({ ...p, recoveryCode: undefined })); }} disabled={restDisabled} required />
                                <InputGroupAddon><KeyRound className="h-4 w-4 text-muted-foreground" /></InputGroupAddon>
                            </InputGroup>
                            {fieldErrors.recoveryCode && <FieldDescription className="text-destructive">{fieldErrors.recoveryCode}</FieldDescription>}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="reset-staff-password">New Password</FieldLabel>
                            <InputGroup>
                                <InputGroupInput id="reset-staff-password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="• • • • • • • •" value={password} onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: undefined })); }} disabled={restDisabled} required />
                                <InputGroupAddon><Lock /></InputGroupAddon>
                                <InputGroupAddon align="inline-end">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword((p) => !p)} className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700 cursor-pointer">
                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </TooltipTrigger>
                                        <TooltipContent><p>{showPassword ? "Hide password" : "Show password"}</p></TooltipContent>
                                    </Tooltip>
                                </InputGroupAddon>
                            </InputGroup>
                            {fieldErrors.password && <FieldDescription className="text-destructive">{fieldErrors.password}</FieldDescription>}
                            {password.length > 0 && (
                                <ul className="mt-2 space-y-1 text-xs">
                                    {passwordRequirements.map((req) => (
                                        <li key={req.id} className={req.met ? "flex items-center gap-1.5 text-green-600" : "flex items-center gap-1.5 text-muted-foreground"}>
                                            {req.met ? <Check className="h-3.5 w-3.5 shrink-0" /> : <X className="h-3.5 w-3.5 shrink-0" />}
                                            <span>{req.label}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="reset-staff-password-confirm">Confirm New Password</FieldLabel>
                            <InputGroup>
                                <InputGroupInput id="reset-staff-password-confirm" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" placeholder="• • • • • • • •" value={passwordConfirm} onChange={(e) => { setPasswordConfirm(e.target.value); setFieldErrors((p) => ({ ...p, password_confirmation: undefined })); }} disabled={restDisabled} required />
                                <InputGroupAddon><Lock /></InputGroupAddon>
                                <InputGroupAddon align="inline-end">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <button type="button" aria-label="Toggle confirm password visibility" onClick={() => setShowConfirmPassword((p) => !p)} className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700 cursor-pointer">
                                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </TooltipTrigger>
                                        <TooltipContent><p>{showConfirmPassword ? "Hide password" : "Show password"}</p></TooltipContent>
                                    </Tooltip>
                                </InputGroupAddon>
                            </InputGroup>
                            {fieldErrors.password_confirmation && <FieldDescription className="text-destructive">{fieldErrors.password_confirmation}</FieldDescription>}
                        </Field>
                    </FieldGroup>

                    <DialogFooter className="mt-4">
                        <DialogClose asChild>
                            <Button type="button" variant="outline">Close</Button>
                        </DialogClose>
                        <Button type="submit" className="bg-[#3e963f] hover:bg-[#3e963f]" disabled={restDisabled || resetMutation.isPending || !isPasswordValid(password) || password !== passwordConfirm}>
                            {resetMutation.isPending ? (<><Loader className="h-4 w-4 animate-spin" /> Resetting...</>) : (<><Send className="h-4 w-4" /> Reset Password</>)}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ForgotStaffPassword;
