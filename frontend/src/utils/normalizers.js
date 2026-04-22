export const normalizeComponent = (item = {}) => ({
    id: item.id,
    name: item.name || "",
    category: item.category || "",
    repairPrice: Number(item.repairPrice ?? item.repair_price ?? 0),
    replacementPrice: Number(item.replacementPrice ?? item.replacement_price ?? 0),
    purchaseCost: Number(item.purchaseCost ?? item.purchase_cost ?? 0),
    vendor: item.vendor || "",
});

export const normalizeVehicle = (item = {}) => ({
    id: item.id,
    vehicleNumber: item.vehicleNumber ?? item.vehicle_number ?? "",
    customerName: item.customerName ?? item.customer_name ?? "",
    model: item.model ?? "",
    repairRequirement: item.repairRequirement ?? item.repair_requirement ?? "",
    issueDescription: item.issueDescription ?? item.issue_description ?? "",
    status: item.status ?? "pending",
});

export const normalizeIssue = (item = {}) => ({
    id: item.id,
    vehicleId: item.vehicleId ?? item.vehicle ?? item.vehicle_id ?? "",
    vehicleNumber: item.vehicleNumber ?? item.vehicle_number ?? "",
    issueTitle: item.issueTitle ?? item.issue_title ?? item.title ?? "",
    description: item.description ?? "",
    resolutionType: item.resolutionType ?? item.resolution_type ?? "repair",
    componentName: item.componentName ?? item.component_name ?? "",
    partsCost: Number(item.partsCost ?? item.parts_cost ?? 0),
    laborCharge: Number(item.laborCharge ?? item.labor_charge ?? 0),
    miscCharge: Number(item.miscCharge ?? item.misc_charge ?? 0),
    total: Number(item.total ?? 0),
    paymentStatus: item.paymentStatus ?? item.payment_status ?? "Pending",
});

export const normalizePayment = (item = {}) => ({
    id: item.id,
    vehicleId: item.vehicleId ?? item.vehicle ?? item.vehicle_id ?? "",
    issueId: item.issueId ?? item.issue ?? item.issue_id ?? "",
    amount: Number(item.amount ?? item.total ?? item.total_amount ?? 0),
    status: item.status ?? "Paid",
    paidAt: item.paidAt ?? item.paid_at ?? item.created_at ?? new Date().toISOString(),
});

export const normalizeRevenueSummary = (item = {}) => ({
    totalRevenue: Number(item.totalRevenue ?? item.total_revenue ?? item.totalrevenue ?? 0),
    daily: Array.isArray(item.daily) ? item.daily : [],
    monthly: Array.isArray(item.monthly) ? item.monthly : [],
    yearly: Array.isArray(item.yearly) ? item.yearly : [],
});