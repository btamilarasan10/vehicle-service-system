import React, { useMemo } from "react";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const getCategoryColor = (category = "") => {
  const key = category.toLowerCase();
  if (key.includes("engine")) return "bg-amber-50 text-amber-700 ring-amber-200";
  if (key.includes("electrical")) return "bg-cyan-50 text-cyan-700 ring-cyan-200";
  if (key.includes("body")) return "bg-violet-50 text-violet-700 ring-violet-200";
  if (key.includes("brake")) return "bg-rose-50 text-rose-700 ring-rose-200";
  return "bg-slate-100 text-slate-700 ring-slate-200";
};

const PriceStat = ({ label, value, note }) => (
  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{label}</p>
    <h4 className="mt-3 text-2xl font-bold text-slate-900">{value}</h4>
    <p className="mt-2 text-sm text-slate-500">{note}</p>
  </div>
);

export default function ComponentPricing({ components = [] }) {
  const stats = useMemo(() => {
    const total = components.length;
    const avgRepair =
      total > 0
        ? components.reduce((sum, item) => sum + Number(item.repairPrice || item.repair_price || 0), 0) / total
        : 0;
    const avgReplacement =
      total > 0
        ? components.reduce((sum, item) => sum + Number(item.replacementPrice || item.replacement_price || 0), 0) / total
        : 0;
    const avgPurchase =
      total > 0
        ? components.reduce((sum, item) => sum + Number(item.purchaseCost || item.purchase_cost || 0), 0) / total
        : 0;

    return { total, avgRepair, avgReplacement, avgPurchase };
  }, [components]);

  if (!components.length) {
    return (
      <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
        <h3 className="text-lg font-semibold text-slate-900">Pricing Management</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Add component records first to compare repair, replacement, and purchase costs here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <PriceStat label="Total Components" value={stats.total} note="Active records available" />
        <PriceStat label="Avg Repair" value={currency(stats.avgRepair)} note="Average repair charge" />
        <PriceStat label="Avg Replacement" value={currency(stats.avgReplacement)} note="Average replacement charge" />
        <PriceStat label="Avg Purchase" value={currency(stats.avgPurchase)} note="Average purchase cost" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {components.map((item) => {
          const repair = Number(item.repairPrice || item.repair_price || 0);
          const replacement = Number(item.replacementPrice || item.replacement_price || 0);
          const purchase = Number(item.purchaseCost || item.purchase_cost || 0);

          const best =
            repair && replacement
              ? repair < replacement
                ? "Repair preferred"
                : replacement < repair
                  ? "Replacement preferred"
                  : "Both equal"
              : "Review pricing";

          return (
            <div key={item.id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{item.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{item.vendor || "Vendor n/a"}</p>
                </div>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${getCategoryColor(
                    item.category
                  )}`}
                >
                  {item.category || "General"}
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Repair</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{currency(repair)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Replacement</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{currency(replacement)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Purchase</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{currency(purchase)}</p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-cyan-100 bg-cyan-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                  Live Estimate
                </p>
                <p className="mt-2 text-sm font-medium text-slate-800">{best}</p>
                <p className="mt-1 text-sm text-slate-500">
                  Charges update instantly based on the selected service path.
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-[28px] bg-slate-900 p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
          Final Estimate
        </p>
        <h4 className="mt-2 text-2xl font-bold">Pending until billing completion</h4>
        <p className="mt-2 text-sm text-slate-300">
          Component prices feed directly into issue estimation and final service billing.
        </p>
      </div>
    </div>
  );
}