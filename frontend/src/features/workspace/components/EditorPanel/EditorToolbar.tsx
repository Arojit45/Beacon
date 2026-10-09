import { useState } from 'react';
import {
  ChevronDown,
  Sun,
  Maximize2,
  MoreHorizontal,
  Settings2,
  Play,
  Send,
  NotebookPen,
  Wand2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AITeacherButton } from '@/features/ai-teacher/components/AITeacherButton';
import type { Language, SupportedLanguage } from '@/features/workspace/types/workspace.types';
import { cn } from '@/lib/utils';

const LANGUAGE_ICONS: Record<string, string> = {
  JAVA: '☕',
  PYTHON: '🐍',
  CPP: '⚙️',
  C: '⚙️',
  JAVASCRIPT: '🟨',
  // legacy lowercase kept for fallback
  java: '☕',
  python3: '🐍',
  python: '🐍',
  cpp: '⚙️',
  c: '⚙️',
  javascript: '🟨',
  typescript: '🔷',
  golang: '🔵',
  rust: '🦀',
  kotlin: '🟣',
};

interface EditorToolbarProps {
  language: Language;
  languages: Language[];
  isRunning?: boolean;
  isSubmitting?: boolean;
  isTeacherOpen?: boolean;
  isNotesOpen?: boolean;
  onLanguageChange: (lang: Language) => void;
  onRun?: () => void;
  onSubmit?: () => void;
  onAskTeacher?: () => void;
  onOpenNotes?: () => void;
  onFormat?: () => void;
}

export function EditorToolbar({
  language,
  languages,
  isRunning,
  isSubmitting,
  isTeacherOpen,
  isNotesOpen,
  onLanguageChange,
  onRun,
  onSubmit,
  onAskTeacher,
  onOpenNotes,
  onFormat,
}: EditorToolbarProps) {
  const [langOpen, setLangOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  return (
    <div className="relative flex items-center justify-between px-3 py-2 border-b border-[#1f1f1f] bg-[#0f0f0f] flex-shrink-0">
      {/* Left: Language selector and Actions */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <button
          id="language-selector"
          onClick={() => setLangOpen(!langOpen)}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#1a1a1a] border border-[#252525] text-sm text-[#ccc] hover:border-[#333] transition-all duration-150 cursor-pointer"
        >
          <span>{LANGUAGE_ICONS[language.id] ?? '📝'}</span>
          <span className="font-medium">{language.label}</span>
          <ChevronDown
            size={13}
            className={cn(
              'text-[#555] transition-transform duration-150',
              langOpen && 'rotate-180',
            )}
          />
        </button>

        {/* Language dropdown */}
        {langOpen && (
          <div className="absolute top-full left-0 mt-1 w-44 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 overflow-hidden fade-in">
            {languages.map((lang) => (
              <button
                key={lang.id}
                onClick={() => {
                  onLanguageChange(lang);
                  setLangOpen(false);
                }}
                className={cn(
                  'flex items-center gap-2.5 w-full px-3 py-2 text-sm transition-all duration-100 cursor-pointer text-left',
                  lang.id === language.id
                    ? 'bg-amber-500/10 text-amber-400'
                    : 'text-[#aaa] hover:bg-white/5 hover:text-[#e8e8e8]',
                )}
              >
                <span>{LANGUAGE_ICONS[lang.id as SupportedLanguage] ?? '📝'}</span>
                {lang.label}
              </button>
            ))}
          </div>
        )}
        </div>

        {/* Run / Submit / Ask Teacher Actions */}
        {(onRun || onSubmit || onAskTeacher) && (
          <div className="flex items-center gap-2 border-l border-[#252525] pl-3">
            <Button
              id="run-code-btn"
              variant="run"
              size="sm"
              leftIcon={<Play size={13} fill="currentColor" />}
              loading={isRunning}
              onClick={onRun}
            >
              {isRunning ? 'Running…' : 'Run'}
            </Button>
            <Button
              id="submit-code-btn"
              variant="submit"
              size="sm"
              leftIcon={<Send size={13} />}
              loading={isSubmitting}
              onClick={onSubmit}
            >
              {isSubmitting ? 'Submitting…' : 'Submit'}
            </Button>
            {onAskTeacher && (
              <AITeacherButton
                onClick={onAskTeacher}
                isOpen={isTeacherOpen}
              />
            )}
            {onOpenNotes && (
              <button
                onClick={onOpenNotes}
                title="My Notes"
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer border',
                  isNotesOpen
                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.1)]'
                    : 'bg-transparent border-[#252525] text-[#666] hover:text-[#aaa] hover:bg-white/5',
                )}
              >
                <NotebookPen size={13} />
              </button>
            )}
            {onFormat && (
              <button
                onClick={onFormat}
                title="Format Code"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer border bg-transparent border-[#252525] text-[#666] hover:text-amber-400 hover:bg-white/5 hover:border-[#333]"
              >
                <Wand2 size={13} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right: Tools */}
      <div className="flex items-center gap-1">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-1.5 rounded-lg text-[#555] hover:text-[#aaa] hover:bg-white/5 transition-all duration-150 cursor-pointer"
          title="Toggle theme"
        >
          <Sun size={15} />
        </button>

        {/* Settings */}
        <button
          className="p-1.5 rounded-lg text-[#555] hover:text-[#aaa] hover:bg-white/5 transition-all duration-150 cursor-pointer"
          title="Editor settings"
        >
          <Settings2 size={15} />
        </button>

        {/* Fullscreen */}
        <button
          className="p-1.5 rounded-lg text-[#555] hover:text-[#aaa] hover:bg-white/5 transition-all duration-150 cursor-pointer"
          title="Fullscreen"
        >
          <Maximize2 size={15} />
        </button>

        {/* More options */}
        <button
          className="p-1.5 rounded-lg text-[#555] hover:text-[#aaa] hover:bg-white/5 transition-all duration-150 cursor-pointer"
          title="More options"
        >
          <MoreHorizontal size={15} />
        </button>
      </div>

      {/* Click-away overlay */}
      {langOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
      )}
    </div>
  );
}
