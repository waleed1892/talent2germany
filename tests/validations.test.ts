import { describe, it, expect } from "vitest";
import {
  createWorkOrderSchema,
  updateWorkOrderSchema,
} from "@/lib/validations";

describe("createWorkOrderSchema", () => {
  it("validates a correct input", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "Fix leaking faucet",
      description: "Kitchen faucet is dripping",
      priority: "Medium",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Fix leaking faucet");
      expect(result.data.priority).toBe("Medium");
    }
  });

  it("rejects a title shorter than 2 characters", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "A",
      description: "",
      priority: "Low",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.title).toBeDefined();
    }
  });

  it("rejects a title longer than 80 characters", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "A".repeat(81),
      description: "",
      priority: "Low",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.title).toBeDefined();
    }
  });

  it("rejects an invalid priority", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "Test",
      description: "",
      priority: "Urgent",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a description longer than 2000 characters", () => {
    const result = createWorkOrderSchema.safeParse({
      title: "Test",
      description: "A".repeat(2001),
      priority: "Low",
    });
    expect(result.success).toBe(false);
  });
});

describe("updateWorkOrderSchema", () => {
  it("accepts partial updates", () => {
    const result = updateWorkOrderSchema.safeParse({
      status: "Done",
    });
    expect(result.success).toBe(true);
  });

  it("accepts all fields", () => {
    const result = updateWorkOrderSchema.safeParse({
      title: "Updated title",
      description: "Updated description",
      priority: "High",
      status: "In Progress",
    });
    expect(result.success).toBe(true);
  });
});
