import React, { useMemo, useState } from "react";

const initialForm = {
  vehicleId: "",
  issueTitle: "",
  description: "",
  resolutionType: "repair",
  componentName: "",
  partsCost: "",
  laborCharge: "",
  miscCharge: "",
};

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function IssueForm({
  apiBase,
  components = [],
  vehicles = [],
  issues = [],
  setIssues,
  onSuccess,
}) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const total = useMemo(
    () =>
      Number(form.partsCost || 0) +
      Number(form.laborCharge || 0) +
      Number(form.miscCharge || 0),
    [form.partsCost, form.laborCharge, form.miscCharge]
  );

  const latestIssues = useMemo(() => issues.slice(0, 5), [issues]);

  const selectedVehicle = vehicles.find((item) => String(item.id) === String(form.vehicleId));

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setStatus({ type: "", message: "" });
  };

  const handleResolutionType = (e) => {
    const nextType = e.target.value;
    const selected = components.find(
      (item) => item.name.toLowerCase() === form.componentName.toLowerCase()
    );

    setForm((prev) => ({
      ...prev,
      resolutionType: nextType,
      partsCost: selected
        ? String(nextType === "replacement" ? selected.replacementPrice : selected.repairPrice)
        : prev.partsCost,
    }));
  };

  const handleComponentPick = (e) => {
    const selectedName = e.target.value;
    const selected = components.find(
      (item) => item.name.toLowerCase() === selectedName.toLowerCase()
    );

    setForm((prev) => ({
      ...prev,
      componentName: selectedName,
      partsCost: selected
        ? String(prev.resolutionType === "replacement" ? selected.replacementPrice : selected.repairPrice)
        : prev.partsCost,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.vehicleId || !form.issueTitle || !form.componentName || !form.laborCharge) {
      setStatus({ type: "error", message: "Please fill all required issue details." });
      return;
    }

    const payload = {
      vehicle: Number(form.vehicleId),
      issue_title: form.issueTitle.trim(),
      description: form.description.trim(),
      resolution_type: form.resolutionType,
      component_name: form.componentName.trim(),
      parts_cost: Number(form.partsCost || 0),
      labor_charge: Number(form.laborCharge || 0),
      misc_charge: Number(form.miscCharge || 0),
      total,
      payment_status: "Pending",
    };

    try {
      setSubmitting(true);

      if (apiBase) {
        const response = await fetch(`${apiBase}/issues/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const text = await response.text();
        if (!response.ok) {
          throw new Error(`Issue creation failed: ${response.status} - ${text}`);
        }

        const data = text ? JSON.parse(text) : payload;
        const normalized = {
          id: data.id ?? Date.now(),
          vehicleId: data.vehicle ?? payload.vehicle,
          vehicleNumber:
            data.vehicle_number ?? selectedVehicle?.vehicleNumber ?? "",
          issueTitle: data.issue_title ?? payload.issue_title,
          description: data.description ?? payload.description,
          resolutionType: data.resolution_type ?? payload.resolution_type,
          componentName: data.component_name ?? payload.component_name,
          partsCost: data.parts_cost ?? payload.parts_cost,
          laborCharge: data.labor_charge ?? payload.labor_charge,
          miscCharge: data.misc_charge ?? payload.misc_charge,
          total: data.total ?? payload.total,
          paymentStatus: data.payment_status ?? payload.payment_status,
        };

        setIssues?.((prev) => [normalized, ...prev]);
        setForm(initialForm);
        setStatus({ type: "success", message: "Issue reported successfully." });
        onSuccess?.(normalized);
      }
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: error.message || "Unable to save issue." });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition duration-200 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.06)]">
        <div className="border-b border-slate-200 bg-gradient-to-r from-white via-slate-50 to-cyan-50 px-6 py-6 sm:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">
                Requirement 3
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Issue Reporting & Estimation
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
                Select vehicle, component, service type, and generate live repair estimates.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
              <div className="rounded-2xl border border-cyan-100 bg-white/90 p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Vehicles
                </p>
                <h4 className="mt-2 text-2xl font-bold text-slate-900">{vehicles.length}</h4>
              </div>
              <div className="rounded-2xl border border-emerald-100 bg-white/90 p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Components
                </p>
                <h4 className="mt-2 text-2xl font-bold text-emerald-700">{components.length}</h4>
              </div>
            </div>
          </div>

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
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Step 1
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900">Select vehicle issue</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Step 2
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900">Choose component service</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Step 3
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900">Review estimate submit</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className={labelClass}>Vehicle Number</span>
                <select
                  name="vehicleId"
                  value={form.vehicleId}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select vehicle</option>
                  {vehicles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.vehicleNumber} - {item.customerName || "Customer"}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className={labelClass}>Issue Title</span>
                <input
                  name="issueTitle"
                  value={form.issueTitle}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Brake noise during acceleration"
                  required
                />
              </label>

              <label>
                <span className={labelClass}>Service Type</span>
                <select
                  name="resolutionType"
                  value={form.resolutionType}
                  onChange={handleResolutionType}
                  className={inputClass}
                >
                  <option value="repair">Repair</option>
                  <option value="replacement">Replacement</option>
                </select>
              </label>

              <label>
                <span className={labelClass}>Component</span>
                <select
                  name="componentName"
                  value={form.componentName}
                  onChange={handleComponentPick}
                  className={inputClass}
                  required
                >
                  <option value="">Select component</option>
                  {components.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className={labelClass}>Parts Cost</span>
                <input
                  type="number"
                  name="partsCost"
                  value={form.partsCost}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="0"
                />
              </label>

              <label>
                <span className={labelClass}>Labor Charge</span>
                <input
                  type="number"
                  name="laborCharge"
                  value={form.laborCharge}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="500"
                  required
                />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className={labelClass}>Miscellaneous</span>
                <input
                  type="number"
                  name="miscCharge"
                  value={form.miscCharge}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="0"
                />
              </label>

              <label>
                <span className={labelClass}>Description</span>
                <input
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Additional inspection notes"
                />
              </label>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Required: vehicle, issue title, component, and labor charge.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setForm(initialForm);
                    setStatus({ type: "", message: "" });
                  }}
                  className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Reporting..." : "Report Issue"}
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
              Live Estimate
            </p>
            <h4 className="mt-2 text-2xl font-bold">Repair Total</h4>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Real-time calculation updates as you edit costs.
            </p>
          </div>

          <div className="px-6 py-6 sm:px-8">
            <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-sm">
              <div className="text-center">
                <div className="mb-2 text-4xl font-bold text-white">{currency(total)}</div>
                <div className="text-sm uppercase tracking-wide text-slate-300">Estimated Total</div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                  <span className="text-sm text-slate-300">Parts Cost</span>
                  <span className="text-sm font-semibold text-white">{currency(form.partsCost)}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                  <span className="text-sm text-slate-300">Labor Charge</span>
                  <span className="text-sm font-semibold text-white">{currency(form.laborCharge)}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                  <span className="text-sm text-slate-300">Miscellaneous</span>
                  <span className="text-sm font-semibold text-white">{currency(form.miscCharge)}</span>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-500/20 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">
                    Payment Status
                  </span>
                  <span className="text-sm font-bold text-amber-100">Pending</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.06)]">
          <div className="border-b border-slate-200 bg-gradient-to-r from-white via-slate-50 to-emerald-50 px-6 py-6 sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
              Issue Queue
            </p>
            <h4 className="mt-2 text-2xl font-bold text-slate-900">Recent Issues</h4>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Latest reported issues for quick monitoring and status tracking.
            </p>
          </div>

          <div className="px-6 py-6 sm:px-8">
            {latestIssues.length ? (
              <div className="space-y-4">
                {latestIssues.map((item, index) => (
                  <div
                    key={item.id}
                    className="rounded-[24px] border border-slate-200 bg-slate-50 p-5 transition-all duration-200 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h5 className="text-lg font-semibold text-slate-900">{item.issueTitle}</h5>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.vehicleNumber} • {item.componentName}
                        </p>
                      </div>
                      <div className="rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                        #{index + 1}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                        {item.resolutionType}
                      </span>
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                        {item.paymentStatus || "Pending"}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-white px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Total</p>
                        <p className="mt-2 text-sm font-medium text-slate-900">{currency(item.total)}</p>
                      </div>
                      <div className="rounded-2xl bg-white px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Service Type</p>
                        <p className="mt-2 text-sm font-medium text-slate-900">{item.resolutionType}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <h5 className="text-lg font-semibold text-slate-900">No issues reported yet</h5>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Report your first issue and it will appear here in the queue.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}