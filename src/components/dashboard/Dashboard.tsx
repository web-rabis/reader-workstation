import {useCallback, useEffect, useMemo, useState} from "react";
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
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs.tsx";
import {useTranslation} from "@/contexts/LanguageContext.tsx";
import {dashboardService} from "@/services/dashboard-service.ts";
import {DailyCount, DashboardStatistics, GenderCount, HourCount, Period, ReaderPeriodStats, VisitPeriodStats} from "@/types/dashboard.ts";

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
        </div>
    );
}

export function Dashboard() {
    const {t} = useTranslation();
    const [data, setData] = useState<DashboardStatistics | undefined>(undefined);
    const [period, setPeriod] = useState<Period>("today");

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
            <Tabs value={period} onValueChange={(value) => setPeriod(value as Period)}>
                <TabsList>
                    <TabsTrigger value="today">{t("today")}</TabsTrigger>
                    <TabsTrigger value="yesterday">{t("yesterday")}</TabsTrigger>
                    <TabsTrigger value="week">{t("week")}</TabsTrigger>
                    <TabsTrigger value="month">{t("month")}</TabsTrigger>
                </TabsList>
            </Tabs>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <StatCard title={t("overdueReaders")} value={data.readers.overdue}/>
                <StatCard title={t("expiringSoonReaders")} value={data.readers.expiringSoon}/>
            </div>

            <div>
                <h2 className="mb-3 text-lg font-semibold">{t("readersSection")}</h2>
                <ReaderPeriodSection stats={readerStats} t={t}/>
                <Card className="mt-3">
                    <CardHeader>
                        <CardTitle className="text-base">{t("dailyTrend")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <TrendChart data={data.readers.daily}/>
                    </CardContent>
                </Card>
            </div>

            <div>
                <h2 className="mb-3 text-lg font-semibold">{t("visitsSection")}</h2>
                <VisitPeriodSection stats={visitStats} period={period} t={t}/>
                <Card className="mt-3">
                    <CardHeader>
                        <CardTitle className="text-base">{t("dailyTrend")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <TrendChart data={data.visits.daily}/>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
