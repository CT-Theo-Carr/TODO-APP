"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { categories, categoryMembers, todos, user } from "@/lib/db/schema";
import { requireUser } from "@/lib/server/auth";
import {
  categoryPalette,
  getAutomaticCategoryColor,
  requireCategoryMember,
  requireCategoryOwner,
} from "@/lib/server/todos";

const idSchema = z.string().min(1);
const nameSchema = z.string().trim().min(1).max(80);
const titleSchema = z.string().trim().min(1).max(180);
const emailSchema = z.string().trim().email().max(255).toLowerCase();
const colorSchema = z.enum(categoryPalette);

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function refresh() {
  revalidatePath("/");
}

export async function createCategory(formData: FormData) {
  const currentUser = await requireUser();
  const name = nameSchema.parse(value(formData, "name"));
  const categoryId = crypto.randomUUID();

  await db.insert(categories).values({
    id: categoryId,
    name,
    color: getAutomaticCategoryColor(`${currentUser.id}:${name}`),
    ownerId: currentUser.id,
  });

  await db.insert(categoryMembers).values({
    categoryId,
    userId: currentUser.id,
    role: "owner",
  });

  refresh();
}

export async function renameCategory(formData: FormData) {
  const currentUser = await requireUser();
  const categoryId = idSchema.parse(value(formData, "categoryId"));
  const name = nameSchema.parse(value(formData, "name"));

  await requireCategoryOwner(categoryId, currentUser.id);
  await db
    .update(categories)
    .set({ name, updatedAt: new Date() })
    .where(eq(categories.id, categoryId));

  refresh();
}

export async function recolorCategory(formData: FormData) {
  const currentUser = await requireUser();
  const categoryId = idSchema.parse(value(formData, "categoryId"));
  const color = colorSchema.parse(value(formData, "color"));

  await requireCategoryOwner(categoryId, currentUser.id);
  await db
    .update(categories)
    .set({ color, updatedAt: new Date() })
    .where(eq(categories.id, categoryId));

  refresh();
}

export async function deleteCategory(formData: FormData) {
  const currentUser = await requireUser();
  const categoryId = idSchema.parse(value(formData, "categoryId"));

  await requireCategoryOwner(categoryId, currentUser.id);
  await db.delete(categories).where(eq(categories.id, categoryId));

  refresh();
}

export async function addCategoryMember(formData: FormData) {
  const currentUser = await requireUser();
  const categoryId = idSchema.parse(value(formData, "categoryId"));
  const email = emailSchema.parse(value(formData, "email"));

  await requireCategoryOwner(categoryId, currentUser.id);

  const [targetUser] = await db.select().from(user).where(eq(user.email, email)).limit(1);
  if (!targetUser) {
    throw new Error("No registered user was found with that email.");
  }

  const existing = await db
    .select()
    .from(categoryMembers)
    .where(and(eq(categoryMembers.categoryId, categoryId), eq(categoryMembers.userId, targetUser.id)))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(categoryMembers).values({
      categoryId,
      userId: targetUser.id,
      role: targetUser.id === currentUser.id ? "owner" : "member",
    });
  }

  refresh();
}

export async function createTodo(formData: FormData) {
  const currentUser = await requireUser();
  const categoryId = idSchema.parse(value(formData, "categoryId"));
  const title = titleSchema.parse(value(formData, "title"));

  await requireCategoryMember(categoryId, currentUser.id);
  await db.insert(todos).values({
    categoryId,
    title,
    createdById: currentUser.id,
  });

  refresh();
}

export async function renameTodo(formData: FormData) {
  const currentUser = await requireUser();
  const todoId = idSchema.parse(value(formData, "todoId"));
  const categoryId = idSchema.parse(value(formData, "categoryId"));
  const title = titleSchema.parse(value(formData, "title"));

  await requireCategoryMember(categoryId, currentUser.id);
  await db
    .update(todos)
    .set({ title, updatedAt: new Date() })
    .where(and(eq(todos.id, todoId), eq(todos.categoryId, categoryId)));

  refresh();
}

export async function toggleTodo(formData: FormData) {
  const currentUser = await requireUser();
  const todoId = idSchema.parse(value(formData, "todoId"));
  const categoryId = idSchema.parse(value(formData, "categoryId"));
  const completed = value(formData, "completed") === "true";

  await requireCategoryMember(categoryId, currentUser.id);
  await db
    .update(todos)
    .set({ completed, updatedAt: new Date() })
    .where(and(eq(todos.id, todoId), eq(todos.categoryId, categoryId)));

  refresh();
}

export async function deleteTodo(formData: FormData) {
  const currentUser = await requireUser();
  const todoId = idSchema.parse(value(formData, "todoId"));
  const categoryId = idSchema.parse(value(formData, "categoryId"));

  await requireCategoryMember(categoryId, currentUser.id);
  await db.delete(todos).where(and(eq(todos.id, todoId), eq(todos.categoryId, categoryId)));

  refresh();
}
