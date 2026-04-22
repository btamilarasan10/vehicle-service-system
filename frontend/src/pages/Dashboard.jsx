import React, { useMemo, useState } from "react";
import ComponentForm from "../components/ComponentForm";
import ComponentPricing from "../components/ComponentPricing";
import VehicleForm from "../components/VehicleForm";
import IssueForm from "../components/IssueForm";
import BillingWorkflow from "../components/BillingWorkflow";
import RevenueCharts from "../components/RevenueCharts";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const StatCard = ({ label, value, accent = "from-cyan-500 to-blue-600", subtext }) => (
  <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/10 p-5 text-white shadow-lg backdrop-blur-xl">
    <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-300">{label}</p>
    <h3 className="mt-4 text-3xl font-bold tracking-tight">{value}</h3>
    {subtext ? <p className="mt-2 text-sm text-slate-300">{subtext}</p> : null}
  </div>
);

const ActivityCard = ({ title, subtitle }) => (
  <div className="rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur-md transition hover:bg-white/15">
    <div className="flex items-start gap-3">
      <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,0.85)]" />
      <div>
        <h4 className="text-sm font-semibold text-white">{title}</h4>
        <p className="mt-1 text-sm leading-6 text-slate-200">{subtitle}</p>
      </div>
    </div>
  </div>
);

export default function Dashboard({
  APIBASE,
  vehicles = [],
  setVehicles,
  issues = [],
  setIssues,
  components = [],
  setComponents,
  payments = [],
  setPayments,
  revenueSummary = {},
  fetchDashboardData,
}) {
  const [activeTab, setActiveTab] = useState("component-registration");

  const totalRevenue =
    Number(revenueSummary?.totalRevenue || revenueSummary?.total_revenue || 0) ||
    payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const pendingIssues = issues.filter(
    (item) => String(item.paymentStatus || "pending").toLowerCase() !== "paid"
  ).length;

  const latestUpdates = useMemo(() => {
    const vehicleItems = vehicles.slice(0, 3).map((item) => ({
      id: `vehicle-${item.id}`,
      title: "Vehicle registered",
      subtitle: `${item.vehicleNumber || item.vehicle_number} • ${item.customerName || item.customer_name || "Customer"
        } • ${item.model || "Model n/a"}`,
    }));

    const issueItems = issues.slice(0, 3).map((item) => ({
      id: `issue-${item.id}`,
      title: "Issue reported",
      subtitle: `${item.issueTitle || item.issue_title} • ${item.vehicleNumber || item.vehicle_number || "Vehicle"
        } • ${item.resolutionType || item.resolution_type}`,
    }));

    return [...vehicleItems, ...issueItems].slice(0, 5);
  }, [vehicles, issues]);

  const tabs = [
    {
      key: "component-registration",
      shortLabel: "Components",
      title: "Component Registration & Pricing Management",
      description:
        "Register components, maintain service pricing, and keep repair inventory ready for operations.",
      icon: "🧩",
      badge: components.length,
    },
    {
      key: "vehicle-tracking",
      shortLabel: "Vehicles",
      title: "Vehicle Repair Tracking",
      description:
        "Capture incoming vehicles, service needs, repair requirements, and progress details.",
      icon: "🚗",
      badge: vehicles.length,
    },
    {
      key: "issue-reporting",
      shortLabel: "Issues",
      title: "Issue Reporting and Component Selection",
      description:
        "Create repair issues, choose repair or replacement flow, and estimate charges instantly.",
      icon: "🛠️",
      badge: issues.length,
    },
    {
      key: "billing-payment",
      shortLabel: "Billing",
      title: "Final Price Calculation & Payment",
      description:
        "Calculate vehicle bills, simulate payment, and keep payment records aligned with operations.",
      icon: "💳",
      badge: pendingIssues,
    },
    {
      key: "revenue-graphs",
      shortLabel: "Revenue",
      title: "Revenue Graphs",
      description:
        "Visualize daily, monthly, and yearly revenue trends with responsive charts for management review.",
      icon: "📈",
      badge: "Live",
    },
  ];

  const activeTabMeta = tabs.find((item) => item.key === activeTab) || tabs[0];

  const renderTabContent = () => {
    switch (activeTab) {
      case "component-registration":
        return (
          <div className="space-y-6">
            <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <ComponentForm
                apiBase={APIBASE}
                components={components}
                setComponents={setComponents}
                onSuccess={fetchDashboardData}
              />
            </div>
            <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                    Pricing Overview
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    Registered component pricing
                  </h3>
                </div>
                <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600">
                  {components.length} Items
                </div>
              </div>
              <ComponentPricing components={components} />
            </div>
          </div>
        );

      case "vehicle-tracking":
        return (
          <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <VehicleForm
              apiBase={APIBASE}
              vehicles={vehicles}
              setVehicles={setVehicles}
              onSuccess={fetchDashboardData}
            />
          </div>
        );

      case "issue-reporting":
        return (
          <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <IssueForm
              apiBase={APIBASE}
              components={components}
              vehicles={vehicles}
              issues={issues}
              setIssues={setIssues}
              onSuccess={fetchDashboardData}
            />
          </div>
        );

      case "billing-payment":
        return (
          <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <BillingWorkflow
              apiBase={APIBASE}
              vehicles={vehicles}
              issues={issues}
              setIssues={setIssues}
              payments={payments}
              setPayments={setPayments}
              revenueSummary={revenueSummary}
              onSuccess={fetchDashboardData}
            />
          </div>
        );

      case "revenue-graphs":
        return (
          <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <RevenueCharts
              apiBase={APIBASE}
              revenueSummary={revenueSummary}
              payments={payments}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#e0f2fe_0%,_#f8fafc_28%,_#f1f5f9_100%)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-900 text-white shadow-[0_30px_80px_rgba(15,23,42,0.28)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.18),transparent_28%)]" />
          <div className="relative grid gap-8 px-6 py-8 sm:px-8 lg:px-10 xl:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200">
                Operations Dashboard
              </div>
              <h1 className="mt-5 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl xl:text-5xl">
                Vehicle Service Management
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200">
                Manage components, vehicles, service issues, billing simulation, and revenue analytics in one unified workflow.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Components" value={components.length} subtext="Inventory Setup" />
                <StatCard
                  label="Vehicles"
                  value={vehicles.length}
                  subtext="Repair Queue"
                  accent="from-blue-500 to-cyan-500"
                />
                <StatCard
                  label="Pending Issues"
                  value={pendingIssues}
                  subtext="Needs Action"
                  accent="from-amber-500 to-orange-500"
                />
                <StatCard
                  label="Total Revenue"
                  value={currency(totalRevenue)}
                  subtext="Current Summary"
                  accent="from-emerald-500 to-teal-500"
                />
              </div>
            </div>

            <div className="rounded-[30px] border border-white/10 bg-white/10 p-5 shadow-lg backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
                    Live Activity
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-white">Recent updates</h2>
                </div>
                <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                  Live
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {latestUpdates.length ? (
                  latestUpdates.map((item) => (
                    <ActivityCard key={item.id} title={item.title} subtitle={item.subtitle} />
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-6 py-10 text-center">
                    <h3 className="text-base font-semibold text-white">No updates yet</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-200">
                      New registrations and reported issues will appear here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[36px] border border-slate-200/70 bg-white/90 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="border-b border-slate-200 bg-gradient-to-r from-white via-slate-50 to-cyan-50 px-6 py-6 sm:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-700">
                  Required Workflow
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {activeTabMeta.title}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  {activeTabMeta.description}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
                Select a workflow card below
              </div>
            </div>
          </div>

          <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-4 sm:px-6">
            <div className="flex gap-3 overflow-x-auto pb-1">
              {tabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`group relative flex min-w-[170px] items-center gap-3 overflow-hidden rounded-[24px] border px-4 py-4 text-left transition-all duration-200 ${active
                        ? "border-slate-900 bg-slate-900 text-white shadow-[0_10px_30px_rgba(15,23,42,0.18)]"
                        : "border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-cyan-200 hover:bg-cyan-50/60 hover:shadow-md"
                      }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg ${active ? "bg-white/10" : "bg-slate-100"
                        }`}
                    >
                      {tab.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{tab.shortLabel}</p>
                      <p className={`mt-1 text-xs ${active ? "text-slate-300" : "text-slate-500"}`}>
                        Module
                      </p>
                    </div>
                    <div
                      className={`ml-auto rounded-full px-2.5 py-1 text-[11px] font-semibold ${active ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600"
                        }`}
                    >
                      {tab.badge}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[linear-gradient(to_bottom_right,rgba(248,250,252,0.95),rgba(255,255,255,1),rgba(236,254,255,0.55))] px-4 py-6 sm:px-6 sm:py-8">
            {renderTabContent()}
          </div>
        </section>
      </div>
    </div>
  );
}