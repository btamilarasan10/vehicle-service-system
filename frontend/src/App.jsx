import React, { useEffect, useState } from "react";
import Dashboard from "./pages/Dashboard";
import { api } from "./api/client";
import {
  normalizeComponent,
  normalizeVehicle,
  normalizeIssue,
  normalizePayment,
} from "./utils/normalizers";

export default function App() {
  const [components, setComponents] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [issues, setIssues] = useState([]);
  const [payments, setPayments] = useState([]);
  const [revenueSummary, setRevenueSummary] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [
        componentsData,
        vehiclesData,
        issuesData,
        paymentsData,
        revenueData,
      ] = await Promise.all([
        api.getComponents(),
        api.getVehicles(),
        api.getIssues(),
        api.getPayments(),
        api.getRevenueSummary(),
      ]);

      setComponents((componentsData || []).map(normalizeComponent));
      setVehicles((vehiclesData || []).map(normalizeVehicle));
      setIssues((issuesData || []).map(normalizeIssue));
      setPayments((paymentsData || []).map(normalizePayment));
      setRevenueSummary(revenueData || {});
    } catch (error) {
      console.error("Dashboard load failed:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700">
        Loading dashboard...
      </div>
    );
  }

  return (
    <Dashboard
      APIBASE="http://127.0.0.1:8000/api"
      components={components}
      setComponents={setComponents}
      vehicles={vehicles}
      setVehicles={setVehicles}
      issues={issues}
      setIssues={setIssues}
      payments={payments}
      setPayments={setPayments}
      revenueSummary={revenueSummary}
      fetchDashboardData={fetchDashboardData}
    />
  );
}