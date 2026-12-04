import {ApiResponse, Dictionary} from "@/types/api.ts";
import apiClient from "@/services/api-client.ts";
import {DictionaryListResponse, TypeCard} from "@/types/dictionary.ts";


// Сортировка по name (order=1&orderBy=name) - для всех справочников,
// как в reader-registration/src/services/dictionary-service.ts (решение
// пользователя, 2026-12-01); бэкенд уже поддерживает эти query-параметры
// через rcmodel.PagingParseFromHttp (reader-client/model/paging.go).
const sortedByName = "order=1&orderBy=name";

export const adminDictionaryService = {
    getGenders: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/sex?${sortedByName}`);
    },
    getNationalities: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/nationality?${sortedByName}`);
    },

    // Citizenship (гражданство/страна) - отдельный справочник от
    // nationality (этнос), id=1 - Казахстан.
    getCitizenships: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/citizenship?${sortedByName}`);
    },

    getEducations: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/education?${sortedByName}`);
    },

    getSocialStatuses: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/social-status?${sortedByName}`);
    },

    getSpecializations: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/speciality?${sortedByName}`);
    },

    getInstitutes: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/institution?${sortedByName}`);
    },

    getFaculties: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/faculty?${sortedByName}`);
    },

    getAcademicDegrees: async (): Promise<ApiResponse<DictionaryListResponse<Dictionary>>> => {
        return await apiClient.get(`/v1/dictionary/academic-degree?${sortedByName}`);
    },
    // TypeCard - словарь без поля name (см. model/type_card.ts) - сортировка
    // по имени к нему не применима, как и в reader-registration/
    // dictionary-service.ts (там он вообще не запрашивается этим сервисом).
    getTypeCards: async (): Promise<ApiResponse<DictionaryListResponse<TypeCard>>> => {
        return await apiClient.get("/v1/dictionary/type-card");
    },
    getTypeCardPhoto: async (photoKey: string, width?: number, height?: number): Promise<string> => {
        const queryParams = new URLSearchParams()
        if (width !== undefined) queryParams.append('width', width.toString())
        if (height !== undefined) queryParams.append('height', height.toString())
        const response = await apiClient.get(`/v1/dictionary/type-card/photo/${photoKey}?${queryParams.toString()}`);
        return response.data; // строка base64
    },
};
