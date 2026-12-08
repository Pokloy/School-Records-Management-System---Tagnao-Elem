import api from "@/lib/axios";

export const GetTeacherActivityLogs = async ({
    search = "",
    category = "All",
    status = "All",
    page = 1,
    per_page = 20,
} = {}) => {
    const response = await api.get("/teacher/activity-logs", {
        params: { search, category, status, page, per_page },
    });
    return response.data;
};
