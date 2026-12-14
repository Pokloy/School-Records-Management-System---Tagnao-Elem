import api from "@/lib/axios";

export const GetDocumentSubmissions = async ({ page = 1, search = "", status = "All", documentCode = "" } = {}) => {
    const params = { page, search, status };
    if (documentCode) {
        params.document_code = documentCode;
    }
    const response = await api.get("/admin/document-submissions", {
        params,
    });
    return response.data;
};

/**
 * Fetch approved document submissions for a specific form category (e.g. SF1).
 */
export const GetApprovedDocumentsByForm = async ({ formCode, page = 1, search = "" } = {}) => {
    return GetDocumentSubmissions({
        page,
        search,
        status: "Approved",
        documentCode: formCode,
    });
};

export const GetDocumentSubmissionMetrics = async () => {
    const response = await api.get("/admin/document-submissions/metrics");
    return response.data;
};

export const GetDocumentSubmission = async (id) => {
    const response = await api.get(`/admin/document-submissions/${id}`);
    return response.data;
};

export const MarkDocumentSubmissionUnderReview = async (id) => {
    const response = await api.post(`/admin/document-submissions/${id}/mark-under-review`);
    return response.data;
};

export const ApproveDocumentSubmission = async (id) => {
    const response = await api.post(`/admin/document-submissions/${id}/approve`);
    return response.data;
};

export const RequestRevision = async (id, revisionNote) => {
    const response = await api.post(`/admin/document-submissions/${id}/request-revision`, {
        revisionNote,
    });
    return response.data;
};

export const DownloadDocumentSubmission = async (id, onDownloadProgress) => {
    return api.get(`/admin/document-submissions/${id}/download`, {
        responseType: "blob",
        onDownloadProgress,
    });
};

export const DownloadMultipleDocumentSubmissions = async (ids) => {
    const response = await api.post(
        "/admin/document-submissions/download-multiple",
        { ids },
        { responseType: "blob" }
    );

    let fileName = "document_submissions.zip";
    const disposition = response.headers["content-disposition"];
    if (disposition && disposition.includes("filename=")) {
        const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (match?.[1]) {
            fileName = match[1].replace(/['"]/g, "");
        }
    }

    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};