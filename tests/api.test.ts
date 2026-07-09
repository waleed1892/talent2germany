import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { GET as listGET, POST as listPOST } from "@/app/api/work-orders/route";
import {
  GET as detailGET,
  PUT as detailPUT,
  DELETE as detailDELETE,
} from "@/app/api/work-orders/[id]/route";

const DATA_FILE = path.join(process.cwd(), "data", "work-orders.json");

function clearData() {
  if (fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

describe("Work Orders API Endpoints", () => {
  beforeEach(() => {
    clearData();
  });

  afterEach(() => {
    clearData();
  });

  it("POST returns 400 when validation fails", async () => {
    const req = new NextRequest("http://localhost:3000/api/work-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "A", // too short (min 2 chars)
        priority: "InvalidPriority", // invalid enum
      }),
    });

    const response = await listPOST(req);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBe("Validation failed");
    expect(data.fieldErrors.title).toBeDefined();
    expect(data.fieldErrors.priority).toBeDefined();
  });

  it("POST creates a new work order and GET lists it", async () => {
    // 1. Create a work order
    const createReq = new NextRequest("http://localhost:3000/api/work-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Install new router",
        description: "Install Cisco router in main office",
        priority: "High",
      }),
    });

    const createRes = await listPOST(createReq);
    expect(createRes.status).toBe(201);
    const createdOrder = await createRes.json();
    expect(createdOrder.id).toBeDefined();
    expect(createdOrder.title).toBe("Install new router");
    expect(createdOrder.status).toBe("Open");

    // 2. GET all work orders
    const getReq = new NextRequest("http://localhost:3000/api/work-orders");
    const getRes = await listGET(getReq);
    expect(getRes.status).toBe(200);
    const list = await getRes.json();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(createdOrder.id);
  });

  it("GET supports query parameters for status and text search", async () => {
    // Create one High-Open order
    await listPOST(
      new NextRequest("http://localhost:3000/api/work-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Check AC Unit",
          description: "Routine maintenance",
          priority: "Low",
        }),
      })
    );

    // Create another High-Open order
    const order2Res = await listPOST(
      new NextRequest("http://localhost:3000/api/work-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Fix electrical breaker",
          description: "Power surge in unit B",
          priority: "High",
        }),
      })
    );
    const order2 = await order2Res.json();

    // Verify q text search
    const searchReq = new NextRequest("http://localhost:3000/api/work-orders?q=breaker");
    const searchRes = await listGET(searchReq);
    expect(searchRes.status).toBe(200);
    const searchList = await searchRes.json();
    expect(searchList).toHaveLength(1);
    expect(searchList[0].title).toBe("Fix electrical breaker");

    // Update status to Done for testing status filter
    await detailPUT(
      new NextRequest(`http://localhost:3000/api/work-orders/${order2.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Done" }),
      }),
      { params: Promise.resolve({ id: order2.id }) }
    );

    // Verify status filtering
    const filterReq = new NextRequest("http://localhost:3000/api/work-orders?status=Done");
    const filterRes = await listGET(filterReq);
    expect(filterRes.status).toBe(200);
    const filterList = await filterRes.json();
    expect(filterList).toHaveLength(1);
    expect(filterList[0].id).toBe(order2.id);
  });

  it("GET, PUT, and DELETE work-orders/:id details", async () => {
    const createReq = new NextRequest("http://localhost:3000/api/work-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Inspect ceiling fan",
        description: "Slight wobble",
        priority: "Low",
      }),
    });

    const createRes = await listPOST(createReq);
    const created = await createRes.json();

    // 1. GET detail
    const detailReq = new NextRequest(`http://localhost:3000/api/work-orders/${created.id}`);
    const detailRes = await detailGET(detailReq, { params: Promise.resolve({ id: created.id }) });
    expect(detailRes.status).toBe(200);
    const detail = await detailRes.json();
    expect(detail.title).toBe("Inspect ceiling fan");

    // 2. PUT update
    const updateReq = new NextRequest(`http://localhost:3000/api/work-orders/${created.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Inspect ceiling fan thoroughly", status: "In Progress" }),
    });
    const updateRes = await detailPUT(updateReq, { params: Promise.resolve({ id: created.id }) });
    expect(updateRes.status).toBe(200);
    const updated = await updateRes.json();
    expect(updated.title).toBe("Inspect ceiling fan thoroughly");
    expect(updated.status).toBe("In Progress");

    // 3. DELETE
    const deleteReq = new NextRequest(`http://localhost:3000/api/work-orders/${created.id}`, {
      method: "DELETE",
    });
    const deleteRes = await detailDELETE(deleteReq, { params: Promise.resolve({ id: created.id }) });
    expect(deleteRes.status).toBe(200);

    // Verify 404 on subsequent GET
    const notFoundRes = await detailGET(detailReq, { params: Promise.resolve({ id: created.id }) });
    expect(notFoundRes.status).toBe(404);
  });
});
