import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const STORAGE_KEY = '@my_todos';

/** One row in the todo list — same idea as a typed object in React web state. */
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState('');
  /** Prevents saving an empty list before we finish loading from the device. */
  const [isHydrated, setIsHydrated] = useState(false);

  // Load persisted todos once on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (cancelled) return;
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) {
            setTodos(parsed as Todo[]);
          }
        }
      } catch (e) {
        console.warn('Failed to load todos', e);
      } finally {
        if (!cancelled) setIsHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Save whenever todos change (after initial load)
  useEffect(() => {
    if (!isHydrated) return;
    (async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
      } catch (e) {
        console.warn('Failed to save todos', e);
      }
    })();
  }, [todos, isHydrated]);

  const addTodo = useCallback(() => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    const newTodo: Todo = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      text: trimmed,
      completed: false,
    };
    setTodos((prev) => [newTodo, ...prev]);
    setInputText('');
  }, [inputText]);

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const renderTodo = useCallback(
    ({ item }: { item: Todo }) => (
      <View style={styles.todoRow}>
        <Pressable
          style={({ pressed }) => [
            styles.todoMain,
            pressed && styles.todoMainPressed,
          ]}
          onPress={() => toggleTodo(item.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.completed }}
          accessibilityLabel={`Todo: ${item.text}. ${item.completed ? 'Completed' : 'Not completed'}. Tap to toggle.`}
        >
          <View
            style={[
              styles.checkbox,
              item.completed && styles.checkboxChecked,
            ]}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {item.completed ? (
              <Ionicons name="checkmark" size={16} color="#fff" />
            ) : null}
          </View>
          <Text
            style={[styles.todoText, item.completed && styles.todoTextDone]}
            numberOfLines={3}
          >
            {item.text}
          </Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.deleteBtn,
            pressed && styles.deleteBtnPressed,
          ]}
          onPress={() => deleteTodo(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Delete todo: ${item.text}`}
        >
          <Ionicons name="trash-outline" size={22} color="#DC2626" />
        </Pressable>
      </View>
    ),
    [toggleTodo, deleteTodo],
  );

  const keyExtractor = useCallback((item: Todo) => item.id, []);

  const listEmpty = useCallback(
    () => (
      <View style={styles.emptyWrap} accessibilityRole="text">
        <Text style={styles.emptyTitle}>No todos yet</Text>
        <Text style={styles.emptyHint}>
          Add something above — your list will be saved on this device.
        </Text>
      </View>
    ),
    [],
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={styles.inner}>
          <Text style={styles.header} accessibilityRole="header">
            My Todos
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="What do you need to do?"
              placeholderTextColor="#94A3B8"
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={addTodo}
              returnKeyType="done"
              blurOnSubmit
              accessibilityLabel="New todo text"
              accessibilityHint="Type a task, then tap Add or press Done on the keyboard"
            />
            <Pressable
              style={({ pressed }) => [
                styles.addBtn,
                pressed && styles.addBtnPressed,
              ]}
              onPress={addTodo}
              accessibilityRole="button"
              accessibilityLabel="Add todo"
            >
              <Text style={styles.addBtnText}>Add</Text>
            </Pressable>
          </View>

          <FlatList
            data={todos}
            keyExtractor={keyExtractor}
            renderItem={renderTodo}
            ListEmptyComponent={listEmpty}
            contentContainerStyle={
              todos.length === 0 ? styles.listEmptyContainer : styles.listContent
            }
            keyboardShouldPersistTaps="handled"
            accessibilityLabel="Todo list"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#EEF2FF',
  },
  flex: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  header: {
    fontSize: 32,
    fontWeight: '700',
    color: '#312E81',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 12,
    fontSize: 16,
    color: '#1E293B',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  addBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 72,
  },
  addBtnPressed: {
    opacity: 0.88,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 24,
    gap: 10,
  },
  listEmptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 80,
  },
  todoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 12,
    paddingLeft: 14,
    paddingRight: 8,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    marginBottom: 10,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  todoMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  todoMainPressed: {
    opacity: 0.85,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#A5B4FC',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  todoText: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
    lineHeight: 22,
  },
  todoTextDone: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  deleteBtn: {
    padding: 10,
    borderRadius: 10,
  },
  deleteBtnPressed: {
    backgroundColor: '#FEF2F2',
  },
  emptyWrap: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 15,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 22,
  },
});
