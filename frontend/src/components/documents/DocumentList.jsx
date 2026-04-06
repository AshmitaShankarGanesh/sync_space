import { useDocumentStore } from '../../store/documentStore';
import { useWorkspaceStore } from '../../store/workspaceStore';

export default function DocumentList() {
  const { activeChannel } = useWorkspaceStore();
  const { documents, fetchDocuments, createDocument, setActiveDocument, activeDocument } = useDocumentStore();
  const [newTitle, setNewTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (activeChannel) {
      fetchDocuments(activeChannel.id);
    }
  }, [activeChannel, fetchDocuments]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (newTitle.trim() && activeChannel) {
      await createDocument(activeChannel.id, newTitle);
      setNewTitle('');
      setIsCreating(false);
    }
  };

  return (
    <div className="w-80 border-r border-[var(--border-primary)] flex flex-col bg-[var(--bg-primary)] transition-colors duration-300">
      <header className="p-6 border-b border-[var(--border-primary)] flex items-center justify-between bg-[var(--bg-primary)]">
        <div>
          <h3 className="font-black text-[var(--text-primary)] text-[11px] uppercase tracking-[0.15em] flex items-center gap-2">
            <span>📄</span> Documents
          </h3>
          <p className="text-[10px] text-[var(--text-secondary)] font-bold mt-1 opacity-60">
            {documents.length} items in #{activeChannel?.name}
          </p>
        </div>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all shadow-sm ${
            isCreating 
              ? 'bg-red-500/10 text-red-500 border-red-500/20 rotate-45' 
              : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-primary)] hover:border-[var(--accent-primary)] hover:scale-105 active:scale-95'
          }`}
          title={isCreating ? "Cancel" : "New Document"}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
        </button>
      </header>

      {isCreating && (
        <div className="p-5 bg-[var(--bg-secondary)] border-b border-[var(--border-primary)] animate-in slide-in-from-top-4 duration-500">
          <form onSubmit={handleCreate} className="space-y-4">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="What's the title?"
              autoFocus
              className="w-full px-4 py-3 text-sm font-bold border-2 border-[var(--border-primary)] rounded-2xl focus:outline-none focus:border-[var(--accent-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] placeholder-[var(--text-secondary)] shadow-inner transition-all"
            />
            <div className="flex gap-2">
              <button 
                type="submit" 
                disabled={!newTitle.trim()}
                className="flex-1 py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-[10px] font-black rounded-xl disabled:opacity-50 transition-all uppercase tracking-widest shadow-lg shadow-[var(--accent-primary)]/20"
              >
                Create Now
              </button>
              <button 
                type="button" 
                onClick={() => setIsCreating(false)}
                className="px-4 py-2.5 bg-transparent border border-[var(--border-primary)] text-[var(--text-secondary)] text-[10px] font-black rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all uppercase tracking-widest"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-4 space-y-1 px-3 scrollbar-thin scrollbar-white">
        {documents.length === 0 && !isCreating ? (
          <div className="flex flex-col items-center justify-center py-12 px-8 text-center space-y-6 opacity-30">
            <div className="w-16 h-16 rounded-[2rem] bg-[var(--bg-secondary)] border border-[var(--border-primary)] flex items-center justify-center text-3xl">📭</div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest">No documents here</p>
              <p className="text-[10px] leading-relaxed mt-2">Start a new draft to collaborate with your team in real-time.</p>
            </div>
          </div>
        ) : (
          documents.map((doc) => {
            const isActive = activeDocument?.id === doc.id;
            return (
              <button
                key={doc.id}
                onClick={() => setActiveDocument(doc)}
                className={`w-full text-left p-4 rounded-2xl transition-all relative group flex flex-col gap-2 ${
                  isActive 
                    ? 'bg-[var(--accent-primary)] text-white shadow-xl shadow-[var(--accent-primary)]/20 scale-[1.02]' 
                    : 'hover:bg-[var(--bg-secondary)] border border-transparent hover:border-[var(--border-primary)]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h4 className={`text-[13px] font-black truncate ${isActive ? 'text-white' : 'text-[var(--text-primary)]'}`}>
                    {doc.title}
                  </h4>
                  {isActive ? (
                    <div className="w-2 h-2 rounded-full bg-white shadow-sm" />
                  ) : (
                    <span className="text-[14px] opacity-0 group-hover:opacity-100 transition-opacity">➡️</span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className={`text-[9px] font-black uppercase tracking-tighter flex items-center gap-1.5 ${isActive ? 'text-white/70' : 'text-[var(--text-secondary)] opacity-60'}`}>
                     <span>🕒</span> {new Date(doc.lastModified).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </div>
                  <span className={`text-[10px] opacity-20 ${isActive ? 'text-white' : ''}`}>|</span>
                  <div className={`text-[10px] font-bold truncate flex items-center gap-1.5 ${isActive ? 'text-white/80' : 'text-[var(--text-secondary)] opacity-60'}`}>
                    <span>✍️</span> {doc.lastModifiedBy}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
