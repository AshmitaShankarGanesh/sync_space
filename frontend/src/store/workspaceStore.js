import { create } from 'zustand';
import api from '../lib/axios';

export const useWorkspaceStore = create((set, get) => ({
  workspaces: [],
  channels: [],
  activeWorkspace: null,
  activeChannel: null,
  isLoading: false,
  error: null,

  fetchWorkspaces: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get('/workspaces');
      set({ workspaces: res.data, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load workspaces', isLoading: false });
    }
  },

  createWorkspace: async (data) => {
    try {
      const res = await api.post('/workspaces', data);
      set((state) => ({ workspaces: [...state.workspaces, res.data] }));
      return res.data;
    } catch (err) {
      throw err.response?.data?.message || 'Failed to create workspace';
    }
  },

  setActiveWorkspace: async (workspace) => {
    set({ activeWorkspace: workspace, activeChannel: null, channels: [] });
    if (workspace) {
      get().fetchChannels(workspace.id);
    }
  },

  fetchChannels: async (workspaceId) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get(`/workspaces/${workspaceId}/channels`);
      set({ channels: res.data, isLoading: false });
      if (res.data.length > 0) {
        set({ activeChannel: res.data[0] });
      }
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load channels', isLoading: false });
    }
  },

  createChannel: async (workspaceId, data) => {
    try {
      const res = await api.post(`/workspaces/${workspaceId}/channels`, data);
      set((state) => ({ channels: [...state.channels, res.data] }));
      return res.data;
    } catch (err) {
      throw err.response?.data?.message || 'Failed to create channel';
    }
  },

  setActiveChannel: (channel) => {
    set({ activeChannel: channel });
  }
}));
