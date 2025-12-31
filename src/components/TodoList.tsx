import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Moon, Sun, Plus, Keyboard } from 'lucide-react';
import { todoStorage } from '../db/storage';
import { TodoItem } from './TodoItem';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface TodoWithChildren {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  parentId: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
  children: TodoWithChildren[];
}

export function TodoList() {
  const [todos, setTodos] = useState<TodoWithChildren[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const loadTodos = useCallback(() => {
    const loadedTodos = todoStorage.getTodoTree();
    setTodos(loadedTodos as TodoWithChildren[]);
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  // Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    localStorage.setItem('theme', newTheme);
  };

  // Add new todo
  const handleAddTodo = () => {
    if (newTodoTitle.trim()) {
      todoStorage.createTodo({
        title: newTodoTitle.trim(),
        description: null,
        completed: false,
        parentId: null,
        order: todoStorage.getNextOrderIndex(null)
      });
      setNewTodoTitle('');
      loadTodos();
      inputRef.current?.focus();
    }
  };

  const handleNewTodoKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTodo();
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        // Only handle Ctrl+Enter in inputs
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
          // Let the input handle it
        }
        return;
      }

      // Global shortcuts
      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setShowShortcuts(!showShortcuts);
        return;
      }

      // Shortcuts that require a focused todo
      if (!focusedId) return;

      const findTodoAndParent = (items: TodoWithChildren[]): { todo: TodoWithChildren; parent: TodoWithChildren | null } | null => {
        for (const item of items) {
          if (item.id === focusedId) {
            return { todo: item, parent: null };
          }
          if (item.children.length > 0) {
            const found = findTodoAndParent(item.children);
            if (found) return found;
          }
        }
        return null;
      };

      const found = findTodoAndParent(todos);
      if (!found) return;

      const { todo } = found;

      // Ctrl/Cmd + Enter - Create new todo
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        todoStorage.createTodo({
          title: '',
          description: null,
          completed: false,
          parentId: null,
          order: todoStorage.getNextOrderIndex(null)
        });
        loadTodos();
        return;
      }

      // Tab - Add subtask (only for root items)
      if (e.key === 'Tab' && !e.shiftKey && todo.parentId === null) {
        e.preventDefault();
        const order = todoStorage.getNextOrderIndex(todo.id);
        todoStorage.createTodo({
          title: '',
          description: null,
          completed: false,
          parentId: todo.id,
          order
        });
        loadTodos();
        return;
      }

      // Delete - Delete todo
      if (e.key === 'Delete') {
        e.preventDefault();
        if (confirm('Delete this item and all its subtasks?')) {
          todoStorage.deleteTodo(todo.id);
          setFocusedId(null);
          loadTodos();
        }
        return;
      }

      // Ctrl/Cmd + E - Edit
      if ((e.metaKey || e.ctrlKey) && e.key === 'e') {
        e.preventDefault();
        // Trigger edit mode
        document.dispatchEvent(new CustomEvent('todo-edit', { detail: { id: todo.id } }));
        return;
      }

      // Arrow navigation
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const flatTodos = flattenTodos(todos);
        const currentIndex = flatTodos.findIndex(t => t.id === focusedId);
        if (currentIndex !== -1) {
          const newIndex = e.key === 'ArrowDown' 
            ? Math.min(currentIndex + 1, flatTodos.length - 1)
            : Math.max(currentIndex - 1, 0);
          setFocusedId(flatTodos[newIndex].id);
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedId, todos, showShortcuts]);

  const flattenTodos = (items: TodoWithChildren[]): TodoWithChildren[] => {
    const result: TodoWithChildren[] = [];
    for (const item of items) {
      result.push(item);
      if (item.children.length > 0) {
        result.push(...flattenTodos(item.children));
      }
    }
    return result;
  };

  const stats = {
    total: flattenTodos(todos).length,
    completed: flattenTodos(todos).filter(t => t.completed).length
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Todo List</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowShortcuts(!showShortcuts)}
              title="Keyboard shortcuts (?)"
            >
              <Keyboard className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              title="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Add new todo */}
        <div className="mb-6 flex gap-2">
          <Input
            ref={inputRef}
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            onKeyDown={handleNewTodoKeyDown}
            placeholder="Add new todo... (Press Enter)"
            className="flex-1"
          />
          <Button onClick={handleAddTodo}>
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>

        {/* Stats */}
        <div className="mb-4 text-sm text-muted-foreground">
          {stats.completed} of {stats.total} tasks completed
        </div>

        {/* Todo list */}
        <div className="space-y-1">
          {todos.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg mb-2">No todos yet</p>
              <p className="text-sm">Create your first task to get started</p>
            </div>
          ) : (
            todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onUpdate={loadTodos}
                onFocus={setFocusedId}
                isFocused={focusedId === todo.id}
                allTodos={todos}
              />
            ))
          )}
        </div>
      </main>

      {/* Keyboard shortcuts modal */}
      {showShortcuts && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowShortcuts(false)}
        >
          <div
            className="bg-background border rounded-lg shadow-lg p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold mb-4">Keyboard Shortcuts</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Create new todo</span>
                <kbd className="px-2 py-1 bg-muted rounded">Ctrl/Cmd + Enter</kbd>
              </div>
              <div className="flex justify-between">
                <span>Add subtask (root items)</span>
                <kbd className="px-2 py-1 bg-muted rounded">Tab</kbd>
              </div>
              <div className="flex justify-between">
                <span>Edit todo</span>
                <kbd className="px-2 py-1 bg-muted rounded">Ctrl/Cmd + E</kbd>
              </div>
              <div className="flex justify-between">
                <span>Delete todo</span>
                <kbd className="px-2 py-1 bg-muted rounded">Delete</kbd>
              </div>
              <div className="flex justify-between">
                <span>Navigate todos</span>
                <kbd className="px-2 py-1 bg-muted rounded">↑ / ↓</kbd>
              </div>
              <div className="flex justify-between">
                <span>Save edit</span>
                <kbd className="px-2 py-1 bg-muted rounded">Ctrl/Cmd + Enter</kbd>
              </div>
              <div className="flex justify-between">
                <span>Cancel edit</span>
                <kbd className="px-2 py-1 bg-muted rounded">Esc</kbd>
              </div>
              <div className="flex justify-between">
                <span>Show shortcuts</span>
                <kbd className="px-2 py-1 bg-muted rounded">?</kbd>
              </div>
            </div>
            <Button className="mt-6 w-full" onClick={() => setShowShortcuts(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
