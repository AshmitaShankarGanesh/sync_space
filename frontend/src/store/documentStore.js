import { create } from 'zustand';
import api from '../lib/axios';

export const useDocumentStore = create((set, get) => ({
  documents: [],
  activeDocument: null,
  isSaving: false,
  error: null,

  fetchDocuments: async (channelId) => {
    try {
      const response = await api.get(`/channels/${channelId}/documents`);
      set({ documents: response.data, error: null });
    } catch (error) {
      console.error('[DocumentStore] Error fetching documents:', error);
      set({ error: 'Failed to fetch documents' });
    }
  },

  fetchDocumentContent: async (documentId) => {
    try {
      const response = await api.get(`/documents/${documentId}`);
      set({ activeDocument: response.data, error: null });
    } catch (error) {
      console.error('[DocumentStore] Error fetching content:', error);
    }
  },

  createDocument: async (channelId, title) => {
    try {
      const response = await api.post(`/channels/${channelId}/documents`, { 
        title, 
        content: "" 
      });
      set((state) => ({ 
        documents: [response.data, ...state.documents],
        activeDocument: response.data,
        error: null 
      }));
      return response.data;
    } catch (error) {
      console.error('[DocumentStore] Error creating document:', error);
      set({ error: 'Failed to create document' });
    }
  },

  updateDocument: async (documentId, title, content) => {
    set({ isSaving: true });
    try {
      const response = await api.put(`/documents/${documentId}`, { title, content });
      // Update locally
      set((state) => ({
        activeDocument: response.data,
        documents: state.documents.map((doc) => 
          doc.id === documentId 
            ? { ...doc, title, lastModified: response.data.lastModified, lastModifiedBy: response.data.lastModifiedBy } 
            : doc
        ),
        isSaving: false,
        error: null
      }));
    } catch (error) {
      console.error('[DocumentStore] Error updating document:', error);
      set({ isSaving: false, error: 'Failed to save changes' });
    }
  },

  setActiveDocument: (doc) => set({ activeDocument: doc }),
  clearDocuments: () => set({ documents: [], activeDocument: null }),
}));
