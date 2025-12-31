import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, ChevronDown, Trash2, Edit2, Check, Plus } from 'lucide-react';
import { TodoItem as TodoItemType } from '../types';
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
    <div className={`todo-item ${isFocused ? 'ring-2 ring-primary' : ''}`}>
      <div
        className={`flex items-start gap-2 py-2 group ${level > 0 ? 'ml-6 pl-4 border-l-2 border-muted' : ''}`}
        onClick={() => onFocus(todo.id)}
      >
        {/* Expand/Collapse button */}
        {hasChildren ? (
          <button
            onClick={handleToggleExpand}
            className="mt-1 p-0.5 hover:bg-accent rounded transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        ) : (
          <div className="w-5" />
        )}

        {/* Checkbox */}
        <button
          onClick={handleToggleComplete}
          className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
            todo.completed
              ? 'bg-primary border-primary text-primary-foreground'
              : 'border-input hover:border-primary'
          }`}
        >
          {todo.completed && <Check className="w-3.5 h-3.5" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <Input
                ref={titleInputRef}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={handleKeyDown}
                className="flex-1"
              />
            </div>
          ) : (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              className={`cursor-pointer ${todo.completed ? 'line-through text-muted-foreground' : ''}`}
            >
              {todo.title || <span className="text-muted-foreground italic">Untitled</span>}
            </div>
          )}

          {/* Description */}
          {(showDescription || todo.description) && !isEditingDescription && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingDescription(true);
                setEditDescription(todo.description || '');
              }}
              className="mt-1 text-sm text-muted-foreground cursor-pointer hover:text-foreground"
            >
              {todo.description || <span className="italic">Add description...</span>}
            </div>
          )}

          {isEditingDescription && (
            <Textarea
              ref={descriptionInputRef}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              onBlur={handleSaveDescription}
              onKeyDown={handleDescriptionKeyDown}
              className="mt-2 min-h-[60px] text-sm"
              placeholder="Add description..."
            />
          )}

          {/* Add description button */}
          {!todo.description && !showDescription && !isEditingDescription && !isEditing && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingDescription(true);
              }}
              className="mt-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              + Add description
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {canHaveChildren && !hasChildren && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                handleAddChild();
              }}
              title="Add subtask (Tab)"
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
            title="Edit (Ctrl+E)"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            title="Delete"
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="children">
          {todo.children.map((child) => (
            <TodoItem
              key={child.id}
              todo={{ ...child, children: [] }}
              level={level + 1}
              onUpdate={onUpdate}
              onFocus={onFocus}
              isFocused={false}
              allTodos={allTodos}
            />
          ))}
        </div>
      )}
    </div>
  );
}
