import React, { useMemo, useState } from "react";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function BillingWorkflow({
  apiBase,
  vehicles = [],
  issues = [],
  setIssues,
  payments = [],
  setPayments,
  revenueSummary = {},
  onSuccess,
}) {
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [billData, setBillData] = useState(null);
  const [loadingBill, setLoadingBill] = useState(false);
  const [paying, setPaying] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const selectedVehicle = vehicles.find((item) => String(item.id) === String(selectedVehicleId));

  const pendingVehicleIssues = useMemo(() => {
    if (!selectedVehicle) return [];
    return issues.filter(
      (item) =>
        String(item.vehicleId) === String(selectedVehicle.id) &&
        String(item.paymentStatus || "pending").toLowerCase() !== "paid"
    );
  }, [issues, selectedVehicle]);

  const totalPaid = payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalDue = issues
    .filter((item) => String(item.paymentStatus || "pending").toLowerCase() !== "paid")
    .reduce((sum, item) => sum + Number(item.total || 0), 0);

  const fetchBill = async () => {
    if (!selectedVehicleId) {
      setStatus({ type: "error", message: "Please select a vehicle first." });
      return;
    }

    try {
      setLoadingBill(true);
      setStatus({ type: "", message: "" });

      const response = await fetch(`${apiBase}/vehicles/${selectedVehicleId}/bill/`);
      const text = await response.text();

      if (!response.ok) {
        throw new Error(`Bill fetch failed: ${response.status} - ${text}`);
      }

      const data = text ? JSON.parse(text) : null;
      setBillData(data);
      setStatus({ type: "success", message: "Vehicle bill loaded successfully." });
    } catch (error) {
      console.error(error);
      setBillData(null);
      setStatus({ type: "error", message: error.message || "Unable to fetch vehicle bill." });
    } finally {
      setLoadingBill(false);
    }
  };

  const simulatePayment = async () => {
    if (!selectedVehicleId) {
      setStatus({ type: "error", message: "Please select a vehicle first." });
      return;
    }

    try {
      setPaying(true);
      setStatus({ type: "", message: "" });

      const payResponse = await fetch(`${apiBase}/vehicles/${selectedVehicleId}/pay/`, {
        method: "POST",
      });

      const payText = await payResponse.text();
      if (!payResponse.ok) {
        throw new Error(`Payment simulation failed: ${payResponse.status} - ${payText}`);
      }

      let paymentData = null;
      try {
        paymentData = payText ? JSON.parse(payText) : null;
      } catch {
        paymentData = null;
      }

      const fallbackAmount =
        Number(
          billData?.total ??
          billData?.final_amount ??
          pendingVehicleIssues.reduce((sum, item) => sum + Number(item.total || 0), 0)
        ) || 0;

      const normalizedPayment = {
        id: paymentData?.id ?? Date.now(),
        vehicleId: Number(selectedVehicleId),
        amount:
          Number(paymentData?.amount ?? paymentData?.total ?? paymentData?.total_amount) ||
          fallbackAmount,
        status: paymentData?.status ?? "Paid",
        paidAt: paymentData?.paid_at ?? paymentData?.paidAt ?? new Date().toISOString(),
      };

      setPayments?.((prev) => [normalizedPayment, ...prev]);

      setIssues?.((prev) =>
        prev.map((item) =>
          String(item.vehicleId) === String(selectedVehicleId)
            ? { ...item, paymentStatus: "Paid" }
            : item
        )
      );

      setStatus({ type: "success", message: "Payment simulated successfully." });
      onSuccess?.();
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: error.message || "Payment simulation failed." });
    } finally {
      setPaying(false);
    }
  };

  const calculatedBillAmount =
    Number(
      billData?.total ??
      billData?.final_amount ??
      billData?.amount_due ??
      pendingVehicleIssues.reduce((sum, item) => sum + Number(item.total || 0), 0)
    ) || 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <div className="rounded-[26px] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">
          Requirement 4
        </p>
        <h3 className="mt-2 text-2xl font-bold text-slate-900">
          Final Price Calculation & Payment
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Review calculated service totals and simulate payment completion without real payment gateway integration.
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

        <div className="mt-6 rounded-[24px] border border-slate-200 bg-slate-50 p-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Select Vehicle</span>
            <select
              value={selectedVehicleId}
              onChange={(e) => {
                setSelectedVehicleId(e.target.value);
                setBillData(null);
                setStatus({ type: "", message: "" });
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition duration-200 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
            >
              <option value="">Select vehicle</option>
              {vehicles.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.vehicleNumber} - {item.customerName || "Customer"}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchBill}
              disabled={loadingBill || !selectedVehicleId}
              className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingBill ? "Loading Bill..." : "Calculate Bill"}
            </button>

            <button
              type="button"
              onClick={simulatePayment}
              disabled={paying || !selectedVehicleId}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paying ? "Processing..." : "Simulate Payment"}
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {selectedVehicle ? (
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-lg font-semibold text-slate-900">{selectedVehicle.vehicleNumber}</h4>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedVehicle.customerName} • {selectedVehicle.model}
                  </p>
                </div>
                <div className="rounded-full bg-cyan-100 px-4 py-2 text-xs font-semibold text-cyan-700">
                  {pendingVehicleIssues.length} Pending Issue(s)
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {pendingVehicleIssues.length ? (
                  pendingVehicleIssues.map((item) => (
                    <div key={item.id} className="rounded-2xl bg-white p-4 shadow-sm">
                      <h5 className="text-base font-semibold text-slate-900">{item.issueTitle}</h5>
                      <p className="mt-1 text-sm text-slate-500">
                        {item.componentName} • {item.resolutionType}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                        <span>Parts {currency(item.partsCost)}</span>
                        <span>Labor {currency(item.laborCharge)}</span>
                        <span>Misc {currency(item.miscCharge)}</span>
                      </div>
                      <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Final Amount</p>
                        <h5 className="mt-1 text-xl font-bold text-slate-900">{currency(item.total)}</h5>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500 sm:col-span-2">
                    No pending issues available for this vehicle.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
              Select a vehicle to calculate bill and simulate payment.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-[26px] bg-slate-900 p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
          Payment Summary
        </p>
        <h4 className="mt-2 text-2xl font-bold">Billing status</h4>

        <div className="mt-6 grid gap-4">
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-sm text-slate-300">Total Due</p>
            <h5 className="mt-2 text-3xl font-bold">{currency(totalDue)}</h5>
          </div>

          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-sm text-slate-300">Total Paid</p>
            <h5 className="mt-2 text-3xl font-bold">
              {currency(revenueSummary?.totalRevenue || totalPaid)}
            </h5>
          </div>

          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-sm text-slate-300">Payment Records</p>
            <h5 className="mt-2 text-3xl font-bold">{payments.length}</h5>
          </div>

          <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
            <p className="text-sm text-cyan-100">Current Vehicle Bill</p>
            <h5 className="mt-2 text-3xl font-bold text-white">{currency(calculatedBillAmount)}</h5>
            <p className="mt-2 text-sm text-slate-300">
              Loaded from bill API when available, otherwise computed from pending issues.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}