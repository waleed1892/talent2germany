import { z } from "zod";

export const workOrderFormSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters")
    .max(80, "Title must be at most 80 characters"),
  description: z
    .string()
    .max(2000, "Description must be at most 2000 characters")
    .default(""),
  priority: z.enum(["Low", "Medium", "High"]),
  status: z.enum(["Open", "In Progress", "Done"]).optional(),
});

export const createWorkOrderSchema = workOrderFormSchema.omit({ status: true });

export const updateWorkOrderSchema = workOrderFormSchema.partial();

export type WorkOrderFormData = z.infer<typeof workOrderFormSchema>;
