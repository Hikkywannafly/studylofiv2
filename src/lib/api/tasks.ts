import type { Task } from "@/features/tasks/types";
import { createClient } from "@/supabase-clients/client";
import type { TablesInsert, TablesUpdate } from "@/types/supabase";

function toDbInsert(task: Task, userId: string): TablesInsert<"tasks"> {
  return {
    id: task.id,
    user_id: userId,
    title: task.title,
    status: task.completed ? "done" : "todo",
    tag_name: task.tag.name,
    tag_color: task.tag.color,
    estimated_pomodoros: task.estimatedPomodoros,
    completed_pomodoros: task.completedPomodoros,
    created_at: task.createdAt.toISOString(),
    completed_at: task.completed ? new Date().toISOString() : null,
  };
}

export async function fetchTasks(userId: string): Promise<Task[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("fetchTasks error:", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    completed: row.status === "done",
    tag: { name: row.tag_name, color: row.tag_color },
    estimatedPomodoros: row.estimated_pomodoros,
    completedPomodoros: row.completed_pomodoros,
    createdAt: new Date(row.created_at),
  }));
}

export async function upsertTask(task: Task, userId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("tasks")
    .upsert(toDbInsert(task, userId), { onConflict: "id" });
  if (error) console.error("upsertTask error:", error);
}

export async function deleteTask(taskId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", taskId);
  if (error) console.error("deleteTask error:", error);
}

export async function updateTask(
  taskId: string,
  update: TablesUpdate<"tasks">,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("tasks")
    .update(update)
    .eq("id", taskId);
  if (error) console.error("updateTask error:", error);
}
