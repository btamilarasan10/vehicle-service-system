import React, { useMemo, useState } from "react";

const initialForm = {
  vehicleNumber: "",
  customerName: "",
  model: "",
  issueDescription: "",
  repairRequirement: "",
};

export default function VehicleForm({
  apiBase,
  vehicles = [],
  setVehicles,
  onSuccess,
}) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const latestVehicles = useMemo(() => vehicles.slice(0, 5), [vehicles]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setStatus({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.vehicleNumber.trim() ||
      !form.customerName.trim() ||
      !form.model.trim() ||
      !form.issueDescription.trim()
    ) {
      setStatus({ type: "error", message: "Please fill all required vehicle details." });
      return;
    }

    const payload = {
      vehicle_number: form.vehicleNumber.trim(),
      customer_name: form.customerName.trim(),
      model: form.model.trim(),
      repair_requirement: form.repairRequirement.trim(),
      issue_description: form.issueDescription.trim(),
    };

    try {
      setSubmitting(true);

      if (apiBase) {
        const response = await fetch(`${apiBase}/vehicles/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const text = await response.text();
        if (!response.ok) {
          throw new Error(`Vehicle creation failed: ${response.status} - ${text}`);
        }

        const data = text ? JSON.parse(text) : { id: Date.now(), ...payload };
        const normalized = {
          id: data.id ?? Date.now(),
          vehicleNumber: data.vehicle_number ?? payload.vehicle_number,
          customerName: data.customer_name ?? payload.customer_name,
          model: data.model ?? payload.model,
          repairRequirement: data.repair_requirement ?? payload.repair_requirement,
          issueDescription: data.issue_description ?? payload.issue_description,
          status: data.status ?? "pending",
        };

        setVehicles?.((prev) => [normalized, ...prev]);
        setForm(initialForm);
        setStatus({ type: "success", message: "Vehicle registered successfully." });
        onSuccess?.(normalized);
      }
    } catch (error) {
      console.error("Vehicle save error:", error);
      setStatus({ type: "error", message: error.message || "Unable to save vehicle details." });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition duration-200 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.06)]">
        <div className="border-b border-slate-200 bg-gradient-to-r from-white via-slate-50 to-cyan-50 px-6 py-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">
            Requirement 2
          </p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Vehicle Repair Tracking
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            Add vehicle details, capture customer information, and describe the repair requirement for service processing.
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
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Step 1
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900">Enter vehicle identity</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Step 2
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                Add customer and model details
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Step 3
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                Describe issue and repair need
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className={labelClass}>Vehicle Number</span>
                <input
                  name="vehicleNumber"
                  value={form.vehicleNumber}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="TN-09-AB-1234"
                />
              </label>

              <label>
                <span className={labelClass}>Customer Name</span>
                <input
                  name="customerName"
                  value={form.customerName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Tamilarasan"
                />
              </label>

              <label>
                <span className={labelClass}>Model</span>
                <input
                  name="model"
                  value={form.model}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Honda City"
                />
              </label>

              <label>
                <span className={labelClass}>Repair Requirement</span>
                <input
                  name="repairRequirement"
                  value={form.repairRequirement}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Brake service"
                />
              </label>
            </div>

            <label className="block">
              <span className={labelClass}>Issue Description</span>
              <textarea
                rows={5}
                name="issueDescription"
                value={form.issueDescription}
                onChange={handleChange}
                className={`${inputClass} resize-none`}
                placeholder="Vehicle has brake noise and requires inspection."
              />
            </label>

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Register each vehicle before creating service issues and billing.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setForm(initialForm);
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
                  {submitting ? "Saving..." : "Register Vehicle"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-900 text-white shadow-[0_12px_35px_rgba(15,23,42,0.14)]">
        <div className="border-b border-white/10 px-6 py-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
            Repair Queue
          </p>
          <h4 className="mt-2 text-2xl font-bold">Latest vehicles</h4>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Recently added vehicles appear here for quick monitoring.
          </p>
        </div>

        <div className="px-6 py-6 sm:px-8">
          {latestVehicles.length ? (
            <div className="space-y-4">
              {latestVehicles.map((item) => (
                <div key={item.id} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h5 className="text-lg font-semibold text-white">{item.vehicleNumber}</h5>
                      <p className="mt-1 text-sm text-slate-300">
                        {item.customerName || "Unknown"} • {item.model || "Model n/a"}
                      </p>
                    </div>
                    <div className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
                      {item.status || "Pending"}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-white/10 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                        Requirement
                      </p>
                      <p className="mt-2 text-sm font-medium text-white">
                        {item.repairRequirement || "Not specified"}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white/10 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Customer</p>
                      <p className="mt-2 text-sm font-medium text-white">
                        {item.customerName || "Unknown"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl bg-white/10 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      Issue Description
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-200">
                      {item.issueDescription || "No issue details available."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-dashed border-white/15 bg-white/5 px-6 py-10 text-center">
              <p className="text-base font-semibold text-white">No vehicles yet</p>
              <p className="mt-2 text-sm text-slate-300">
                Once you register a vehicle, it will appear here in the repair queue.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}