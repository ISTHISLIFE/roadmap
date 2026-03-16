import { Edge, Node } from 'reactflow';

export type NodeType = 'subject' | 'task';

export interface BaseNodeData {
  label: string;
  color?: string;
}

export interface SubjectNodeData extends BaseNodeData {
  description?: string;
}

export interface TaskNodeData extends BaseNodeData {
  isCompleted: boolean;
  completedAt?: string; // ISO date string
  description?: string;
  hyperlink?: string;
}

export type RoadmapNode = Node<SubjectNodeData | TaskNodeData>;

export interface Roadmap {
  id: string;
  parentId: string | null;
  title: string;
  nodes: RoadmapNode[];
  edges: Edge[];
  dailyTarget?: number;
}

export interface Habit {
  id: string;
  roadmapId: string;
  title: string;
  recurrence: 'daily' | 'weekly' | 'custom';
  completions: Record<string, boolean>; // key: YYYY-MM-DD
}
