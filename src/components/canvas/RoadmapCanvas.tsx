'use client';

import { useCallback, useMemo, useState } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  ConnectionMode, 
  MarkerType,
  BackgroundVariant
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useRoadmapStore } from '@/store/roadmapStore';
import { SubjectNode } from './SubjectNode';
import { TaskNode } from './TaskNode';
import { ReactFlowProvider, useReactFlow } from 'reactflow';

const nodeTypes = {
  subject: SubjectNode,
  task: TaskNode,
};

function FlowCanvas() {
  const { 
    roadmaps, 
    activeRoadmapId,  
    onNodesChange, 
    onEdgesChange, 
    onConnect,
    addNode,
    deleteNode
  } = useRoadmapStore();

  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const currentRoadmap = roadmaps[activeRoadmapId] || { nodes: [], edges: [] };

  const onPaneContextMenu = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();
      // Calculate local mouse position here would require the ReactFlow instance
      // Using simple double-click to add nodes instead, as per prompt.
    },
    []
  );

  const { project } = useReactFlow();

  const onPaneDoubleClick = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();
      
      const bounds = (event.target as Element).getBoundingClientRect();
      const position = project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });

      const type = window.confirm('Create a Subject folder? (Cancel for Task)') ? 'subject' : 'task';

      addNode({
        type,
        position,
        data: { label: '', isCompleted: false },
      });
    },
    [addNode, project]
  );

  const onAddNodeBtn = useCallback((type: 'subject' | 'task') => {
    // Add to center of screen roughly
    const position = project({
      x: window.innerWidth / 2 - 100,
      y: window.innerHeight / 2 - 50,
    });
    addNode({
      type,
      position,
      data: { label: '', isCompleted: false },
    });
  }, [addNode, project]);

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: any) => {
      event.preventDefault();
      if (window.confirm('Delete this node?')) {
        deleteNode(node.id);
      }
    },
    [deleteNode]
  );

  return (
    <div className="w-full h-full relative" onContextMenu={onPaneContextMenu} onDoubleClick={onPaneDoubleClick}>
      <ReactFlow
        nodes={currentRoadmap.nodes}
        edges={currentRoadmap.edges.map(e => ({
          ...e, 
          style: { stroke: 'var(--color-primary-hover)', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--color-primary-hover)' }
        }))}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeContextMenu={onNodeContextMenu}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        className="bg-[var(--color-background)]"
        minZoom={0.2}
        maxZoom={4}
      >
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={24} 
          size={2} 
          color="var(--color-surface-border)" 
        />
        <Controls className="!bg-[var(--color-surface)] !border-[var(--color-surface-border)] shadow-xl" />
        <MiniMap 
          className="!bg-[var(--color-surface)] !border !border-[var(--color-surface-border)] shadow-xl"
          maskColor="var(--color-background)"
        />
      </ReactFlow>

      {/* Helper Text */}
      {currentRoadmap.nodes.length === 0 && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center">
          <p className="text-[var(--color-text-muted)] text-lg mb-2">Workspace is empty</p>
          <p className="text-[var(--color-surface-border)] text-sm font-medium">Use the buttons below to add nodes</p>
        </div>
      )}

      {/* Floating Action Buttons for reliable creation */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4 z-10 bg-[var(--color-surface)]/80 backdrop-blur-md px-6 py-3 rounded-full border border-[var(--color-surface-border)] shadow-2xl">
        <button 
          onClick={() => onAddNodeBtn('subject')}
          className="flex items-center gap-2 text-sm font-medium text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] px-4 py-2 rounded-full transition-colors"
        >
          + Add Subject
        </button>
        <button 
          onClick={() => onAddNodeBtn('task')}
          className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-main)] bg-[var(--color-surface-hover)] border border-[var(--color-surface-border)] hover:border-[var(--color-text-muted)] px-4 py-2 rounded-full transition-colors"
        >
          + Add Task
        </button>
      </div>
    </div>
  );
}

export function RoadmapCanvas() {
  return (
    <ReactFlowProvider>
      <FlowCanvas />
    </ReactFlowProvider>
  );
}
