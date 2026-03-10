import { supabase } from "@/lib/supabase/client";

/**
 * Seeds habit logs for a given date for all of the current user's habits.
 * Useful for testing streak UI with past data.
 *
 * Usage:
 *   import { seedHabitLogs } from "@/lib/seedHabitLogs";
 *   await seedHabitLogs("2026-03-09");
 */
export async function seedHabitLogs(date: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No authenticated user");

  const { data: habits, error: habitsError } = await supabase
    .from("habits")
    .select("id")
    .eq("user_id", user.id);

  if (habitsError) throw habitsError;
  if (!habits?.length) {
    console.log("No habits found for user");
    return;
  }

  const logs = [habits[0]].map((h) => ({
    habit_id: h.id,
    user_id: user.id,
    logged_date: date,
    status: "completed",
  }));

  const { error } = await supabase.from("habit_logs").upsert(logs, {
    onConflict: "habit_id,logged_date",
    ignoreDuplicates: true,
  });

  if (error) throw error;
  console.log(`Seeded ${logs.length} habit logs for ${date}`);
}
