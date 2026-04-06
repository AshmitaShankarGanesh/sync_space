import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useWorkspaceStore } from './store/workspaceStore';
import { useChatStore } from './store/chatStore';
import { useDocumentStore } from './store/documentStore';
import { useThemeStore } from './store/themeStore';
import { useNotificationStore } from './store/notificationStore';
import Sidebar from './components/Sidebar';
import Chat from './components/Chat';
import DocumentList from './components/documents/DocumentList';
import DocumentEditor from './components/documents/DocumentEditor';
import Login from './pages/Login';
import Register from './pages/Register';
import { ToastContainer } from './components/common/ToastContainer';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Main app layout: sidebar + content area
function AppLayout() {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'docs'
  const { user } = useAuthStore();
  const { activeWorkspace, activeChannel, channels } = useWorkspaceStore();
  const { stompClient, connected } = useChatStore();
  const { fetchDocuments } = useDocumentStore();
  const { isDarkMode, toggleDarkMode } = useThemeStore();
  const { addNotification } = useNotificationStore();

  // Real-time document update listener
  useEffect(() => {
    if (activeChannel && stompClient && connected) {
      console.log(`[AppLayout] Subscribing to document updates for channel ${activeChannel.id}`);
      const subscription = stompClient.subscribe(
        `/topic/channel/${activeChannel.id}/documents`,
        (msg) => {
          console.log('[AppLayout] Document update signal received');
          // Refresh document list when a signal is received
          fetchDocuments(activeChannel.id);
        }
      );
      return () => subscription.unsubscribe();
    }
  }, [activeChannel, stompClient, connected, fetchDocuments]);

  // Global workspace notifications
  useEffect(() => {
    if (activeWorkspace && stompClient && connected) {
      console.log(`[AppLayout] Subscribing to workspace notifications for workspace ${activeWorkspace.id}`);
      const subscription = stompClient.subscribe(
        `/topic/workspace/${activeWorkspace.id}/notifications`,
        (msg) => {
          try {
            const data = JSON.parse(msg.body);
            
            // Only show notification if:
            // 1. It's not from the current user
            // 2. It's from a channel other than the active one OR we are not on the chat tab
            const isFromMe = data.senderUsername === user?.username;
            const isFromActiveChannel = activeChannel && data.channelId === activeChannel.id;
            
            if (!isFromMe && (!isFromActiveChannel || activeTab !== 'chat')) {
              addNotification(
                `${data.senderUsername} posted in #${data.channelName || 'another channel'}`,
                'info'
              );
            }
          } catch (err) {
            console.error('[AppLayout] Notification parse error:', err);
          }
        }
      );
      return () => subscription.unsubscribe();
    }
  }, [activeWorkspace, stompClient, connected, activeChannel, activeTab, user?.username, channels, addNotification]);

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${isDarkMode ? 'dark' : ''}`}>
      <ToastContainer />
      <div className="flex h-full w-full bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
        <Sidebar aria-label="Main Sidebar" />
        
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Global Header */}
          <header className="px-6 py-3 bg-[var(--bg-primary)] border-b border-[var(--border-primary)] flex items-center justify-between z-10 transition-colors duration-300">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-5 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all duration-300 ${
                  activeTab === 'chat' 
                    ? 'bg-[var(--accent-primary)] text-white shadow-lg shadow-[var(--accent-primary)]/20' 
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                💬 Chat
              </button>
              <button
                onClick={() => setActiveTab('docs')}
                className={`px-5 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all duration-300 ${
                  activeTab === 'docs' 
                    ? 'bg-[var(--accent-primary)] text-white shadow-lg shadow-[var(--accent-primary)]/20' 
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                📄 Docs
              </button>
            </div>
            
            <div className="flex items-center gap-4">
              {activeChannel && (
                <div className="hidden md:flex items-center gap-2 bg-[var(--bg-secondary)] px-3 py-1.5 rounded-full border border-[var(--border-primary)]">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">
                    #{activeChannel.name}
                  </span>
                </div>
              )}
              
              <button 
                onClick={toggleDarkMode}
                className="p-2 rounded-full hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all"
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 flex overflow-hidden">
            {activeTab === 'chat' ? (
              <Chat />
            ) : (
              <div className="flex flex-1 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
                <DocumentList />
                <DocumentEditor />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
