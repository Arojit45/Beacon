import type { Language } from '@/features/workspace/types/workspace.types';
import { CloudLightning } from 'lucide-react';

interface EditorStatusBarProps {
  language: Language;
  isSaved: boolean;
  cursorLine?: number;
  cursorCol?: number;
}

export function EditorStatusBar({
  language,
  isSaved,
  cursorLine = 1,
  cursorCol = 1,
}: EditorStatusBarProps) {
  return (
    <div className="flex items-center justify-between px-4 py-1 bg-[#0a0a0a] border-t border-[#1a1a1a] text-[10px] text-[#555] flex-shrink-0">
      {/* Left */}
      <div className="flex items-center gap-3">
        {isSaved ? (
          <div className="flex items-center gap-1 text-green-500/80">
            <CloudLightning size={10} />
            <span>Saved</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-[#555]">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Unsaved</span>
          </div>
        )}
        <span>•</span>
        <span>All systems operational</span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <span>
          Ln {cursorLine}, Col {cursorCol}
        </span>
        <span>Spaces: 4</span>
        <span>UTF-8</span>
        <span>LF</span>
        <span className="text-[#666]">↑ {language.label}</span>
      </div>
    </div>
  );
}
