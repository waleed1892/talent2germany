import { NextRequest, NextResponse } from "next/server";
import { getWorkOrders, createWorkOrder } from "@/lib/db";
import { createWorkOrderSchema } from "@/lib/validations";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") as
    | "Open"
    | "In Progress"
    | "Done"
    | null;
  const q = searchParams.get("q");

  const filters: { status?: "Open" | "In Progress" | "Done"; q?: string } = {};
  if (status && ["Open", "In Progress", "Done"].includes(status)) {
    filters.status = status;
  }
  if (q) {
    filters.q = q;
  }

  const orders = getWorkOrders(filters);
  return NextResponse.json(orders);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createWorkOrderSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      return NextResponse.json(
        { error: "Validation failed", fieldErrors },
        { status: 400 }
      );
    }

    const order = createWorkOrder(parsed.data);
    return NextResponse.json(order, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
