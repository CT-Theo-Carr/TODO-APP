import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories, categoryMembers, todos, user } from "@/lib/db/schema";

export type TodoFilter = "all" | "active" | "completed";

export const categoryPalette = [
  "emerald",
  "sky",
  "violet",
  "amber",
  "rose",
  "teal",
] as const;

export type CategoryColor = (typeof categoryPalette)[number];

export function getAutomaticCategoryColor(seed: string): CategoryColor {
  let hash = 0;

  for (const character of seed) {
    hash = (hash * 31 + character.charCodeAt(0)) % categoryPalette.length;
  }

  return categoryPalette[Math.abs(hash) % categoryPalette.length];
}

export function isCategoryColor(color: string): color is CategoryColor {
  return categoryPalette.includes(color as CategoryColor);
}

export async function ensureDefaultCategory(userId: string) {
  const existing = await db
    .select({ id: categoryMembers.categoryId })
    .from(categoryMembers)
    .where(eq(categoryMembers.userId, userId))
    .limit(1);

  if (existing.length > 0) {
    return;
  }

  const categoryId = crypto.randomUUID();

  await db.insert(categories).values({
    id: categoryId,
    name: "Personal",
    color: getAutomaticCategoryColor(`${userId}:Personal`),
    ownerId: userId,
  });

  await db.insert(categoryMembers).values({
    categoryId,
    userId,
    role: "owner",
  });
}

export async function getMembership(categoryId: string, userId: string) {
  const [membership] = await db
    .select()
    .from(categoryMembers)
    .where(and(eq(categoryMembers.categoryId, categoryId), eq(categoryMembers.userId, userId)))
    .limit(1);

  return membership ?? null;
}

export async function requireCategoryMember(categoryId: string, userId: string) {
  const membership = await getMembership(categoryId, userId);

  if (!membership) {
    throw new Error("You do not have access to this category.");
  }

  return membership;
}

export async function requireCategoryOwner(categoryId: string, userId: string) {
  const membership = await requireCategoryMember(categoryId, userId);

  if (membership.role !== "owner") {
    throw new Error("Only the category owner can do that.");
  }

  return membership;
}

export async function getDashboardData(userId: string, filter: TodoFilter = "all") {
  await ensureDefaultCategory(userId);

  const categoryRows = await db
    .select({
      id: categories.id,
      name: categories.name,
      color: categories.color,
      ownerId: categories.ownerId,
      role: categoryMembers.role,
      createdAt: categories.createdAt,
    })
    .from(categoryMembers)
    .innerJoin(categories, eq(categoryMembers.categoryId, categories.id))
    .where(eq(categoryMembers.userId, userId))
    .orderBy(desc(categories.createdAt));

  const categoryIds = categoryRows.map((category) => category.id);

  if (categoryIds.length === 0) {
    return {
      categories: [],
      filter,
    };
  }

  const todoRows = await db
    .select()
    .from(todos)
    .where(inArray(todos.categoryId, categoryIds))
    .orderBy(desc(todos.createdAt));

  const memberRows = await db
    .select({
      id: categoryMembers.id,
      categoryId: categoryMembers.categoryId,
      userId: categoryMembers.userId,
      role: categoryMembers.role,
      name: user.name,
      email: user.email,
    })
    .from(categoryMembers)
    .innerJoin(user, eq(categoryMembers.userId, user.id))
    .where(inArray(categoryMembers.categoryId, categoryIds));

  return {
    filter,
    categories: categoryRows.map((category) => {
      const allTodos = todoRows.filter((todo) => todo.categoryId === category.id);
      const visibleTodos =
        filter === "active"
          ? allTodos.filter((todo) => !todo.completed)
          : filter === "completed"
            ? allTodos.filter((todo) => todo.completed)
            : allTodos;

      return {
        ...category,
        color: isCategoryColor(category.color)
          ? category.color
          : getAutomaticCategoryColor(category.id),
        todos: visibleTodos,
        totalTodoCount: allTodos.length,
        activeTodoCount: allTodos.filter((todo) => !todo.completed).length,
        completedTodoCount: allTodos.filter((todo) => todo.completed).length,
        members: memberRows.filter((member) => member.categoryId === category.id),
      };
    }),
  };
}
