import api from "@/lib/axios";

export const CreateTeacher = async (payload) => {
    const response = await api.post("/admin/teachers", payload);
    return response.data;
};

export const GetTeachers = async ({ page = 1, search = "", trashed = false } = {}) => {
    const response = await api.get("/admin/teachers", {
        params: { page, search, trashed: trashed ? 1 : 0 },
    });
    return response.data;
};

export const GetTeacherMetrics = async () => {
    const response = await api.get("/admin/teachers/metrics");
    return response.data;
};

export const GetTeacher = async (id) => {
    const response = await api.get(`/admin/teachers/${id}`);
    return response.data;
};

export const UpdateTeacher = async ({ id, ...payload }) => {
    const response = await api.put(`/admin/teachers/${id}`, payload);
    return response.data;
};

export const ToggleTeacherStatus = async (id) => {
    const response = await api.patch(`/admin/teachers/${id}/toggle-status`);
    return response.data;
};

export const DeleteTeacher = async (id) => {
    const response = await api.delete(`/admin/teachers/${id}`);
    return response.data;
};

export const RestoreTeacher = async (id) => {
    const response = await api.post(`/admin/teachers/${id}/restore`);
    return response.data;
};

export const RegenerateTeacherRecoveryCodes = async (id) => {
    const response = await api.post(`/admin/teachers/${id}/recovery-codes/regenerate`);
    return response.data;
};
