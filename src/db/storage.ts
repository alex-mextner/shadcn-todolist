import { TodoItem } from '../types';

const STORAGE_KEY = 'todos';

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export const todoStorage = {
  // Get all todos from localStorage
  getAllTodos(): TodoItem[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Save all todos to localStorage
  saveAllTodos(todos: TodoItem[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  },

  // Get todos as tree (max 2 levels deep)
  getTodoTree(): TodoItem[] {
    const todos = this.getAllTodos();
    const map = new Map<string, TodoItem & { children: TodoItem[] }>();
    
    // Initialize map
    todos.forEach(todo => {
      map.set(todo.id, { ...todo, children: [] });
    });

    const rootTodos: TodoItem[] = [];

    todos.forEach(todo => {
      const item = map.get(todo.id)!;
      if (todo.parentId) {
        const parent = map.get(todo.parentId);
        if (parent && parent.parentId === null) {
          parent.children.push(item);
        }
      } else {
        rootTodos.push(item);
      }
    });

    return rootTodos;
  },

  // Get single todo by id
  getTodoById(id: string): TodoItem | undefined {
    const todos = this.getAllTodos();
    return todos.find(t => t.id === id);
  },

  // Create new todo
  createTodo(todo: Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt'>): TodoItem {
    const todos = this.getAllTodos();
    const id = generateUUID();
    const now = new Date().toISOString();
    
    const newTodo: TodoItem = {
      id,
      ...todo,
      createdAt: now,
      updatedAt: now
    };
    
    todos.push(newTodo);
    this.saveAllTodos(todos);
    
    return newTodo;
  },

  // Update todo
  updateTodo(id: string, updates: Partial<Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt'>>): void {
    const todos = this.getAllTodos();
    const index = todos.findIndex(t => t.id === id);
    
    if (index !== -1) {
      todos[index] = {
        ...todos[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.saveAllTodos(todos);
    }
  },

  // Delete todo
  deleteTodo(id: string): void {
    let todos = this.getAllTodos();
    
    // Delete todo and all its children recursively
    const toDelete = new Set<string>([id]);
    let changed = true;
    
    while (changed) {
      changed = false;
      for (const todo of todos) {
        if (todo.parentId && toDelete.has(todo.parentId) && !toDelete.has(todo.id)) {
          toDelete.add(todo.id);
          changed = true;
        }
      }
    }
    
    todos = todos.filter(t => !toDelete.has(t.id));
    this.saveAllTodos(todos);
  },

  // Get next order index for a parent
  getNextOrderIndex(parentId: string | null): number {
    const todos = this.getAllTodos();
    const siblings = todos.filter(t => t.parentId === parentId);
    return Math.max(0, ...siblings.map(t => t.order)) + 1;
  },

  // Reorder todos
  reorderTodos(_parentId: string | null, todoIds: string[]): void {
    const todos = this.getAllTodos();
    
    todoIds.forEach((id, index) => {
      const todo = todos.find(t => t.id === id);
      if (todo) {
        todo.order = index;
      }
    });
    
    this.saveAllTodos(todos);
  }
};
