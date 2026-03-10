import CreateHabit, { CreateHabitRef } from "@/components/CreateHabit";
import useHabits, { Habit } from "@/hooks/useHabits";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from "react-native-draggable-flatlist";
import { Swipeable } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Habits() {
  const { habits, isLoading, fetchHabits, createHabit, deleteHabit, updateHabit, reorderHabits } = useHabits();
  const [editingId, setEditingId] = useState<string | null>(null);
  const bottomSheetRef = useRef<CreateHabitRef>(null);

  useFocusEffect(
    useCallback(() => {
      fetchHabits();
    }, [])
  );
  const [editingName, setEditingName] = useState("");

  const startEdit = (habit: Habit) => {
    setEditingId(habit.id);
    setEditingName(habit.name);
  };

  const confirmEdit = async () => {
    if (!editingName.trim() || !editingId) return;
    await updateHabit(editingId, editingName.trim());
    setEditingId(null);
    setEditingName("");
  };

  const confirmDelete = (habit: Habit) => {
    Alert.alert(
      "Delete habit",
      `Are you sure you want to delete "${habit.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteHabit(habit.id) },
      ]
    );
  };

  const renderRightActions = (habit: Habit) => (
    <Pressable style={styles.deleteAction} onPress={() => confirmDelete(habit)}>
      <Text style={styles.deleteActionText}>Delete</Text>
    </Pressable>
  );

  const renderItem = ({ item, drag, isActive }: RenderItemParams<Habit>) => {
    const isEditing = editingId === item.id;

    return (
      <ScaleDecorator>
        <Swipeable
          renderRightActions={() => renderRightActions(item)}
          overshootRight={false}
          enabled={!isActive}
        >
          <View style={[styles.row, isActive && styles.rowActive]}>
            <Pressable style={styles.dragHandle} onLongPress={drag}>
              <Text style={styles.dragIcon}>☰</Text>
            </Pressable>

            {isEditing ? (
              <TextInput
                style={styles.editInput}
                value={editingName}
                onChangeText={setEditingName}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={confirmEdit}
              />
            ) : (
              <Text style={styles.habitName}>{item.name}</Text>
            )}

            <View style={styles.actions}>
              {isEditing ? (
                <Pressable style={styles.saveButton} onPress={confirmEdit}>
                  <Text style={styles.saveText}>Save</Text>
                </Pressable>
              ) : (
                <Pressable style={styles.editButton} onPress={() => startEdit(item)}>
                  <Text style={styles.editText}>Edit</Text>
                </Pressable>
              )}
            </View>
          </View>
        </Swipeable>
      </ScaleDecorator>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Habits</Text>
        <Text style={styles.subtitle}>{habits.length} total</Text>
      </View>

      <DraggableFlatList
        data={habits}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        onDragEnd={({ data }) => reorderHabits(data)}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {isLoading ? "Loading..." : "No habits yet."}
          </Text>
        }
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
  list: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 10,
    paddingBottom: 32,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  habitName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },
  editInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
    borderBottomWidth: 1,
    borderBottomColor: "#111",
    paddingVertical: 2,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  editText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111",
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#111",
  },
  saveText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
  rowActive: {
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  dragHandle: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  dragIcon: {
    fontSize: 16,
    color: "#ccc",
  },
  deleteAction: {
    backgroundColor: "#ef4444",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    borderRadius: 12,
    marginLeft: 8,
  },
  deleteActionText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  empty: {
    textAlign: "center",
    color: "#999",
    marginTop: 40,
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
