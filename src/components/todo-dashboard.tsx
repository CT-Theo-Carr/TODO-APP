import Link from "next/link";
import {
  Check,
  ChevronDown,
  Circle,
  FolderPlus,
  Palette,
  Pencil,
  Plus,
  Share2,
  Trash2,
  Users,
} from "lucide-react";
import {
  addCategoryMember,
  createCategory,
  createTodo,
  deleteCategory,
  deleteTodo,
  recolorCategory,
  renameCategory,
  renameTodo,
  toggleTodo,
} from "@/lib/server/actions";
import { categoryPalette, type CategoryColor, type TodoFilter } from "@/lib/server/todos";
import { cn } from "@/lib/utils";
import { SignOutButton } from "./sign-out-button";
import { SubmitButton } from "./submit-button";
import { ThemeToggle } from "./theme-toggle";

type DashboardData = Awaited<ReturnType<typeof import("@/lib/server/todos").getDashboardData>>;
type DashboardCategory = DashboardData["categories"][number];

const colorStyles: Record<
  CategoryColor,
  {
    panel: string;
    accent: string;
    badge: string;
    swatch: string;
    ring: string;
  }
> = {
  emerald: {
    panel: "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/20",
    accent: "text-emerald-700 dark:text-emerald-300",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
    swatch: "bg-emerald-500",
    ring: "focus:border-emerald-500 dark:focus:border-emerald-500",
  },
  sky: {
    panel: "border-sky-200 bg-sky-50/70 dark:border-sky-900 dark:bg-sky-950/20",
    accent: "text-sky-700 dark:text-sky-300",
    badge: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
    swatch: "bg-sky-500",
    ring: "focus:border-sky-500 dark:focus:border-sky-500",
  },
  violet: {
    panel: "border-violet-200 bg-violet-50/70 dark:border-violet-900 dark:bg-violet-950/20",
    accent: "text-violet-700 dark:text-violet-300",
    badge: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
    swatch: "bg-violet-500",
    ring: "focus:border-violet-500 dark:focus:border-violet-500",
  },
  amber: {
    panel: "border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/20",
    accent: "text-amber-700 dark:text-amber-300",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
    swatch: "bg-amber-500",
    ring: "focus:border-amber-500 dark:focus:border-amber-500",
  },
  rose: {
    panel: "border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/20",
    accent: "text-rose-700 dark:text-rose-300",
    badge: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
    swatch: "bg-rose-500",
    ring: "focus:border-rose-500 dark:focus:border-rose-500",
  },
  teal: {
    panel: "border-teal-200 bg-teal-50/70 dark:border-teal-900 dark:bg-teal-950/20",
    accent: "text-teal-700 dark:text-teal-300",
    badge: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
    swatch: "bg-teal-500",
    ring: "focus:border-teal-500 dark:focus:border-teal-500",
  },
};

export function TodoDashboard({
  user,
  data,
  filter,
}: {
  user: { id: string; name: string; email: string };
  data: DashboardData;
  filter: TodoFilter;
}) {
  const totalActive = data.categories.reduce(
    (count, category) => count + category.activeTodoCount,
    0,
  );

  return (
    <main className="min-h-dvh bg-stone-100 text-stone-950 dark:bg-zinc-950 dark:text-stone-50">
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-4 p-3 sm:p-4 lg:p-6">
        <header className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 sm:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
                Shared Todo
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">Categories</h1>
              <p className="mt-2 text-sm text-stone-600 dark:text-zinc-400">
                {data.categories.length} categor{data.categories.length === 1 ? "y" : "ies"} · {totalActive} active task{totalActive === 1 ? "" : "s"}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 md:justify-end">
              <p className="min-w-0 truncate text-sm text-stone-600 dark:text-zinc-400">
                {user.name} · {user.email}
              </p>
              <div className="flex shrink-0 gap-2">
                <ThemeToggle />
                <SignOutButton />
              </div>
            </div>
          </div>

          <form action={createCategory} className="mt-5 flex gap-2">
            <input
              name="name"
              required
              maxLength={80}
              placeholder="New category"
              className="h-11 min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-emerald-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:placeholder:text-zinc-500 dark:focus:border-emerald-600"
            />
            <SubmitButton className="h-11 px-4">
              <FolderPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Create</span>
            </SubmitButton>
          </form>

          <div className="mt-4 inline-flex rounded-lg border border-stone-200 bg-stone-50 p-1 dark:border-zinc-800 dark:bg-zinc-950">
            {(["all", "active", "completed"] as TodoFilter[]).map((item) => (
              <Link
                key={item}
                href={`/?filter=${item}`}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium capitalize transition",
                  filter === item
                    ? "bg-white text-stone-950 shadow-sm dark:bg-zinc-800 dark:text-white"
                    : "text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100",
                )}
              >
                {item}
              </Link>
            ))}
          </div>
        </header>

        <section className="space-y-3">
          {data.categories.length > 0 ? (
            data.categories.map((category, index) => (
              <CategoryAccordion
                key={category.id}
                category={category}
                defaultOpen={index === 0}
                filter={filter}
              />
            ))
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <FolderPlus className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-semibold">Create your first category</h2>
              <p className="mt-2 max-w-sm text-sm text-stone-500 dark:text-zinc-400">
                Categories group tasks into focused, color-coded spaces.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function CategoryAccordion({
  category,
  defaultOpen,
  filter,
}: {
  category: DashboardCategory;
  defaultOpen: boolean;
  filter: TodoFilter;
}) {
  const isOwner = category.role === "owner";
  const styles = colorStyles[category.color];

  return (
    <details
      open={defaultOpen}
      className={cn(
        "group rounded-xl border bg-white shadow-sm transition dark:bg-zinc-900/70",
        styles.panel,
      )}
    >
      <summary className="grid cursor-pointer list-none gap-4 p-4 marker:hidden sm:p-5 lg:grid-cols-[1fr_auto] [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 gap-3">
          <span className={cn("mt-1 h-3 w-3 shrink-0 rounded-full", styles.swatch)} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-semibold tracking-tight">{category.name}</h2>
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium capitalize", styles.badge)}>
                {category.role}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {category.members.length} member{category.members.length === 1 ? "" : "s"}
              </span>
              <span>{category.activeTodoCount} active</span>
              <span>{category.completedTodoCount} completed</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <span className={cn("text-sm font-medium", styles.accent)}>
            {category.totalTodoCount} task{category.totalTodoCount === 1 ? "" : "s"}
          </span>
          <ChevronDown className="h-5 w-5 text-stone-500 transition group-open:rotate-180 dark:text-zinc-400" />
        </div>
      </summary>

      <div className="border-t border-white/70 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/30 sm:p-5">
        <div className="grid gap-4 xl:grid-cols-[1fr_21rem]">
          <div className="space-y-4">
            <form action={createTodo} className="flex gap-2">
              <input type="hidden" name="categoryId" value={category.id} />
              <input
                name="title"
                required
                maxLength={180}
                placeholder={`Add a task to ${category.name}`}
                className={cn(
                  "h-12 min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-4 text-sm outline-none transition placeholder:text-stone-400 focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:placeholder:text-zinc-500",
                  styles.ring,
                )}
              />
              <SubmitButton className="h-12 px-4">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add</span>
              </SubmitButton>
            </form>

            <TaskStack category={category} filter={filter} styles={styles} />
          </div>

          <CategoryControls category={category} isOwner={isOwner} styles={styles} />
        </div>
      </div>
    </details>
  );
}

function TaskStack({
  category,
  filter,
  styles,
}: {
  category: DashboardCategory;
  filter: TodoFilter;
  styles: (typeof colorStyles)[CategoryColor];
}) {
  if (category.todos.length === 0) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 bg-white/80 p-6 text-center dark:border-zinc-800 dark:bg-zinc-950/60">
        <Check className={cn("mb-3 h-5 w-5", styles.accent)} />
        <h3 className="font-semibold">
          {filter === "all" ? "No tasks here yet" : `No ${filter} tasks`}
        </h3>
        <p className="mt-1 max-w-sm text-sm text-stone-500 dark:text-zinc-400">
          {filter === "all"
            ? "Add the first item and this category will start taking shape."
            : "Switch filters or add a new task when something needs doing."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {category.todos.map((todo) => (
        <div
          key={todo.id}
          className="grid gap-2 rounded-lg border border-stone-200 bg-white p-3 transition hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-950/70 dark:hover:border-zinc-700 sm:grid-cols-[auto_1fr_auto]"
        >
          <form action={toggleTodo}>
            <input type="hidden" name="categoryId" value={category.id} />
            <input type="hidden" name="todoId" value={todo.id} />
            <input type="hidden" name="completed" value={String(!todo.completed)} />
            <SubmitButton
              iconOnly
              className={cn(
                "h-9 w-9 border bg-white text-stone-500 hover:bg-stone-50 dark:bg-zinc-950 dark:hover:bg-zinc-900",
                todo.completed
                  ? `${styles.badge} border-transparent`
                  : "border-stone-200 dark:border-zinc-800",
              )}
            >
              {todo.completed ? <Check className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
            </SubmitButton>
          </form>

          <form action={renameTodo} className="flex min-w-0 gap-2">
            <input type="hidden" name="categoryId" value={category.id} />
            <input type="hidden" name="todoId" value={todo.id} />
            <input
              name="title"
              required
              maxLength={180}
              defaultValue={todo.title}
              className={cn(
                "h-9 min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 text-sm outline-none transition focus:border-stone-200 focus:bg-stone-50 dark:focus:border-zinc-800 dark:focus:bg-zinc-900",
                todo.completed && "text-stone-400 line-through dark:text-zinc-500",
              )}
            />
            <SubmitButton iconOnly className="h-9 w-9 bg-stone-900 hover:bg-stone-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white">
              <Pencil className="h-4 w-4" />
            </SubmitButton>
          </form>

          <form action={deleteTodo}>
            <input type="hidden" name="categoryId" value={category.id} />
            <input type="hidden" name="todoId" value={todo.id} />
            <SubmitButton
              iconOnly
              className="h-9 w-9 border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-zinc-950 dark:text-rose-300 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-4 w-4" />
            </SubmitButton>
          </form>
        </div>
      ))}
    </div>
  );
}

function CategoryControls({
  category,
  isOwner,
  styles,
}: {
  category: DashboardCategory;
  isOwner: boolean;
  styles: (typeof colorStyles)[CategoryColor];
}) {
  if (!isOwner) {
    return (
      <aside className="rounded-lg border border-stone-200 bg-white/80 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
        <p className="text-sm font-medium">Members</p>
        <MemberChips category={category} />
      </aside>
    );
  }

  return (
    <aside className="space-y-3 rounded-lg border border-stone-200 bg-white/80 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
      <form action={renameCategory} className="flex gap-2">
        <input type="hidden" name="categoryId" value={category.id} />
        <input
          name="name"
          required
          maxLength={80}
          defaultValue={category.name}
          className={cn(
            "h-10 min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm outline-none transition focus:bg-white dark:border-zinc-800 dark:bg-zinc-900",
            styles.ring,
          )}
        />
        <SubmitButton iconOnly className="h-10 w-10 bg-stone-900 hover:bg-stone-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white">
          <Pencil className="h-4 w-4" />
        </SubmitButton>
      </form>

      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium">
          <Palette className="h-4 w-4" />
          Color
        </div>
        <div className="flex flex-wrap gap-2">
          {categoryPalette.map((color) => (
            <form key={color} action={recolorCategory}>
              <input type="hidden" name="categoryId" value={category.id} />
              <input type="hidden" name="color" value={color} />
              <SubmitButton
                iconOnly
                className={cn(
                  "h-8 w-8 rounded-full border-2 p-0",
                  colorStyles[color].swatch,
                  category.color === color
                    ? "border-stone-950 dark:border-white"
                    : "border-white/80 dark:border-zinc-700",
                )}
              >
                <span className="sr-only">Use {color}</span>
              </SubmitButton>
            </form>
          ))}
        </div>
      </div>

      <form action={addCategoryMember} className="flex gap-2">
        <input type="hidden" name="categoryId" value={category.id} />
        <input
          name="email"
          type="email"
          required
          placeholder="Add member by email"
          className={cn(
            "h-10 min-w-0 flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm outline-none transition focus:bg-white dark:border-zinc-800 dark:bg-zinc-900",
            styles.ring,
          )}
        />
        <SubmitButton iconOnly className="h-10 w-10">
          <Share2 className="h-4 w-4" />
        </SubmitButton>
      </form>

      <MemberChips category={category} />

      <form action={deleteCategory}>
        <input type="hidden" name="categoryId" value={category.id} />
        <SubmitButton className="w-full border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-zinc-950 dark:text-rose-300 dark:hover:bg-rose-950/30">
          <Trash2 className="h-4 w-4" />
          Delete category
        </SubmitButton>
      </form>
    </aside>
  );
}

function MemberChips({ category }: { category: DashboardCategory }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {category.members.map((member) => (
        <span
          key={member.id}
          className="rounded-full bg-white px-2.5 py-1 text-xs text-stone-600 ring-1 ring-stone-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800"
        >
          {member.email} · {member.role}
        </span>
      ))}
    </div>
  );
}
