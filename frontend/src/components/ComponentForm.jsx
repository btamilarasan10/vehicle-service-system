import React, { useMemo, useState } from "react";

const initialForm = {
  name: "",
  category: "",
  repairPrice: "",
  replacementPrice: "",
  purchaseCost: "",
  vendor: "",
};

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function ComponentForm({
  apiBase,
  components = [],
  setComponents,
  onSuccess,
}) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Component name is required.";
    if (!form.category.trim()) next.category = "Category is required.";
    if (form.repairPrice === "") next.repairPrice = "Repair price is required.";
    if (form.replacementPrice === "") next.replacementPrice = "Replacement price is required.";
    if (Number(form.repairPrice) < 0) next.repairPrice = "Repair price cannot be negative.";
    if (Number(form.replacementPrice) < 0) next.replacementPrice = "Replacement price cannot be negative.";
    if (form.purchaseCost !== "" && Number(form.purchaseCost) < 0) {
      next.purchaseCost = "Purchase cost cannot be negative.";
    }
    return next;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setStatus({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setStatus({ type: "error", message: "Please correct the highlighted fields." });
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      repair_price: Number(form.repairPrice),
      replacement_price: Number(form.replacementPrice),
      purchase_cost: Number(form.purchaseCost || 0),
      vendor: form.vendor.trim(),
    };

    try {
      setSubmitting(true);
      setStatus({ type: "", message: "" });

      if (apiBase) {
        const response = await fetch(`${apiBase}/components/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const text = await response.text();
        if (!response.ok) {
          throw new Error(`Component creation failed: ${response.status} - ${text}`);
        }

        const data = text ? JSON.parse(text) : payload;
        const normalizedData = {
          id: data.id ?? Date.now(),
          name: data.name ?? payload.name,
          category: data.category ?? payload.category,
          repairPrice: data.repair_price ?? payload.repair_price,
          replacementPrice: data.replacement_price ?? payload.replacement_price,
          purchaseCost: data.purchase_cost ?? payload.purchase_cost,
          vendor: data.vendor ?? payload.vendor,
        };

        setComponents?.((prev) => [normalizedData, ...prev]);
        setForm(initialForm);
        setErrors({});
        setStatus({ type: "success", message: "Component saved successfully." });
        onSuccess?.(normalizedData);
      }
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: error.message || "Unable to save component.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const pricingInsight = useMemo(() => {
    const repair = Number(form.repairPrice || 0);
    const replacement = Number(form.replacementPrice || 0);
    const purchase = Number(form.purchaseCost || 0);

    if (!repair && !replacement && !purchase) return null;

    let recommendation = "Enter more pricing details.";
    if (repair && replacement) {
      recommendation =
        repair < replacement
          ? "Repair is currently cheaper than replacement."
          : replacement < repair
            ? "Replacement is currently cheaper than repair."
            : "Repair and replacement currently cost the same.";
    }

    return { repair, replacement, purchase, recommendation };
  }, [form.repairPrice, form.replacementPrice, form.purchaseCost]);

  const inputClass = (field) =>
    `w-full rounded-2xl border bg-white px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition duration-200 ${errors[field]
      ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
      : "border-slate-200 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
    }`;

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.06)]">
        <div className="border-b border-slate-200 bg-gradient-to-r from-white via-slate-50 to-cyan-50 px-6 py-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">
            Requirement 1
          </p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Component Registration & Pricing Management
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            Register new components with repair pricing, replacement pricing, and purchase details for service operations.
          </p>
          {status.message ? (
            <div
              className={`mt-4 rounded-2xl px-4 py-3 text-sm font-medium ${status.type === "error"
                  ? "bg-rose-50 text-rose-700"
                  : "bg-emerald-50 text-emerald-700"
                }`}
            >
              {status.message}
            </div>
          ) : null}
        </div>

        <div className="px-6 py-6 sm:px-8 sm:py-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className={labelClass}>Component Name</span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputClass("name")}
                  placeholder="Brake Pad"
                />
                {errors.name ? <p className="mt-2 text-sm text-rose-600">{errors.name}</p> : null}
              </label>

              <label>
                <span className={labelClass}>Category</span>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass("category")}
                  placeholder="Brake"
                />
                {errors.category ? (
                  <p className="mt-2 text-sm text-rose-600">{errors.category}</p>
                ) : null}
              </label>

              <label>
                <span className={labelClass}>Repair Price</span>
                <input
                  type="number"
                  name="repairPrice"
                  value={form.repairPrice}
                  onChange={handleChange}
                  className={inputClass("repairPrice")}
                  placeholder="1500"
                />
                {errors.repairPrice ? (
                  <p className="mt-2 text-sm text-rose-600">{errors.repairPrice}</p>
                ) : null}
              </label>

              <label>
                <span className={labelClass}>Replacement Price</span>
                <input
                  type="number"
                  name="replacementPrice"
                  value={form.replacementPrice}
                  onChange={handleChange}
                  className={inputClass("replacementPrice")}
                  placeholder="3200"
                />
                {errors.replacementPrice ? (
                  <p className="mt-2 text-sm text-rose-600">{errors.replacementPrice}</p>
                ) : null}
              </label>

              <label>
                <span className={labelClass}>Purchase Cost</span>
                <input
                  type="number"
                  name="purchaseCost"
                  value={form.purchaseCost}
                  onChange={handleChange}
                  className={inputClass("purchaseCost")}
                  placeholder="2500"
                />
                {errors.purchaseCost ? (
                  <p className="mt-2 text-sm text-rose-600">{errors.purchaseCost}</p>
                ) : null}
              </label>

              <label>
                <span className={labelClass}>Vendor</span>
                <input
                  name="vendor"
                  value={form.vendor}
                  onChange={handleChange}
                  className={inputClass("vendor")}
                  placeholder="Bosch Supplier"
                />
              </label>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Register pricing carefully so issue estimates and billing remain accurate.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setForm(initialForm);
                    setErrors({});
                    setStatus({ type: "", message: "" });
                  }}
                  className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Reset Form
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Register Component"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="space-y-6">
        <div className="overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-900 text-white shadow-[0_12px_35px_rgba(15,23,42,0.14)]">
          <div className="border-b border-white/10 px-6 py-6 sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
              Live Pricing Insight
            </p>
            <h4 className="mt-2 text-2xl font-bold">Pricing comparison</h4>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              See how repair, replacement, and purchase values compare before submission.
            </p>
          </div>

          <div className="px-6 py-6 sm:px-8">
            {pricingInsight ? (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white/10 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Repair</p>
                    <p className="mt-2 text-xl font-bold">{currency(pricingInsight.repair)}</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Replacement</p>
                    <p className="mt-2 text-xl font-bold">{currency(pricingInsight.replacement)}</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Purchase</p>
                    <p className="mt-2 text-xl font-bold">{currency(pricingInsight.purchase)}</p>
                  </div>
                </div>
                <div className="mt-5 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-100">
                  {pricingInsight.recommendation}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-6 py-10 text-center text-sm text-slate-300">
                Start entering price values to see a quick comparison preview.
              </div>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.06)]">
          <div className="border-b border-slate-200 bg-gradient-to-r from-white via-slate-50 to-emerald-50 px-6 py-6 sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
              Operations View
            </p>
            <h4 className="mt-2 text-2xl font-bold text-slate-900">Recently added components</h4>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Review the latest registered items and their pricing snapshot.
            </p>
          </div>

          <div className="px-6 py-6 sm:px-8">
            {components.length ? (
              <div className="space-y-4">
                {components.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[24px] border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h5 className="text-lg font-semibold text-slate-900">{item.name}</h5>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.category} • {item.vendor || "Vendor n/a"}
                        </p>
                      </div>
                      <div className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700">
                        Active
                      </div>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl bg-white px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Repair</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">
                          {currency(item.repairPrice)}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Replace</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">
                          {currency(item.replacementPrice)}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Purchase</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">
                          {currency(item.purchaseCost)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                No components registered yet. Add a new component to see the latest entries here.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}