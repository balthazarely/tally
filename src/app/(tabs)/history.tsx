import WeeklyStreak from "@/components/WeeklyStreak";
import useHabits from "@/hooks/useHabits";
import useHistory, { DayHistory } from "@/hooks/useHistory";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function DayCard({ day }: { day: DayHistory }) {
  const [expanded, setExpanded] = useState(false);
  const allDone = day.completedCount === day.totalCount && day.totalCount > 0;
  const noneDone = day.completedCount === 0;

  return (
    <Pressable style={styles.card} onPress={() => setExpanded((v) => !v)}>
      <View style={styles.cardHeader}>
        <View style={styles.cardLeft}>
          <Text style={styles.dateText}>{formatDate(day.date)}</Text>
          <Text style={styles.countText}>
            {day.completedCount} / {day.totalCount} completed
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            allDone
              ? styles.badgeAll
              : noneDone
                ? styles.badgeNone
                : styles.badgeSome,
          ]}
        >
          <Text style={styles.badgeText}>
            {allDone
              ? "✓"
              : noneDone
                ? "—"
                : `${day.completedCount}/${day.totalCount}`}
          </Text>
        </View>
      </View>

      {expanded && (
        <View style={styles.entriesContainer}>
          {day.entries.map((entry) => (
            <View key={entry.habit_id} style={styles.entryRow}>
              <View
                style={[
                  styles.checkbox,
                  entry.completed && styles.checkboxDone,
                ]}
              >
                {entry.completed && <Text style={styles.checkIcon}>✓</Text>}
              </View>
              <Text
                style={[
                  styles.entryName,
                  !entry.completed && styles.entryNameIncomplete,
                ]}
              >
                {entry.name}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

export default function History() {
  const { history, isLoading, fetchHistory } = useHistory();
  const { dailyCompletions, dailyTotals, currentStreak, fetchHabits } = useHabits();

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
      fetchHabits();
    }, []),
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.subtitle}>{history.length} days logged</Text>
      </View>

      <View style={styles.streakContainer}>
        <WeeklyStreak
          currentStreak={currentStreak}
          dailyCompletions={dailyCompletions}
          dailyTotals={dailyTotals}
        />
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.date}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <DayCard day={item} />}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {isLoading ? "Loading..." : "No history yet."}
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111",
  },
  subtitle: {
    fontSize: 13,
    color: "#999",
  },
  streakContainer: {
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 10,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardLeft: {
    gap: 2,
    flex: 1,
  },
  dateText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },
  countText: {
    fontSize: 12,
    color: "#999",
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  badgeAll: {
    backgroundColor: "#22c55e",
  },
  badgeSome: {
    backgroundColor: "#eab308",
  },
  badgeNone: {
    backgroundColor: "#e5e7eb",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
  },
  entriesContainer: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 10,
  },
  entryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#d1d5db",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxDone: {
    backgroundColor: "#22c55e",
    borderColor: "#22c55e",
  },
  checkIcon: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  entryName: {
    fontSize: 14,
    color: "#111",
    fontWeight: "500",
  },
  entryNameIncomplete: {
    color: "#9ca3af",
  },
  empty: {
    textAlign: "center",
    color: "#999",
    marginTop: 40,
  },
});
