import Editor from '@monaco-editor/react';
import type { Language } from '@/features/workspace/types/workspace.types';

interface CodeEditorProps {
  code: string;
  language: Language;
  onChange: (value: string) => void;
}

const MONACO_OPTIONS = {
  fontSize: 13,
  fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
  fontLigatures: true,
  lineHeight: 22,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  tabSize: 4,
  wordWrap: 'off' as const,
  smoothScrolling: false,
  cursorSmoothCaretAnimation: 'off' as const,
  cursorBlinking: 'blink' as const,
  renderLineHighlight: 'gutter' as const,
  lineNumbersMinChars: 3,
  padding: { top: 16, bottom: 16 },
  scrollbar: {
    verticalScrollbarSize: 6,
    horizontalScrollbarSize: 6,
    vertical: 'auto' as const,
    horizontal: 'auto' as const,
  },
  suggest: {
    showMethods: true,
    showFunctions: true,
    showVariables: true,
  },
  bracketPairColorization: { enabled: true },
  guides: {
    bracketPairs: true,
    indentation: true,
  },
};

export function CodeEditor({ code, language, onChange }: CodeEditorProps) {
  return (
    <Editor
      height="100%"
      language={language.monacoLanguage}
      value={code}
      theme="beacon-dark"
      options={MONACO_OPTIONS}
      onChange={(value) => onChange(value ?? '')}
      beforeMount={(monaco) => {
        // Register custom Beacon dark theme
        monaco.editor.defineTheme('beacon-dark', {
          base: 'vs-dark',
          inherit: true,
          rules: [
            { token: 'comment', foreground: '4a4a4a', fontStyle: 'italic' },
            { token: 'keyword', foreground: 'e879f9' },
            { token: 'string', foreground: '86efac' },
            { token: 'number', foreground: 'fbbf24' },
            { token: 'type', foreground: '67e8f9' },
            { token: 'class', foreground: '67e8f9' },
            { token: 'function', foreground: 'a78bfa' },
            { token: 'variable', foreground: 'e8e8e8' },
          ],
          colors: {
            'editor.background': '#141414',
            'editor.foreground': '#e8e8e8',
            'editor.lineHighlightBackground': '#1a1a1a',
            'editor.selectionBackground': '#f59e0b30',
            'editor.inactiveSelectionBackground': '#f59e0b18',
            'editorCursor.foreground': '#f59e0b',
            'editorLineNumber.foreground': '#3a3a3a',
            'editorLineNumber.activeForeground': '#888',
            'editorGutter.background': '#141414',
            'editorWhitespace.foreground': '#2a2a2a',
            'editorIndentGuide.background1': '#222',
            'editorIndentGuide.activeBackground1': '#333',
            'editor.findMatchBackground': '#f59e0b40',
            'editor.findMatchHighlightBackground': '#f59e0b20',
            'editorBracketMatch.background': '#f59e0b20',
            'editorBracketMatch.border': '#f59e0b60',
            'scrollbarSlider.background': '#2a2a2a',
            'scrollbarSlider.hoverBackground': '#3a3a3a',
            'scrollbarSlider.activeBackground': '#4a4a4a',
          },
        });
      }}
    />
  );
}
