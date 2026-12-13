import api from "@/lib/axios";

export const GetDocumentRequests = async ({ page = 1, search = "", status = "All" } = {}) => {
    const response = await api.get("/admin/document-requests", {
        params: { page, search, status },
    });
    return response.data;
};

export const GetDocumentRequestMetrics = async () => {
    const response = await api.get("/admin/document-requests/metrics");
    return response.data;
};

export const GetDocumentRequest = async (id) => {
    const response = await api.get(`/admin/document-requests/${id}`);
    return response.data;
};

export const AcknowledgeDocumentRequest = async (id) => {
    const response = await api.post(`/admin/document-requests/${id}/acknowledge`);
    return response.data;
};

export const MarkDocumentRequestProcessing = async (id) => {
    const response = await api.post(`/admin/document-requests/${id}/processing`);
    return response.data;
};

export const FulfillDocumentRequest = async (id, file, adminMessage) => {
    const formData = new FormData();
    formData.append("file", file);
    if (adminMessage) formData.append("admin_message", adminMessage);
    const response = await api.post(`/admin/document-requests/${id}/fulfill`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
};

export const MarkDocumentRequestUnavailable = async (id, adminMessage) => {
    const response = await api.post(`/admin/document-requests/${id}/unavailable`, {
        admin_message: adminMessage,
    });
    return response.data;
};

export const CancelDocumentRequest = async (id) => {
    const response = await api.post(`/admin/document-requests/${id}/cancel`);
    return response.data;
};

export const DownloadDocumentRequest = async (id, fileName) => {
    const response = await api.get(`/admin/document-requests/${id}/download`, {
        responseType: "blob",
    });

    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName || "document";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const DownloadMultipleDocumentRequests = async (ids) => {
    const response = await api.post(
        "/admin/document-requests/download-multiple",
        { ids },
        { responseType: "blob" }
    );

    // Extract filename from Content-Disposition header if available
    let fileName = "fulfilled_document_requests.zip";
    const disposition = response.headers["content-disposition"];
    if (disposition && disposition.includes("filename=")) {
        const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (match && match[1]) {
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

// Admin notifications
export const GetAdminNotifications = async ({ page = 1, filter = "all" } = {}) => {
    const response = await api.get("/admin/notifications", { params: { page, filter } });
    return response.data;
};

export const GetAdminNotificationUnreadCount = async () => {
    const response = await api.get("/admin/notifications/unread-count");
    return response.data;
};

export const MarkAdminNotificationAsRead = async (id) => {
    const response = await api.post(`/admin/notifications/${id}/read`);
    return response.data;
};

export const MarkAllAdminNotificationsAsRead = async () => {
    const response = await api.post("/admin/notifications/mark-all-read");
    return response.data;
};
