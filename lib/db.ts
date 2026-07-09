import fs from "node:fs";
import path from "node:path";
import { v4 as uuidv4 } from "uuid";
import type {
  WorkOrder,
  CreateWorkOrderInput,
  UpdateWorkOrderInput,
  WorkOrderFilters,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "work-orders.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

function readAll(): WorkOrder[] {
  ensureDataDir();
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeAll(orders: WorkOrder[]) {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2), "utf-8");
}

export function getWorkOrders(filters?: WorkOrderFilters): WorkOrder[] {
  const orders = readAll().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  if (filters?.status) {
    return orders.filter((o) => o.status === filters.status);
  }

  if (filters?.q) {
    const query = filters.q.toLowerCase();
    return orders.filter((o) => o.title.toLowerCase().includes(query));
  }

  return orders;
}

export function getWorkOrderById(id: string): WorkOrder | null {
  const orders = readAll();
  return orders.find((o) => o.id === id) ?? null;
}

export function createWorkOrder(input: CreateWorkOrderInput): WorkOrder {
  const orders = readAll();
  const now = new Date().toISOString();
  const order: WorkOrder = {
    id: uuidv4(),
    title: input.title,
    description: input.description,
    priority: input.priority,
    status: "Open",
    updatedAt: now,
  };
  orders.push(order);
  writeAll(orders);
  return order;
}

export function updateWorkOrder(
  id: string,
  input: UpdateWorkOrderInput
): WorkOrder | null {
  const orders = readAll();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;

  const now = new Date().toISOString();
  const updated: WorkOrder = {
    ...orders[idx],
    ...(input.title !== undefined && { title: input.title }),
    ...(input.description !== undefined && { description: input.description }),
    ...(input.priority !== undefined && { priority: input.priority }),
    ...(input.status !== undefined && { status: input.status }),
    updatedAt: now,
  };

  orders[idx] = updated;
  writeAll(orders);
  return updated;
}

export function deleteWorkOrder(id: string): boolean {
  const orders = readAll();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return false;

  orders.splice(idx, 1);
  writeAll(orders);
  return true;
}

export function seedWorkOrders() {
  const sampleOrders: CreateWorkOrderInput[] = [
    {
      title: "Replace brake pads on delivery van",
      description:
        "Front brake pads are worn down to 2mm. Replace with OEM parts.",
      priority: "High",
    },
    {
      title: "Fix leaking pipe under sink - Unit 4B",
      description:
        "Tenant reported water leaking from pipe under kitchen sink. Needs immediate attention to prevent water damage.",
      priority: "Medium",
    },
    {
      title: "Annual HVAC maintenance - Building A",
      description:
        "Perform routine maintenance on all HVAC units in Building A. Includes filter replacement and coil cleaning.",
      priority: "Low",
    },
    {
      title: "Repair garage door opener",
      description:
        "Garage door opener motor is making unusual noise and intermittently failing to close.",
      priority: "Medium",
    },
    {
      title: "Replace light fixtures in hallway",
      description:
        "Replace 10 fluorescent tube fixtures with LED panels on the third floor corridor.",
      priority: "Low",
    },
    {
      title: "Emergency electrical outage - Server Room",
      description:
        "Server room experienced a power surge. UPS needs inspection and reset. Critical infrastructure.",
      priority: "High",
    },
  ];

  const orders = readAll();
  const existingTitles = new Set(orders.map((o) => o.title));
  const statuses: WorkOrder["status"][] = [
    "Open",
    "In Progress",
    "Done",
    "Open",
    "Done",
    "In Progress",
  ];

  const newOrders: WorkOrder[] = sampleOrders
    .filter((s) => !existingTitles.has(s.title))
    .map((input, i) => {
      const orderDate = new Date(
        Date.now() - (sampleOrders.length - i) * 3600000
      );
      return {
        id: uuidv4(),
        ...input,
        status: statuses[i],
        updatedAt: orderDate.toISOString(),
      };
    });

  if (newOrders.length === 0) {
    console.log("Sample data already exists. Skipping seed.");
    return;
  }

  writeAll([...orders, ...newOrders]);
  console.log(
    `Seeded ${newOrders.length} new work orders. Total: ${orders.length + newOrders.length}`
  );
}
