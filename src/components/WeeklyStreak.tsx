import { StyleSheet, Text, View } from "react-native";

interface WeeklyStreakProps {
  currentStreak: number;
  dailyCompletions: Record<string, number>;
  dailyTotals: Record<string, number>;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getThisWeekDates(): string[] {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split("T")[0];
  });
}

type DayState = "none" | "some" | "all" | "future";

export default function WeeklyStreak({ currentStreak, dailyCompletions, dailyTotals }: WeeklyStreakProps) {
  const weekDates = getThisWeekDates();
  const today = new Date().toISOString().split("T")[0];

  const getDayState = (date: string): DayState => {
    if (date > today) return "future";
    const count = dailyCompletions[date] ?? 0;
    const total = dailyTotals[date] ?? 0;
    if (count === 0 || total === 0) return "none";
    if (count >= total) return "all";
    return "some";
  };

  const dotStyle = (state: DayState) => {
    if (state === "all") return styles.dotAll;
    if (state === "some") return styles.dotSome;
    if (state === "future") return styles.dotFuture;
    return null;
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Weekly Streak</Text>

      <View style={styles.stats}>
        <View>
          <Text style={styles.statValue}>{currentStreak} Days</Text>
          <Text style={styles.statLabel}>Current streak</Text>
        </View>
      </View>

      <View style={styles.daysRow}>
        {DAYS.map((day, i) => {
          const date = weekDates[i];
          const state = getDayState(date);

          return (
            <View key={day} style={styles.dayColumn}>
              <Text style={styles.dayLabel}>{day}</Text>
              <View style={[styles.dot, dotStyle(state)]}>
                {(state === "all" || state === "some") && (
                  <Text style={styles.check}>✓</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  stats: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayColumn: {
    alignItems: "center",
    gap: 6,
  },
  dayLabel: {
    fontSize: 11,
    color: "#999",
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
  },
  dotAll: {
    backgroundColor: "#22c55e",
  },
  dotSome: {
    backgroundColor: "#eab308",
  },
  dotFuture: {
    backgroundColor: "#f3f4f6",
  },
  check: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});
