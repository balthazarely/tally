import { forwardRef, useImperativeHandle, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface CreateHabitProps {
  createHabit: (name: string) => void;
}

export interface CreateHabitRef {
  present: () => void;
  dismiss: () => void;
}

const CreateHabit = forwardRef<CreateHabitRef, CreateHabitProps>(
  ({ createHabit }, ref) => {
    const [visible, setVisible] = useState(false);
    const [name, setName] = useState("");

    useImperativeHandle(ref, () => ({
      present: () => setVisible(true),
      dismiss: () => setVisible(false),
    }));

    const handleSubmit = () => {
      if (!name.trim()) return;
      createHabit(name.trim());
      setName("");
      setVisible(false);
    };

    return (
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setVisible(false)}
      >
        <SafeAreaView style={styles.container}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.inner}
          >
            <View style={styles.header}>
              <Text style={styles.title}>New habit</Text>
              <Pressable onPress={() => setVisible(false)}>
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              placeholder="e.g. Morning run, Read 20 pages..."
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />

            <Pressable
              style={[styles.button, !name.trim() && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={!name.trim()}
            >
              <Text style={styles.buttonText}>Create habit</Text>
            </Pressable>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    );
  },
);

export default CreateHabit;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
  },
  cancel: {
    fontSize: 16,
    color: "#999",
  },
  input: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: "#111",
    backgroundColor: "#fafafa",
  },
  button: {
    backgroundColor: "#111",
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});
