import Editor, { type Monaco } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import type { Language } from '@/features/workspace/types/workspace.types';
import { useRef, useImperativeHandle, forwardRef } from 'react';

export interface CodeEditorHandle {
  /** Triggers Monaco's built-in format-document action and returns the formatted code string */
  formatAndGetCode: () => Promise<string>;
}

interface CodeEditorProps {
  code: string;
  language: Language;
  onChange: (value: string) => void;
}

const MONACO_OPTIONS: editor.IStandaloneEditorConstructionOptions = {
  fontSize: 13,
  fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
  fontLigatures: true,
  lineHeight: 22,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  tabSize: 4,
  wordWrap: 'off',
  smoothScrolling: false,
  cursorSmoothCaretAnimation: 'off',
  cursorBlinking: 'blink',
  renderLineHighlight: 'gutter',
  lineNumbersMinChars: 3,
  padding: { top: 16, bottom: 16 },
  scrollbar: {
    verticalScrollbarSize: 6,
    horizontalScrollbarSize: 6,
    vertical: 'auto',
    horizontal: 'auto',
  },
  // ── No suggestions / hints ──────────────────────────────────────
  quickSuggestions: false,
  suggestOnTriggerCharacters: false,
  wordBasedSuggestions: 'off',
  parameterHints: { enabled: false },
  hover: { enabled: 'off' },          // no hover tooltip
  contextmenu: false,                 // no right-click menu
  suggest: {
    showMethods: false,
    showFunctions: false,
    showVariables: false,
    showWords: false,
    showKeywords: false,
    showSnippets: false,
  },
  // ── No error / warning squiggles ────────────────────────────────
  // Markers are cleared programmatically in handleMount below.
  bracketPairColorization: { enabled: true },
  guides: {
    bracketPairs: true,
    indentation: true,
  },
};

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(
  function CodeEditor({ code, language, onChange }, ref) {
    const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

    useImperativeHandle(ref, () => ({
      formatAndGetCode: async () => {
        const ed = editorRef.current;
        if (!ed) return code;
        // Run Monaco's built-in formatter
        await ed.getAction('editor.action.formatDocument')?.run();
        // Small delay to let Monaco apply the edits
        await new Promise((r) => setTimeout(r, 80));
        return ed.getValue();
      },
    }));

    const handleMount = (editorInstance: editor.IStandaloneCodeEditor, monacoInstance: Monaco) => {
      editorRef.current = editorInstance;

      // Clear all markers (squiggles) immediately and whenever the model changes.
      // This ensures no error/warning underlines are ever shown to the user.
      const clearMarkers = () => {
        const model = editorInstance.getModel();
        if (model) monacoInstance.editor.setModelMarkers(model, 'owner', []);
      };
      clearMarkers();
      editorInstance.onDidChangeModelContent(clearMarkers);
      editorInstance.onDidChangeModel(clearMarkers);
    };

    return (
      <Editor
        height="100%"
        language={language.monacoLanguage}
        value={code}
        theme="beacon-dark"
        options={MONACO_OPTIONS}
        onChange={(value) => onChange(value ?? '')}

        onMount={handleMount}
        beforeMount={(monaco: Monaco) => {
          // ── Disable JS / TS language service diagnostics ───────────────
          monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
            noSemanticValidation: true,
            noSyntaxValidation: true,
            noSuggestionDiagnostics: true,
          });
          monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
            noSemanticValidation: true,
            noSyntaxValidation: true,
            noSuggestionDiagnostics: true,
          });
          // Also disable inlay hints for TS/JS
          monaco.languages.typescript.javascriptDefaults.setInlayHintsOptions({ includeInlayParameterNameHints: 'none', includeInlayFunctionParameterTypeHints: false });
          monaco.languages.typescript.typescriptDefaults.setInlayHintsOptions({ includeInlayParameterNameHints: 'none', includeInlayFunctionParameterTypeHints: false });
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
);
