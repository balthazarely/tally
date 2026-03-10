import { supabase } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  completedToday: boolean;
}

export default function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dailyCompletions, setDailyCompletions] = useState<Record<string, number>>({});
  const [dailyTotals, setDailyTotals] = useState<Record<string, number>>({});
  const [totalHabits, setTotalHabits] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    const today = new Date().toISOString().split("T")[0];

    // Get monday of this week
    const todayDate = new Date();
    const monday = new Date(todayDate);
    monday.setDate(todayDate.getDate() - ((todayDate.getDay() + 6) % 7));
    const mondayStr = monday.toISOString().split("T")[0];

    const weekDates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d.toISOString().split("T")[0];
    });

    const [habitsResult, allHabitsResult, todayLogsResult, weekLogsResult, allLogsResult] = await Promise.all([
      supabase.from("habits").select("*").is("deleted_at", null).order("position", { ascending: true }).order("created_at", { ascending: true }),
      supabase.from("habits").select("id, created_at, deleted_at"),
      supabase.from("habit_logs").select("habit_id").eq("logged_date", today),
      supabase.from("habit_logs").select("logged_date, habit_id").gte("logged_date", mondayStr).lte("logged_date", today),
      supabase.from("habit_logs").select("logged_date").order("logged_date", { ascending: false }),
    ]);

    if (habitsResult.error) {
      console.error("Error fetching habits:", habitsResult.error);
      return;
    }

    // Today's completions
    const completedIds = new Set(todayLogsResult.data?.map((l) => l.habit_id) ?? []);
    setHabits(
      (habitsResult.data ?? []).map((h) => ({
        ...h,
        completedToday: completedIds.has(h.id),
      }))
    );

    const activeHabitIds = new Set(habitsResult.data?.map((h) => h.id) ?? []);
    setTotalHabits(activeHabitIds.size);

    // For each week day, count how many habits were active on that day
    const totals: Record<string, number> = {};
    for (const date of weekDates) {
      totals[date] = (allHabitsResult.data ?? []).filter((h) => {
        const created = h.created_at.split("T")[0];
        const deleted = h.deleted_at ? h.deleted_at.split("T")[0] : null;
        return created <= date && (deleted === null || deleted > date);
      }).length;
    }
    setDailyTotals(totals);

    // Only count completions for habits that were active on each day
    const habitMap = new Map(
      (allHabitsResult.data ?? []).map((h) => [h.id, h])
    );
    const completions: Record<string, number> = {};
    for (const log of weekLogsResult.data ?? []) {
      const habit = habitMap.get(log.habit_id);
      if (!habit) continue;
      const created = habit.created_at.split("T")[0];
      const deleted = habit.deleted_at ? habit.deleted_at.split("T")[0] : null;
      const wasActiveOnDay = created <= log.logged_date && (deleted === null || deleted > log.logged_date);
      if (wasActiveOnDay) {
        completions[log.logged_date] = (completions[log.logged_date] ?? 0) + 1;
      }
    }
    setDailyCompletions(completions);

    // Current streak — count consecutive days going back from today
    const allDates = new Set(allLogsResult.data?.map((l) => l.logged_date) ?? []);
    let streak = 0;
    const cursor = new Date(todayDate);
    while (true) {
      const dateStr = cursor.toISOString().split("T")[0];
      if (allDates.has(dateStr)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    setCurrentStreak(streak);
    setIsLoading(false);
  };

  const createHabit = async (name: string) => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) throw new Error("No authenticated user");

    const { data, error } = await supabase
      .from("habits")
      .insert({ name, user_id: authUser.id })
      .select()
      .single();

    if (error) throw error;

    setHabits((prev) => [{ ...data, completedToday: false }, ...prev]);
    setTotalHabits((prev) => prev + 1);
  };

  const checkHabit = async (habitId: string) => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    const today = new Date().toISOString().split("T")[0]; // "2026-03-10"

    await supabase.from("habit_logs").insert({
      habit_id: habitId,
      user_id: authUser?.id,
      logged_date: today,
      status: "completed",
    });
  };

  const uncheckHabit = async (habitId: string) => {
    const today = new Date().toISOString().split("T")[0];

    await supabase
      .from("habit_logs")
      .delete()
      .eq("habit_id", habitId)
      .eq("logged_date", today);
  };

  const deleteHabit = async (id: string) => {
    const today = new Date().toISOString().split("T")[0];

    await Promise.all([
      supabase.from("habits").update({ deleted_at: new Date().toISOString() }).eq("id", id),
      supabase.from("habit_logs").delete().eq("habit_id", id).eq("logged_date", today),
    ]);

    setHabits((prev) => prev.filter((h) => h.id !== id));
    setTotalHabits((prev) => Math.max(0, prev - 1));
    setDailyCompletions((prev) => {
      const wasCompleted = prev[today] && prev[today] > 0;
      if (!wasCompleted) return prev;
      return { ...prev, [today]: Math.max(0, (prev[today] ?? 0) - 1) };
    });
  };

  const updateHabit = async (id: string, name: string) => {
    const { error } = await supabase.from("habits").update({ name }).eq("id", id);
    if (error) throw error;
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, name } : h)));
  };

  const toggleHabit = async (habit: Habit) => {
    const today = new Date().toISOString().split("T")[0];
    const delta = habit.completedToday ? -1 : 1;

    // Optimistic update — habits and daily completions
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habit.id ? { ...h, completedToday: !h.completedToday } : h,
      ),
    );
    setDailyCompletions((prev) => ({
      ...prev,
      [today]: Math.max(0, (prev[today] ?? 0) + delta),
    }));

    if (habit.completedToday) {
      await uncheckHabit(habit.id);
    } else {
      await checkHabit(habit.id);
    }
  };

  const reorderHabits = async (reordered: Habit[]) => {
    setHabits(reordered);
    await Promise.all(
      reordered.map((habit, index) =>
        supabase.from("habits").update({ position: index }).eq("id", habit.id)
      )
    );
  };

  return { habits, isLoading, dailyCompletions, dailyTotals, totalHabits, currentStreak, fetchHabits, createHabit, toggleHabit, deleteHabit, updateHabit, reorderHabits };
}
