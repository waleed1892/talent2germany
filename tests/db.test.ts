import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  createWorkOrder,
  getWorkOrders,
  getWorkOrderById,
  updateWorkOrder,
  deleteWorkOrder,
} from "@/lib/db";
import type { WorkOrder } from "@/lib/types";

const TEST_DATA_FILE = path.join(process.cwd(), "data", "work-orders.json");

function clearData() {
  if (fs.existsSync(TEST_DATA_FILE)) {
    fs.writeFileSync(TEST_DATA_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

describe("db", () => {
  beforeEach(() => {
    clearData();
  });

  afterEach(() => {
    clearData();
  });

  it("creates a work order and lists it", () => {
    const created = createWorkOrder({
      title: "Test order",
      description: "Test description",
      priority: "High",
    });

    expect(created.id).toBeDefined();
    expect(created.title).toBe("Test order");
    expect(created.status).toBe("Open");
    expect(created.priority).toBe("High");

    const orders = getWorkOrders();
    expect(orders).toHaveLength(1);
    expect(orders[0].id).toBe(created.id);
  });

  it("retrieves a work order by id", () => {
    const created = createWorkOrder({
      title: "Find me",
      description: "",
      priority: "Low",
    });

    const found = getWorkOrderById(created.id);
    expect(found).not.toBeNull();
    expect(found!.title).toBe("Find me");
  });

  it("updates a work order", () => {
    const created = createWorkOrder({
      title: "Original",
      description: "",
      priority: "Low",
    });

    const updated = updateWorkOrder(created.id, {
      title: "Updated",
      status: "Done",
    });

    expect(updated).not.toBeNull();
    expect(updated!.title).toBe("Updated");
    expect(updated!.status).toBe("Done");
    expect(updated!.priority).toBe("Low");
  });

  it("deletes a work order", () => {
    const created = createWorkOrder({
      title: "Delete me",
      description: "",
      priority: "Medium",
    });

    const deleted = deleteWorkOrder(created.id);
    expect(deleted).toBe(true);

    const found = getWorkOrderById(created.id);
    expect(found).toBeNull();
  });

  it("filters by status", () => {
    createWorkOrder({ title: "Open order", description: "", priority: "Low" });
    createWorkOrder({
      title: "Done order",
      description: "",
      priority: "Low",
    });
    const allOrders = getWorkOrders();
    const openId = allOrders.find((o) => o.title === "Open order")!.id;
    updateWorkOrder(openId, { status: "Open" });
    const doneId = allOrders.find((o) => o.title === "Done order")!.id;
    updateWorkOrder(doneId, { status: "Done" });

    const doneOrders = getWorkOrders({ status: "Done" });
    expect(doneOrders).toHaveLength(1);
    expect(doneOrders[0].title).toBe("Done order");
  });
});
