import { useEffect, useState } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { useAuthStore } from '../store/authStore';

export default function Sidebar() {
  const {
    workspaces,
    channels,
    activeWorkspace,
    activeChannel,
    isLoading,
    fetchWorkspaces,
    setActiveWorkspace,
    setActiveChannel,
    createWorkspace,
    createChannel,
  } = useWorkspaceStore();

  const { user, logout } = useAuthStore();

  const [showNewWorkspace, setShowNewWorkspace] = useState(false);
  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newChannelName, setNewChannelName] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load workspaces on mount
  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  // Auto-select first workspace
  useEffect(() => {
    if (workspaces.length > 0 && !activeWorkspace) {
      setActiveWorkspace(workspaces[0]);
    }
  }, [workspaces, activeWorkspace, setActiveWorkspace]);

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!newWorkspaceName.trim() || submitting) return;
    setSubmitting(true);
    try {
      const ws = await createWorkspace({ name: newWorkspaceName.trim(), description: '' });
      setActiveWorkspace(ws);
      setNewWorkspaceName('');
      setShowNewWorkspace(false);
    } catch (err) {
      console.error('[createWorkspace] error:', err);
      setFormError(String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    setFormError('');

    const name = newChannelName.trim().toLowerCase().replace(/\s+/g, '-');
    if (!name || !activeWorkspace) return;
    if (submitting) return;

    setSubmitting(true);

    try {
      const ch = await createChannel(activeWorkspace.id, { name, description: '' });
      setActiveChannel(ch);
      setNewChannelName('');
      setShowNewChannel(false);
    } catch (err) {
      console.error('[createChannel] error:', err);
      setFormError(String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const isAdmin = activeWorkspace?.userRole === 'ADMIN';

  return (
    <aside className="flex h-screen w-72 flex-shrink-0 flex-col bg-[var(--bg-sidebar)] text-gray-300 overflow-hidden border-r border-white/5 transition-all duration-300">
      
      {/* ── App Brand & Workspace Switcher ── */}
      <div className="p-6 pb-2">
        <div className="flex items-center gap-3 mb-6 px-1">
          <div className="w-8 h-8 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center text-white shadow-lg shadow-[var(--accent-primary)]/20 overflow-hidden">
            <span className="font-black text-lg">S</span>
          </div>
          <h1 className="text-lg font-black text-white tracking-tight">SyncSpace</h1>
        </div>

        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-4 px-1">Workspaces</p>
        <ul className="space-y-1.5 mb-2 max-h-40 overflow-y-auto scrollbar-hide">
          {workspaces.map((ws) => (
            <li key={ws.id}>
              <button
                onClick={() => setActiveWorkspace(ws)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold truncate transition-all duration-300 group relative ${
                  activeWorkspace?.id === ws.id
                    ? 'bg-white/15 text-white shadow-sm ring-1 ring-white/10'
                    : 'hover:bg-white/5 text-white/60 hover:text-white'
                }`}
              >
                {activeWorkspace?.id === ws.id && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 bg-[var(--accent-primary)] rounded-r-full" />
                )}
                {ws.name}
              </button>
            </li>
          ))}
        </ul>

        {!showNewWorkspace ? (
          <button
            onClick={() => { setShowNewWorkspace(true); setFormError(''); }}
            className="w-full text-left px-3 py-2 rounded-xl text-[11px] font-bold text-white/40 hover:bg-white/5 hover:text-white transition-all flex items-center gap-2"
          >
            <span className="text-lg opacity-50">+</span> New Workspace
          </button>
        ) : (
          <form onSubmit={handleCreateWorkspace} className="mt-2 flex flex-col gap-2 p-2 bg-black/20 rounded-xl border border-white/5">
            <input
              autoFocus
              type="text"
              value={newWorkspaceName}
              onChange={(e) => setNewWorkspaceName(e.target.value)}
              placeholder="Workspace name"
              className="px-3 py-2 rounded-lg bg-white/5 text-white text-xs placeholder-white/20 border border-white/10 focus:outline-none focus:border-[var(--accent-primary)] transition-all"
            />
            <div className="flex gap-1 justify-end">
              <button
                type="button"
                onClick={() => { setShowNewWorkspace(false); setNewWorkspaceName(''); }}
                className="px-3 py-1.5 text-white/40 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-1.5 bg-[var(--accent-primary)] text-white text-[10px] font-black rounded-lg hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-all uppercase tracking-widest"
              >
                {submitting ? '…' : 'Create'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="h-px bg-white/5 mx-6 my-4" />

      {/* ── Channel List ── */}
      <div className="flex-1 overflow-y-auto px-6 py-2 scrollbar-thin scrollbar-white">
        {activeWorkspace ? (
          <>
            <div className="flex items-center justify-between mb-4 px-1">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Channels</p>
              {isAdmin && !showNewChannel && (
                <button
                  onClick={() => { setShowNewChannel(true); setFormError(''); setNewChannelName(''); }}
                  className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all text-sm shadow-sm"
                  title="Create Channel"
                >
                  +
                </button>
              )}
            </div>

            {showNewChannel && isAdmin && (
              <form onSubmit={handleCreateChannel} className="mb-4 flex flex-col gap-2 p-2 bg-black/20 rounded-xl border border-white/5 animate-in slide-in-from-top-2 duration-300">
                <input
                  autoFocus
                  type="text"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="channel-name"
                  className="px-3 py-2 rounded-lg bg-white/5 text-white text-xs placeholder-white/20 border border-white/10 focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                />
                <div className="flex gap-1 justify-end">
                  <button
                    type="button"
                    onClick={() => { setShowNewChannel(false); setNewChannelName(''); }}
                    className="px-3 py-1.5 text-white/40 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !newChannelName.trim()}
                    className="px-4 py-1.5 bg-[var(--accent-primary)] text-white text-[10px] font-black rounded-lg hover:bg-[var(--accent-hover)] disabled:opacity-40 transition-all uppercase tracking-widest"
                  >
                    {submitting ? '…' : 'Add'}
                  </button>
                </div>
              </form>
            )}

            {isLoading ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-4 bg-white/5 rounded-lg w-3/4 mx-1" />
                <div className="h-4 bg-white/5 rounded-lg w-1/2 mx-1" />
              </div>
            ) : channels.length === 0 ? (
              <p className="text-[11px] font-bold text-white/20 px-1 italic">No channels created.</p>
            ) : (
              <ul className="space-y-1">
                {channels.map((ch) => (
                  <li key={ch.id}>
                    <button
                      onClick={() => setActiveChannel(ch)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-[13px] font-bold truncate transition-all duration-300 flex items-center gap-3 relative ${
                        activeChannel?.id === ch.id
                          ? 'bg-[var(--accent-primary)] text-white shadow-lg shadow-[var(--accent-primary)]/20'
                          : 'hover:bg-white/5 text-white/50 hover:text-white'
                      }`}
                    >
                      <span className={`opacity-40 font-normal ${activeChannel?.id === ch.id ? 'opacity-70' : ''}`}>#</span>
                      {ch.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {formError && (
              <p className="mt-3 text-[10px] font-bold text-red-400 px-2 bg-red-400/10 py-2 rounded-lg border border-red-400/20">{formError}</p>
            )}
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 opacity-40">
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-xl mb-4">🏢</div>
            <p className="text-[11px] font-bold uppercase tracking-widest leading-relaxed">Select a workspace to start</p>
          </div>
        )}
      </div>

      {/* ── User Footer ── */}
      <div className="p-6 border-t border-white/5 bg-black/10 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent-primary)] to-indigo-600 flex items-center justify-center text-white font-black flex-shrink-0 shadow-lg ring-2 ring-white/10 uppercase">
              {user?.username?.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-white truncate tracking-tight">{user?.username}</p>
              <p className="text-[9px] font-bold text-green-500 uppercase tracking-widest flex items-center gap-1">
                 <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Online
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-all duration-300"
            title="Log out"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
