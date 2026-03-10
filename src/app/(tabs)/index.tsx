import CreateHabit, { CreateHabitRef } from "@/components/CreateHabit";
import HabitCard from "@/components/HabitCard";
import { useAuth } from "@/context/AuthContext";
import useHabits from "@/hooks/useHabits";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const { signOut, user } = useAuth();
  const { habits, fetchHabits, createHabit, toggleHabit } = useHabits();
  const bottomSheetRef = useRef<CreateHabitRef>(null);

  useFocusEffect(
    useCallback(() => {
      fetchHabits();
      // seedHabitLogs("2026-03-07");
    }, []),
  );

  const completed = habits.filter((h) => h.completedToday).length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.name}>{user?.name}</Text>
        </View>
        <Pressable onPress={signOut}>
          <Text style={styles.logout}>Log out</Text>
        </Pressable>
      </View>

      <Text style={styles.progress}>
        {completed} / {habits.length} completed today
      </Text>

      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <HabitCard habit={item} onToggle={toggleHabit} />
        )}
      />

      <Pressable
        style={styles.fab}
        onPress={() => bottomSheetRef.current?.present()}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
      <CreateHabit ref={bottomSheetRef} createHabit={createHabit} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 14,
    color: "#999",
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111",
  },
  logout: {
    fontSize: 14,
    color: "#999",
  },
  progress: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 13,
    color: "#666",
  },
  streakContainer: {
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  list: {
    paddingHorizontal: 20,
    gap: 10,
    paddingBottom: 100,
  },
  fab: {
    position: "absolute",
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  fabText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 32,
  },
});
