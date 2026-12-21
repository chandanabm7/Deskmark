'use client';

import { GripVertical, Plus, Trash2 } from 'lucide-react';

export interface RowControlsProps {
  rowIndex: number;
  rowCount: number;
  onInsertAfter: (index: number) => void;
  onRemove: (index: number) => void;
  onMove: (from: number, to: number) => void;
}

/** Hover-only row affordances. They never print. Tab skips them; Alt+Arrow moves the focused row. */
export function RowControls({ rowIndex, rowCount, onInsertAfter, onRemove, onMove }: RowControlsProps) {
  return (
    <span className="if-row-controls" aria-hidden="true">
      <button
        type="button"
        className="if-row-handle"
        draggable
        tabIndex={-1}
        title="Drag to reorder. With a field focused, use Alt+Arrow Up or Down."
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', String(rowIndex));
        }}
        onKeyDown={(event) => {
          if (event.altKey && event.key === 'ArrowUp' && rowIndex > 0) {
            event.preventDefault();
            onMove(rowIndex, rowIndex - 1);
          }
          if (event.altKey && event.key === 'ArrowDown' && rowIndex < rowCount - 1) {
            event.preventDefault();
            onMove(rowIndex, rowIndex + 1);
          }
        }}
      >
        <GripVertical size={14} strokeWidth={1.5} aria-hidden />
      </button>
      <button
        type="button"
        className="if-row-delete"
        tabIndex={-1}
        title="Delete this row"
        onClick={() => onRemove(rowIndex)}
      >
        <Trash2 size={13} strokeWidth={1.5} aria-hidden />
      </button>
      <button
        type="button"
        className="if-row-insert"
        tabIndex={-1}
        title="Add a row below"
        onClick={() => onInsertAfter(rowIndex)}
      >
        <Plus size={12} strokeWidth={1.5} aria-hidden />
        <span>Add row</span>
      </button>
    </span>
  );
}
