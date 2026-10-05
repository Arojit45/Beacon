import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchNote, saveNote } from '@/features/workspace/api/noteApi';
import {
  Bold, Italic, Underline, Heading1, Heading2, List,
  ListOrdered, CheckSquare, Minus, Cloud, CloudOff, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotepadProps {
  problemId: number;
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

// ─── Toolbar button helper ────────────────────────────────────────────────────
function ToolBtn({
  title, onClick, active, children,
}: {
  title: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onMouseDown={(e) => {
        e.preventDefault(); // don't blur the editor
        onClick();
      }}
      title={title}
      className={cn(
        'w-7 h-7 flex items-center justify-center rounded-md text-xs transition-all duration-150 cursor-pointer',
        active
          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
          : 'text-[#666] hover:text-[#ccc] hover:bg-white/5',
      )}
    >
      {children}
    </button>
  );
}

// ─── Notepad component ────────────────────────────────────────────────────────
export function Notepad({ problemId }: NotepadProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  // Track whether we've already done the initial save for an unseen note
  const initialSaveDone = useRef(false);

  // ── Load note on mount ──────────────────────────────────────────────────────
  useEffect(() => {
    setIsLoading(true);
    setFetchError(null);
    initialSaveDone.current = false;

    fetchNote(problemId)
      .then((res) => {
        if (editorRef.current) {
          // Convert newlines to <br> for contenteditable
          editorRef.current.innerHTML = res.contend
            ? res.contend
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\n/g, '<br>')
            : '';
        }
        // If note doesn't exist yet, fire an initial save with empty content
        // so the backend knows about it
        if (!res.isExist) {
          saveNote(problemId, '').catch(() => {});
          initialSaveDone.current = true;
        }
      })
      .catch(() => setFetchError('Failed to load note'))
      .finally(() => setIsLoading(false));
  }, [problemId]);

  // ── Auto-save with 800ms debounce ───────────────────────────────────────────
  const triggerSave = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveStatus('saving');

    saveTimerRef.current = setTimeout(async () => {
      const html = editorRef.current?.innerHTML ?? '';
      // Convert HTML back to plain text preserving newlines
      const content = html
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n')
        .replace(/<\/div>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&nbsp;/g, ' ');

      try {
        await saveNote(problemId, content);
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
      } catch {
        setSaveStatus('error');
      }
    }, 800);
  }, [problemId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  // ── Formatting helpers ──────────────────────────────────────────────────────
  const exec = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    triggerSave();
  };

  const queryState = (command: string) => {
    try { return document.queryCommandState(command); } catch { return false; }
  };

  const insertBlock = (tag: string) => {
    document.execCommand('formatBlock', false, tag);
    editorRef.current?.focus();
    triggerSave();
  };

  // ── Save status icon ────────────────────────────────────────────────────────
  const StatusIcon = () => {
    if (saveStatus === 'saving') return <Loader2 size={11} className="animate-spin text-amber-400" />;
    if (saveStatus === 'saved') return <Cloud size={11} className="text-emerald-400" />;
    if (saveStatus === 'error') return <CloudOff size={11} className="text-red-400" />;
    return <Cloud size={11} className="text-[#333]" />;
  };

  const statusLabel = {
    idle: 'Auto-save on',
    saving: 'Saving…',
    saved: 'Saved',
    error: 'Save failed',
  }[saveStatus];

  // ── Render ──────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 bg-[#0f0f0f] text-[#555]">
        <Loader2 size={24} className="animate-spin text-amber-500" />
        <p className="text-xs">Loading your note…</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2 bg-[#0f0f0f] text-[#555] px-6 text-center">
        <p className="text-xs text-red-400">{fetchError}</p>
        <button
          onClick={() => window.location.reload()}
          className="text-xs text-amber-400 underline cursor-pointer hover:text-amber-300"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#0f0f0f] overflow-hidden">
      {/* ── Formatting Toolbar ───────────────────────────────────────────── */}
      <div className="flex items-center gap-0.5 px-3 py-1.5 border-b border-[#1a1a1a] flex-shrink-0 flex-wrap">
        {/* Heading buttons */}
        <ToolBtn title="Heading 1" onClick={() => insertBlock('h2')}>
          <Heading1 size={13} />
        </ToolBtn>
        <ToolBtn title="Heading 2" onClick={() => insertBlock('h3')}>
          <Heading2 size={13} />
        </ToolBtn>

        <div className="w-px h-4 bg-[#2a2a2a] mx-1" />

        {/* Text formatting */}
        <ToolBtn title="Bold (Ctrl+B)" onClick={() => exec('bold')} active={queryState('bold')}>
          <Bold size={13} />
        </ToolBtn>
        <ToolBtn title="Italic (Ctrl+I)" onClick={() => exec('italic')} active={queryState('italic')}>
          <Italic size={13} />
        </ToolBtn>
        <ToolBtn title="Underline (Ctrl+U)" onClick={() => exec('underline')} active={queryState('underline')}>
          <Underline size={13} />
        </ToolBtn>

        <div className="w-px h-4 bg-[#2a2a2a] mx-1" />

        {/* Lists */}
        <ToolBtn title="Bullet List" onClick={() => exec('insertUnorderedList')}>
          <List size={13} />
        </ToolBtn>
        <ToolBtn title="Numbered List" onClick={() => exec('insertOrderedList')}>
          <ListOrdered size={13} />
        </ToolBtn>
        <ToolBtn title="Checklist" onClick={() => exec('insertHTML', '<ul style="list-style:none"><li>☐ Item</li></ul>')}>
          <CheckSquare size={13} />
        </ToolBtn>

        <div className="w-px h-4 bg-[#2a2a2a] mx-1" />

        {/* Divider */}
        <ToolBtn title="Horizontal Rule" onClick={() => exec('insertHorizontalRule')}>
          <Minus size={13} />
        </ToolBtn>

        {/* Save status */}
        <div className="ml-auto flex items-center gap-1.5 text-[10px] text-[#444]">
          <StatusIcon />
          <span className={cn(
            'transition-colors duration-300',
            saveStatus === 'saved' ? 'text-emerald-500' :
            saveStatus === 'saving' ? 'text-amber-400' :
            saveStatus === 'error' ? 'text-red-400' : 'text-[#333]',
          )}>
            {statusLabel}
          </span>
        </div>
      </div>

      {/* ── Rich Text Editor ─────────────────────────────────────────────── */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={triggerSave}
        onKeyDown={(e) => {
          // Ctrl+B / I / U handled natively by execCommand; just re-trigger save
          if (e.ctrlKey && ['b', 'i', 'u'].includes(e.key.toLowerCase())) {
            setTimeout(triggerSave, 50);
          }
        }}
        data-placeholder="Start writing your notes here…"
        className={cn(
          'flex-1 overflow-y-auto px-5 py-4 text-sm text-[#c8c8c8] leading-relaxed outline-none',
          'min-h-0 notepad-editor',
          // Placeholder via CSS
        )}
        style={{ wordBreak: 'break-word' }}
      />

      {/* ── Notepad CSS injected inline ──────────────────────────────────── */}
      <style>{`
        .notepad-editor:empty:before {
          content: attr(data-placeholder);
          color: #333;
          pointer-events: none;
        }
        .notepad-editor h2 {
          font-size: 1rem;
          font-weight: 700;
          color: #e8e8e8;
          margin: 0.75rem 0 0.25rem;
          border-bottom: 1px solid #222;
          padding-bottom: 0.25rem;
        }
        .notepad-editor h3 {
          font-size: 0.9rem;
          font-weight: 600;
          color: #d0d0d0;
          margin: 0.5rem 0 0.2rem;
        }
        .notepad-editor b, .notepad-editor strong {
          color: #eaeaea;
          font-weight: 700;
        }
        .notepad-editor i, .notepad-editor em {
          color: #aaa;
          font-style: italic;
        }
        .notepad-editor u {
          text-decoration-color: #f59e0b;
        }
        .notepad-editor ul {
          list-style: disc;
          padding-left: 1.25rem;
          margin: 0.25rem 0;
        }
        .notepad-editor ol {
          list-style: decimal;
          padding-left: 1.25rem;
          margin: 0.25rem 0;
        }
        .notepad-editor li {
          margin: 0.15rem 0;
          line-height: 1.6;
        }
        .notepad-editor hr {
          border: none;
          border-top: 1px solid #2a2a2a;
          margin: 0.75rem 0;
        }
      `}</style>
    </div>
  );
}
