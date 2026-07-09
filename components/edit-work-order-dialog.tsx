"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldLabel,
  FieldGroup,
  FieldError,
} from "@/components/ui/field";
import { workOrderFormSchema } from "@/lib/validations";
import { useUpdateWorkOrder } from "@/hooks/use-work-orders";
import type { WorkOrder } from "@/lib/types";
import { Edit } from "lucide-react";

type Props = {
  workOrder: WorkOrder;
  trigger?: React.ReactElement;
};

export function EditWorkOrderDialog({ workOrder, trigger }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const updateMutation = useUpdateWorkOrder(workOrder.id);
  const [apiError, setApiError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(workOrderFormSchema),
    defaultValues: {
      title: workOrder.title,
      description: workOrder.description,
      priority: workOrder.priority,
      status: workOrder.status,
    },
  });

  const priority = watch("priority");
  const status = watch("status");

  async function onSubmit(data: Record<string, unknown>) {
    setApiError(null);
    setFieldErrors({});

    try {
      await updateMutation.mutateAsync(data as never);
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      if (err && typeof err === "object" && "fieldErrors" in err) {
        setFieldErrors(
          (err as { fieldErrors: Record<string, string[]> }).fieldErrors
        );
      } else if (err && typeof err === "object" && "error" in err) {
        setApiError((err as { error: string }).error);
      } else {
        setApiError("An unexpected error occurred");
      }
    }
  }

  const isPending = isSubmitting || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Edit ${workOrder.title}`}
            >
              <Edit className="size-3.5" />
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Work Order</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          {apiError && (
            <div
              className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              role="alert"
            >
              {apiError}
            </div>
          )}

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="edit-title">Title</FieldLabel>
              <Input
                id="edit-title"
                {...register("title")}
                aria-invalid={!!errors.title || !!fieldErrors.title}
              />
              <FieldError
                errors={[
                  errors.title
                    ? { message: errors.title.message?.toString() }
                    : undefined,
                  fieldErrors.title
                    ? { message: fieldErrors.title[0] }
                    : undefined,
                ].filter(Boolean)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-description">Description</FieldLabel>
              <Textarea
                id="edit-description"
                rows={3}
                {...register("description")}
                aria-invalid={
                  !!errors.description || !!fieldErrors.description
                }
              />
              <FieldError
                errors={[
                  errors.description
                    ? { message: errors.description.message?.toString() }
                    : undefined,
                  fieldErrors.description
                    ? { message: fieldErrors.description[0] }
                    : undefined,
                ].filter(Boolean)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-priority">Priority</FieldLabel>
              <Select
                value={priority}
                onValueChange={(v) =>
                  setValue("priority", v ?? "Medium", {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="edit-priority" aria-label="Priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-status">Status</FieldLabel>
              <Select
                value={status}
                onValueChange={(v) =>
                  setValue("status", v ?? "Open", { shouldValidate: true })
                }
              >
                <SelectTrigger id="edit-status" aria-label="Status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Done">Done</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
