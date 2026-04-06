import { create } from 'zustand';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import api from '../lib/axios';

export const useChatStore = create((set, get) => ({
  messages: [],
  stompClient: null,
  connected: false,
  error: null,
  currentUserId: null,

  connect: (userId) => {
    // If a different user is already connected, disconnect them first to avoid identity mismatch
    if (get().stompClient && get().currentUserId !== userId) {
      console.log(`[ChatStore] Identity change detected (from ${get().currentUserId} to ${userId}). Reconnecting...`);
      get().disconnect();
    }

    // If already connecting or connected for THIS user, don't re-initiate
    if (get().stompClient) return;

    set({ currentUserId: userId });
    const token = localStorage.getItem('token');
    
    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      debug: (str) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('[STOMP]', str);
        }
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = (frame) => {
      console.log('[ChatStore] Connected to WebSocket');
      set({ connected: true, error: null });
    };

    client.onStompError = (frame) => {
      console.error('[ChatStore] STOMP Error:', frame.headers['message']);
      set({ error: frame.headers['message'] });
    };

    client.onWebSocketClose = () => {
      console.log('[ChatStore] WebSocket Closed');
      set({ connected: false });
    };

    client.activate();
    set({ stompClient: client });
  },

  disconnect: () => {
    const client = get().stompClient;
    if (client) {
      client.deactivate();
      set({ stompClient: null, connected: false, messages: [] });
    }
  },

  fetchMessages: async (channelId) => {
    try {
      const response = await api.get(`/channels/${channelId}/messages`);
      set({ messages: response.data });
    } catch (error) {
      console.error('[ChatStore] Error fetching history:', error);
    }
  },

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message]
    }));
  },

  sendMessage: (channelId, content, fileId = null) => {
    const client = get().stompClient;
    if (client && get().connected) {
      client.publish({
        destination: '/app/chat.sendMessage',
        body: JSON.stringify({
          channelId,
          content,
          fileId
        }),
      });
    } else {
      console.warn('[ChatStore] Cannot send message: Not connected');
    }
  },

  setMessages: (messages) => set({ messages }),
}));
