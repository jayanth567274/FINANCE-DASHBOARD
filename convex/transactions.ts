import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const add = mutation({
  args: {
    date: v.string(),
    description: v.string(),
    amount: v.number(),
    category: v.string(),
    type: v.union(v.literal("income"), v.literal("expense")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.db.insert("transactions", { ...args, userId });
  },
});

export const update = mutation({
  args: {
    id: v.id("transactions"),
    date: v.string(),
    description: v.string(),
    amount: v.number(),
    category: v.string(),
    type: v.union(v.literal("income"), v.literal("expense")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const { id, ...rest } = args;
    const existing = await ctx.db.get(id);
    if (!existing || existing.userId !== userId) throw new Error("Not found");
    await ctx.db.patch(id, rest);
  },
});

export const remove = mutation({
  args: { id: v.id("transactions") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) throw new Error("Not found");
    await ctx.db.delete(args.id);
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const existing = await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
    if (existing) return;

    const seedData = [
      { date: "2025-06-01", description: "Monthly Salary", amount: 5500, category: "Salary", type: "income" as const },
      { date: "2025-06-02", description: "Rent Payment", amount: 1400, category: "Housing", type: "expense" as const },
      { date: "2025-06-03", description: "Grocery Store", amount: 120, category: "Food", type: "expense" as const },
      { date: "2025-06-04", description: "Netflix", amount: 15, category: "Entertainment", type: "expense" as const },
      { date: "2025-06-05", description: "Freelance Project", amount: 800, category: "Freelance", type: "income" as const },
      { date: "2025-06-06", description: "Electric Bill", amount: 95, category: "Utilities", type: "expense" as const },
      { date: "2025-06-07", description: "Restaurant Dinner", amount: 65, category: "Food", type: "expense" as const },
      { date: "2025-06-08", description: "Gym Membership", amount: 40, category: "Health", type: "expense" as const },
      { date: "2025-06-09", description: "Amazon Purchase", amount: 89, category: "Shopping", type: "expense" as const },
      { date: "2025-06-10", description: "Gas Station", amount: 55, category: "Transport", type: "expense" as const },
      { date: "2025-06-11", description: "Dividend Income", amount: 220, category: "Investment", type: "income" as const },
      { date: "2025-06-12", description: "Coffee Shop", amount: 18, category: "Food", type: "expense" as const },
      { date: "2025-06-13", description: "Internet Bill", amount: 60, category: "Utilities", type: "expense" as const },
      { date: "2025-06-14", description: "Clothing Store", amount: 145, category: "Shopping", type: "expense" as const },
      { date: "2025-06-15", description: "Pharmacy", amount: 32, category: "Health", type: "expense" as const },
      { date: "2025-05-01", description: "Monthly Salary", amount: 5500, category: "Salary", type: "income" as const },
      { date: "2025-05-02", description: "Rent Payment", amount: 1400, category: "Housing", type: "expense" as const },
      { date: "2025-05-05", description: "Grocery Store", amount: 135, category: "Food", type: "expense" as const },
      { date: "2025-05-08", description: "Freelance Project", amount: 600, category: "Freelance", type: "income" as const },
      { date: "2025-05-10", description: "Electric Bill", amount: 88, category: "Utilities", type: "expense" as const },
      { date: "2025-05-12", description: "Restaurant", amount: 72, category: "Food", type: "expense" as const },
      { date: "2025-05-15", description: "Gym Membership", amount: 40, category: "Health", type: "expense" as const },
      { date: "2025-05-18", description: "Gas Station", amount: 50, category: "Transport", type: "expense" as const },
      { date: "2025-05-20", description: "Shopping Mall", amount: 200, category: "Shopping", type: "expense" as const },
      { date: "2025-05-22", description: "Dividend Income", amount: 180, category: "Investment", type: "income" as const },
      { date: "2025-04-01", description: "Monthly Salary", amount: 5500, category: "Salary", type: "income" as const },
      { date: "2025-04-02", description: "Rent Payment", amount: 1400, category: "Housing", type: "expense" as const },
      { date: "2025-04-05", description: "Grocery Store", amount: 110, category: "Food", type: "expense" as const },
      { date: "2025-04-08", description: "Freelance Project", amount: 1200, category: "Freelance", type: "income" as const },
      { date: "2025-04-10", description: "Electric Bill", amount: 102, category: "Utilities", type: "expense" as const },
      { date: "2025-04-14", description: "Doctor Visit", amount: 150, category: "Health", type: "expense" as const },
      { date: "2025-04-18", description: "Gas Station", amount: 60, category: "Transport", type: "expense" as const },
      { date: "2025-04-22", description: "Online Course", amount: 99, category: "Education", type: "expense" as const },
    ];

    for (const item of seedData) {
      await ctx.db.insert("transactions", { ...item, userId });
    }
  },
});
