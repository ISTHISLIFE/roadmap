'use client';

import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { SubjectNodeData } from '@/types';
import { useRoadmapStore } from '@/store/roadmapStore';
import { FolderGit2, Palette, Trash2 } from 'lucide-react';

export const SubjectNode = memo(({ id, data }: { id: string; data: SubjectNodeData }) => {
  const { updateNodeData, deleteNode, roadmaps, createRoadmap, setActiveRoadmap, activeRoadmapId } = useRoadmapStore();

  const handleDrilldown = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Check if this node already has a nested roadmap associated with its ID
    let targetRoadmapId = id; 
    
    // If not, we create one and map it implicitly.
    // In our model, we use the Node ID as the nested Roadmap ID for simplicity
    if (!roadmaps[targetRoadmapId]) {
      createRoadmap(data.label || 'New Subject', activeRoadmapId);
      // Wait a tick for store to update, or conceptually the createRoadmap returns ID 
      // but here we override creating with explicit ID or rely on uuid. 
      // Actually, let's fix this logic:
      // The requirement says: "When the user clicks a subject node, the app should zoom into a new roadmap nested inside that node."
    } else {
       // Ensure title stays synced
       useRoadmapStore.getState().updateRoadmapTitle(targetRoadmapId, data.label);
    }
    
    // For now, let's use the node ID as the Roadmap ID
    if (!roadmaps[id]) {
      const state = useRoadmapStore.getState();
      state.roadmaps[id] = {
        id,
        parentId: activeRoadmapId,
        title: data.label || 'New Subject',
        nodes: [],
        edges: []
      };
    } else {
      useRoadmapStore.getState().updateRoadmapTitle(id, data.label);
    }
    
    setActiveRoadmap(id);
  };

  return (
    <div 
      className="min-w-[180px] px-4 py-3 rounded-xl border-2 shadow-xl border-[#ffffff20] hover:brightness-110 transition-all cursor-pointer group"
      style={{ backgroundColor: data.color || 'var(--color-primary)' }}
      onClick={handleDrilldown}
    >
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !bg-white/80" />
      
      <div className="flex flex-col gap-2 relative">
        <div className="flex items-center gap-2 text-white">
          <FolderGit2 size={18} />
          <input
            className="w-full bg-transparent outline-none font-semibold text-white placeholder:text-white/60"
            value={data.label}
            onChange={(e) => updateNodeData(id, { label: e.target.value })}
            placeholder="New Subject"
            onClick={(e) => e.stopPropagation()} 
            onDoubleClick={(e) => e.stopPropagation()} 
          />
        </div>
        
        <div className="flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={handleDrilldown}
            className="text-xs bg-black/20 hover:bg-black/30 text-white rounded py-1 px-2 transition-colors"
          >
            Open Board
          </button>
          
          <div className="flex items-center gap-1">
            <div className="relative w-6 h-6 overflow-hidden rounded-full border border-white/20 flex items-center justify-center bg-black/20 cursor-pointer hover:bg-black/40 transition-colors" title="Change color" onClick={(e) => e.stopPropagation()}>
              <Palette size={12} className="text-white pointer-events-none absolute z-10" />
              <input 
                type="color" 
                className="absolute -top-2 -left-2 w-10 h-10 opacity-0 cursor-pointer z-20"
                value={data.color || '#8b5cf6'}
                onChange={(e) => updateNodeData(id, { color: e.target.value })}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            
            <button 
              onClick={(e) => {
                e.stopPropagation();
                deleteNode(id);
              }}
              className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center bg-black/20 hover:bg-red-500/80 text-white transition-colors"
              title="Delete Subject"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-white/80" />
    </div>
  );
});

SubjectNode.displayName = 'SubjectNode';
