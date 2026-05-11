import { TodoDashboard } from "@/components/todo-dashboard";
import { requireUser } from "@/lib/server/auth";
import { getDashboardData, type TodoFilter } from "@/lib/server/todos";

const filters = new Set<TodoFilter>(["all", "active", "completed"]);

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const currentUser = await requireUser();
  const params = await searchParams;
  const requestedFilter = typeof params.filter === "string" ? params.filter : "all";
  const filter = filters.has(requestedFilter as TodoFilter)
    ? (requestedFilter as TodoFilter)
    : "all";
  const data = await getDashboardData(currentUser.id, filter);

  return <TodoDashboard user={currentUser} data={data} filter={filter} />;
}
