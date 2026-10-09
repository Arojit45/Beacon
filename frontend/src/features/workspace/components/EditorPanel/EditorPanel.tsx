import { EditorToolbar } from './EditorToolbar';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { EditorStatusBar } from './EditorStatusBar';
import type { Language } from '@/features/workspace/types/workspace.types';
import { useRef, useImperativeHandle, forwardRef } from 'react';

export interface EditorPanelHandle {
  formatAndGetCode: () => Promise<string | undefined>;
}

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

export const EditorPanel = forwardRef<EditorPanelHandle, EditorPanelProps>(
  function EditorPanel(
    {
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
    },
    ref
  ) {
    const codeEditorRef = useRef<CodeEditorHandle>(null);

    useImperativeHandle(ref, () => ({
      formatAndGetCode: async () => {
        if (!codeEditorRef.current) return code;
        let formatted = await codeEditorRef.current.formatAndGetCode();
        if (formatted === code) {
          formatted = fallbackFormat(code, language.id);
        }
        if (formatted !== code) {
          onCodeChange(formatted);
        }
        return formatted;
      },
    }));

    const handleFormat = async () => {
      if (!codeEditorRef.current) return;
      let formatted = await codeEditorRef.current.formatAndGetCode();
      if (formatted === code) {
        formatted = fallbackFormat(code, language.id);
      }
      if (formatted !== code) {
        onCodeChange(formatted);
      }
    };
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
        onFormat={handleFormat}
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
          <CodeEditor ref={codeEditorRef} code={code} language={language} onChange={onCodeChange} />
        )}
      </div>

      {/* Status bar */}
      <EditorStatusBar language={language} isSaved={isSaved} />
    </div>
  );
});

function fallbackFormat(code: string, languageId: string): string {
  const isPython = languageId.toLowerCase().includes('python');
  const lines = code.split('\n');
  const result: string[] = [];
  let currentLevel = 0;
  let lastUserSpaces = 0;
  const indentString = '    ';

  if (isPython) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      if (!trimmed) {
        result.push('');
        continue;
      }
      
      const userSpaces = (line.match(/^\s*/)?.[0] || '').replace(/\t/g, '    ').length;
      let targetLevel = currentLevel;
      
      if (userSpaces < lastUserSpaces) {
        const dedentLevels = Math.max(1, Math.round((lastUserSpaces - userSpaces) / 4));
        targetLevel = Math.max(0, currentLevel - dedentLevels);
      }
      
      if (/^(else:|elif |except |except:|finally:)/.test(trimmed)) {
         if (targetLevel === currentLevel && currentLevel > 0) {
             targetLevel = currentLevel - 1;
         }
      }
      
      result.push(indentString.repeat(targetLevel) + trimmed);
      
      currentLevel = targetLevel;
      if (trimmed.endsWith(':')) {
        currentLevel++;
      }
      lastUserSpaces = userSpaces;
    }
    return result.join('\n').trim();
  }

  // C-like languages (Java, C++, JS, etc.)
  let indentLevel = 0;
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    if (!line) {
      result.push('');
      continue;
    }

    let thisLineIndent = indentLevel;
    if (line.match(/^[}\]]/)) {
      thisLineIndent = Math.max(0, indentLevel - 1);
    }

    result.push(indentString.repeat(thisLineIndent) + line);

    const openBraces = (line.match(/[{[(]/g) || []).length;
    const closeBraces = (line.match(/[}\])]/g) || []).length;
    indentLevel += (openBraces - closeBraces);
    if (indentLevel < 0) indentLevel = 0;
  }

  return result.join('\n').trim();
}

