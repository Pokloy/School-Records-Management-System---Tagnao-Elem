import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent
} from "@/components/ui/card";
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
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
    UserStar,
    User,
    Lock,
    Eye,
    EyeOff,
    Asterisk,
    Loader,
    CircleCheck,
    CircleX,
    Check,
    X,
    Copy,
    CopyCheck,
    Download,
    ShieldAlert,
} from "lucide-react";
import LoginImage from "@/assets/LoginBGI.jpg";
import Logo from "@/assets/Logo.png";
import { StaffLookup, StaffActivate } from "@/services/AuthService";
import { getPasswordRequirementStatus, isPasswordValid, getPasswordPolicyError } from "@/lib/passwordPolicy";

// How long to wait after the user stops typing before firing the lookup (ms)
const LOOKUP_DEBOUNCE_MS = 600;

const ActivateStaffAccount = ({ className, ...props }) => {
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [staffId, setStaffId] = useState("");
    const [activationCode, setActivationCode] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirm, setPasswordConfirm] = useState("");

    // Auto-filled staff name (read-only once resolved)
    const [lookedUpName, setLookedUpName] = useState(null); // { first_name, last_name } | null
    const [lookupStatus, setLookupStatus] = useState("idle"); // idle | loading | found | not_found
    const [lookupError, setLookupError] = useState("");

    // Per-field submission errors
    const [fieldErrors, setFieldErrors] = useState({});

    // Recovery codes modal (shown once after activation)
    const [recoveryCodes, setRecoveryCodes] = useState(null); // string[] | null
    const [codesCopied, setCodesCopied] = useState(false);

    // Debounce ref
    const debounceRef = useRef(null);

    // --- Debounced lookup on staffId change ---
    useEffect(() => {
        // Reset name whenever the ID changes
        setLookedUpName(null);
        setLookupError("");
        setFieldErrors((prev) => ({ ...prev, staffId: undefined }));

        if (!staffId.trim()) {
            setLookupStatus("idle");
            return;
        }

        setLookupStatus("loading");

        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
            try {
                const data = await StaffLookup(staffId.trim());
                setLookedUpName(data);
                setLookupStatus("found");
                setLookupError("");
            } catch (err) {
                setLookedUpName(null);
                setLookupStatus("not_found");
                const msg = err.response?.data?.message || "Staff ID not found.";
                setLookupError(msg);
            }
        }, LOOKUP_DEBOUNCE_MS);

        return () => clearTimeout(debounceRef.current);
    }, [staffId]);

    const handleCopyCodes = async () => {
        if (!recoveryCodes?.length) return;
        const text = recoveryCodes.join("\n");
        try {
            await navigator.clipboard.writeText(text);
            setCodesCopied(true);
            setTimeout(() => setCodesCopied(false), 2000);
        } catch {
            toast.error("Failed to copy recovery codes.");
        }
    };

    const handleDownloadCodes = () => {
        if (!recoveryCodes?.length) return;
        const name = lookedUpName ? `${lookedUpName.first_name}_${lookedUpName.last_name}` : "staff";
        const lines = [
            "Tagnao Elementary School - OSRMS",
            "Staff Account Recovery Codes",
            `Account: ${name}${staffId ? ` (${staffId.trim()})` : ""}`,
            `Generated: ${new Date().toLocaleString()}`,
            "",
            "IMPORTANT:",
            "- Keep these codes in a safe place.",
            "- Each code can be used only once to reset your password.",
            "- These codes will not be shown again.",
            "",
            ...recoveryCodes.map((code, i) => `${i + 1}. ${code}`),
            "",
        ];
        const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `recovery-codes-${(staffId || "staff").trim().replace(/[^a-zA-Z0-9_-]/g, "_")}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };

    const handleRecoveryDone = () => {
        setRecoveryCodes(null);
        setCodesCopied(false);
        navigate("/", { replace: true });
    };

    // --- Activation mutation ---
    const activateMutation = useMutation({
        mutationFn: StaffActivate,
        onSuccess: (data) => {
            toast.success(data?.message || "Account activated successfully.");
            if (Array.isArray(data?.recovery_codes) && data.recovery_codes.length > 0) {
                setRecoveryCodes(data.recovery_codes);
            } else {
                navigate("/", { replace: true });
            }
        },
        onError: (err) => {
            const status = err.response?.status;
            const data = err.response?.data;

            if (status === 422 && data?.errors) {
                const keyMap = {
                    staffId: "staffId",
                    activationCode: "activationCode",
                    password: "password",
                };
                const mapped = {};
                Object.entries(data.errors).forEach(([k, msgs]) => {
                    mapped[keyMap[k] ?? k] = msgs[0];
                });
                setFieldErrors(mapped);
                return;
            }

            if (status === 409) {
                toast.error(data?.message || "This account is already activated.");
                return;
            }

            toast.error(data?.message || "Activation failed. Please check your details.");
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setFieldErrors({});

        if (lookupStatus !== "found") {
            setFieldErrors({ staffId: "Please enter a valid Staff ID first." });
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

        activateMutation.mutate({
            staffId: staffId.trim(),
            firstName: lookedUpName.first_name,
            lastName: lookedUpName.last_name,
            activationCode: activationCode.trim(),
            password,
            password_confirmation: passwordConfirm,
        });
    };

    // Status icon for the Staff ID field (left side)
    const staffIdAddon = () => {
        if (lookupStatus === "found") {
            return <CircleCheck className="h-4 w-4 text-green-600" />;
        }

        if (lookupStatus === "not_found") {
            return <CircleX className="h-4 w-4 text-destructive" />;
        }

        return <UserStar className="h-4 w-4 text-muted-foreground" />;
    };

    const restDisabled = lookupStatus !== "found" || activateMutation.isPending;
    const passwordRequirements = getPasswordRequirementStatus(password);
    const passwordOk = isPasswordValid(password);

    return (
        <div className={cn("relative w-screen h-screen overflow-hidden", className)} {...props}>
            <div className="absolute inset-0 z-0">
                <img src={LoginImage} alt="login background image" className="w-full h-full object-cover" />
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-6 md:p-10 z-10 backdrop-blur-xs">
                <div className="w-full max-w-sm md:max-w-4xl">
                    <Card className="overflow-hidden p-0 bg-background/95 shadow-2xl">
                        <CardContent className="grid p-0 md:grid-cols-2">

                            {/* Left panel — branding */}
                            <div className="relative hidden bg-[#0b7a3b] text-teal-50 md:flex md:flex-col md:items-center md:justify-center p-8 text-center space-y-4">
                                <div className="h-35 w-35 rounded-full shadow-inner">
                                    <img src={Logo} alt="tagnao-logo" />
                                </div>
                                <div className="space-y-2 max-w-sm">
                                    <h2 className="text-2xl font-bold tracking-tight text-white">
                                        Welcome to Tagnao Elementary School
                                    </h2>
                                    <p className="text-sm text-teal-100/90 leading-relaxed">
                                        School Records Management System
                                    </p>
                                </div>
                            </div>

                            {/* Right panel — form */}
                            <form className="p-6 md:p-8" onSubmit={handleSubmit}>
                                <FieldGroup>
                                    <div className="flex flex-col items-center gap-2 text-center">
                                        <h1 className="text-2xl font-bold">Activate Your Account</h1>
                                        <p className="text-balance text-muted-foreground">
                                            Enter your assigned Staff ID — your name will be verified automatically.
                                        </p>
                                    </div>

                                    {/* Staff ID with live lookup indicator */}
                                    <Field>
                                        <FieldLabel htmlFor="staff-id">Staff ID</FieldLabel>
                                        <InputGroup>
                                            <InputGroupInput
                                                id="staff-id"
                                                type="text"
                                                autoComplete="off"
                                                placeholder="26-0001"
                                                value={staffId}
                                                onChange={(e) => setStaffId(e.target.value)}
                                                required
                                            />

                                            {/* Left: Status icon */}
                                            <InputGroupAddon align="inline-start">
                                                {staffIdAddon()}
                                            </InputGroupAddon>

                                            {/* Right: Loading spinner */}
                                            {lookupStatus === "loading" && (
                                                <InputGroupAddon align="inline-end">
                                                    <Loader className="size-4 animate-spin text-muted-foreground" />
                                                </InputGroupAddon>
                                            )}
                                        </InputGroup>

                                        {lookupStatus === "not_found" && (
                                            <FieldDescription className="text-destructive">
                                                {lookupError}
                                            </FieldDescription>
                                        )}

                                        {fieldErrors.staffId && (
                                            <FieldDescription className="text-destructive">
                                                {fieldErrors.staffId}
                                            </FieldDescription>
                                        )}
                                    </Field>

                                    {/* Auto-filled First + Last name — always visible, read-only when found */}
                                    <FieldGroup className="grid grid-cols-2">
                                        <Field>
                                            <FieldLabel htmlFor="firstname">First Name</FieldLabel>
                                            <InputGroup>
                                                <InputGroupInput
                                                    id="firstname"
                                                    type="text"
                                                    placeholder="Auto-filled"
                                                    value={lookedUpName?.first_name ?? ""}
                                                    readOnly
                                                    className={
                                                        lookupStatus === "found"
                                                            ? "text-foreground cursor-not-allowed"
                                                            : "text-muted-foreground cursor-not-allowed"
                                                    }
                                                />
                                                <InputGroupAddon>
                                                    {lookupStatus === "found"
                                                        ? <CircleCheck className="h-4 w-4 text-green-600" />
                                                        : <User className="text-muted-foreground" />
                                                    }
                                                </InputGroupAddon>
                                            </InputGroup>
                                        </Field>
                                        <Field>
                                            <FieldLabel htmlFor="lastname">Last Name</FieldLabel>
                                            <InputGroup>
                                                <InputGroupInput
                                                    id="lastname"
                                                    type="text"
                                                    placeholder="Auto-filled"
                                                    value={lookedUpName?.last_name ?? ""}
                                                    readOnly
                                                    className={
                                                        lookupStatus === "found"
                                                            ? "text-foreground cursor-not-allowed"
                                                            : "text-muted-foreground cursor-not-allowed"
                                                    }
                                                />
                                                <InputGroupAddon>
                                                    {lookupStatus === "found"
                                                        ? <CircleCheck className="h-4 w-4 text-green-600" />
                                                        : <User className="text-muted-foreground" />
                                                    }
                                                </InputGroupAddon>
                                            </InputGroup>
                                        </Field>
                                    </FieldGroup>

                                    {/* Activation code */}
                                    <Field>
                                        <FieldLabel htmlFor="code">One-time Activation Code</FieldLabel>
                                        <InputGroup>
                                            <InputGroupInput
                                                id="code"
                                                type="text"
                                                autoComplete="off"
                                                placeholder="XXXX-XXXX"
                                                value={activationCode}
                                                onChange={(e) => {
                                                    setActivationCode(e.target.value);
                                                    setFieldErrors((p) => ({ ...p, activationCode: undefined }));
                                                }}
                                                disabled={restDisabled}
                                                required
                                            />
                                            <InputGroupAddon><Asterisk /></InputGroupAddon>
                                        </InputGroup>
                                        {fieldErrors.activationCode && (
                                            <FieldDescription className="text-destructive">
                                                {fieldErrors.activationCode}
                                            </FieldDescription>
                                        )}
                                    </Field>

                                    {/* Password + Confirm */}
                                    <FieldGroup className="grid grid-cols-2">
                                        <Field>
                                            <FieldLabel htmlFor="password">Password</FieldLabel>
                                            <InputGroup>
                                                <InputGroupInput
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    autoComplete="new-password"
                                                    placeholder="• • • • • • • •"
                                                    value={password}
                                                    onChange={(e) => {
                                                        setPassword(e.target.value);
                                                        setFieldErrors((p) => ({ ...p, password: undefined }));
                                                    }}
                                                    disabled={restDisabled}
                                                    required
                                                />
                                                <InputGroupAddon><Lock /></InputGroupAddon>
                                                <InputGroupAddon align="inline-end">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                type="button"
                                                                aria-label="Toggle password visibility"
                                                                onClick={() => setShowPassword((p) => !p)}
                                                                className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700 cursor-pointer"
                                                            >
                                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>{showPassword ? "Hide password" : "Show password"}</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </InputGroupAddon>
                                            </InputGroup>
                                            {fieldErrors.password && (
                                                <FieldDescription className="text-destructive">
                                                    {fieldErrors.password}
                                                </FieldDescription>
                                            )}

                                            {password.length > 0 && (
                                                <ul className="mt-2 space-y-1 text-xs">
                                                    {passwordRequirements.map((req) => (
                                                        <li
                                                            key={req.id}
                                                            className={req.met ? "flex items-center gap-1.5 text-green-600" : "flex items-center gap-1.5 text-muted-foreground"}
                                                        >
                                                            {req.met ? (
                                                                <Check className="h-3.5 w-3.5 shrink-0" />
                                                            ) : (
                                                                <X className="h-3.5 w-3.5 shrink-0" />
                                                            )}
                                                            <span>{req.label}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </Field>

                                        <Field>
                                            <FieldLabel htmlFor="confirm-password">Confirm Password</FieldLabel>
                                            <InputGroup>
                                                <InputGroupInput
                                                    id="confirm-password"
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    autoComplete="new-password"
                                                    placeholder="• • • • • • • •"
                                                    value={passwordConfirm}
                                                    onChange={(e) => {
                                                        setPasswordConfirm(e.target.value);
                                                        setFieldErrors((p) => ({ ...p, password_confirmation: undefined }));
                                                    }}
                                                    disabled={restDisabled}
                                                    required
                                                />
                                                <InputGroupAddon><Lock /></InputGroupAddon>
                                                <InputGroupAddon align="inline-end">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                type="button"
                                                                aria-label="Toggle confirm password visibility"
                                                                onClick={() => setShowConfirmPassword((p) => !p)}
                                                                className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700 cursor-pointer"
                                                            >
                                                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>{showConfirmPassword ? "Hide password" : "Show password"}</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </InputGroupAddon>
                                            </InputGroup>
                                            {fieldErrors.password_confirmation && (
                                                <FieldDescription className="text-destructive">
                                                    {fieldErrors.password_confirmation}
                                                </FieldDescription>
                                            )}
                                        </Field>
                                    </FieldGroup>

                                    <Field>
                                        <Button
                                            type="submit"
                                            className="bg-[#3e963f] hover:bg-[#3e963f]"
                                            disabled={lookupStatus !== "found" || activateMutation.isPending || !passwordOk || password !== passwordConfirm}
                                        >
                                            {activateMutation.isPending ? (
                                                <>
                                                    <Loader className="h-4 w-4 animate-spin" />
                                                    Activating...
                                                </>
                                            ) : (
                                                "Activate Account"
                                            )}
                                        </Button>
                                    </Field>

                                    <FieldDescription className="text-center">
                                        Already have an account?{" "}
                                        <Link to="/">Login your account</Link>
                                    </FieldDescription>
                                </FieldGroup>
                            </form>

                        </CardContent>
                    </Card>
                </div>
            </div>

            <Dialog open={Array.isArray(recoveryCodes) && recoveryCodes.length > 0} onOpenChange={(val) => { if (!val) handleRecoveryDone(); }}>
                <DialogContent
                    className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
                    onInteractOutside={(e) => e.preventDefault()}
                    onEscapeKeyDown={(e) => e.preventDefault()}
                >
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <ShieldAlert className="h-5 w-5 text-amber-600" />
                            Save Your Recovery Codes
                        </DialogTitle>
                    </DialogHeader>
                    <Separator />
                    <div className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                            Use these codes if you forget your password. Each code works <span className="font-medium text-foreground">only once</span>.
                        </p>
                        <div className="rounded-lg border bg-muted/40 p-3">
                            <div className="grid grid-cols-2 gap-2">
                                {recoveryCodes?.map((code) => (
                                    <div key={code} className="rounded-md border bg-background px-3 py-2 font-mono text-sm tracking-wide text-center">
                                        {code}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="outline" onClick={handleCopyCodes}>
                                {codesCopied ? <CopyCheck className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                                {codesCopied ? "Copied" : "Copy all"}
                            </Button>
                            <Button type="button" variant="outline" onClick={handleDownloadCodes}>
                                <Download className="h-4 w-4" />
                                Download (.txt)
                            </Button>
                        </div>
                        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                            These recovery codes will not be shown again. Save or download them now before closing this window.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button type="button" className="bg-[#3e963f] hover:bg-[#3e963f]" onClick={handleRecoveryDone}>
                            I’ve saved my codes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ActivateStaffAccount;