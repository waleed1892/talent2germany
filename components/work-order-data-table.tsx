"use client";

import Link from "next/link";
import { useWorkOrders, useDeleteWorkOrder } from "@/hooks/use-work-orders";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Priority, Status } from "@/lib/types";
import { useState, useCallback, useTransition, useEffect } from "react";
import { Trash2 } from "lucide-react";
import { EditWorkOrderDialog } from "@/components/edit-work-order-dialog";

const priorityStyles: Record<Priority, string> = {
  Low: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  Medium:
    "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  High: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const statusStyles: Record<Status, string> = {
  Open: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  "In Progress":
    "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  Done: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function WorkOrderDataTable() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentStatus = searchParams.get("status") ?? "";
  const currentQ = searchParams.get("q") ?? "";

  const filters = {
    ...(currentStatus && { status: currentStatus as Status }),
    ...(currentQ && { q: currentQ }),
  };

  const { data: orders, isLoading, error } = useWorkOrders(filters);
  const deleteMutation = useDeleteWorkOrder();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchVal, setSearchVal] = useState(currentQ);
  const [prevQ, setPrevQ] = useState(currentQ);

  // Sync state if URL search param changed (e.g. back navigation or cleared filters)
  if (currentQ !== prevQ) {
    setPrevQ(currentQ);
    setSearchVal(currentQ);
  }

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      startTransition(() => {
        router.push(`/?${params.toString()}`);
      });
    },
    [router, searchParams]
  );

  // Debounce the updateFilter call
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchVal !== currentQ) {
        updateFilter("q", searchVal);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchVal, currentQ, updateFilter]);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <Input
            placeholder="Search by title..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            aria-label="Search work orders by title"
            className={isPending ? "opacity-50" : ""}
          />
        </div>
        <Select
          value={currentStatus}
          onValueChange={(v) => updateFilter("status", v ?? "")}
        >
          <SelectTrigger
            className="w-full sm:w-44"
            aria-label="Filter by status"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All statuses</SelectItem>
            <SelectItem value="Open">Open</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Done">Done</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-muted-foreground">
          Loading...
        </div>
      ) : error ? (
        <div className="py-12 text-center text-destructive">
          Failed to load work orders.
        </div>
      ) : !orders || orders.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          No work orders found.
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40%]">Title</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/work-orders/${order.id}`}
                      className="hover:underline"
                    >
                      {order.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge className={priorityStyles[order.priority]}>
                      {order.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusStyles[order.status]}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.updatedAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <EditWorkOrderDialog workOrder={order} />
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={deletingId === order.id}
                              aria-label={`Delete ${order.title}`}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          }
                        />
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Delete Work Order
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete &ldquo;
                              {order.title}&rdquo;? This action cannot be
                              undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              variant="destructive"
                              onClick={() => handleDelete(order.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
