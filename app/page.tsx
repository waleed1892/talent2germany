import { Suspense } from "react";
import { WorkOrderDataTable } from "@/components/work-order-data-table";
import { CreateWorkOrderDialog } from "@/components/create-work-order-dialog";

export default function HomePage() {
  return (
    <div className="px-4 lg:px-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">All Work Orders</h2>
        <CreateWorkOrderDialog />
      </div>
      <Suspense
        fallback={
          <div className="py-12 text-center text-muted-foreground">
            Loading...
          </div>
        }
      >
        <WorkOrderDataTable />
      </Suspense>
    </div>
  );
}
