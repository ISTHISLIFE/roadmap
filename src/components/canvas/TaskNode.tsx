'use client';

import { memo, useState, useRef, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { TaskNodeData } from '@/types';
import { useRoadmapStore } from '@/store/roadmapStore';
import { Check, Palette, Trash2, Link as LinkIcon, FileText, X } from 'lucide-react';

export const TaskNode = memo(({ id, data }: { id: string; data: TaskNodeData }) => {
  const { updateNodeData, deleteNode } = useRoadmapStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const toggleCompletion = (e: React.MouseEvent) => {
    e.stopPropagation();
    const isCompleted = !data.isCompleted;
    updateNodeData(id, {
      isCompleted,
      completedAt: isCompleted ? new Date().toISOString() : undefined,
    });
  };

  const handleNodeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(true);
  };

  return (
    <div 
      className={`group min-w-[150px] px-4 py-3 rounded-lg border-2 shadow-lg transition-colors relative
        ${data.isCompleted 
          ? 'bg-[var(--color-surface)] opacity-80' 
          : 'bg-[var(--color-surface)] hover:brightness-110'
        }`}
      style={{ 
        borderColor: data.isCompleted ? 'var(--color-success)' : (data.color || 'var(--color-surface-border)')
      }}
      onClick={handleNodeClick}
    >
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !bg-[var(--color-text-muted)]" />
      
      <div className="flex items-center gap-3 relative">
        <button
          onClick={toggleCompletion}
          className={`flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors
            ${data.isCompleted
              ? 'bg-[var(--color-success)] border-[var(--color-success)] text-[#0a0a0b]'
              : 'border-[var(--color-text-muted)] hover:border-[var(--color-text-main)]'
            }`}
        >
          {data.isCompleted && <Check size={14} strokeWidth={3} />}
        </button>
        
        <div className="flex-1">
          <input
            className={`w-full pr-6 bg-transparent outline-none text-sm font-medium
              ${data.isCompleted ? 'line-through text-[var(--color-text-muted)]' : 'text-[var(--color-text-main)]'}`}
            value={data.label}
            onChange={(e) => updateNodeData(id, { label: e.target.value })}
            placeholder="New Task"
            onClick={(e) => e.stopPropagation()} 
          />

          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 overflow-hidden rounded-full flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity" title="Change Border Color">
            <Palette size={10} className="text-[var(--color-text-muted)] pointer-events-none absolute z-10" />
            <input 
              type="color" 
              className="absolute -top-2 -left-2 w-8 h-8 opacity-0 cursor-pointer z-20"
              value={data.color || '#27272a'}
              onChange={(e) => updateNodeData(id, { color: e.target.value })}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div 
          ref={menuRef}
          className="absolute z-50 top-full left-0 mt-2 w-64 bg-[var(--color-surface-hover)] border border-[var(--color-surface-border)] rounded-xl shadow-2xl p-4 flex flex-col gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Node Options</span>
            <button onClick={() => setIsMenuOpen(false)} className="text-[var(--color-text-muted)] hover:text-white transition-colors">
              <X size={14} />
            </button>
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-xs text-[var(--color-text-muted)] flex items-center gap-1"><FileText size={12}/> Description</label>
            <textarea 
              className="w-full bg-[var(--color-background)] rounded p-2 text-sm text-[var(--color-text-main)] outline-none border border-transparent focus:border-[var(--color-primary)] transition-colors min-h-[60px] resize-none"
              placeholder="Add extra details..."
              value={data.description || ''}
              onChange={(e) => updateNodeData(id, { description: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-[var(--color-text-muted)] flex items-center gap-1"><LinkIcon size={12}/> Hyperlink</label>
            <input 
              type="url"
              className="w-full bg-[var(--color-background)] rounded p-2 text-sm text-[var(--color-text-main)] outline-none border border-transparent focus:border-[var(--color-primary)] transition-colors"
              placeholder="https://..."
              value={data.hyperlink || ''}
              onChange={(e) => updateNodeData(id, { hyperlink: e.target.value })}
            />
          </div>

          <button 
            onClick={() => {
              deleteNode(id);
              setIsMenuOpen(false);
            }}
            className="mt-2 flex items-center justify-center gap-2 w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded py-2 text-sm font-medium transition-colors"
          >
            <Trash2 size={14} /> Delete Node
          </button>
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-[var(--color-text-muted)]" />
    </div>
  );
});

TaskNode.displayName = 'TaskNode';
