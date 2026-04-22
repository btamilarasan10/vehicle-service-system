const API_BASE = "http://127.0.0.1:8000/api";

async function request(path, options = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
        ...options,
    });

    const text = await response.text();
    let data = null;

    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = text;
    }

    if (!response.ok) {
        throw new Error(
            typeof data === "string"
                ? `${response.status} - ${data}`
                : `${response.status} - ${JSON.stringify(data)}`
        );
    }

    return data;
}

export const api = {
    getComponents: () => request("/components/"),
    createComponent: (payload) =>
        request("/components/", { method: "POST", body: JSON.stringify(payload) }),
    updateComponent: (id, payload) =>
        request(`/components/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
    deleteComponent: (id) =>
        request(`/components/${id}/`, { method: "DELETE" }),

    getVehicles: () => request("/vehicles/"),
    createVehicle: (payload) =>
        request("/vehicles/", { method: "POST", body: JSON.stringify(payload) }),
    updateVehicle: (id, payload) =>
        request(`/vehicles/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
    deleteVehicle: (id) =>
        request(`/vehicles/${id}/`, { method: "DELETE" }),

    getIssues: () => request("/issues/"),
    createIssue: (payload) =>
        request("/issues/", { method: "POST", body: JSON.stringify(payload) }),
    updateIssue: (id, payload) =>
        request(`/issues/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
    deleteIssue: (id) =>
        request(`/issues/${id}/`, { method: "DELETE" }),

    getPayments: () => request("/payments/"),
    createPayment: (payload) =>
        request("/payments/", { method: "POST", body: JSON.stringify(payload) }),

    getVehicleBill: (vehicleId) => request(`/vehicles/${vehicleId}/bill/`),
    simulateVehiclePayment: (vehicleId) =>
        request(`/vehicles/${vehicleId}/pay/`, { method: "POST" }),

    getRevenueSummary: () => request("/revenue-summary/"),
};