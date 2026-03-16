import { create } from 'zustand';
import { Roadmap, RoadmapNode } from '@/types';
import { Edge, NodeChange, EdgeChange, Connection, applyNodeChanges, applyEdgeChanges, addEdge } from 'reactflow';
import { v4 as uuidv4 } from 'uuid';
import { createClient } from '@/lib/supabase/client';

interface RoadmapState {
  roadmaps: Record<string, Roadmap>;
  activeRoadmapId: string;
  isLoaded: boolean;
  
  // Actions
  fetchRoadmaps: () => Promise<void>;
  setActiveRoadmap: (id: string) => void;
  createRoadmap: (title: string, parentId?: string | null, forceId?: string) => Promise<string>;
  updateRoadmapTitle: (id: string, title: string) => Promise<void>;
  updateRoadmapTarget: (id: string, target: number) => Promise<void>;
  deleteRoadmap: (id: string) => Promise<void>;
  
  // Node & Edge Actions for Active Roadmap
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => Promise<void>;
  addNode: (node: Omit<RoadmapNode, 'id'>) => Promise<void>;
  updateNodeData: (nodeId: string, data: any) => Promise<void>;
  deleteNode: (nodeId: string) => Promise<void>;
}

const ROOT_ROADMAP_ID = '00000000-0000-0000-0000-000000000000';
const supabase = createClient();

export const useRoadmapStore = create<RoadmapState>()((set, get) => ({
  roadmaps: {
    [ROOT_ROADMAP_ID]: {
      id: ROOT_ROADMAP_ID,
      parentId: null,
      title: 'Main Roadmap',
      nodes: [],
      edges: [],
    },
  },
  activeRoadmapId: ROOT_ROADMAP_ID,
  isLoaded: false,

  fetchRoadmaps: async () => {
    if (get().isLoaded) return;
    
    const [rmRes, nodesRes, edgesRes] = await Promise.all([
      supabase.from('roadmaps').select('*'),
      supabase.from('nodes').select('*'),
      supabase.from('edges').select('*')
    ]);

    if (!rmRes.error && rmRes.data) {
      const roadmapsMap: Record<string, Roadmap> = {};
      
      // Ensure root exists
      roadmapsMap[ROOT_ROADMAP_ID] = {
        id: ROOT_ROADMAP_ID,
        parentId: null,
        title: 'Main Roadmap',
        nodes: [],
        edges: [],
      };

      rmRes.data.forEach(rm => {
        roadmapsMap[rm.id] = {
          id: rm.id,
          parentId: rm.parent_id,
          title: rm.title,
          dailyTarget: rm.daily_target,
          nodes: [],
          edges: [],
        };
      });

      if (nodesRes.data) {
        nodesRes.data.forEach(n => {
          if (roadmapsMap[n.roadmap_id]) {
            roadmapsMap[n.roadmap_id].nodes.push({
              id: n.id,
              type: n.type,
              position: { x: n.position_x, y: n.position_y },
              data: n.data
            } as any);
          }
        });
      }

      if (edgesRes.data) {
        edgesRes.data.forEach(e => {
          if (roadmapsMap[e.roadmap_id]) {
            roadmapsMap[e.roadmap_id].edges.push({
              id: e.id,
              source: e.source,
              target: e.target
            });
          }
        });
      }

      const savedActiveId = typeof window !== 'undefined' ? localStorage.getItem('ROADMAP_ACTIVE_ID') : null;
      let finalActiveId = ROOT_ROADMAP_ID;
      if (savedActiveId && roadmapsMap[savedActiveId]) {
         finalActiveId = savedActiveId;
      }

      set({ roadmaps: roadmapsMap, isLoaded: true, activeRoadmapId: finalActiveId });
    }
  },

  setActiveRoadmap: (id) => {
    if (typeof window !== 'undefined') localStorage.setItem('ROADMAP_ACTIVE_ID', id);
    set({ activeRoadmapId: id });
  },

  createRoadmap: async (title, parentId = null, forceId) => {
    const id = forceId || uuidv4();
    const newRoadmap: Roadmap = {
      id,
      parentId,
      title,
      dailyTarget: 0,
      nodes: [],
      edges: [],
    };
    set((state) => ({
      roadmaps: { ...state.roadmaps, [id]: newRoadmap },
    }));
    
    await supabase.from('roadmaps').insert({
      id,
      parent_id: parentId,
      title,
      daily_target: 0
    });
    
    return id;
  },

  updateRoadmapTitle: async (id, title) => {
    set((state) => ({
      roadmaps: {
        ...state.roadmaps,
        [id]: { ...state.roadmaps[id], title },
      },
    }));
    await supabase.from('roadmaps').update({ title }).eq('id', id);
  },

  updateRoadmapTarget: async (id, target) => {
    set((state) => ({
      roadmaps: {
        ...state.roadmaps,
        [id]: { ...state.roadmaps[id], dailyTarget: target },
      },
    }));
    await supabase.from('roadmaps').update({ daily_target: target }).eq('id', id);
  },

  deleteRoadmap: async (id) => {
    if (id === ROOT_ROADMAP_ID) return;
    set((state) => {
      const newRoadmaps = { ...state.roadmaps };
      delete newRoadmaps[id];
      return { roadmaps: newRoadmaps, activeRoadmapId: ROOT_ROADMAP_ID };
    });
    await supabase.from('roadmaps').delete().eq('id', id);
  },

  onNodesChange: (changes) => {
    set((state) => {
      const active = state.roadmaps[state.activeRoadmapId];
      if (!active) return state;
      return {
        roadmaps: {
          ...state.roadmaps,
          [state.activeRoadmapId]: {
            ...active,
            nodes: applyNodeChanges(changes, active.nodes),
          },
        },
      };
    });

    changes.forEach((change: any) => {
      if (change.type === 'position' && change.dragging === false && change.position) {
         supabase.from('nodes').update({ 
           position_x: change.position.x, 
           position_y: change.position.y 
         }).eq('id', change.id).then();
      }
    });
  },

  onEdgesChange: (changes) => {
    set((state) => {
      const active = state.roadmaps[state.activeRoadmapId];
      if (!active) return state;
      return {
        roadmaps: {
          ...state.roadmaps,
          [state.activeRoadmapId]: {
            ...active,
            edges: applyEdgeChanges(changes, active.edges as any) as any,
          },
        },
      };
    });

    changes.forEach((change: any) => {
      if (change.type === 'remove') {
        supabase.from('edges').delete().eq('id', change.id).then();
      }
    });
  },

  onConnect: async (connection) => {
    const id = `e${connection.source}-${connection.target}`;
    set((state) => {
      const active = state.roadmaps[state.activeRoadmapId];
      if (!active) return state;
      
      const newEdge = { ...connection, id };
      return {
        roadmaps: {
          ...state.roadmaps,
          [state.activeRoadmapId]: {
            ...active,
            edges: addEdge(newEdge, active.edges),
          },
        },
      };
    });

    await supabase.from('edges').insert({
      id,
      roadmap_id: get().activeRoadmapId,
      source: connection.source,
      target: connection.target
    });
  },

  addNode: async (nodeData) => {
    const newNode = { ...nodeData, id: uuidv4() } as RoadmapNode;
    const activeId = get().activeRoadmapId;
    
    set((state) => {
      const active = state.roadmaps[activeId];
      if (!active) return state;
      return {
        roadmaps: {
          ...state.roadmaps,
          [activeId]: {
            ...active,
            nodes: [...active.nodes, newNode],
          },
        },
      };
    });

    // If active roadmap is root and it doesnt exist in supabase yet, this node insert might fail FK. 
    // Usually we upsert the root or insert it on first use.
    if (activeId === ROOT_ROADMAP_ID) {
      await supabase.from('roadmaps').upsert({ id: ROOT_ROADMAP_ID, title: 'Main Roadmap' }).then();
    }

    await supabase.from('nodes').insert({
      id: newNode.id,
      roadmap_id: activeId,
      type: newNode.type,
      position_x: newNode.position.x,
      position_y: newNode.position.y,
      data: newNode.data
    });
  },

  updateNodeData: async (nodeId, data) => {
    set((state) => {
      const active = state.roadmaps[state.activeRoadmapId];
      if (!active) return state;
      return {
        roadmaps: {
          ...state.roadmaps,
          [state.activeRoadmapId]: {
            ...active,
            nodes: active.nodes.map((node) =>
              node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
            ),
          },
        },
      };
    });

    const node = get().roadmaps[get().activeRoadmapId]?.nodes.find(n => n.id === nodeId);
    if (node) {
      await supabase.from('nodes').update({ data: node.data }).eq('id', nodeId);
    }
  },

  deleteNode: async (nodeId) => {
    set((state) => {
      const active = state.roadmaps[state.activeRoadmapId];
      if (!active) return state;
      return {
        roadmaps: {
          ...state.roadmaps,
          [state.activeRoadmapId]: {
            ...active,
            nodes: active.nodes.filter((n) => n.id !== nodeId),
            edges: active.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
          },
        },
      };
    });
    await supabase.from('nodes').delete().eq('id', nodeId);
  },
}));
