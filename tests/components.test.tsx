import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createRoot, Root } from "react-dom/client";
import { act } from "react";
import React from "react";
import { WorkOrderDataTable } from "@/components/work-order-data-table";
import { WorkOrderDetailView } from "@/components/work-order-detail-view";
import type { WorkOrder, WorkOrderFilters } from "@/lib/types";

// Set Act environment flag for React 18/19 compatibility in JSDOM manually
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Mock next/navigation
vi.mock("next/navigation", () => {
  const params = new URLSearchParams();
  return {
    useRouter: () => ({
      push: vi.fn(),
      refresh: vi.fn(),
    }),
    useSearchParams: () => params,
    usePathname: () => "/",
  };
});

// Mock custom work-order hooks
const mockUseWorkOrders = vi.fn();
const mockUseWorkOrder = vi.fn();
const mockUseCreateWorkOrder = vi.fn();
const mockUseUpdateWorkOrder = vi.fn();
const mockUseDeleteWorkOrder = vi.fn();

vi.mock("@/hooks/use-work-orders", () => ({
  useWorkOrders: (filters?: WorkOrderFilters) => mockUseWorkOrders(filters),
  useWorkOrder: (id: string) => mockUseWorkOrder(id),
  useCreateWorkOrder: () => mockUseCreateWorkOrder(),
  useUpdateWorkOrder: (id: string) => mockUseUpdateWorkOrder(id),
  useDeleteWorkOrder: () => mockUseDeleteWorkOrder(),
}));

// Mock Sonner toast to prevent errors
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    promise: vi.fn(),
  },
}));

const sampleOrders: WorkOrder[] = [
  {
    id: "uuid-1",
    title: "Repair warehouse door",
    description: "The rolling door is stuck",
    priority: "High",
    status: "Open",
    updatedAt: "2026-07-09T10:00:00.000Z",
  },
  {
    id: "uuid-2",
    title: "Fix kitchen lighting",
    description: "Replace bulbs",
    priority: "Low",
    status: "Done",
    updatedAt: "2026-07-09T11:00:00.000Z",
  },
];

describe("Custom Application Components Test Suite", () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);

    // Setup consistent default mock returns for all hooks
    mockUseWorkOrders.mockReturnValue({
      data: sampleOrders,
      isLoading: false,
      error: null,
    });
    mockUseWorkOrder.mockReturnValue({
      data: sampleOrders[0],
      isLoading: false,
      error: null,
    });
    mockUseCreateWorkOrder.mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    });
    mockUseUpdateWorkOrder.mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    });
    mockUseDeleteWorkOrder.mockReturnValue({
      mutateAsync: vi.fn(),
      isPending: false,
    });
  });

  afterEach(() => {
    if (root) {
      const activeRoot = root;
      act(() => {
        activeRoot.unmount();
      });
    }
    if (container) {
      container.remove();
    }
    container = null;
    root = null;
    vi.clearAllMocks();
  });

  describe("WorkOrderDataTable Component", () => {
    it("renders a list of work orders in the data table", async () => {
      if (!root) throw new Error("Root is not initialized");
      const activeRoot = root;
      await act(async () => {
        activeRoot.render(<WorkOrderDataTable />);
      });

      expect(container).not.toBeNull();
      const textContent = container!.textContent;
      expect(textContent).toContain("Repair warehouse door");
      expect(textContent).toContain("Fix kitchen lighting");
      expect(textContent).toContain("High");
      expect(textContent).toContain("Low");
    });

    it("displays loading state when fetching work orders", async () => {
      mockUseWorkOrders.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      if (!root) throw new Error("Root is not initialized");
      const activeRoot = root;
      await act(async () => {
        activeRoot.render(<WorkOrderDataTable />);
      });

      expect(container!.textContent).toContain("Loading...");
    });

    it("displays error state when request fails", async () => {
      mockUseWorkOrders.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error("Failed to load"),
      });

      if (!root) throw new Error("Root is not initialized");
      const activeRoot = root;
      await act(async () => {
        activeRoot.render(<WorkOrderDataTable />);
      });

      expect(container!.textContent).toContain("Failed to load work orders.");
    });
  });

  describe("WorkOrderDetailView Component", () => {
    it("renders work order details correctly", async () => {
      if (!root) throw new Error("Root is not initialized");
      const activeRoot = root;
      await act(async () => {
        activeRoot.render(<WorkOrderDetailView initialOrder={sampleOrders[0]} />);
      });

      const textContent = container!.textContent;
      expect(textContent).toContain("Repair warehouse door");
      expect(textContent).toContain("The rolling door is stuck");
      expect(textContent).toContain("High");
      expect(textContent).toContain("Open");
      expect(textContent).toContain("Work Status Tracker");
    });
  });
});
