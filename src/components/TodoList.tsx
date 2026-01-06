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
    <div
      data-uniq-id="fd8809e6-e373-49e4-a621-d26538f29625"
      className="min-h-screen bg-background">
      {/* Header */}
      <header data-uniq-id="8f214894-8310-416d-b4f7-4e07a26e8bd4" className="border-b">
        <div
          data-uniq-id="e578d5e1-58b5-42ae-8aa3-b692307dad3c"
          className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1
            data-uniq-id="4e010eaa-b59e-4b2d-b984-38b75e1aee9b"
            className="text-2xl font-bold">Todo List</h1>
          <div
            data-uniq-id="513a2ef7-4878-41fc-8d67-620cf53c80e6"
            className="flex items-center gap-2">
            <Button
              data-uniq-id="68109b27-f618-46a2-a2e0-a3103b27e8a1"
              variant="ghost"
              size="icon"
              onClick={() => setShowShortcuts(!showShortcuts)}
              title="Keyboard shortcuts (?)">
              <Keyboard data-uniq-id="0a6c48ba-0dc4-4b4d-b959-33ace01a366c" className="w-5 h-5" />
            </Button>
            <Button
              data-uniq-id="59c44526-c0c3-432b-8ee1-32e5d2b1ded5"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              title="Toggle theme">
              {theme === 'light' ? <Moon data-uniq-id="5d9a2e0e-c2b0-4e4f-9d8c-6f3acc80645b" className="w-5 h-5" /> : <Sun data-uniq-id="312a8e39-1002-40c6-a087-9f00369d9c47" className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </header>
      {/* Main content */}
      <main
        data-uniq-id="bd16d128-583f-49fb-b633-0740224bf29b"
        className="max-w-4xl mx-auto px-4 py-8">
        {/* Add new todo */}
        <div
          data-uniq-id="e4cf1613-de6e-4332-a9e8-d82f3705c88d"
          className="mb-6 flex gap-2">
          <Input
            data-uniq-id="a1dea732-dae1-4fd1-b154-337dea47c27b"
            ref={inputRef}
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            onKeyDown={handleNewTodoKeyDown}
            placeholder="Add new todo... (Press Enter)"
            className="flex-1" />
          <Button
            data-uniq-id="48434e16-4842-4a73-8833-ab2029c637dc"
            onClick={handleAddTodo}>
            <Plus
              data-uniq-id="baa24437-2783-4b86-8180-ea2c5ce315f2"
              className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>

        {/* Stats */}
        <div
          data-uniq-id="030e02d8-f92b-431b-bd64-de6e9fea39bb"
          className="mb-4 text-sm text-muted-foreground">
          {stats.completed} of {stats.total} tasks completed
        </div>

        {/* Todo list */}
        <div data-uniq-id="8b40dcca-68d4-48c4-8304-9caecb6eb0a5" className="space-y-1">
          {todos.length === 0 ? (
            <div
              data-uniq-id="e595852a-d8c2-447b-8a26-94c11b7d3263"
              className="text-center py-12 text-muted-foreground">
              <p
                data-uniq-id="a57f7134-f282-416f-9f23-fc8628dcc6fa"
                className="text-lg mb-2">No todos yet</p>
              <p data-uniq-id="0d0313bc-086f-4faf-92a0-e6d0ad97ece6" className="text-sm">Create your first task to get started</p>
            </div>
          ) : (
            todos.map((todo) => (
              <TodoItem
                data-uniq-id="86f98c70-8a5e-4791-946a-88886a10268e"
                key={todo.id}
                todo={todo}
                onUpdate={loadTodos}
                onFocus={setFocusedId}
                isFocused={focusedId === todo.id}
                allTodos={todos} />
            ))
          )}
        </div>
      </main>
      {/* Keyboard shortcuts modal */}
      {showShortcuts && (
        <div
          data-uniq-id="4f5c3d54-6886-45b6-8405-8feeeb79b601"
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowShortcuts(false)}>
          <div
            data-uniq-id="62d6c98e-ff9c-47a8-aa91-72bc3bc48dac"
            className="bg-background border rounded-lg shadow-lg p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}>
            <h2
              data-uniq-id="0a90470d-800e-4a01-bb4d-e0c2eb880af5"
              className="text-xl font-bold mb-4">Keyboard Shortcuts</h2>
            <div
              data-uniq-id="a395d3ff-5e5e-4603-8c0a-8109ed8f37f7"
              className="space-y-3 text-sm">
              <div
                data-uniq-id="b2949c4e-d9cd-46f0-bc4b-37d0b1b4f38f"
                className="flex justify-between">
                <span data-uniq-id="f6791353-d6e4-48de-b321-c381d62ea395">Create new todo</span>
                <kbd
                  data-uniq-id="c5974206-970e-4b09-9dcf-d25e0bf86b5f"
                  className="px-2 py-1 bg-muted rounded">Ctrl/Cmd + Enter</kbd>
              </div>
              <div
                data-uniq-id="b2eeaa9c-c4de-422d-99f7-d957f455a6ba"
                className="flex justify-between">
                <span data-uniq-id="15099981-2f0d-4b19-814c-b8dd21b3b25b">Add subtask (root items)</span>
                <kbd
                  data-uniq-id="bd55521a-95ae-4b40-a42a-3483096a50c5"
                  className="px-2 py-1 bg-muted rounded">Tab</kbd>
              </div>
              <div
                data-uniq-id="0b7e29f8-c456-4534-9488-9a02b2229d51"
                className="flex justify-between">
                <span data-uniq-id="f7a5b2b5-07d1-4df7-ac17-0dbf6f90168a">Edit todo</span>
                <kbd
                  data-uniq-id="204d6eb0-66d0-4f10-b044-a3ed4566e745"
                  className="px-2 py-1 bg-muted rounded">Ctrl/Cmd + E</kbd>
              </div>
              <div
                data-uniq-id="f208af2b-b8f5-4014-9266-8208c8bbf4e5"
                className="flex justify-between">
                <span data-uniq-id="55b166e1-25c2-40ff-a5b9-4f9870a8d386">Delete todo</span>
                <kbd
                  data-uniq-id="93a87f4a-0168-4790-a9c7-db67b7caa5a2"
                  className="px-2 py-1 bg-muted rounded">Delete</kbd>
              </div>
              <div
                data-uniq-id="abb9799f-6fcc-4478-8adb-7ec0427aacc1"
                className="flex justify-between">
                <span data-uniq-id="d7f28d15-9833-4e8e-ac90-26e5007cdd3e">Navigate todos</span>
                <kbd
                  data-uniq-id="03977b39-3dd3-48fe-ba81-f18adbcea8ec"
                  className="px-2 py-1 bg-muted rounded">↑ / ↓</kbd>
              </div>
              <div
                data-uniq-id="8e66be54-6383-4a8d-a61e-c5e1a9ee31f0"
                className="flex justify-between">
                <span data-uniq-id="e31856e8-99b0-4924-b75b-8827bfa7f5d6">Save edit</span>
                <kbd
                  data-uniq-id="c79ebeea-3516-4c2d-8037-7ecc7ee4034b"
                  className="px-2 py-1 bg-muted rounded">Ctrl/Cmd + Enter</kbd>
              </div>
              <div
                data-uniq-id="92370d99-4a26-4c88-9db4-cd9671342f9d"
                className="flex justify-between">
                <span data-uniq-id="9480b4f6-7e44-4ecd-8ff3-a67036f79a79">Cancel edit</span>
                <kbd
                  data-uniq-id="a830708c-7823-4702-8479-b0254b740f39"
                  className="px-2 py-1 bg-muted rounded">Esc</kbd>
              </div>
              <div
                data-uniq-id="b97e32f0-b0ae-49ed-ad38-1b6520d5e5bf"
                className="flex justify-between">
                <span data-uniq-id="b2686701-149a-4ce9-ab3a-46debd51f7a9">Show shortcuts</span>
                <kbd
                  data-uniq-id="1881f40d-a67b-45a5-8e6c-61f6733e97f8"
                  className="px-2 py-1 bg-muted rounded">?</kbd>
              </div>
            </div>
            <Button
              data-uniq-id="b674d5db-51dd-4564-9b9a-45161bc16f14"
              className="mt-6 w-full"
              onClick={() => setShowShortcuts(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}


export const sampleRender = () => {
  return <TodoList />;
};
