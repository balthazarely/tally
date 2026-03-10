import { Habit } from "@/hooks/useHabits";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface HabitCardProps {
  habit: Habit;
  onToggle: (habit: Habit) => void;
}

export default function HabitCard({ habit, onToggle }: HabitCardProps) {
  return (
    <Pressable
      style={[styles.card, habit.completedToday && styles.cardCompleted]}
      onPress={() => onToggle(habit)}
    >
      <View style={styles.iconContainer} />

      <View style={styles.info}>
        <Text style={[styles.name, habit.completedToday && styles.nameCompleted]}>
          {habit.name}
        </Text>
      </View>

      <View style={[styles.checkbox, habit.completedToday && styles.checkboxCompleted]}>
        {habit.completedToday && <Text style={styles.checkmark}>✓</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardCompleted: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f0f0f0",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },
  nameCompleted: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxCompleted: {
    backgroundColor: "#111",
    borderColor: "#111",
  },
  checkmark: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});
