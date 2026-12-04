// Статистика для главного dashboard'а (решение пользователя, 2026-12-08).
// Три скользящих периода, оканчивающихся "сейчас" (см. комментарий у
// reader/internal/model/reader/statistics.go): yesterday = последние 24ч,
// week = последние 7д, month = последние 30д - не календарные периоды.

export interface GenderCount {
    id: number;
    name: string;
    count: number;
}
export interface AgeCount {
    bucket: string;
    count: number;
}
export interface ReaderPeriodStats {
    total: number;
    online: number;
    byLibrarian: number;
    byGender: GenderCount[];
    byAge: AgeCount[];
}
export interface VisitPeriodStats {
    total: number;
    byGender: GenderCount[];
    byAge: AgeCount[];
}
export interface DailyCount {
    date: string;
    count: number;
}
export interface ReaderStatistics {
    today: ReaderPeriodStats;
    yesterday: ReaderPeriodStats;
    week: ReaderPeriodStats;
    month: ReaderPeriodStats;
    overdue: number;
    expiringSoon: number;
    daily: DailyCount[];
}
export interface VisitStatistics {
    today: VisitPeriodStats;
    yesterday: VisitPeriodStats;
    week: VisitPeriodStats;
    month: VisitPeriodStats;
    daily: DailyCount[];
}
export interface DashboardStatistics {
    readers: ReaderStatistics;
    visits: VisitStatistics;
}
export type Period = "today" | "yesterday" | "week" | "month";
