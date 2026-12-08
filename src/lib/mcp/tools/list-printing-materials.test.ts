import { ToolContext } from "@lovable.dev/mcp-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import tool from "./list-printing-materials";

const mocks = vi.hoisted(() => {
  const order = vi.fn();
  const select = vi.fn(() => ({ order }));
  const from = vi.fn(() => ({ select }));
  const client = vi.fn(() => ({ from }));
  return { order, select, from, client };
});
vi.mock("../supabase", () => ({ supabaseForUser: mocks.client }));

function customer() {
  const ctx = new ToolContext(undefined);
  vi.spyOn(ctx, "isAuthenticated").mockReturnValue(true);
  return ctx;
}

describe("customer printing material catalog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.order.mockResolvedValue({ data: [], error: null });
  });

  it("returns available materials through the caller-scoped safe catalog", async () => {
    mocks.order.mockResolvedValue({
      data: [{ code: "PLA", name: "PLA", family: "PLA", in_stock: true },
        { code: "PETG", name: "PETG", family: "PETG", in_stock: false }],
      error: null,
    });
    const ctx = customer();
    const result = await tool.handler({}, ctx);
    expect(mocks.client).toHaveBeenCalledWith(ctx);
    expect(mocks.from).toHaveBeenCalledWith("printing_material_catalog");
    expect(mocks.select).toHaveBeenCalledWith("code, name, family, in_stock");
    expect(result.structuredContent).toEqual({ materials: [
      { code: "PLA", name: "PLA", family: "PLA", in_stock: true },
      { code: "PETG", name: "PETG", family: "PETG", in_stock: false },
    ] });
  });

  it("does not return internal fields even if the data source includes them", async () => {
    mocks.order.mockResolvedValue({ data: [{
      code: "PLA", name: "PLA", family: "PLA", in_stock: true,
      stock_kg: 50, price_per_kg: 12, internal_notes: "private",
    }], error: null });
    const result = await tool.handler({}, customer());
    expect(result.structuredContent).toEqual({ materials: [
      { code: "PLA", name: "PLA", family: "PLA", in_stock: true },
    ] });
    expect(JSON.stringify(result)).not.toMatch(/stock_kg|price_per_kg|internal_notes|private/);
  });

  it("rejects unauthenticated callers before querying", async () => {
    const result = await tool.handler({}, new ToolContext(undefined));
    expect(result.isError).toBe(true);
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it("reports database failures rather than presenting an empty successful catalog", async () => {
    mocks.order.mockResolvedValue({ data: null, error: { message: "Permission denied" } });
    const result = await tool.handler({}, customer());
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toBeUndefined();
  });
});