import Database from 'better-sqlite3';
import path from 'path';
import { TodoItem } from '../types';

const db = new Database(path.join(process.cwd(), 'todos.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    completed INTEGER NOT NULL DEFAULT 0,
    parent_id TEXT,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (parent_id) REFERENCES todos(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_todos_parent_id ON todos(parent_id);
  CREATE INDEX IF NOT EXISTS idx_todos_order ON todos(parent_id, order_index);
`);

export const todoDb = {
  // Get all todos (flat)
  getAllTodos(): TodoItem[] {
    const stmt = db.prepare('SELECT * FROM todos ORDER BY parent_id, order_index');
    return stmt.all() as TodoItem[];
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
    const stmt = db.prepare('SELECT * FROM todos WHERE id = ?');
    return stmt.get(id) as TodoItem | undefined;
  },

  // Create new todo
  createTodo(todo: Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt'>): TodoItem {
    const id = generateUUID();
    const now = new Date().toISOString();

    function generateUUID(): string {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }
    
    const stmt = db.prepare(`
      INSERT INTO todos (id, title, description, completed, parent_id, order_index, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(id, todo.title, todo.description, todo.completed ? 1 : 0, todo.parentId, todo.order, now, now);
    
    return {
      id,
      ...todo,
      createdAt: now,
      updatedAt: now
    };
  },

  // Update todo
  updateTodo(id: string, updates: Partial<Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt'>>): void {
    const fields: string[] = [];
    const values: any[] = [];
    
    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.completed !== undefined) {
      fields.push('completed = ?');
      values.push(updates.completed ? 1 : 0);
    }
    if (updates.parentId !== undefined) {
      fields.push('parent_id = ?');
      values.push(updates.parentId);
    }
    if (updates.order !== undefined) {
      fields.push('order_index = ?');
      values.push(updates.order);
    }
    
    fields.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);
    
    const stmt = db.prepare(`UPDATE todos SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
  },

  // Delete todo
  deleteTodo(id: string): void {
    const stmt = db.prepare('DELETE FROM todos WHERE id = ?');
    stmt.run(id);
  },

  // Get next order index for a parent
  getNextOrderIndex(parentId: string | null): number {
    const stmt = db.prepare(`
      SELECT COALESCE(MAX(order_index), -1) + 1 as next_order
      FROM todos
      WHERE parent_id IS ${parentId === null ? 'NULL' : '?'}
    `);
    
    const result = stmt.get(parentId) as { next_order: number };
    return result.next_order;
  },

  // Reorder todos
  reorderTodos(_parentId: string | null, todoIds: string[]): void {
    const stmt = db.prepare('UPDATE todos SET order_index = ? WHERE id = ?');
    const updateMany = db.transaction((todos: Array<{ id: string; order: number }>) => {
      for (const todo of todos) {
        stmt.run(todo.order, todo.id);
      }
    });
    
    updateMany(todoIds.map((id, index) => ({ id, order: index })));
  }
};
