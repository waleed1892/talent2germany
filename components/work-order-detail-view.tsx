"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWorkOrder, useUpdateWorkOrder, useDeleteWorkOrder } from "@/hooks/use-work-orders";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EditWorkOrderDialog } from "@/components/edit-work-order-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Priority, Status, WorkOrder } from "@/lib/types";
import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Clock,
  Edit2,
  Trash2,
  Play,
  CheckCircle,
  Pause,
  RotateCcw,
  AlertTriangle,
  FileText,
  type LucideIcon,
} from "lucide-react";

type Props = {
  initialOrder: WorkOrder;
};

const priorityStyles: Record<Priority, { badge: string; text: string; bg: string; icon: LucideIcon }> = {
  Low: {
    badge: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/50",
    text: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50/50 dark:bg-blue-950/20",
    icon: AlertTriangle,
  },
  Medium: {
    badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50",
    text: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50/50 dark:bg-amber-950/20",
    icon: AlertTriangle,
  },
  High: {
    badge: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/50",
    text: "text-red-700 dark:text-red-300",
    bg: "bg-red-50/50 dark:bg-red-950/20",
    icon: AlertTriangle,
  },
};

const statusStyles: Record<Status, { badge: string; border: string; glow: string; text: string }> = {
  Open: {
    badge: "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
    border: "border-zinc-200 dark:border-zinc-800",
    glow: "bg-zinc-500",
    text: "text-zinc-600 dark:text-zinc-400",
  },
  "In Progress": {
    badge: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-900/50",
    border: "border-purple-200 dark:border-purple-900/40",
    glow: "bg-purple-500 animate-pulse",
    text: "text-purple-600 dark:text-purple-400",
  },
  Done: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50",
    border: "border-emerald-200 dark:border-emerald-900/40",
    glow: "bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-400",
  },
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function WorkOrderDetailView({ initialOrder }: Props) {
  const router = useRouter();
  const { data: order = initialOrder } = useWorkOrder(initialOrder.id);
  const updateMutation = useUpdateWorkOrder(order.id);
  const deleteMutation = useDeleteWorkOrder();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleStatusChange(newStatus: Status) {
    const promise = updateMutation.mutateAsync({ status: newStatus });
    toast.promise(promise, {
      loading: `Updating status to ${newStatus}...`,
      success: `Status updated to ${newStatus}`,
      error: "Failed to update status",
    });
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteMutation.mutateAsync(order.id);
      toast.success("Work order deleted successfully");
      router.push("/");
    } catch {
      toast.error("Failed to delete work order");
      setIsDeleting(false);
    }
  }

  // Progress timeline config
  const steps: { label: Status; desc: string }[] = [
    { label: "Open", desc: "Assigned & awaiting work" },
    { label: "In Progress", desc: "Technician actively working" },
    { label: "Done", desc: "Job completed" },
  ];

  const currentStepIndex = steps.findIndex((s) => s.label === order.status);

  return (
    <div className="w-full px-4 lg:px-6 space-y-6">
      {/* Header / Breadcrumb navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
          <ArrowLeft className="mr-1.5 size-4 transition-transform group-hover:-translate-x-1" />
          Back to Work Orders
        </Link>

        <div className="flex items-center gap-2">
          <EditWorkOrderDialog
            workOrder={order}
            trigger={
              <Button variant="outline" size="sm" className="h-9 gap-1.5">
                <Edit2 className="size-3.5" />
                Edit Order
              </Button>
            }
          />

          <AlertDialog>
            <AlertDialogTrigger
              render={
                <Button variant="outline" size="sm" className="h-9 gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30">
                  <Trash2 className="size-3.5" />
                  Delete
                </Button>
              }
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Work Order</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete &ldquo;{order.title}&rdquo;? This action cannot be undone and will permanently remove this record.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Details & Progress Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Progress Timeline Tracker */}
          <div className="rounded-xl border bg-card p-6 shadow-xs space-y-6">
            <h3 className="text-sm font-medium text-muted-foreground">Work Status Tracker</h3>
            
            {/* Visual steps */}
            <div className="relative flex flex-col sm:flex-row justify-between gap-6 sm:gap-2">
              {/* Connecting line */}
              <div className="absolute left-[15px] sm:left-0 top-0 sm:top-[15px] bottom-0 sm:bottom-auto w-[2px] sm:w-full h-full sm:h-[2px] bg-border -z-10" />
              <div
                className="absolute left-[15px] sm:left-0 top-0 sm:top-[15px] w-[2px] sm:h-[2px] bg-primary transition-all duration-500 ease-in-out -z-10"
                style={{
                  height: typeof window !== "undefined" && window.innerWidth < 640 ? `${(currentStepIndex / 2) * 100}%` : "2px",
                  width: typeof window !== "undefined" && window.innerWidth >= 640 ? `${(currentStepIndex / 2) * 100}%` : "2px",
                }}
              />

              {steps.map((step, idx) => {
                const isActive = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div key={step.label} className="flex sm:flex-col items-start sm:items-center text-left sm:text-center gap-4 sm:gap-2 flex-1">
                    {/* Circle Indicator */}
                    <div
                      className={`flex size-8 items-center justify-center rounded-full border-2 font-medium text-sm transition-all duration-300 ${
                        isCurrent
                          ? "bg-primary border-primary text-primary-foreground shadow-md ring-4 ring-primary/10"
                          : isActive
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-card border-border text-muted-foreground"
                      }`}
                    >
                      {isActive && !isCurrent ? (
                        <CheckCircle className="size-4" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    {/* Labels */}
                    <div className="space-y-0.5">
                      <p className={`font-semibold text-sm ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                        {step.label}
                      </p>
                      <p className="text-xs text-muted-foreground hidden sm:block">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card: Main Info & Description */}
          <div className="rounded-xl border bg-card shadow-xs overflow-hidden">
            <div className="border-b bg-muted/30 px-6 py-4 flex items-center gap-2">
              <FileText className="size-4 text-muted-foreground" />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Work Order Details</span>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">{order.title}</h1>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Job Scope / Description</h4>
                {order.description ? (
                  <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap rounded-lg bg-muted/20 border p-4">
                    {order.description}
                  </p>
                ) : (
                  <p className="text-sm italic text-muted-foreground">No description provided for this work order.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Metadata & Quick Actions */}
        <div className="space-y-6">
          {/* Card: Metadata panel */}
          <div className="rounded-xl border bg-card p-6 shadow-xs space-y-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-3">Status Overview</h3>
            
            <div className="space-y-4">
              {/* Status Row */}
              <div className="flex items-center justify-between border-b pb-3">
                <span className="text-sm text-muted-foreground">Current Status</span>
                <div className="flex items-center gap-2">
                  <span className={`inline-block size-2 rounded-full ${statusStyles[order.status].glow}`} />
                  <Badge className={`border px-2 py-0.5 text-xs font-medium ${statusStyles[order.status].badge}`}>
                    {order.status}
                  </Badge>
                </div>
              </div>

              {/* Priority Row */}
              <div className="flex items-center justify-between border-b pb-3">
                <span className="text-sm text-muted-foreground">Job Priority</span>
                <Badge className={`border px-2 py-0.5 text-xs font-medium ${priorityStyles[order.priority].badge}`}>
                  {order.priority}
                </Badge>
              </div>

              {/* Updated Row */}
              <div className="space-y-1.5">
                <span className="text-xs text-muted-foreground block">Last Synced / Updated</span>
                <div className="flex items-center gap-1.5 text-sm text-foreground/80">
                  <Clock className="size-3.5 text-muted-foreground" />
                  <span>{formatDate(order.updatedAt)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Quick Actions Panel */}
          <div className="rounded-xl border bg-card p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Quick Action Console</h3>
            <p className="text-xs text-muted-foreground">Update the work status immediately without opening dialogs:</p>

            <div className="flex flex-col gap-2 pt-2">
              {order.status === "Open" && (
                <Button
                  onClick={() => handleStatusChange("In Progress")}
                  disabled={updateMutation.isPending}
                  className="w-full gap-2 bg-purple-600 hover:bg-purple-700 text-white font-medium"
                >
                  <Play className="size-4 fill-current" />
                  Start Progress
                </Button>
              )}

              {order.status === "In Progress" && (
                <>
                  <Button
                    onClick={() => handleStatusChange("Done")}
                    disabled={updateMutation.isPending}
                    className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                  >
                    <CheckCircle className="size-4" />
                    Complete Work Order
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleStatusChange("Open")}
                    disabled={updateMutation.isPending}
                    className="w-full gap-2 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium"
                  >
                    <Pause className="size-4" />
                    Pause / Reset Status
                  </Button>
                </>
              )}

              {order.status === "Done" && (
                <Button
                  variant="outline"
                  onClick={() => handleStatusChange("Open")}
                  disabled={updateMutation.isPending}
                  className="w-full gap-2 text-primary border-primary/20 hover:bg-primary/5 font-medium"
                >
                  <RotateCcw className="size-4" />
                  Reopen Work Order
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
