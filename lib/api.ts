import type {
  WorkOrder,
  CreateWorkOrderInput,
  UpdateWorkOrderInput,
  WorkOrderFilters,
} from "./types";

const BASE = "/api/work-orders";

export async function fetchWorkOrders(
  filters?: WorkOrderFilters
): Promise<WorkOrder[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.q) params.set("q", filters.q);

  const query = params.toString();
  const url = query ? `${BASE}?${query}` : BASE;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch work orders");
  return res.json();
}

export async function fetchWorkOrderById(
  id: string
): Promise<WorkOrder> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error("Work order not found");
  return res.json();
}

export async function createWorkOrderApi(
  input: CreateWorkOrderInput
): Promise<WorkOrder> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
}

export async function updateWorkOrderApi(
  id: string,
  input: UpdateWorkOrderInput
): Promise<WorkOrder> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
}

export async function deleteWorkOrderApi(
  id: string
): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const data = await res.json();
    throw data;
  }
}
