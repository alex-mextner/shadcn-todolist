import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, ChevronDown, Trash2, Edit2, Check, Plus } from 'lucide-react';
import { TodoItem as TodoItemType, TodoItemWithChildren } from '../types';
import { todoStorage } from '../db/storage';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';

interface TodoItemProps {
  todo: TodoItemType & { children: TodoItemType[] };
  level?: number;
  onUpdate: () => void;
  onFocus: (id: string | null) => void;
  isFocused: boolean;
  allTodos: (TodoItemType & { children: TodoItemType[] })[];
}

export function TodoItem({ todo, level = 0, onUpdate, onFocus, isFocused, allTodos }: TodoItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description || '');
  const [showDescription, setShowDescription] = useState(false);
  
  const titleInputRef = useRef<HTMLInputElement>(null);
  const descriptionInputRef = useRef<HTMLTextAreaElement>(null);

  const hasChildren = todo.children.length > 0;
  const canHaveChildren = level === 0;

  useEffect(() => {
    if (isEditing && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (isEditingDescription && descriptionInputRef.current) {
      descriptionInputRef.current.focus();
    }
  }, [isEditingDescription]);

  const handleToggleComplete = () => {
    todoStorage.updateTodo(todo.id, { completed: !todo.completed });
    onUpdate();
  };

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const handleSaveEdit = () => {
    if (editTitle.trim()) {
      todoStorage.updateTodo(todo.id, { title: editTitle.trim() });
      setIsEditing(false);
      onUpdate();
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(todo.title);
    setIsEditing(false);
  };

  const handleSaveDescription = () => {
    todoStorage.updateTodo(todo.id, { description: editDescription.trim() || null });
    setIsEditingDescription(false);
    setShowDescription(!!editDescription.trim());
    onUpdate();
  };

  const handleDelete = () => {
    if (confirm('Delete this item and all its subtasks?')) {
      todoStorage.deleteTodo(todo.id);
      onUpdate();
    }
  };

  const handleAddChild = () => {
    const order = todoStorage.getNextOrderIndex(todo.id);
    todoStorage.createTodo({
      title: '',
      description: null,
      completed: false,
      parentId: todo.id,
      order
    });
    onUpdate();
    setIsExpanded(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (isEditing) {
        handleSaveEdit();
      }
    } else if (e.key === 'Escape') {
      if (isEditing) {
        handleCancelEdit();
      }
    }
  };

  const handleDescriptionKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSaveDescription();
    } else if (e.key === 'Escape') {
      setIsEditingDescription(false);
      setEditDescription(todo.description || '');
    }
  };

  return (
    <div
      data-uniq-id="17e72257-1bf4-4a01-bb5a-de0224a03510"
      className={`todo-item ${isFocused ? 'ring-2 ring-primary' : ''}`}>
      <div
        data-uniq-id="bf61bad2-ad4e-4e10-a4d4-d4d84e7f0fa0"
        className={`flex items-start gap-2 py-2 group ${level > 0 ? 'ml-6 pl-4 border-l-2 border-muted' : ''}`}
        onClick={() => onFocus(todo.id)}>
        {/* Expand/Collapse button */}
        {hasChildren ? (
          <button
            data-uniq-id="cab8a4c3-2298-447c-afd8-4efe7b838ace"
            onClick={handleToggleExpand}
            className="mt-1 p-0.5 hover:bg-accent rounded transition-colors">
            {isExpanded ? (
              <ChevronDown
                data-uniq-id="11fc2c88-5adf-43ba-935c-3667a3034671"
                className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronRight
                data-uniq-id="6cf5afa6-75fa-4de9-87aa-3be1ba2ac648"
                className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        ) : (
          <div data-uniq-id="1d004f25-dd5c-4424-824c-6de0aabe6dee" className="w-5" />
        )}

        {/* Checkbox */}
        <button
          data-uniq-id="85118764-f18d-436e-b629-208e97a8d012"
          onClick={handleToggleComplete}
          className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
            todo.completed
              ? 'bg-primary border-primary text-primary-foreground'
              : 'border-input hover:border-primary'
          }`}>
          {todo.completed && <Check
            data-uniq-id="71e06be8-b2d2-4936-9a23-bbd44f691efe"
            className="w-3.5 h-3.5" />}
        </button>

        {/* Content */}
        <div
          data-uniq-id="e563aee8-1572-4fb6-8cb3-f651ff2f91cc"
          className="flex-1 min-w-0">
          {isEditing ? (
            <div
              data-uniq-id="f5fa323f-576b-41f5-b6b7-82d841407b24"
              className="flex items-center gap-2">
              <Input
                data-uniq-id="8e11fa69-48b4-41ba-ab6b-87c91a782d24"
                ref={titleInputRef}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={handleKeyDown}
                className="flex-1" />
            </div>
          ) : (
            <div
              data-uniq-id="9c9d69b1-b3d0-4184-8ce6-9fe71632e3bc"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              className={`cursor-pointer ${todo.completed ? 'line-through text-muted-foreground' : ''}`}>
              {todo.title || <span
                data-uniq-id="352bf54f-ae76-4f3a-8668-8e3b2375e20e"
                className="text-muted-foreground italic">Untitled</span>}
            </div>
          )}

          {/* Description */}
          {(showDescription || todo.description) && !isEditingDescription && (
            <div
              data-uniq-id="e7237971-5c8d-40e2-8fdb-6b44890d4d53"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingDescription(true);
                setEditDescription(todo.description || '');
              }}
              className="mt-1 text-sm text-muted-foreground cursor-pointer hover:text-foreground">
              {todo.description || <span data-uniq-id="15fe7a9f-9ed0-4de3-a935-47b6f10c1807" className="italic">Add description...</span>}
            </div>
          )}

          {isEditingDescription && (
            <Textarea
              data-uniq-id="7ce82b8e-890f-4ff9-b584-09064928a142"
              ref={descriptionInputRef}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              onBlur={handleSaveDescription}
              onKeyDown={handleDescriptionKeyDown}
              className="mt-2 min-h-[60px] text-sm"
              placeholder="Add description..." />
          )}

          {/* Add description button */}
          {!todo.description && !showDescription && !isEditingDescription && !isEditing && (
            <button
              data-uniq-id="98a44c1a-07ac-4768-9fff-3716b9f9b1d3"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingDescription(true);
              }}
              className="mt-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              + Add description
            </button>
          )}
        </div>

        {/* Actions */}
        <div
          data-uniq-id="87e202f4-453f-4dd1-8772-cfebb42495be"
          className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {canHaveChildren && !hasChildren && (
            <Button
              data-uniq-id="b6a4e872-8968-4a99-b033-b6b55ff296ac"
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                handleAddChild();
              }}
              title="Add subtask (Tab)">
              <Plus data-uniq-id="ba0a4515-f80e-4527-9610-b7c998ef1f74" className="w-4 h-4" />
            </Button>
          )}
          
          <Button
            data-uniq-id="8a173585-fa1f-4635-8eb0-2440b6727a6e"
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
            title="Edit (Ctrl+E)">
            <Edit2 data-uniq-id="39ab4ddd-1d94-4317-a313-eb191fd6e950" className="w-4 h-4" />
          </Button>
          
          <Button
            data-uniq-id="5be15bc9-d03f-4fd4-96cf-870ad9c1b6e6"
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            title="Delete">
            <Trash2
              data-uniq-id="2fde750f-3e00-4845-adfa-00c1e2c897a9"
              className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      </div>
      {/* Children */}
      {hasChildren && isExpanded && (
        <div data-uniq-id="a836e11e-5f37-4ebf-9d29-d0ca28a65914" className="children">
          {todo.children.map((child) => (
            <TodoItem
              data-uniq-id="21d19e14-a10f-464f-a370-ce1a0c12cc67"
              key={child.id}
              todo={{ ...child, children: [] }}
              level={level + 1}
              onUpdate={onUpdate}
              onFocus={onFocus}
              isFocused={false}
              allTodos={allTodos} />
          ))}
        </div>
      )}
    </div>
  );
}


export const sampleRender = () => {
  // Mock Data
  const stamp = '2026-01-06T09:00:00.000Z';
  const allTodos: TodoItemWithChildren[] = [
    {
      id: '1',
      title: 'Prepare project proposal',
      description: 'Draft the initial scope and budget for Q1.',
      completed: false,
      parentId: null,
      order: 0,
      createdAt: stamp,
      updatedAt: stamp,
      children: [
        {
          id: '2',
          title: 'Research competitors',
          description: 'Analyze top 3 competitors in the niche.',
          completed: true,
          parentId: '1',
          order: 0,
          createdAt: stamp,
          updatedAt: stamp,
          children: []
        },
        {
          id: '3',
          title: 'Draft budget outline',
          description: null,
          completed: false,
          parentId: '1',
          order: 1,
          createdAt: stamp,
          updatedAt: stamp,
          children: []
        }
      ]
    },
    {
      id: '4',
      title: 'Weekly team sync',
      description: null,
      completed: false,
      parentId: null,
      order: 1,
      createdAt: stamp,
      updatedAt: stamp,
      children: []
    }
  ];

  const rootTodo = allTodos[0];

  return (
    <div className="p-4 max-w-2xl mx-auto font-sans text-foreground">
      <TodoItem 
        todo={rootTodo} 
        level={0} 
        onUpdate={() => console.log('Todo updated')} 
        onFocus={(id) => console.log('Focused:', id)} 
        isFocused={false} 
        allTodos={allTodos} 
      />
    </div>
  );
};
