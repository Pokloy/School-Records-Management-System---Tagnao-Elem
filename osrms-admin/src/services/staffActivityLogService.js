import api from "@/lib/axios";

export const GetStaffActivityLogs = async ({
    search = "",
    category = "All",
    status = "All",
    page = 1,
    per_page = 20,
} = {}) => {
    const response = await api.get("/staff/activity-logs", {
        params: { search, category, status, page, per_page },
    });
    return response.data;
};
