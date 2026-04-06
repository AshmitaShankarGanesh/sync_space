import { useEffect, useState, useCallback } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { useDocumentStore } from '../../store/documentStore';
import { useThemeStore } from '../../store/themeStore';
import debounce from 'lodash.debounce';

export default function DocumentEditor() {
  const { activeDocument, updateDocument, fetchDocumentContent, isSaving } = useDocumentStore();
  const { isDarkMode } = useThemeStore();
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [localSaving, setLocalSaving] = useState(false);

  // Load content when activeDocument changes
  useEffect(() => {
    if (activeDocument) {
      if (activeDocument.content === null || activeDocument.content === undefined) {
        fetchDocumentContent(activeDocument.id);
      } else {
        setContent(activeDocument.content || '');
        setTitle(activeDocument.title || '');
      }
    }
  }, [activeDocument, fetchDocumentContent]);

  // Debounced save function
  const debouncedSave = useCallback(
    debounce((id, newTitle, newContent) => {
      updateDocument(id, newTitle, newContent);
      setLocalSaving(false);
    }, 1500),
    [updateDocument]
  );

  const handleChange = (value) => {
    if (activeDocument) {
      setContent(value);
      setLocalSaving(true);
      debouncedSave(activeDocument.id, title, value);
    }
  };

  const handleTitleChange = (e) => {
    if (activeDocument) {
      const newTitle = e.target.value;
      setTitle(newTitle);
      setLocalSaving(true);
      debouncedSave(activeDocument.id, newTitle, content);
    }
  };

  if (!activeDocument) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[var(--bg-secondary)] text-[var(--text-secondary)] p-12 text-center rounded-2xl border border-[var(--border-primary)] m-3 shadow-inner transition-colors">
        <div className="text-8xl mb-8 grayscale opacity-20 transform -rotate-12">📝</div>
        <h3 className="text-2xl font-black text-[var(--text-primary)] mb-2 tracking-tight">Editor Ready</h3>
        <p className="max-w-xs text-sm font-bold leading-relaxed italic opacity-40">Select a document from the panel to start editing, or create a new one to begin collaborating.</p>
      </div>
    );
  }

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['link', 'image'],
      ['clean']
    ],
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg-primary)] overflow-hidden shadow-2xl m-3 rounded-2xl border border-[var(--border-primary)] transition-all duration-300">
      {/* Editor Header */}
      <header className="px-10 py-6 border-b border-[var(--border-primary)] flex items-center justify-between bg-[var(--bg-primary)]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex-1 min-w-0 mr-6">
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            className="w-full text-2xl font-black text-[var(--text-primary)] focus:outline-none bg-transparent hover:bg-black/5 dark:hover:bg-white/5 p-1 rounded-lg transition-all border-none placeholder-gray-400 tracking-tight"
            placeholder="Untitled Document"
          />
          <div className="flex items-center gap-3 mt-1.5 px-1">
            <span className={`w-2.5 h-2.5 rounded-full ${localSaving || isSaving ? 'bg-amber-400 animate-pulse' : 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]'}`}></span>
            <p className="text-[10px] text-[var(--text-secondary)] font-extrabold uppercase tracking-widest flex items-center gap-1.5 opacity-70">
              {localSaving || isSaving ? 'Auto-saving...' : 'Cloud Synced'}
              {!(localSaving || isSaving) && <span className="text-green-500">✓</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
            <button className="px-5 py-2.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] text-[10px] font-black rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all uppercase tracking-widest shadow-sm">
              Live Share
            </button>
        </div>
      </header>

      {/* Editor Body */}
      <div className="flex-1 overflow-y-auto document-editor p-4 bg-[var(--bg-secondary)] scrollbar-thin">
        <div className="max-w-4xl mx-auto bg-[var(--bg-primary)] shadow-2xl shadow-black/5 border border-[var(--border-primary)] rounded-[2rem] min-h-full transition-all duration-300 flex flex-col overflow-hidden">
          <ReactQuill 
            theme="snow"
            value={content}
            onChange={handleChange}
            modules={modules}
            className="flex-1 flex flex-col border-none text-[var(--text-primary)]"
            placeholder="Start writing something amazing..."
          />
        </div>
      </div>
      
      <style>{`
        .document-editor .ql-toolbar.ql-snow {
          border: none;
          border-bottom: 1px solid var(--border-primary);
          background: var(--bg-primary);
          padding: 1.5rem 2.5rem;
          position: sticky;
          top: 0;
          z-index: 5;
        }
        .document-editor .ql-container.ql-snow {
          border: none;
          font-family: 'Inter', system-ui, sans-serif;
          font-size: 16px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .document-editor .ql-editor {
          flex: 1;
          min-height: 600px;
          padding: 4rem 5rem;
          line-height: 1.8;
          color: var(--text-primary);
        }
        .document-editor .ql-editor.ql-blank::before {
          color: var(--text-secondary);
          opacity: 0.3;
          font-style: italic;
          left: 5rem;
          font-weight: 500;
        }
        .document-editor .ql-snow .ql-stroke {
          stroke: var(--text-primary);
          stroke-width: 2px;
          opacity: 0.6;
        }
        .document-editor .ql-snow .ql-fill {
          fill: var(--text-primary);
          opacity: 0.6;
        }
        .document-editor .ql-snow.ql-toolbar button:hover .ql-stroke {
          stroke: var(--accent-primary) !important;
          opacity: 1;
        }
        .document-editor .ql-snow.ql-toolbar button.ql-active .ql-stroke {
          stroke: var(--accent-primary) !important;
          opacity: 1;
        }
        .dark .ql-snow .ql-picker.ql-expanded .ql-picker-options {
          background-color: var(--bg-secondary) !important;
          border-color: var(--border-primary) !important;
        }
        .dark .ql-snow .ql-picker {
          color: var(--text-primary) !important;
        }
      `}</style>
    </div>
  );
}
