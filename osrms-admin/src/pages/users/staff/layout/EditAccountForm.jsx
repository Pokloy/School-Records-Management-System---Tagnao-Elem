import { useState, useMemo, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Dialog,
    DialogClose,
    DialogContent,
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
    Send,
    IdCardLanyard,
    UserPen,
    UserStar,
    BriefcaseBusiness,
    GraduationCap,
    SquarePen,
    Loader2,
    MapPin,
} from "lucide-react";
import { input_class, icon_class } from "@/components/common/constant";
import { UpdateStaff } from "@/services/staffService";
import { capitalizeWords } from "@/lib/utils";
import {
    composeValidators,
    maxLength,
    nameField,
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
const SUFFIX_OPTIONS = ["N/A", "Jr.", "Sr.", "II", "III", "IV", "V"];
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

const SectionTitle = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2 pt-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <p className="text-sm font-semibold">{title}</p>
    </div>
);

const EditAccountForm = ({ staff, open: controlledOpen, onOpenChange, hideTrigger = false }) => {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;
    const [regionCode, setRegionCode] = useState("");
    const [provinceCode, setProvinceCode] = useState("");
    const [cityCode, setCityCode] = useState("");
    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: UpdateStaff,
        onSuccess: () => {
            toast.success("Staff account updated successfully.");
            setOpen(false);
            queryClient.invalidateQueries({ queryKey: ["staffs"] });
            queryClient.invalidateQueries({ queryKey: ["staff-metrics"] });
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
            toast.error(err.response?.data?.message || "Failed to update staff account.");
        },
    });

    const form = useForm({
        defaultValues: {
            firstName: staff.first_name ?? "",
            middleName: staff.middle_name === "N/A" ? "" : (staff.middle_name ?? ""),
            lastName: staff.last_name ?? "",
            suffix: staff.suffix === "none" || !staff.suffix ? "N/A" : staff.suffix,
            sex: staff.sex ?? "",
            religion: staff.religion ?? "",
            ethnicGroup: staff.ethnic_group ?? "",
            region: staff.region ?? "",
            province: staff.province ?? "",
            cityMunicipality: staff.city_municipality ?? "",
            barangay: staff.barangay ?? "",
            staffId: staff.staff_id ?? "",
            tin: staff.tin ?? "",
            fundSource: staff.fund_source ?? "",
            position: staff.position ?? "",
            natureOfAppointment: staff.nature_of_appointment ?? "",
            hiringArrangement: staff.hiring_arrangement ?? "",
            itemStatus: staff.item_status ?? "",
            degreeFinished: staff.degree_finished ?? "",
            minor: staff.minor ?? "",
            postGraduate: staff.post_graduate ?? "",
            prcSpecialization: staff.prc_specialization ?? "",
            username: staff.username ?? "",
        },
        onSubmit: async ({ value }) => {
            await updateMutation.mutateAsync({
                id: staff.id,
                ...value,
                middleName: value.middleName.trim() || null,
                suffix: value.suffix === "N/A" ? "none" : value.suffix,
            });
        },
    });

    const regions = useMemo(() => getRegions(), []);
    const provinces = useMemo(() => getProvincesByRegion(regionCode), [regionCode]);
    const cities = useMemo(() => getCitiesByProvince(provinceCode), [provinceCode]);
    const barangays = useMemo(() => getBarangaysByCity(cityCode), [cityCode]);

    useEffect(() => {
        if (!open) return;
        const region = regions.find((r) => r.region_name === (staff.region ?? ""));
        const rCode = staff.region === "N/A" ? "N/A" : region?.region_code ?? "";
        const provs = rCode && rCode !== "N/A" ? getProvincesByRegion(rCode) : [];
        const province = provs.find((p) => p.province_name === (staff.province ?? ""));
        const pCode = staff.province === "N/A" ? "N/A" : province?.province_code ?? "";
        const cits = pCode && pCode !== "N/A" ? getCitiesByProvince(pCode) : [];
        const city = cits.find((c) => c.city_name === (staff.city_municipality ?? ""));
        const cCode = staff.city_municipality === "N/A" ? "N/A" : city?.city_code ?? "";
        setRegionCode(rCode);
        setProvinceCode(pCode);
        setCityCode(cCode);
    }, [open, staff, regions]);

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
        <Dialog open={open} onOpenChange={setOpen}>
            {!hideTrigger && (
                <DialogTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <SquarePen />
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Edit Staff Account</DialogTitle>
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
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-4">
                            <TextField name="firstName" label="First Name" placeholder="Juan" required icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameField("First Name", { required: true }), maxLength("First Name", 100))} />
                            <TextField name="middleName" label="Middle Name" placeholder="Middle Name" icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameField("Middle Name"), maxLength("Middle Name", 100))} />
                            <TextField name="lastName" label="Last Name" placeholder="Dela Cruz" required icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameField("Last Name", { required: true }), maxLength("Last Name", 100))} />
                            <SelectField name="suffix" label="Suffix" placeholder="N/A" options={SUFFIX_OPTIONS} required icon={UserPen} />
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
                                        />
                                        {field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}
                                    </Field>
                                )}
                            </form.Field>
                            <TextField name="ethnicGroup" label="Ethnic Group" placeholder="Ethnic Group" required icon={UserPen} transform={capitalizeWords} validator={composeValidators(required("Ethnic Group"), maxLength("Ethnic Group", 150))} />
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
                                                        <SelectItem value="N/A">N/A</SelectItem>
                                                        {regions.map((r) => (
                                                            <SelectItem key={r.region_code} value={r.region_code}>
                                                                {r.region_name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>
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
                                                        <SelectItem value="N/A">N/A</SelectItem>
                                                        {provinces.map((p) => (
                                                            <SelectItem key={p.province_code} value={p.province_code}>
                                                                {p.province_name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>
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
                                                        <SelectItem value="N/A">N/A</SelectItem>
                                                        {cities.map((c) => (
                                                            <SelectItem key={c.city_code} value={c.city_code}>
                                                                {c.city_name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>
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
                                                value={(() => {
                                                    if (field.state.value === "N/A") return "N/A";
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
                                                        <SelectItem value="N/A">N/A</SelectItem>
                                                        {barangays.map((b) => (
                                                            <SelectItem key={b.brgy_code} value={b.brgy_code}>
                                                                {b.brgy_name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </Field>
                                )}
                            </form.Field>
                        </FieldGroup>

                        <Separator />
                        <SectionTitle icon={BriefcaseBusiness} title="Employment Information" />
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                            <TextField name="staffId" label="Employee ID" placeholder="26-0001" required icon={IdCardLanyard} validator={composeValidators(required("Employee ID"), maxLength("Employee ID", 50))} />
                            <TextField name="tin" label="TIN" placeholder="123-456-789" required icon={IdCardLanyard} transform={formatTIN} validator={composeValidators(required("TIN"), maxLength("TIN", 50))} />
                            <SelectField name="fundSource" label="Fund Source" placeholder="Select Fund Source" options={FUND_SOURCE_OPTIONS} required />
                        </FieldGroup>
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                            <TextField name="position" label="Position Designation" placeholder="Position Designation" required icon={BriefcaseBusiness} validator={composeValidators(required("Position Designation"), maxLength("Position Designation", 150))} />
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
                            <TextField name="degreeFinished" label="Degree Finished" placeholder="Degree Finished" required icon={GraduationCap} transform={capitalizeWords} validator={composeValidators(required("Degree Finished"), maxLength("Degree Finished", 255))} />
                            <TextField name="minor" label="Minor" placeholder="Minor" required icon={GraduationCap} transform={capitalizeWords} validator={composeValidators(required("Minor"), maxLength("Minor", 255))} />
                        </FieldGroup>
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
                            <TextField name="postGraduate" label="Post-Graduate" placeholder="Post-Graduate" required icon={GraduationCap} transform={capitalizeWords} validator={composeValidators(required("Post-Graduate"), maxLength("Post-Graduate", 255))} />
                            <TextField name="prcSpecialization" label="PRC Specialization" placeholder="PRC Specialization" required icon={GraduationCap} transform={capitalizeWords} validator={composeValidators(required("PRC Specialization"), maxLength("PRC Specialization", 255))} />
                        </FieldGroup>
                    </FieldGroup>

                    <DialogFooter className="mt-4">
                        <DialogClose asChild>
                            <Button type="button" variant="outline">Cancel</Button>
                        </DialogClose>
                        <form.Subscribe selector={(state) => [state.canSubmit]}>
                            {([canSubmit]) => (
                                <Button
                                    type="submit"
                                    variant="default"
                                    disabled={!canSubmit || updateMutation.isPending}
                                >
                                    {updateMutation.isPending ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-4 w-4 my-auto" />
                                            Save Changes
                                        </>
                                    )}
                                </Button>
                            )}
                        </form.Subscribe>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default EditAccountForm;
