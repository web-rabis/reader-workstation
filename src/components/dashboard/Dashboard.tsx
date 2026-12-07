import {useCallback, useEffect, useMemo, useState} from "react";
import {CalendarRange} from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs.tsx";
import {useTranslation} from "@/contexts/LanguageContext.tsx";
import {dashboardService} from "@/services/dashboard-service.ts";
import {
    DailyCount,
    DashboardStatistics,
    GenderCount,
    HourCount,
    LibrarianAuditCounts,
    LibrarianVisitCounts,
    Period,
    ReaderPeriodStats,
    VisitPeriodStats,
} from "@/types/dashboard.ts";

const GENDER_COLORS = ["#2563eb", "#db2777", "#94a3b8"];
const AGE_COLOR = "#2563eb";

function StatCard({title, value, suffix}: { title: string; value: number; suffix?: string }) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}{suffix ? ` ${suffix}` : ""}</div>
            </CardContent>
        </Card>
    );
}

function GenderChart({data}: { data: GenderCount[] }) {
    return (
        <ResponsiveContainer width="100%" height={220}>
            <PieChart>
                <Pie data={data} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={(entry) => `${entry.name}: ${entry.count}`}>
                    {data.map((entry, index) => (
                        <Cell key={entry.id} fill={GENDER_COLORS[index % GENDER_COLORS.length]}/>
                    ))}
                </Pie>
                <Tooltip/>
            </PieChart>
        </ResponsiveContainer>
    );
}

function AgeChart({data}: { data: { bucket: string; count: number }[] }) {
    return (
        <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="bucket"/>
                <YAxis allowDecimals={false}/>
                <Tooltip/>
                <Bar dataKey="count" fill={AGE_COLOR}/>
            </BarChart>
        </ResponsiveContainer>
    );
}

function HourChart({data}: { data: HourCount[] }) {
    return (
        <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="hour"/>
                <YAxis allowDecimals={false}/>
                <Tooltip/>
                <Bar dataKey="count" fill={AGE_COLOR}/>
            </BarChart>
        </ResponsiveContainer>
    );
}

function TrendChart({data}: { data: DailyCount[] }) {
    return (
        <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="date"/>
                <YAxis allowDecimals={false}/>
                <Tooltip/>
                <Line type="monotone" dataKey="count" stroke={AGE_COLOR} dot={false}/>
            </LineChart>
        </ResponsiveContainer>
    );
}

function auditTotal(row: LibrarianAuditCounts): number {
    return row.created + row.approved + row.renewed + row.updated + row.rejected + row.deleted;
}

function TopLibrariansTable({rows, t}: { rows: LibrarianAuditCounts[]; t: (key: string) => string }) {
    const sorted = useMemo(() => [...rows].sort((a, b) => auditTotal(b) - auditTotal(a)), [rows]);
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 pr-2 font-medium">{t("librarianColumn")}</th>
                    <th className="py-2 px-2 font-medium">{t("auditCreated")}</th>
                    <th className="py-2 px-2 font-medium">{t("auditApproved")}</th>
                    <th className="py-2 px-2 font-medium">{t("auditRenewed")}</th>
                    <th className="py-2 px-2 font-medium">{t("auditUpdated")}</th>
                    <th className="py-2 px-2 font-medium">{t("auditRejected")}</th>
                    <th className="py-2 pl-2 font-medium">{t("auditDeleted")}</th>
                </tr>
                </thead>
                <tbody>
                {sorted.map((row) => (
                    <tr key={row.userId} className="border-b last:border-0">
                        <td className="py-2 pr-2">{row.name || t("unknownLibrarian")}</td>
                        <td className="py-2 px-2">{row.created}</td>
                        <td className="py-2 px-2">{row.approved}</td>
                        <td className="py-2 px-2">{row.renewed}</td>
                        <td className="py-2 px-2">{row.updated}</td>
                        <td className="py-2 px-2">{row.rejected}</td>
                        <td className="py-2 pl-2">{row.deleted}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}

function VisitTopLibrariansTable({rows, t}: { rows: LibrarianVisitCounts[]; t: (key: string) => string }) {
    const sorted = useMemo(() => [...rows].sort((a, b) => (b.checkedIn + b.checkedOut) - (a.checkedIn + a.checkedOut)), [rows]);
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 pr-2 font-medium">{t("librarianColumn")}</th>
                    <th className="py-2 px-2 font-medium">{t("checkedInColumn")}</th>
                    <th className="py-2 pl-2 font-medium">{t("checkedOutColumn")}</th>
                </tr>
                </thead>
                <tbody>
                {sorted.map((row) => (
                    <tr key={row.userId} className="border-b last:border-0">
                        <td className="py-2 pr-2">{row.name || t("unknownLibrarian")}</td>
                        <td className="py-2 px-2">{row.checkedIn}</td>
                        <td className="py-2 pl-2">{row.checkedOut}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}

function ReaderPeriodSection({stats, t}: { stats: ReaderPeriodStats; t: (key: string) => string }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatCard title={t("totalReaders")} value={stats.total}/>
                <StatCard title={t("onlineRegistrations")} value={stats.online}/>
                <StatCard title={t("addedByLibrarian")} value={stats.byLibrarian}/>
            </div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t("byGenderChart")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <GenderChart data={stats.byGender}/>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t("byAgeChart")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <AgeChart data={stats.byAge}/>
                    </CardContent>
                </Card>
            </div>
            <div>
                <h3 className="mb-3 text-base font-semibold">{t("auditSection")}</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <StatCard title={t("auditCreated")} value={stats.audit.created}/>
                    <StatCard title={t("auditApproved")} value={stats.audit.approved}/>
                    <StatCard title={t("auditRenewed")} value={stats.audit.renewed}/>
                    <StatCard title={t("auditUpdated")} value={stats.audit.updated}/>
                    <StatCard title={t("auditRejected")} value={stats.audit.rejected}/>
                    <StatCard title={t("auditDeleted")} value={stats.audit.deleted}/>
                </div>
                {stats.auditByUser?.length > 0 && (
                    <Card className="mt-3">
                        <CardHeader>
                            <CardTitle className="text-base">{t("topLibrarians")}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <TopLibrariansTable rows={stats.auditByUser} t={t}/>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}

function VisitPeriodSection({stats, period, t}: { stats: VisitPeriodStats; period: Period; t: (key: string) => string }) {
    // avgDurationMinutes/byHour - только для yesterday/week/month (решение
    // пользователя, 2026-12-15: "для сегодня не надо"), у today backend
    // всегда отдаёт 0/[] - скрываем эти карточки на вкладке "Сегодня"
    // вместо показа пустого/нулевого графика.
    const showFrozenOnly = period !== "today";
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatCard title={t("totalVisits")} value={stats.total}/>
                {showFrozenOnly && (
                    <StatCard title={t("avgDuration")} value={Math.round(stats.avgDurationMinutes)} suffix={t("minutesShort")}/>
                )}
            </div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t("byGenderChart")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <GenderChart data={stats.byGender}/>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t("byAgeChart")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <AgeChart data={stats.byAge}/>
                    </CardContent>
                </Card>
            </div>
            {showFrozenOnly && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t("peakHoursChart")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <HourChart data={stats.byHour}/>
                    </CardContent>
                </Card>
            )}
            {stats.byUser?.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t("topLibrarians")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <VisitTopLibrariansTable rows={stats.byUser} t={t}/>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

type Section = "readers" | "visits";

export function Dashboard() {
    const {t} = useTranslation();
    const [data, setData] = useState<DashboardStatistics | undefined>(undefined);
    const [period, setPeriod] = useState<Period>("today");
    const [section, setSection] = useState<Section>("readers");

    const load = useCallback(async () => {
        const response = await dashboardService.getStatistics();
        setData(response.data);
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    const readerStats = useMemo(() => data?.readers[period], [data, period]);
    const visitStats = useMemo(() => data?.visits[period], [data, period]);

    if (!readerStats || !visitStats) {
        return <div>{t("loading")}</div>;
    }

    return (
        <div className="space-y-6">
            <Tabs value={section} onValueChange={(value) => setSection(value as Section)}>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 p-2">
                    <TabsList>
                        <TabsTrigger value="readers">{t("readersSection")}</TabsTrigger>
                        <TabsTrigger value="visits">{t("visitsSection")}</TabsTrigger>
                    </TabsList>
                    <div className="flex items-center gap-2">
                        <CalendarRange className="h-4 w-4 text-muted-foreground"/>
                        <span className="text-sm text-muted-foreground">{t("periodLabel")}:</span>
                        <Select value={period} onValueChange={(value) => setPeriod(value as Period)}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="today">{t("today")}</SelectItem>
                                <SelectItem value="yesterday">{t("yesterday")}</SelectItem>
                                <SelectItem value="week">{t("week")}</SelectItem>
                                <SelectItem value="month">{t("month")}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <TabsContent value="readers">
                    <ReaderPeriodSection stats={readerStats} t={t}/>
                    <Card className="mt-3">
                        <CardHeader>
                            <CardTitle className="text-base">{t("dailyTrend")}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <TrendChart data={data.readers.daily}/>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="visits">
                    <VisitPeriodSection stats={visitStats} period={period} t={t}/>
                    <Card className="mt-3">
                        <CardHeader>
                            <CardTitle className="text-base">{t("dailyTrend")}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <TrendChart data={data.visits.daily}/>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
