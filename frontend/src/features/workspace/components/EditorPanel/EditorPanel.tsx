import { EditorToolbar } from './EditorToolbar';
import { CodeEditor } from './CodeEditor';
import { EditorStatusBar } from './EditorStatusBar';
import type { Language } from '@/features/workspace/types/workspace.types';

interface EditorPanelProps {
  code: string;
  language: Language;
  languages: Language[];
  isSaved: boolean;
  isRunning: boolean;
  isSubmitting: boolean;
  isTeacherOpen?: boolean;
  isNotesOpen?: boolean;
  onCodeChange: (code: string) => void;
  onLanguageChange: (lang: Language) => void;
  onRun: () => void;
  onSubmit: () => void;
  onAskTeacher?: () => void;
  onOpenNotes?: () => void;
}

export function EditorPanel({
  code,
  language,
  languages,
  isSaved,
  isRunning,
  isSubmitting,
  isTeacherOpen,
  isNotesOpen,
  onCodeChange,
  onLanguageChange,
  onRun,
  onSubmit,
  onAskTeacher,
  onOpenNotes,
}: EditorPanelProps) {
  return (
    <div className="h-full flex flex-col bg-[#141414] overflow-hidden">
      {/* Toolbar */}
      <EditorToolbar
        language={language}
        languages={languages}
        isRunning={isRunning}
        isSubmitting={isSubmitting}
        isTeacherOpen={isTeacherOpen}
        isNotesOpen={isNotesOpen}
        onLanguageChange={onLanguageChange}
        onRun={onRun}
        onSubmit={onSubmit}
        onAskTeacher={onAskTeacher}
        onOpenNotes={onOpenNotes}
      />

      {/* Monaco editor */}
      <div className="flex-1 overflow-hidden">
        {isRunning ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-[#555]">Running your code…</p>
            </div>
          </div>
        ) : (
          <CodeEditor code={code} language={language} onChange={onCodeChange} />
        )}
      </div>

      {/* Status bar */}
      <EditorStatusBar language={language} isSaved={isSaved} />
    </div>
  );
}

