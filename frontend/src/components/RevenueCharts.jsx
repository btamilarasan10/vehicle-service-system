import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Cell,
} from "recharts";

const currency = (value) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const fallbackCharts = (payments = []) => {
    const now = new Date();

    const daily = Array.from({ length: 7 }).map((_, index) => {
        const date = new Date(now);
        date.setDate(now.getDate() - (6 - index));
        const label = date.toLocaleDateString("en-US", { weekday: "short" });

        const revenue = payments
            .filter(
                (item) =>
                    new Date(item.paidAt || item.created_at || Date.now()).toDateString() ===
                    date.toDateString()
            )
            .reduce((sum, item) => sum + Number(item.amount || item.total || 0), 0);

        return { name: label, revenue };
    });

    const monthly = Array.from({ length: 6 }).map((_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
        const label = date.toLocaleDateString("en-US", { month: "short" });

        const revenue = payments
            .filter((item) => {
                const paidAt = new Date(item.paidAt || item.created_at || Date.now());
                return (
                    paidAt.getMonth() === date.getMonth() &&
                    paidAt.getFullYear() === date.getFullYear()
                );
            })
            .reduce((sum, item) => sum + Number(item.amount || item.total || 0), 0);

        return { name: label, revenue };
    });

    const yearly = Array.from({ length: 5 }).map((_, index) => {
        const year = now.getFullYear() - (4 - index);

        const revenue = payments
            .filter(
                (item) =>
                    new Date(item.paidAt || item.created_at || Date.now()).getFullYear() === year
            )
            .reduce((sum, item) => sum + Number(item.amount || item.total || 0), 0);

        return { name: String(year), revenue };
    });

    return { daily, monthly, yearly };
};

const maxRevenuePoint = (items = []) =>
    items.reduce((max, item) => (item.revenue > max ? item.revenue : max), 0);

const DashboardTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;

    return (
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                {label}
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-900">
                Revenue: {currency(payload[0].value)}
            </p>
        </div>
    );
};

const StatCard = ({ label, value, note, dark = false }) => (
    <div
        className={
            dark
                ? "rounded-[28px] border border-white/10 bg-white/10 p-5 text-white backdrop-blur-sm"
                : "rounded-[28px] border border-slate-200 bg-white p-5 text-slate-900 shadow-sm"
        }
    >
        <p
            className={
                dark
                    ? "text-xs font-semibold uppercase tracking-[0.25em] text-slate-300"
                    : "text-xs font-semibold uppercase tracking-[0.25em] text-slate-500"
            }
        >
            {label}
        </p>
        <h4 className="mt-3 text-3xl font-bold tracking-tight">{value}</h4>
        <p className={dark ? "mt-2 text-sm text-slate-300" : "mt-2 text-sm text-slate-500"}>
            {note}
        </p>
    </div>
);

const ChartCard = ({ title, subtitle, children, dark = false }) => (
    <div
        className={
            dark
                ? "rounded-[30px] border border-white/10 bg-white/10 p-5 text-white backdrop-blur-sm"
                : "rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm"
        }
    >
        <div className="mb-5">
            <h4 className={dark ? "text-xl font-bold text-white" : "text-xl font-bold text-slate-900"}>
                {title}
            </h4>
            <p className={dark ? "mt-2 text-sm text-slate-300" : "mt-2 text-sm text-slate-500"}>
                {subtitle}
            </p>
        </div>
        {children}
    </div>
);

export default function RevenueCharts({ apiBase, revenueSummary = {}, payments = [] }) {
    const [chartData, setChartData] = useState({ daily: [], monthly: [], yearly: [] });
    const [loading, setLoading] = useState(true);

    const refreshCharts = useCallback(async () => {
        setLoading(true);

        try {
            if (apiBase) {
                const response = await fetch(`${apiBase}/revenue-summary/`);
                if (!response.ok) throw new Error("Revenue API unavailable");

                const data = await response.json();
                const fallback = fallbackCharts(payments);

                setChartData({
                    daily: Array.isArray(data.daily) ? data.daily : fallback.daily,
                    monthly: Array.isArray(data.monthly) ? data.monthly : fallback.monthly,
                    yearly: Array.isArray(data.yearly) ? data.yearly : fallback.yearly,
                });
            } else {
                setChartData(fallbackCharts(payments));
            }
        } catch (error) {
            console.error(error);
            setChartData(fallbackCharts(payments));
        } finally {
            setLoading(false);
        }
    }, [apiBase, payments]);

    useEffect(() => {
        refreshCharts();
    }, [refreshCharts]);

    const totalRevenue = useMemo(
        () =>
            Number(revenueSummary?.totalRevenue || revenueSummary?.total_revenue || 0) ||
            payments.reduce((sum, item) => sum + Number(item.amount || item.total || 0), 0),
        [revenueSummary, payments]
    );

    const dailyPeak = useMemo(() => maxRevenuePoint(chartData.daily), [chartData.daily]);
    const monthlyPeak = useMemo(() => maxRevenuePoint(chartData.monthly), [chartData.monthly]);
    const yearlyPeak = useMemo(() => maxRevenuePoint(chartData.yearly), [chartData.yearly]);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-32 animate-pulse rounded-[34px] bg-slate-200 shadow-lg" />
                <div className="grid h-80 gap-6 rounded-[30px] bg-slate-100 animate-pulse xl:grid-cols-2" />
                <div className="grid h-80 gap-6 rounded-[30px] bg-slate-100 animate-pulse xl:grid-cols-2" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <section className="relative overflow-hidden rounded-[34px] bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-900 text-white shadow-[0_24px_60px_rgba(15,23,42,0.16)]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.18),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.16),transparent_28%)]" />
                <div className="relative px-6 py-7 sm:px-8 sm:py-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
                        Requirement 5
                    </p>
                    <div className="mt-3 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                        <div>
                            <h3 className="text-3xl font-bold tracking-tight sm:text-4xl">Revenue Analytics</h3>
                            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                                Track daily collections, monthly performance, and yearly growth for repairs and
                                service operations.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                dark
                                label="Total Revenue"
                                value={currency(totalRevenue)}
                                note="Current recorded value"
                            />
                            <StatCard
                                dark
                                label="Daily Peak"
                                value={currency(dailyPeak)}
                                note="Highest day in current view"
                            />
                            <StatCard
                                dark
                                label="Monthly Peak"
                                value={currency(monthlyPeak)}
                                note="Best month in current view"
                            />
                            <StatCard
                                dark
                                label="Yearly Peak"
                                value={currency(yearlyPeak)}
                                note="Strongest year in current view"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                <ChartCard
                    title="Daily Revenue Trend"
                    subtitle="A smooth trend line for the latest seven-day collection pattern."
                >
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData.daily}>
                                <defs>
                                    <linearGradient id="dailyRevenueFill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.04} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
                                <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
                                <Tooltip content={<DashboardTooltip />} />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#0891b2"
                                    strokeWidth={3}
                                    fill="url(#dailyRevenueFill)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                <ChartCard
                    title="Daily Highlights"
                    subtitle="Peak collection and quick visual comparison across the week."
                    dark
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <StatCard dark label="Best Day" value={currency(dailyPeak)} note="Top revenue day" />
                        <StatCard
                            dark
                            label="Chart Points"
                            value={chartData.daily.length}
                            note="Tracked daily entries"
                        />
                    </div>

                    <div className="mt-5 h-52 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData.daily}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                                <XAxis dataKey="name" tick={{ fill: "#cbd5e1", fontSize: 12 }} />
                                <YAxis tick={{ fill: "#cbd5e1", fontSize: 12 }} />
                                <Tooltip content={<DashboardTooltip />} />
                                <Bar dataKey="revenue" radius={[12, 12, 0, 0]}>
                                    {chartData.daily.map((entry, index) => (
                                        <Cell
                                            key={`daily-cell-${index}`}
                                            fill={entry.revenue === dailyPeak ? "#22d3ee" : "#334155"}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
                <ChartCard
                    title="Monthly Revenue Performance"
                    subtitle="Six-month bar chart showing business momentum over time."
                >
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData.monthly}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
                                <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
                                <Tooltip content={<DashboardTooltip />} />
                                <Bar dataKey="revenue" radius={[14, 14, 0, 0]}>
                                    {chartData.monthly.map((entry, index) => (
                                        <Cell
                                            key={`monthly-cell-${index}`}
                                            fill={entry.revenue === monthlyPeak ? "#0891b2" : "#67e8f9"}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                <ChartCard
                    title="Yearly Revenue Growth"
                    subtitle="A long-view line chart for annual revenue progression."
                >
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData.yearly}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
                                <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
                                <Tooltip content={<DashboardTooltip />} />
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#0f172a"
                                    strokeWidth={3}
                                    dot={{ r: 5, fill: "#06b6d4" }}
                                    activeDot={{ r: 7, fill: "#0891b2" }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>
            </section>

            <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-700">
                            Analytics Note
                        </p>
                        <h4 className="mt-2 text-xl font-bold text-slate-900">
                            API first, payment fallback second
                        </h4>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                            Revenue cards and charts update from the API when available, and they fall back to
                            payment data when summary endpoints are unavailable.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={refreshCharts}
                        className="inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
                    >
                        Refresh Charts
                    </button>
                </div>
            </section>
        </div>
    );
}