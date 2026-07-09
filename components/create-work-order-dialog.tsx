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
import { useCreateWorkOrder } from "@/hooks/use-work-orders";
import { Plus } from "lucide-react";

export function CreateWorkOrderDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const createMutation = useCreateWorkOrder();
  const [apiError, setApiError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(workOrderFormSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "Medium" as const,
    },
  });

  const priority = watch("priority");

  async function onSubmit(data: Record<string, unknown>) {
    setApiError(null);
    setFieldErrors({});

    try {
      const { status: _status, ...createData } = data;
      await createMutation.mutateAsync(createData as never);
      reset();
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

  const isPending = isSubmitting || createMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Plus className="mr-1 size-4" />
            New Work Order
          </Button>
        }
      />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New Work Order</DialogTitle>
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
              <FieldLabel htmlFor="dialog-title">Title</FieldLabel>
              <Input
                id="dialog-title"
                placeholder="e.g. Replace brake pads on delivery van"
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
              <FieldLabel htmlFor="dialog-description">Description</FieldLabel>
              <Textarea
                id="dialog-description"
                placeholder="Describe the work required..."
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
              <FieldLabel htmlFor="dialog-priority">Priority</FieldLabel>
              <Select
                value={priority}
                onValueChange={(v) =>
                  setValue("priority", v ?? "Medium", {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger
                  id="dialog-priority"
                  aria-label="Priority"
                  aria-invalid={!!errors.priority || !!fieldErrors.priority}
                >
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
              <FieldError
                errors={[
                  errors.priority
                    ? { message: errors.priority.message?.toString() }
                    : undefined,
                  fieldErrors.priority
                    ? { message: fieldErrors.priority[0] }
                    : undefined,
                ].filter(Boolean)}
              />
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
                {isPending ? "Creating..." : "Create"}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
