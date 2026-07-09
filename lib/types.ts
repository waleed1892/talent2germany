export type Priority = "Low" | "Medium" | "High";
export type Status = "Open" | "In Progress" | "Done";

export type WorkOrder = {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  updatedAt: string;
};

export type CreateWorkOrderInput = {
  title: string;
  description: string;
  priority: Priority;
};

export type UpdateWorkOrderInput = Partial<CreateWorkOrderInput> & {
  status?: Status;
};

export type WorkOrderFilters = {
  status?: Status;
  q?: string;
};
