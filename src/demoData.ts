import { todoStorage } from './db/storage';

export function initDemoData() {
  const existingTodos = todoStorage.getAllTodos();
  if (existingTodos.length > 0) return;

  const root1 = todoStorage.createTodo({
    title: 'Изучить React 19',
    description: 'Новые возможности React 19 и как их использовать',
    completed: false,
    parentId: null,
    order: 0
  });

  todoStorage.createTodo({
    title: 'Прочитать документацию',
    description: 'Официальная документация на react.dev',
    completed: true,
    parentId: root1.id,
    order: 0
  });

  todoStorage.createTodo({
    title: 'Попробовать новые хуки',
    description: 'use() и другие новинки',
    completed: false,
    parentId: root1.id,
    order: 1
  });

  const root2 = todoStorage.createTodo({
    title: 'Сделать проект на shadcn/ui',
    description: 'Создать красивое приложение с готовыми компонентами',
    completed: false,
    parentId: null,
    order: 1
  });

  todoStorage.createTodo({
    title: 'Установить shadcn',
    description: 'npx shadcn-ui@latest init',
    completed: true,
    parentId: root2.id,
    order: 0
  });

  todoStorage.createTodo({
    title: 'Добавить несколько компонентов',
    description: 'Button, Input, Card и другие',
    completed: false,
    parentId: root2.id,
    order: 1
  });

  const root3 = todoStorage.createTodo({
    title: 'Выучить горячие клавиши',
    description: 'Ctrl+Enter, Tab, Ctrl+E и другие',
    completed: false,
    parentId: null,
    order: 2
  });

  void root3; // Suppress unused warning
}
