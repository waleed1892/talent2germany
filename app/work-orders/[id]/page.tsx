import { notFound } from "next/navigation";
import { getWorkOrderById } from "@/lib/db";
import { WorkOrderDetailView } from "@/components/work-order-detail-view";

export const dynamic = "force-dynamic";

export default async function WorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getWorkOrderById(id);

  if (!order) {
    notFound();
  }

  return <WorkOrderDetailView initialOrder={order} />;
}
