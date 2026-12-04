import {ApiResponse} from "@/types/api.ts";
import {DashboardStatistics} from "@/types/dashboard.ts";
import apiClient from "@/services/api-client.ts";

export const dashboardService = {
    getStatistics: async (): Promise<ApiResponse<DashboardStatistics>> => {
        return await apiClient.get("/v1/dashboard/statistics");
    },
};
