import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  Todo,
  addTodo,
  deleteTodo,
  getTodos,
  initDB,
  updateTodo,
} from "../services/todoService";

type Filter = "ALL" | "DONE" | "UNDONE";

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");

  useEffect(() => {
    (async () => {
      await initDB();
      await reload();
    })();
  }, []);

  async function reload() {
    const data = await getTodos();
    setTodos(data);
  }

  async function handleAddOrUpdate() {
    if (!text.trim()) return;

    if (editingId) {
      await updateTodo(editingId, { text });
      setEditingId(null);
    } else {
      await addTodo(text);
    }
    setText("");
    await reload();
  }

  async function toggleDone(todo: Todo) {
    await updateTodo(todo.id!, { done: todo.done ? 0 : 1 });
    await reload();
  }

  function confirmDelete(todo: Todo) {
    Alert.alert("Hapus Todo", "Yakin ingin menghapus?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          await deleteTodo(todo.id!);
          await reload();
        },
      },
    ]);
  }

  const filteredTodos = useMemo(() => {
    if (filter === "DONE") return todos.filter(t => t.done === 1);
    if (filter === "UNDONE") return todos.filter(t => t.done === 0);
    return todos;
  }, [todos, filter]);

  function renderItem({ item }: { item: Todo }) {
    return (
      <View style={styles.card}>
        <Pressable onPress={() => toggleDone(item)} style={{ flex: 1 }}>
          <Text style={[styles.text, ...(item.done === 1 ? [styles.done] : [])]}>
            {item.text}
          </Text>
          {item.done === 1 && item.finished_at && (
            <Text style={styles.date}>
              Finished: {item.finished_at}
            </Text>
          )}
        </Pressable>

        <View style={styles.actions}>
          <Pressable onPress={() => {
            setEditingId(item.id!);
            setText(item.text);
          }}>
            <Text style={styles.edit}>Edit</Text>
          </Pressable>
          <Pressable onPress={() => confirmDelete(item)}>
            <Text style={styles.delete}>Del</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📝 Todo App</Text>

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          placeholder="Tambahkan todo..."
          value={text}
          onChangeText={setText}
          style={styles.input}
        />
        <Pressable style={styles.addBtn} onPress={handleAddOrUpdate}>
          <Text style={styles.addText}>
            {editingId ? "Update" : "Add"}
          </Text>
        </Pressable>
      </View>

      {/* Filter */}
      <View style={styles.filterRow}>
        {(["ALL", "DONE", "UNDONE"] as Filter[]).map(f => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.filterBtn,
              filter === f && styles.filterActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredTodos}
        keyExtractor={i => String(i.id)}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            Tidak ada todo
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F6F8FA" },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 16 },

  inputRow: { flexDirection: "row", marginBottom: 12 },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginRight: 8,
  },
  addBtn: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    justifyContent: "center",
    borderRadius: 10,
  },
  addText: { color: "#fff", fontWeight: "600" },

  filterRow: { flexDirection: "row", marginBottom: 12 },
  filterBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#E5E7EB",
    marginRight: 8,
  },
  filterActive: { backgroundColor: "#2563EB" },
  filterText: { color: "#374151" },
  filterTextActive: { color: "#fff", fontWeight: "600" },

  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
  },
  text: { fontSize: 16 },
  done: { textDecorationLine: "line-through", color: "#9CA3AF" },
  date: { fontSize: 12, color: "#6B7280", marginTop: 4 },

  actions: { justifyContent: "space-between", marginLeft: 10 },
  edit: { color: "#2563EB" },
  delete: { color: "#DC2626" },
});
