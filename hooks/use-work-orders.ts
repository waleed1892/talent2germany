"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  fetchWorkOrders,
  fetchWorkOrderById,
  createWorkOrderApi,
  updateWorkOrderApi,
  deleteWorkOrderApi,
} from "@/lib/api";
import type {
  WorkOrderFilters,
  CreateWorkOrderInput,
  UpdateWorkOrderInput,
} from "@/lib/types";

export function useWorkOrders(filters?: WorkOrderFilters) {
  return useQuery({
    queryKey: ["work-orders", filters],
    queryFn: () => fetchWorkOrders(filters),
  });
}

export function useWorkOrder(id: string) {
  return useQuery({
    queryKey: ["work-orders", id],
    queryFn: () => fetchWorkOrderById(id),
    enabled: !!id,
  });
}

export function useCreateWorkOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWorkOrderInput) => createWorkOrderApi(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["work-orders"] });
    },
  });
}

export function useUpdateWorkOrder(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateWorkOrderInput) =>
      updateWorkOrderApi(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["work-orders"] });
      queryClient.invalidateQueries({ queryKey: ["work-orders", id] });
    },
  });
}

export function useDeleteWorkOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteWorkOrderApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["work-orders"] });
    },
  });
}
