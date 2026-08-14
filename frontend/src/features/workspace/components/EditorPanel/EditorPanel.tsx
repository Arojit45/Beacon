import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { EditorToolbar } from './EditorToolbar';
import { CodeEditor } from './CodeEditor';
import { EditorStatusBar } from './EditorStatusBar';
import { ConsoleOutput } from '../TestPanel/ConsoleOutput';
import type { Language, ActiveEditorTab, ConsoleOutput as ConsoleOutputType } from '@/features/workspace/types/workspace.types';
import { Trash2, X } from 'lucide-react';

interface EditorPanelProps {
  code: string;
  language: Language;
  languages: Language[];
  activeTab: ActiveEditorTab;
  consoleOutput: ConsoleOutputType | null;
  isSaved: boolean;
  isRunning: boolean;
  onCodeChange: (code: string) => void;
  onLanguageChange: (lang: Language) => void;
  onTabChange: (tab: ActiveEditorTab) => void;
  onClearConsole: () => void;
}

const EDITOR_TABS = [
  { id: 'console' as const, label: 'Console' },
  { id: 'testcase' as const, label: 'Testcase' },
  { id: 'debugger' as const, label: 'Debugger' },
];

export function EditorPanel({
  code,
  language,
  languages,
  activeTab,
  consoleOutput,
  isSaved,
  isRunning,
  onCodeChange,
  onLanguageChange,
  onTabChange,
  onClearConsole,
}: EditorPanelProps) {
  return (
    <div className="h-full flex flex-col bg-[#141414] overflow-hidden">
      {/* Toolbar */}
      <EditorToolbar
        language={language}
        languages={languages}
        onLanguageChange={onLanguageChange}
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

      {/* Bottom panel */}
      <div className="flex-shrink-0 border-t border-[#1f1f1f]">
        {/* Bottom tab bar */}
        <div className="flex items-center justify-between px-2 bg-[#0f0f0f] border-b border-[#1a1a1a]">
          <Tabs
            tabs={EDITOR_TABS}
            active={activeTab}
            onChange={onTabChange}
            variant="underline"
          />
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearConsole}
              className="text-[#555] text-xs"
            >
              Clear
            </Button>
            <button className="p-1.5 text-[#555] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-150 cursor-pointer">
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Console content */}
        <div className="bg-[#0f0f0f] min-h-[120px] max-h-[200px] overflow-y-auto">
          {activeTab === 'console' && (
            <ConsoleOutput output={consoleOutput} />
          )}
          {activeTab === 'testcase' && (
            <div className="p-4 text-sm text-[#555] italic">
              Test case inputs appear here when running.
            </div>
          )}
          {activeTab === 'debugger' && (
            <div className="p-4 text-sm text-[#555] italic">
              Debugger output will appear here.
            </div>
          )}
        </div>
      </div>

      {/* Status bar */}
      <EditorStatusBar language={language} isSaved={isSaved} />
    </div>
  );
}
