import { useState, useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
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
    FieldGroup,
    FieldLabel,
    FieldDescription,
} from "@/components/ui/field";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Plus,
    Send,
    IdCardLanyard,
    UserPen,
    UserStar,
    Loader2,
    CircleCheckBig,
    Copy,
    CopyCheck,
    BriefcaseBusiness,
    GraduationCap,
    MapPin,
} from "lucide-react";
import { input_class, icon_class } from "@/components/common/constant";
import { CreateStaff } from "@/services/staffService";
import { capitalizeWords } from "@/lib/utils";
import {
    composeValidators,
    maxLength,
    nameField,
    nameOrNAField,
    required,
    validateOnChangeAndSubmit,
} from "@/lib/validation";
import ReligionInput from "@/components/common/ReligionInput";
import {
    getRegions,
    getProvincesByRegion,
    getCitiesByProvince,
    getBarangaysByCity,
    getRegionName,
    getProvinceName,
    getCityName,
    getBarangayName,
} from "@/data/ph-address";

const formatTIN = (value) => {
    if (value.trim().toUpperCase() === "N/A") return "N/A";
    const digits = value.replace(/\D/g, "").slice(0, 9);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
};

const SEX_OPTIONS = ["Male", "Female", "N/A"];
const FUND_SOURCE_OPTIONS = ["DepEd", "LGU", "National Fund", "School MOOE", "PTA", "Other", "N/A"];
const NATURE_OF_APPOINTMENT_OPTIONS = [
    "Original",
    "Promotion",
    "Reemployment",
    "Reinstatement",
    "Transfer",
    "Demotion",
    "Reclassification",
    "N/A",
];
const HIRING_ARRANGEMENT_OPTIONS = [
    "Permanent",
    "Temporary",
    "Casual",
    "Contractual",
    "Substitute",
    "Job Order",
    "Contract of Service",
    "N/A",
];
const ITEM_STATUS_OPTIONS = ["Item", "Non-Item", "N/A"];

const copyText = async (text) => {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return;
        } catch {
            // Fall back for browsers that reject clipboard permissions.
        }
    }

    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.left = "0";
    textArea.style.top = "0";
    textArea.style.width = "1px";
    textArea.style.height = "1px";
    textArea.style.opacity = "0.01";
    const previousActiveElement = document.activeElement;
    const dialog = previousActiveElement?.closest?.('[role="dialog"]');
    (dialog ?? document.body).appendChild(textArea);

    let copied;
    try {
        textArea.focus();
        textArea.select();
        textArea.setSelectionRange(0, text.length);
        copied = document.execCommand("copy");
    } finally {
        textArea.remove();
        if (previousActiveElement instanceof HTMLElement) {
            previousActiveElement.focus();
        }
    }

    if (!copied) {
        throw new Error("Clipboard copy was not available.");
    }
};

const SectionTitle = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2 pt-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <p className="text-sm font-semibold">{title}</p>
    </div>
);

const AddAccountForm = ({ onCreated }) => {
    const [open, setOpen] = useState(false);
    const [createdData, setCreatedData] = useState(null);
    const [copied, setCopied] = useState(false);
    const [regionCode, setRegionCode] = useState("");
    const [provinceCode, setProvinceCode] = useState("");
    const [cityCode, setCityCode] = useState("");

    const handleCopy = async () => {
        try {
            await copyText(createdData.activation_code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
            toast.success("Activation code copied.");
        } catch {
            toast.error("Unable to copy the activation code. Please copy it manually.");
        }
    };

    const handleClose = () => {
        setOpen(false);
        setTimeout(() => {
            setCreatedData(null);
            setCopied(false);
            form.reset();
            setRegionCode("");
            setProvinceCode("");
            setCityCode("");
        }, 200);
    };

    const createStaffMutation = useMutation({
        mutationFn: CreateStaff,
        onSuccess: (data) => {
            setCreatedData(data);
            onCreated?.(data);
        },
        onError: (err) => {
            if (err.response?.status === 422 && err.response.data?.errors) {
                Object.entries(err.response.data.errors).forEach(([key, messages]) => {
                    form.setFieldMeta(key, (meta) => ({
                        ...meta,
                        errorMap: { onSubmit: messages[0] },
                    }));
                });
                return;
            }
            toast.error(err.response?.data?.message || "Failed to create staff account.");
        },
    });

    const form = useForm({
        defaultValues: {
            firstName: "",
            middleName: "",
            lastName: "",
            sex: "",
            religion: "",
            ethnicGroup: "",
            region: "",
            province: "",
            cityMunicipality: "",
            barangay: "",
            staffId: "",
            tin: "",
            fundSource: "",
            position: "",
            natureOfAppointment: "",
            hiringArrangement: "",
            itemStatus: "",
            degreeFinished: "",
            minor: "",
            postGraduate: "",
            prcSpecialization: "",
            username: "",
        },
        onSubmit: async ({ value }) => {
            await createStaffMutation.mutateAsync(value);
        },
    });

    const regions = useMemo(() => getRegions(), []);
    const provinces = useMemo(() => getProvincesByRegion(regionCode), [regionCode]);
    const cities = useMemo(() => getCitiesByProvince(provinceCode), [provinceCode]);
    const barangays = useMemo(() => getBarangaysByCity(cityCode), [cityCode]);

    const handleRegionChange = (code) => {
        setRegionCode(code);
        setProvinceCode(code === "N/A" ? "N/A" : "");
        setCityCode(code === "N/A" ? "N/A" : "");
        form.setFieldValue("region", code === "N/A" ? "N/A" : getRegionName(code));
        form.setFieldValue("province", code === "N/A" ? "N/A" : "");
        form.setFieldValue("cityMunicipality", code === "N/A" ? "N/A" : "");
        form.setFieldValue("barangay", code === "N/A" ? "N/A" : "");
    };

    const handleProvinceChange = (code) => {
        setProvinceCode(code);
        setCityCode(code === "N/A" ? "N/A" : "");
        form.setFieldValue("province", code === "N/A" ? "N/A" : getProvinceName(code));
        form.setFieldValue("cityMunicipality", code === "N/A" ? "N/A" : "");
        form.setFieldValue("barangay", code === "N/A" ? "N/A" : "");
    };

    const handleCityChange = (code) => {
        setCityCode(code);
        form.setFieldValue("cityMunicipality", code === "N/A" ? "N/A" : getCityName(code));
        form.setFieldValue("barangay", code === "N/A" ? "N/A" : "");
    };

    const handleBarangayChange = (code) => {
        form.setFieldValue("barangay", code === "N/A" ? "N/A" : getBarangayName(code));
    };

    const TextField = ({ name, label, placeholder, required: isRequired, icon: Icon = UserPen, transform, validator }) => {
        const onChange = validator ?? (isRequired ? required(label) : undefined);
        return (
            <form.Field name={name} validators={onChange ? validateOnChangeAndSubmit(onChange) : undefined}>
                {(field) => (
                    <Field>
                        <FieldLabel>{label}</FieldLabel>
                        <InputGroup>
                            <InputGroupInput
                                placeholder={placeholder}
                                value={field.state.value}
                                onChange={(e) => field.handleChange(transform ? transform(e.target.value) : e.target.value)}
                                onBlur={field.handleBlur}
                            />
                            <InputGroupAddon><Icon /></InputGroupAddon>
                        </InputGroup>
                        {field.state.meta.errors?.length > 0 && (
                            <FieldDescription className="text-destructive">
                                {field.state.meta.errors[0]}
                            </FieldDescription>
                        )}
                    </Field>
                )}
            </form.Field>
        );
    };

    const SelectField = ({ name, label, placeholder, options, required: isRequired, icon: Icon = BriefcaseBusiness }) => (
        <form.Field name={name} validators={isRequired ? validateOnChangeAndSubmit(required(label)) : undefined}>
            {(field) => (
                <Field>
                    <FieldLabel>{label}</FieldLabel>
                    <div className="relative">
                        <div className={icon_class}><Icon className="w-4.5 h-4.5" /></div>
                        <Select value={field.state.value} onValueChange={field.handleChange}>
                            <SelectTrigger className={input_class}>
                                <SelectValue placeholder={placeholder} />
                            </SelectTrigger>
                            <SelectContent position="popper">
                                <SelectGroup>
                                    {options.map((opt) => (
                                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                    {field.state.meta.errors?.length > 0 && (
                        <FieldDescription className="text-destructive">
                            {field.state.meta.errors[0]}
                        </FieldDescription>
                    )}
                </Field>
            )}
        </form.Field>
    );

    return (
        <Dialog open={open} onOpenChange={(val) => {
            if (createStaffMutation.isPending) return;
            if (!val) handleClose(); else setOpen(true);
        }}>
            <DialogTrigger asChild>
                <Button variant="default" className="h-9" disabled={createStaffMutation.isPending}>
                    <Plus />
                    Add Staff Account
                </Button>
            </DialogTrigger>

            <DialogContent
                className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
                onInteractOutside={(e) => { if (createdData || createStaffMutation.isPending) e.preventDefault(); }}
                onEscapeKeyDown={(e) => { if (createdData || createStaffMutation.isPending) e.preventDefault(); }}
            >
                {createdData ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>Account Created</DialogTitle>
                        </DialogHeader>
                        <Separator />

                        <div className="flex flex-col items-center gap-4 py-4 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                                <CircleCheckBig className="h-8 w-8 text-green-600" />
                            </div>
                            <div>
                                <p className="text-base font-semibold">
                                    {createdData.staff.first_name} {createdData.staff.last_name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Staff account created successfully.
                                </p>
                            </div>

                            <div className="w-full rounded-lg border bg-muted/50 p-4">
                                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    One-Time Activation Code
                                </p>
                                <div className="flex items-center justify-between gap-3 rounded-md border bg-background px-4 py-3">
                                    <span className="font-mono text-xl font-bold tracking-widest">
                                        {createdData.activation_code}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={handleCopy}
                                        aria-label="Copy activation code"
                                        className={copied ? "text-green-600" : "text-muted-foreground"}
                                        title={copied ? "Copied!" : "Copy code"}
                                    >
                                        {copied ? <CopyCheck className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                                    </Button>
                                </div>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Share this code with the staff. It can only be used once.
                                </p>
                                <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                                    If you close this modal, the activation code cannot be viewed again. Make sure to copy the code first before closing.
                                </p>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="default" onClick={handleClose}>
                                Done
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle>Add Staff Account</DialogTitle>
                            <DialogDescription>Complete all fields. Enter or select N/A when a detail does not apply.</DialogDescription>
                        </DialogHeader>
                        <Separator />
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                form.handleSubmit();
                            }}
                        >
                            <FieldGroup>
                                <SectionTitle icon={UserPen} title="Personal Information" />
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                                    <TextField name="firstName" label="First Name" placeholder="Juan" required icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameField("First Name", { required: true }), maxLength("First Name", 100))} />
                                    <TextField name="middleName" label="Middle Name" placeholder="Middle name (optional)" icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameOrNAField("Middle Name"), maxLength("Middle Name", 100))} />
                                    <TextField name="lastName" label="Last Name" placeholder="Dela Cruz" required icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameField("Last Name", { required: true }), maxLength("Last Name", 100))} />
                                </FieldGroup>
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                                    <SelectField name="sex" label="Sex" placeholder="Select Sex" options={SEX_OPTIONS} required icon={UserPen} />
                                    <form.Field name="religion" validators={validateOnChangeAndSubmit(composeValidators(required("Religion"), maxLength("Religion", 150)))}>
                                        {(field) => (
                                            <Field>
                                                <FieldLabel>Religion</FieldLabel>
                                                <ReligionInput
                                                    value={field.state.value}
                                                    onChange={(val) => field.handleChange(capitalizeWords(val))}
                                                    onBlur={field.handleBlur}
                                                    placeholder="Select, type, or enter N/A"
                                                />
                                                {field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}
                                            </Field>
                                        )}
                                    </form.Field>
                                    <TextField name="ethnicGroup" label="Ethnic Group" placeholder="Ethnic Group or N/A" required icon={UserPen} transform={capitalizeWords} validator={composeValidators(required("Ethnic Group"), maxLength("Ethnic Group", 150))} />
                                </FieldGroup>

                                <Separator />
                                <SectionTitle icon={MapPin} title="Address" />
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
                                    <form.Field name="region" validators={validateOnChangeAndSubmit(required("Region"))}>
                                        {(field) => (
                                            <Field>
                                                <FieldLabel>Region</FieldLabel>
                                                <div className="relative">
                                                    <div className={icon_class}><MapPin className="w-4.5 h-4.5" /></div>
                                                    <Select value={regionCode || undefined} onValueChange={handleRegionChange}>
                                                        <SelectTrigger className={input_class}>
                                                            <SelectValue placeholder="Select Region" />
                                                        </SelectTrigger>
                                                        <SelectContent position="popper">
                                                            <SelectGroup>
                                                                {regions.map((r) => (
                                                                    <SelectItem key={r.region_code} value={r.region_code}>
                                                                        {r.region_name}
                                                                    </SelectItem>
                                                                ))}
                                                                <SelectItem value="N/A">N/A</SelectItem>
                                                            </SelectGroup>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                {field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}
                                            </Field>
                                        )}
                                    </form.Field>
                                    <form.Field name="province" validators={validateOnChangeAndSubmit(required("Province / District"))}>
                                        {(field) => (
                                            <Field>
                                                <FieldLabel>Province / District</FieldLabel>
                                                <div className="relative">
                                                    <div className={icon_class}><MapPin className="w-4.5 h-4.5" /></div>
                                                    <Select value={provinceCode || undefined} onValueChange={handleProvinceChange} disabled={!regionCode}>
                                                        <SelectTrigger className={input_class}>
                                                            <SelectValue placeholder={regionCode ? "Select Province / District" : "Select Region first"} />
                                                        </SelectTrigger>
                                                        <SelectContent position="popper">
                                                            <SelectGroup>
                                                                {provinces.map((p) => (
                                                                    <SelectItem key={p.province_code} value={p.province_code}>
                                                                        {p.province_name}
                                                                    </SelectItem>
                                                                ))}
                                                                <SelectItem value="N/A">N/A</SelectItem>
                                                            </SelectGroup>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                {field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}
                                            </Field>
                                        )}
                                    </form.Field>
                                </FieldGroup>
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
                                    <form.Field name="cityMunicipality" validators={validateOnChangeAndSubmit(required("City / Municipality"))}>
                                        {(field) => (
                                            <Field>
                                                <FieldLabel>City / Municipality</FieldLabel>
                                                <div className="relative">
                                                    <div className={icon_class}><MapPin className="w-4.5 h-4.5" /></div>
                                                    <Select value={cityCode || undefined} onValueChange={handleCityChange} disabled={!provinceCode}>
                                                        <SelectTrigger className={input_class}>
                                                            <SelectValue placeholder={provinceCode ? "Select City / Municipality" : "Select Province first"} />
                                                        </SelectTrigger>
                                                        <SelectContent position="popper">
                                                            <SelectGroup>
                                                                {cities.map((c) => (
                                                                    <SelectItem key={c.city_code} value={c.city_code}>
                                                                        {c.city_name}
                                                                    </SelectItem>
                                                                ))}
                                                                <SelectItem value="N/A">N/A</SelectItem>
                                                            </SelectGroup>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                {field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}
                                            </Field>
                                        )}
                                    </form.Field>
                                    <form.Field name="barangay" validators={validateOnChangeAndSubmit(required("Barangay"))}>
                                        {(field) => (
                                            <Field>
                                                <FieldLabel>Barangay</FieldLabel>
                                                <div className="relative">
                                                    <div className={icon_class}><MapPin className="w-4.5 h-4.5" /></div>
                                                    <Select
                                                        value={field.state.value === "N/A" ? "N/A" : (() => {
                                                            const match = barangays.find((b) => b.brgy_name === field.state.value);
                                                            return match?.brgy_code;
                                                        })()}
                                                        onValueChange={handleBarangayChange}
                                                        disabled={!cityCode}
                                                    >
                                                        <SelectTrigger className={input_class}>
                                                            <SelectValue placeholder={cityCode ? "Select Barangay" : "Select City first"} />
                                                        </SelectTrigger>
                                                        <SelectContent position="popper">
                                                            <SelectGroup>
                                                                {barangays.map((b) => (
                                                                    <SelectItem key={b.brgy_code} value={b.brgy_code}>
                                                                        {b.brgy_name}
                                                                    </SelectItem>
                                                                ))}
                                                                <SelectItem value="N/A">N/A</SelectItem>
                                                            </SelectGroup>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                {field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}
                                            </Field>
                                        )}
                                    </form.Field>
                                </FieldGroup>

                                <Separator />
                                <SectionTitle icon={BriefcaseBusiness} title="Employment Information" />
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                                    <TextField name="staffId" label="Employee ID" placeholder="26-0001" required icon={IdCardLanyard} validator={composeValidators(required("Employee ID"), maxLength("Employee ID", 50))} />
                                    <TextField name="tin" label="TIN" placeholder="123-456-789 or N/A" required icon={IdCardLanyard} transform={formatTIN} validator={composeValidators(required("TIN"), maxLength("TIN", 50))} />
                                    <SelectField name="fundSource" label="Fund Source" placeholder="Select Fund Source" options={FUND_SOURCE_OPTIONS} required />
                                </FieldGroup>
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                                    <TextField name="position" label="Position Designation" placeholder="Position Designation or N/A" required icon={BriefcaseBusiness} validator={composeValidators(required("Position Designation"), maxLength("Position Designation", 150))} />
                                    <SelectField name="natureOfAppointment" label="Nature of Appointment" placeholder="Select Nature" options={NATURE_OF_APPOINTMENT_OPTIONS} required />
                                    <SelectField name="hiringArrangement" label="Hiring Arrangement" placeholder="Select Arrangement" options={HIRING_ARRANGEMENT_OPTIONS} required />
                                </FieldGroup>
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
                                    <SelectField name="itemStatus" label="Status (ITEM)" placeholder="Select Status" options={ITEM_STATUS_OPTIONS} required />
                                    <TextField name="username" label="Username" placeholder="Juan.DelaCruz" required icon={UserStar} validator={composeValidators(required("Username"), maxLength("Username", 50))} />
                                </FieldGroup>

                                <Separator />
                                <SectionTitle icon={GraduationCap} title="Educational Background" />
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
                                    <TextField name="degreeFinished" label="Degree Finished" placeholder="Degree Finished or N/A" required icon={GraduationCap} transform={capitalizeWords} validator={composeValidators(required("Degree Finished"), maxLength("Degree Finished", 255))} />
                                    <TextField name="minor" label="Minor" placeholder="Minor or N/A" required icon={GraduationCap} transform={capitalizeWords} validator={composeValidators(required("Minor"), maxLength("Minor", 255))} />
                                </FieldGroup>
                                <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
                                    <TextField name="postGraduate" label="Post-Graduate" placeholder="Post-Graduate or N/A" required icon={GraduationCap} transform={capitalizeWords} validator={composeValidators(required("Post-Graduate"), maxLength("Post-Graduate", 255))} />
                                    <TextField name="prcSpecialization" label="PRC Specialization" placeholder="PRC Specialization or N/A" required icon={GraduationCap} transform={capitalizeWords} validator={composeValidators(required("PRC Specialization"), maxLength("PRC Specialization", 255))} />
                                </FieldGroup>
                            </FieldGroup>

                            <DialogFooter className="mt-4">
                                <DialogClose asChild>
                                    <Button type="button" variant="outline">Close</Button>
                                </DialogClose>
                                <form.Subscribe selector={(state) => [state.canSubmit]}>
                                    {([canSubmit]) => (
                                        <Button
                                            type="submit"
                                            variant="default"
                                            disabled={!canSubmit || createStaffMutation.isPending}
                                        >
                                            {createStaffMutation.isPending ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" /> Creating...
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="h-4 w-4 my-auto" />
                                                    Create Account
                                                </>
                                            )}
                                        </Button>
                                    )}
                                </form.Subscribe>
                            </DialogFooter>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default AddAccountForm;
