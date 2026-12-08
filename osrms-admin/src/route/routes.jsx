import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "@/App";
import Login from "@/pages/auth/Login";
import ActivateStaffAccount from "@/pages/auth/ActivateStaffAccount";
import AuthProtector from "./protector/AuthProtector";
import Sidebar from "@/layouts/sidebar/Sidebar";

// ── Lazy-loaded page components ───────────────────────────────────────────────
// Each route is split into its own chunk, so the browser only downloads the
// code for pages the user actually visits.
const Dashboard         = lazy(() => import("@/pages/dashboard/Dashboard"));
const TeacherAccount    = lazy(() => import("@/pages/users/teachers/TeacherAccount"));
const StaffAccount      = lazy(() => import("@/pages/users/staff/StaffAccount"));
const StaffProfile      = lazy(() => import("@/pages/profile/StaffProfile"));
const Forms             = lazy(() => import("@/pages/forms/Forms"));
const SF1               = lazy(() => import("@/pages/forms/school-forms/layouts/sf1/SF1"));
const SF2               = lazy(() => import("@/pages/forms/school-forms/layouts/sf2/SF2"));
const SF3               = lazy(() => import("@/pages/forms/school-forms/layouts/sf3/SF3"));
const SF4               = lazy(() => import("@/pages/forms/school-forms/layouts/sf4/SF4"));
const SF5               = lazy(() => import("@/pages/forms/school-forms/layouts/sf5/SF5"));
const SF6               = lazy(() => import("@/pages/forms/school-forms/layouts/sf6/SF6"));
const SF7               = lazy(() => import("@/pages/forms/school-forms/layouts/sf7/SF7"));
const SF8               = lazy(() => import("@/pages/forms/school-forms/layouts/sf8/SF8"));
const SF9               = lazy(() => import("@/pages/forms/school-forms/layouts/sf9/SF9"));
const SF10              = lazy(() => import("@/pages/forms/school-forms/layouts/sf10/SF10"));
const AdminDTR          = lazy(() => import("@/pages/forms/administrative-forms/layout/dtr/dtr"));
const AdminACR          = lazy(() => import("@/pages/forms/administrative-forms/layout/acr/acr"));
const AdminDPDS         = lazy(() => import("@/pages/forms/administrative-forms/layout/dpds/dpds"));
const AdminTO           = lazy(() => import("@/pages/forms/administrative-forms/layout/to/to"));
const AdminLF           = lazy(() => import("@/pages/forms/administrative-forms/layout/lf/lf"));
const AdminSO           = lazy(() => import("@/pages/forms/administrative-forms/layout/so/so"));
const AdminSNSED        = lazy(() => import("@/pages/forms/administrative-forms/layout/snsed/snsed"));
const AdminTransmittal  = lazy(() => import("@/pages/forms/administrative-forms/layout/transmittal/transmittal"));
const AdminSBFP         = lazy(() => import("@/pages/forms/administrative-forms/layout/sbfp/sbfp"));
const DynamicFormPage   = lazy(() => import("@/pages/forms/DynamicFormPage"));
const SubmissionRequests = lazy(() => import("@/pages/submission/submission-request/SubmissionRequest"));
const AddRequestForm    = lazy(() => import("@/pages/submission/submission-request/layout/AddRequestForm"));
const SubmissionApprovals = lazy(() => import("@/pages/submission/submission-approval/SubmissionApproval"));
const Notifications     = lazy(() => import("@/pages/notifications/Notifications"));
const AuditLogs         = lazy(() => import("@/pages/audit-logs/AuditLogs"));
const StaffActivityLogs = lazy(() => import("@/pages/activity-logs/StaffActivityLogs"));
const Draft             = lazy(() => import("@/pages/draft/Draft"));
const DocumentRequests  = lazy(() => import("@/pages/document-requests/DocumentRequests"));
const Reports           = lazy(() => import("@/pages/reports/Reports"));

// ── Fallback shown while a lazy chunk is loading ──────────────────────────────
const PageLoader = () => (
    <div className="flex h-64 items-center justify-center text-muted-foreground text-sm">
        Loading…
    </div>
);

const withSuspense = (element) => (
    <Suspense fallback={<PageLoader />}>{element}</Suspense>
);

const StaffActivityLogsRoute = () => {
    if (localStorage.getItem("auth_role") !== "staff") {
        return <Navigate to="/dashboard" replace />;
    }

    return withSuspense(<StaffActivityLogs />);
};

export const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: <Login />
            },
            {
                path: "activate-staff-account",
                element: <ActivateStaffAccount />
            },
        ],
    },
    {
        element: <AuthProtector />,
        children: [
            {
                element: <Sidebar />,
                children: [
                    { path: "dashboard",        element: withSuspense(<Dashboard />),        handle: { crumb: () => "Dashboard" } },
                    { path: "teacher-account",  element: withSuspense(<TeacherAccount />),   handle: { crumb: () => "Teacher Account" } },
                    { path: "staff-account",    element: withSuspense(<StaffAccount />),     handle: { crumb: () => "Staff Account" } },
                    { path: "profile",          element: withSuspense(<StaffProfile />),     handle: { crumb: () => "My Profile" } },
                    { path: "forms",            element: withSuspense(<Forms />),            handle: { crumb: () => "School Forms" } },
                    { path: "school-forms/sf1",  element: withSuspense(<SF1 />),  handle: { crumb: () => "School Register" } },
                    { path: "school-forms/sf2",  element: withSuspense(<SF2 />),  handle: { crumb: () => "SF2 – Daily Attendance" } },
                    { path: "school-forms/sf3",  element: withSuspense(<SF3 />),  handle: { crumb: () => "SF3 – Books Issued" } },
                    { path: "school-forms/sf4",  element: withSuspense(<SF4 />),  handle: { crumb: () => "SF4 – Monthly Movement" } },
                    { path: "school-forms/sf5",  element: withSuspense(<SF5 />),  handle: { crumb: () => "SF5 – Promotion Report" } },
                    { path: "school-forms/sf6",  element: withSuspense(<SF6 />),  handle: { crumb: () => "SF6 – Summarized Promotion" } },
                    { path: "school-forms/sf7",  element: withSuspense(<SF7 />),  handle: { crumb: () => "SF7 – School Personnel" } },
                    { path: "school-forms/sf8",  element: withSuspense(<SF8 />),  handle: { crumb: () => "SF8 – Health Profile" } },
                    { path: "school-forms/sf9",  element: withSuspense(<SF9 />),  handle: { crumb: () => "SF9 – Progress Report Card" } },
                    { path: "school-forms/sf10", element: withSuspense(<SF10 />), handle: { crumb: () => "SF10 – Academic Record" } },
                    { path: "admin-forms/dtr",        element: withSuspense(<AdminDTR />),         handle: { crumb: () => "Biometrics and DTR" } },
                    { path: "admin-forms/acr",        element: withSuspense(<AdminACR />),         handle: { crumb: () => "Activity Completion Report" } },
                    { path: "admin-forms/dpds",       element: withSuspense(<AdminDPDS />),        handle: { crumb: () => "DPDS" } },
                    { path: "admin-forms/to",         element: withSuspense(<AdminTO />),          handle: { crumb: () => "Travel Order" } },
                    { path: "admin-forms/lf",         element: withSuspense(<AdminLF />),          handle: { crumb: () => "Leave Form" } },
                    { path: "admin-forms/so",         element: withSuspense(<AdminSO />),          handle: { crumb: () => "Special Order" } },
                    { path: "admin-forms/snsed",      element: withSuspense(<AdminSNSED />),       handle: { crumb: () => "NSED" } },
                    { path: "admin-forms/transmittal",element: withSuspense(<AdminTransmittal />), handle: { crumb: () => "Transmittal" } },
                    { path: "admin-forms/sbfp",       element: withSuspense(<AdminSBFP />),        handle: { crumb: () => "SBFP – School-Based Feeding Program" } },
                    { path: "school-forms/:formCode", element: withSuspense(<DynamicFormPage category="school_forms" />), handle: { crumb: () => "Form" } },
                    { path: "admin-forms/:formCode",  element: withSuspense(<DynamicFormPage category="admin_forms" />),  handle: { crumb: () => "Form" } },
                    { path: "submission-requests", element: withSuspense(<SubmissionRequests />), handle: { crumb: () => "Submission Requests" } },
                    {
                        path: "submission-requests/create",
                        element: withSuspense(<AddRequestForm />),
                        handle: {
                            crumb: () => "Create Request",
                            parentCrumb: {
                                label: "Submission Requests",
                                href: "/submission-requests",
                            },
                        },
                    },
                    { path: "submission-approvals", element: withSuspense(<SubmissionApprovals />), handle: { crumb: () => "Submission Approvals" } },
                    { path: "document-requests",    element: withSuspense(<DocumentRequests />),    handle: { crumb: () => "Document Requests" } },
                    { path: "drafts",               element: withSuspense(<Draft />),               handle: { crumb: () => "Drafts" } },
                    { path: "notifications",        element: withSuspense(<Notifications />),       handle: { crumb: () => "Notifications" } },
                    { path: "reports",              element: withSuspense(<Reports />),             handle: { crumb: () => "Reports & Analytics" } },
                    { path: "audit-logs",           element: withSuspense(<AuditLogs />),           handle: { crumb: () => "Audit Logs" } },
                    { path: "staff-activity-logs",  element: <StaffActivityLogsRoute />,             handle: { crumb: () => "Activity Logs" } },
                ],
            },
        ],
    },
]);
