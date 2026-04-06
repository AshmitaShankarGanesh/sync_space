import { useEffect, useRef, useState } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import api from '../lib/axios';

export default function Chat() {
  const { user } = useAuthStore();
  const { activeChannel } = useWorkspaceStore();
  const {
    messages,
    fetchMessages,
    addMessage,
    sendMessage,
    stompClient,
    connected,
    connect,
  } = useChatStore();
  const { addNotification } = useNotificationStore();

  const [messageContent, setMessageContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Initialize connection with current user identity
  useEffect(() => {
    if (user?.username) {
      connect(user.username);
    }
  }, [user?.username, connect]);

  // Handle channel change: fetch history and subscribe
  useEffect(() => {
    if (activeChannel) {
      fetchMessages(activeChannel.id);

      if (stompClient && connected) {
        console.log(`[Chat] Subscribing to /topic/channel/${activeChannel.id}`);
        
        const subscription = stompClient.subscribe(
          `/topic/channel/${activeChannel.id}`,
          (msg) => {
            try {
              const newMessage = JSON.parse(msg.body);
              addMessage(newMessage);
              
              // Trigger notification if message is from someone else
              if (newMessage.senderUsername !== user?.username) {
                // If we want a notification even when in the channel, we can add it here
                // but usually notifications are for BACKGROUND events.
                // For now, let's just make sure the UI feels alive.
              }
            } catch (err) {
              console.error('[Chat] JSON parse error:', err);
            }
          }
        );

        return () => subscription.unsubscribe();
      }
    }
  }, [activeChannel, connected, stompClient, fetchMessages, addMessage, user?.username]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if ((messageContent.trim() || isUploading) && activeChannel) {
      sendMessage(activeChannel.id, messageContent);
      setMessageContent('');
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeChannel) return;

    setIsUploading(true);
    addNotification(`Uploading ${file.name}...`, 'info', 2000);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/files/upload', formData);
      const fileMetadata = response.data;
      
      sendMessage(activeChannel.id, messageContent || `Sent a file: ${fileMetadata.originalName}`, fileMetadata.id);
      setMessageContent('');
      addNotification('File uploaded successfully!', 'success');
    } catch (err) {
      console.error('[Chat] Upload failed:', err);
      addNotification('File upload failed. Max size 10MB.', 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (!activeChannel) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[var(--bg-secondary)] text-[var(--text-secondary)] p-8 text-center transition-colors duration-300">
        <div className="text-6xl mb-6 animate-bounce">💬</div>
        <h3 className="text-2xl font-black text-[var(--text-primary)] mb-3 tracking-tight">Select a channel</h3>
        <p className="max-w-xs text-sm leading-relaxed opacity-70">Join a conversation or create a new channel to start collaborating with your team.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg-primary)] overflow-hidden shadow-2xl m-3 rounded-2xl border border-[var(--border-primary)] transition-all duration-300">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[var(--border-primary)] flex items-center justify-between bg-[var(--bg-primary)] z-10 transition-colors duration-300">
        <div>
          <h2 className="text-xl font-black text-[var(--text-primary)] flex items-center gap-2 tracking-tight">
            <span className="text-[var(--accent-primary)] font-black">#</span> {activeChannel.name}
          </h2>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500 shadow-sm shadow-green-500/50' : 'bg-red-500 animate-pulse'}`}></span>
            <p className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-widest opacity-80">
              {connected ? 'Active Connection' : 'Disconnected'}
            </p>
          </div>
        </div>
      </header>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 bg-[var(--bg-primary)] scrollbar-thin transition-colors duration-300">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[var(--text-secondary)] space-y-6 opacity-50">
            <div className="w-20 h-20 rounded-[2rem] bg-[var(--bg-secondary)] shadow-inner flex items-center justify-center text-3xl border border-[var(--border-primary)]">✨</div>
            <div className="text-center">
              <p className="text-sm font-black uppercase tracking-widest mb-1 italic">The beginning of something great</p>
              <p className="text-xs">No messages here yet. Be the first to break the silence!</p>
            </div>
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.senderUsername === user?.username;
            return (
              <div key={m.id} className={`flex items-start gap-4 group animate-in fade-in slide-in-from-bottom-3 duration-500 ${isMe ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-2xl shadow-lg flex items-center justify-center text-white font-black flex-shrink-0 text-base transition-transform group-hover:scale-105 duration-300 ${isMe ? 'bg-[var(--accent-primary)]' : 'bg-gray-500'}`}>
                  {m.senderUsername?.charAt(0).toUpperCase()}
                </div>
                <div className={`flex-1 min-w-0 flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className={`flex items-baseline gap-2 mb-1.5 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <span className="font-black text-[var(--text-primary)] text-[13px] tracking-tight">{m.senderUsername}</span>
                    <span className="text-[10px] text-[var(--text-secondary)] font-bold opacity-60 uppercase tracking-tighter">
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  {/* Text Content */}
                  {m.content && (
                    <div className={`p-3.5 rounded-2xl shadow-sm text-[14px] leading-relaxed whitespace-pre-wrap break-words border transition-all hover:shadow-md ${
                      isMe 
                        ? 'bg-[var(--accent-primary)] text-white border-transparent rounded-tr-none' 
                        : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-primary)] rounded-tl-none'
                    }`}>
                      {m.content}
                    </div>
                  )}

                  {/* File Attachment */}
                  {m.file && (
                    <div className="mt-2 group/file-link">
                      {m.file.contentType.startsWith('image/') ? (
                        <div className="relative group/img inline-block max-w-[320px] overflow-hidden rounded-2xl border-4 border-[var(--bg-secondary)] shadow-xl transition-all hover:scale-[1.02] active:scale-95">
                          <img 
                            src={m.file.url} 
                            alt={m.file.originalName}
                            className="max-h-[280px] object-cover cursor-pointer"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/10 transition-colors pointer-events-none" />
                        </div>
                      ) : (
                        <a 
                          href={m.file.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`flex items-center gap-3 p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl hover:border-[var(--accent-primary)] transition-all max-w-sm group/file ${isMe ? 'flex-row-reverse text-right' : ''}`}
                        >
                          <div className="w-12 h-12 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-primary)] flex items-center justify-center text-2xl group-hover/file:scale-110 transition-transform shadow-sm">
                            {m.file.contentType.includes('pdf') ? '📕' : m.file.contentType.includes('zip') ? '📦' : '📄'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-black text-[var(--text-primary)] truncate uppercase tracking-tighter">{m.file.originalName}</p>
                            <p className="text-[10px] text-[var(--text-secondary)] font-bold opacity-70">{(m.file.size / 1024).toFixed(1)} KB</p>
                          </div>
                          <div className="text-[var(--text-secondary)] group-hover/file:text-[var(--accent-primary)] transition-colors text-xl">⬇️</div>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <footer className="p-6 bg-[var(--bg-primary)] border-t border-[var(--border-primary)] transition-colors duration-300">
        <form 
          onSubmit={handleSendMessage} 
          className={`relative rounded-3xl border-2 border-[var(--border-primary)] bg-[var(--bg-secondary)] shadow-xl focus-within:border-[var(--accent-primary)] focus-within:ring-4 focus-within:ring-[var(--accent-primary)]/10 transition-all duration-300 group overflow-hidden ${isUploading ? 'opacity-60 grayscale' : ''}`}
        >
          <input
            type="text"
            value={messageContent}
            onChange={(e) => setMessageContent(e.target.value)}
            placeholder={isUploading ? 'Uploading brilliant content...' : `Message #${activeChannel.name}`}
            className="w-full px-6 py-5 text-sm focus:outline-none bg-transparent placeholder-[var(--text-secondary)] font-bold text-[var(--text-primary)]"
          />
          <div className="flex justify-between items-center px-5 pb-4">
            <div className="flex gap-4">
              <button 
                type="button"
                className="p-2.5 rounded-xl hover:bg-[var(--bg-primary)] cursor-pointer transition-all text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:scale-110 active:scale-95"
              >
                😊
              </button>
              <button 
                type="button"
                onClick={handleFileClick}
                className="p-2.5 rounded-xl hover:bg-[var(--bg-primary)] cursor-pointer transition-all text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:scale-110 active:scale-95"
                title="Attach file"
              >
                📎
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*,application/pdf,application/zip"
              />
            </div>
            <button
              type="submit"
              disabled={!messageContent.trim() || isUploading}
              className="px-7 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-[11px] font-black rounded-2xl shadow-xl shadow-[var(--accent-primary)]/20 disabled:bg-gray-100 disabled:text-gray-400 disabled:shadow-none transition-all duration-300 transform active:scale-95 flex items-center gap-2 uppercase tracking-widest"
            >
              {isUploading ? 'Sending...' : (
                <>
                  <span>Send</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </>
              )}
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
}
