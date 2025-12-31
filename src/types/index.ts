export interface TodoItem {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  parentId: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface TodoItemWithChildren extends TodoItem {
  children: TodoItemWithChildren[];
}
