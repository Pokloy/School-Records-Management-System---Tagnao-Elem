import { useState, useMemo, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel, FieldDescription } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, IdCardLanyard, UserPen, UserStar, BriefcaseBusiness, GraduationCap, SquarePen, Loader2, MapPin, Phone } from "lucide-react";
import { input_class, icon_class } from "@/components/common/constant";
import { UpdateTeacher } from "@/services/teacherService";
import { capitalizeWords } from "@/lib/utils";
import {
    composeValidators,
    maxLength,
    nameField,
    required,
    validateOnChangeAndSubmit,
} from "@/lib/validation";
import ReligionInput from "@/components/common/ReligionInput";
import { getRegions, getProvincesByRegion, getCitiesByProvince, getBarangaysByCity, getRegionName, getProvinceName, getCityName, getBarangayName } from "@/data/ph-address";

const formatTIN = (value) => {
    if (value.trim().toUpperCase() === "N/A") return "N/A";
    const digits = value.replace(/\D/g, "").slice(0, 9);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
};
const SEX_OPTIONS = ["Male", "Female", "N/A"];
const FUND_SOURCE_OPTIONS = ["DepEd", "LGU", "National Fund", "School MOOE", "PTA", "Other", "N/A"];
const NATURE_OF_APPOINTMENT_OPTIONS = ["Original", "Promotion", "Reemployment", "Reinstatement", "Transfer", "Demotion", "Reclassification", "N/A"];
const HIRING_ARRANGEMENT_OPTIONS = ["Permanent", "Temporary", "Casual", "Contractual", "Substitute", "Job Order", "Contract of Service", "N/A"];
const ITEM_STATUS_OPTIONS = ["Item", "Non-Item", "N/A"];
const POSITIONS = ["Teacher I","Teacher II","Teacher III","Teacher IV","Teacher V","Teacher VI","Teacher VII","Master Teacher I","Master Teacher II","Master Teacher III","Master Teacher IV","Master Teacher V"];
const CLASS_ADVISORIES = ["Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6","N/A"];

const SectionTitle = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2 pt-2"><Icon className="h-4 w-4 text-muted-foreground" /><p className="text-sm font-semibold">{title}</p></div>
);

const EditAccountForm = ({ teacher, open: controlledOpen, onOpenChange, hideTrigger = false }) => {
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onOpenChange ?? setInternalOpen;
    const [regionCode, setRegionCode] = useState("");
    const [provinceCode, setProvinceCode] = useState("");
    const [cityCode, setCityCode] = useState("");
    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: UpdateTeacher,
        onSuccess: () => {
            toast.success("Teacher account updated successfully.");
            setOpen(false);
            queryClient.invalidateQueries({ queryKey: ["teachers"] });
            queryClient.invalidateQueries({ queryKey: ["teacher-metrics"] });
        },
        onError: (err) => {
            if (err.response?.status === 422 && err.response.data?.errors) {
                const errors = err.response.data.errors;
                Object.entries(errors).forEach(([key, messages]) => {
                    form.setFieldMeta(key, (meta) => ({ ...meta, errorMap: { onSubmit: messages[0] } }));
                });
                const firstError = Object.values(errors).flat()[0];
                if (firstError) toast.error(firstError);
                return;
            }
            toast.error(err.response?.data?.message || "Failed to update teacher account.");
        },
    });

    const form = useForm({
        defaultValues: {
            firstName: teacher.first_name ?? "",
            middleName: teacher.middle_name === "N/A" ? "" : (teacher.middle_name ?? ""),
            lastName: teacher.last_name ?? "",
            sex: teacher.sex ?? "", religion: teacher.religion ?? "", ethnicGroup: teacher.ethnic_group ?? "",
            region: teacher.region ?? "", province: teacher.province ?? "", cityMunicipality: teacher.city_municipality ?? "", barangay: teacher.barangay ?? "", contactNumber: teacher.contact_number ?? "",
            teacherId: teacher.teacher_id ?? "", tin: teacher.tin ?? "", fundSource: teacher.fund_source ?? "", position: teacher.position ?? "",
            natureOfAppointment: teacher.nature_of_appointment ?? "", hiringArrangement: teacher.hiring_arrangement ?? "", itemStatus: teacher.item_status ?? "", classAdvisory: teacher.class_advisory ?? "",
            degreeFinished: teacher.degree_finished ?? "", minor: teacher.minor ?? "", postGraduate: teacher.post_graduate ?? "", prcSpecialization: teacher.prc_specialization ?? "",
            username: teacher.username ?? "", suffix: teacher.suffix === "none" || !teacher.suffix ? "N/A" : teacher.suffix,
        },
        onSubmit: async ({ value }) => {
            await updateMutation.mutateAsync({
                id: teacher.id,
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
        const region = regions.find((r) => r.region_name === (teacher.region ?? ""));
        const rCode = teacher.region === "N/A" ? "N/A" : region?.region_code ?? "";
        const provs = rCode && rCode !== "N/A" ? getProvincesByRegion(rCode) : [];
        const province = provs.find((p) => p.province_name === (teacher.province ?? ""));
        const pCode = teacher.province === "N/A" ? "N/A" : province?.province_code ?? "";
        const cits = pCode && pCode !== "N/A" ? getCitiesByProvince(pCode) : [];
        const city = cits.find((c) => c.city_name === (teacher.city_municipality ?? ""));
        setRegionCode(rCode); setProvinceCode(pCode); setCityCode(teacher.city_municipality === "N/A" ? "N/A" : city?.city_code ?? "");
    }, [open, teacher, regions]);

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
                    <Field><FieldLabel>{label}</FieldLabel><InputGroup><InputGroupInput placeholder={placeholder} value={field.state.value} onChange={(e) => field.handleChange(transform ? transform(e.target.value) : e.target.value)} onBlur={field.handleBlur} /><InputGroupAddon><Icon /></InputGroupAddon></InputGroup>
                    {field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}</Field>
                )}
            </form.Field>
        );
    };
    const SelectField = ({ name, label, placeholder, options, required: isRequired, icon: Icon = BriefcaseBusiness }) => (
        <form.Field name={name} validators={isRequired ? validateOnChangeAndSubmit(required(label)) : undefined}>
            {(field) => (
                <Field><FieldLabel>{label}</FieldLabel><div className="relative"><div className={icon_class}><Icon className="w-4.5 h-4.5" /></div>
                <Select value={field.state.value} onValueChange={field.handleChange}><SelectTrigger className={input_class}><SelectValue placeholder={placeholder} /></SelectTrigger><SelectContent position="popper"><SelectGroup>{options.map((opt) => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectGroup></SelectContent></Select></div>
                {field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}</Field>
            )}
        </form.Field>
    );

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {!hideTrigger && (
                <DialogTrigger asChild><Button variant="ghost" size="icon"><SquarePen /></Button></DialogTrigger>
            )}
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader><DialogTitle>Edit Teacher Account</DialogTitle></DialogHeader>
                <Separator />
                <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit(); }}>
                    <FieldGroup>
                        <SectionTitle icon={UserPen} title="Personal Information" />
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-4">
                            <TextField name="firstName" label="First Name" placeholder="Juan" required icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameField("First Name", { required: true }), maxLength("First Name", 100))} />
                            <TextField name="middleName" label="Middle Name" placeholder="Middle Name" icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameField("Middle Name"), maxLength("Middle Name", 100))} />
                            <TextField name="lastName" label="Last Name" placeholder="Dela Cruz" required icon={UserPen} transform={capitalizeWords} validator={composeValidators(nameField("Last Name", { required: true }), maxLength("Last Name", 100))} />
                            <SelectField name="suffix" label="Suffix" placeholder="N/A" options={["N/A","Jr.","Sr.","II","III","IV","V"]} required icon={UserPen} />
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
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                            <form.Field name="contactNumber" validators={validateOnChangeAndSubmit(composeValidators(
                                required("Contact number"),
                                maxLength("Contact number", 20),
                                ({ value }) => {
                                    if (!/^[\d\s+\-()]+$/.test(value)) return "Contact number may only contain digits, spaces, +, -, and parentheses";
                                    if (value.replace(/\D/g, "").length !== 11) return "Contact number must be exactly 11 digits";
                                    return undefined;
                                },
                            ))}>{(field) => (<Field><FieldLabel>Contact Number</FieldLabel><InputGroup><InputGroupInput placeholder="09XXXXXXXXX" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} /><InputGroupAddon><Phone /></InputGroupAddon></InputGroup>{field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}</Field>)}</form.Field>
                        </FieldGroup>

                        <Separator />
                        <SectionTitle icon={MapPin} title="Address" />
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
                            <form.Field name="region" validators={validateOnChangeAndSubmit(required("Region"))}>{(field) => (<Field><FieldLabel>Region</FieldLabel><div className="relative"><div className={icon_class}><MapPin className="w-4.5 h-4.5" /></div><Select value={regionCode || undefined} onValueChange={handleRegionChange}><SelectTrigger className={input_class}><SelectValue placeholder="Select Region" /></SelectTrigger><SelectContent position="popper"><SelectGroup><SelectItem value="N/A">N/A</SelectItem>{regions.map((r) => <SelectItem key={r.region_code} value={r.region_code}>{r.region_name}</SelectItem>)}</SelectGroup></SelectContent></Select></div>{field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}</Field>)}</form.Field>
                            <form.Field name="province" validators={validateOnChangeAndSubmit(required("Province / District"))}>{(field) => (<Field><FieldLabel>Province / District</FieldLabel><div className="relative"><div className={icon_class}><MapPin className="w-4.5 h-4.5" /></div><Select value={provinceCode || undefined} onValueChange={handleProvinceChange} disabled={!regionCode}><SelectTrigger className={input_class}><SelectValue placeholder={regionCode ? "Select Province / District" : "Select Region first"} /></SelectTrigger><SelectContent position="popper"><SelectGroup><SelectItem value="N/A">N/A</SelectItem>{provinces.map((p) => <SelectItem key={p.province_code} value={p.province_code}>{p.province_name}</SelectItem>)}</SelectGroup></SelectContent></Select></div>{field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}</Field>)}</form.Field>
                        </FieldGroup>
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-2">
                            <form.Field name="cityMunicipality" validators={validateOnChangeAndSubmit(required("City / Municipality"))}>{(field) => (<Field><FieldLabel>City / Municipality</FieldLabel><div className="relative"><div className={icon_class}><MapPin className="w-4.5 h-4.5" /></div><Select value={cityCode || undefined} onValueChange={handleCityChange} disabled={!provinceCode}><SelectTrigger className={input_class}><SelectValue placeholder={provinceCode ? "Select City / Municipality" : "Select Province first"} /></SelectTrigger><SelectContent position="popper"><SelectGroup><SelectItem value="N/A">N/A</SelectItem>{cities.map((c) => <SelectItem key={c.city_code} value={c.city_code}>{c.city_name}</SelectItem>)}</SelectGroup></SelectContent></Select></div>{field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}</Field>)}</form.Field>
                            <form.Field name="barangay" validators={validateOnChangeAndSubmit(required("Barangay"))}>{(field) => (<Field><FieldLabel>Barangay</FieldLabel><div className="relative"><div className={icon_class}><MapPin className="w-4.5 h-4.5" /></div><Select value={field.state.value === "N/A" ? "N/A" : barangays.find((b) => b.brgy_name === field.state.value)?.brgy_code || undefined} onValueChange={handleBarangayChange} disabled={!cityCode}><SelectTrigger className={input_class}><SelectValue placeholder={cityCode ? "Select Barangay" : "Select City first"} /></SelectTrigger><SelectContent position="popper"><SelectGroup><SelectItem value="N/A">N/A</SelectItem>{barangays.map((b) => <SelectItem key={b.brgy_code} value={b.brgy_code}>{b.brgy_name}</SelectItem>)}</SelectGroup></SelectContent></Select></div>{field.state.meta.errors?.length > 0 && <FieldDescription className="text-destructive">{field.state.meta.errors[0]}</FieldDescription>}</Field>)}</form.Field>
                        </FieldGroup>

                        <Separator />
                        <SectionTitle icon={BriefcaseBusiness} title="Employment Information" />
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                            <TextField name="teacherId" label="Employee ID" placeholder="26-0001" required icon={IdCardLanyard} validator={composeValidators(required("Employee ID"), maxLength("Employee ID", 50))} />
                            <TextField name="tin" label="TIN" placeholder="123-456-789" required icon={IdCardLanyard} transform={formatTIN} validator={composeValidators(required("TIN"), maxLength("TIN", 50))} />
                            <SelectField name="fundSource" label="Fund Source" placeholder="Select Fund Source" options={FUND_SOURCE_OPTIONS} required />
                        </FieldGroup>
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                            <SelectField name="position" label="Position Designation" placeholder="Select Position" options={POSITIONS} required icon={BriefcaseBusiness} />
                            <SelectField name="natureOfAppointment" label="Nature of Appointment" placeholder="Select Nature" options={NATURE_OF_APPOINTMENT_OPTIONS} required />
                            <SelectField name="hiringArrangement" label="Hiring Arrangement" placeholder="Select Arrangement" options={HIRING_ARRANGEMENT_OPTIONS} required />
                        </FieldGroup>
                        <FieldGroup className="grid grid-cols-1 md:grid-cols-3">
                            <SelectField name="itemStatus" label="Status (ITEM)" placeholder="Select Status" options={ITEM_STATUS_OPTIONS} required />
                            <SelectField name="classAdvisory" label="Class Advisory" placeholder="Select Class Advisory" options={CLASS_ADVISORIES} required icon={GraduationCap} />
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
                        <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                        <form.Subscribe selector={(state) => [state.canSubmit]}>
                            {([canSubmit]) => (
                                <Button type="submit" variant="default" disabled={!canSubmit || updateMutation.isPending}>
                                    {updateMutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><Send className="h-4 w-4 my-auto" /> Save Changes</>}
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
