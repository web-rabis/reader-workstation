// Статистика для главного dashboard'а (решение пользователя, 2026-12-08,
// уточнено 2026-12-15 несколько раз - см. комментарий у
// reader/internal/model/reader/statistics.go). today - текущие
// календарные сутки (по времени Казахстана), yesterday/week/month - ПОЛНЫЕ
// завершённые календарные периоды, заканчивающиеся в начале сегодняшних
// суток (не включают сегодня).

export interface GenderCount {
    id: number;
    name: string;
    count: number;
}
export interface AgeCount {
    bucket: string;
    count: number;
}
export interface HourCount {
    hour: number;
    count: number;
}
export interface AuditActionCounts {
    created: number;
    approved: number;
    renewed: number;
    updated: number;
    rejected: number;
    deleted: number;
}
export interface LibrarianAuditCounts extends AuditActionCounts {
    userId: number;
    name: string;
}
export interface ReaderPeriodStats {
    total: number;
    online: number;
    byLibrarian: number;
    byGender: GenderCount[];
    byAge: AgeCount[];
    audit: AuditActionCounts;
    auditByUser: LibrarianAuditCounts[];
}
export interface LibrarianVisitCounts {
    userId: number;
    name: string;
    checkedIn: number;
    checkedOut: number;
}
export interface VisitPeriodStats {
    total: number;
    byGender: GenderCount[];
    byAge: AgeCount[];
    // avgDurationMinutes/byHour - только у yesterday/week/month, у today
    // всегда 0/[] (решение пользователя, 2026-12-15: "для сегодня не
    // надо").
    avgDurationMinutes: number;
    byHour: HourCount[];
    byUser: LibrarianVisitCounts[];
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
