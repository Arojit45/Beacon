import { useEffect, useRef } from 'react';
import { X, Clock, Cpu, CheckCircle2, XCircle, AlertTriangle, Zap, HardDrive } from 'lucide-react';
import type { SubmissionDetail, SubmissionStatus } from '@/features/workspace/types/workspace.types';

interface SubmissionDetailModalProps {
  detail: SubmissionDetail;
  onClose: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatMemory(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatMs(ms: number): string {
  return `${ms} ms`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
  } catch {
    return iso;
  }
}

// ─── Status config ────────────────────────────────────────────────────────────
type StatusCfg = { label: string; color: string; bg: string; border: string; icon: React.ReactNode };

function getStatusCfg(status: SubmissionStatus): StatusCfg {
  const cfgMap: Partial<Record<SubmissionStatus, StatusCfg>> = {
    ACCEPTED: {
      label: 'Accepted', color: 'text-emerald-400',
      bg: 'bg-emerald-500/10', border: 'border-emerald-500/30',
      icon: <CheckCircle2 size={16} />,
    },
    REJECTED: {
      label: 'Wrong Answer', color: 'text-red-400',
      bg: 'bg-red-500/10', border: 'border-red-500/30',
      icon: <XCircle size={16} />,
    },
    WRONG_ANSWER: {
      label: 'Wrong Answer', color: 'text-red-400',
      bg: 'bg-red-500/10', border: 'border-red-500/30',
      icon: <XCircle size={16} />,
    },
    COMPILATION_ERROR: {
      label: 'Compilation Error', color: 'text-purple-400',
      bg: 'bg-purple-500/10', border: 'border-purple-500/30',
      icon: <Cpu size={16} />,
    },
    RUNTIME_ERROR: {
      label: 'Runtime Error', color: 'text-orange-400',
      bg: 'bg-orange-500/10', border: 'border-orange-500/30',
      icon: <AlertTriangle size={16} />,
    },
    TIME_LIMIT_EXCEEDED: {
      label: 'Time Limit Exceeded', color: 'text-amber-400',
      bg: 'bg-amber-500/10', border: 'border-amber-500/30',
      icon: <Clock size={16} />,
    },
    MEMORY_LIMIT_EXCEEDED: {
      label: 'Memory Limit Exceeded', color: 'text-amber-400',
      bg: 'bg-amber-500/10', border: 'border-amber-500/30',
      icon: <HardDrive size={16} />,
    },
    PENDING: {
      label: 'Pending', color: 'text-[#888]',
      bg: 'bg-white/5', border: 'border-white/10',
      icon: <Clock size={16} />,
    },
    INTERNAL_ERROR: {
      label: 'Internal Error', color: 'text-[#888]',
      bg: 'bg-white/5', border: 'border-white/10',
      icon: <Cpu size={16} />,
    },
  };
  return cfgMap[status] ?? {
    label: status, color: 'text-[#888]',
    bg: 'bg-white/5', border: 'border-white/10',
    icon: <Cpu size={16} />,
  };
}

// ─── Keyword sets for syntax highlighting ────────────────────────────────────
const KEYWORDS = new Set([
  'public', 'private', 'protected', 'class', 'interface', 'extends', 'implements',
  'static', 'final', 'void', 'return', 'new', 'import', 'package', 'this', 'super',
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'default',
  'try', 'catch', 'finally', 'throw', 'throws', 'instanceof', 'null', 'true', 'false',
  'int', 'long', 'double', 'float', 'boolean', 'char', 'byte', 'short', 'String',
  'def', 'lambda', 'in', 'is', 'not', 'and', 'or', 'pass', 'yield', 'with', 'as',
  'from', 'const', 'let', 'var', 'function', 'async', 'await', 'typeof', 'undefined',
]);

function tokenizeLine(line: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  let remaining = line;
  let key = 0;

  while (remaining.length > 0) {
    // String literal (double or single quote)
    const strMatch = remaining.match(/^(["'])(.*?)\1/);
    if (strMatch) {
      tokens.push(<span key={key++} style={{ color: '#ce9178' }}>{strMatch[0]}</span>);
      remaining = remaining.slice(strMatch[0].length);
      continue;
    }
    // Line comment
    const commentMatch = remaining.match(/^(\/\/|#).*/);
    if (commentMatch) {
      tokens.push(<span key={key++} style={{ color: '#6a9955' }}>{remaining}</span>);
      remaining = '';
      continue;
    }
    // Number
    const numMatch = remaining.match(/^\d+(\.\d+)?/);
    if (numMatch) {
      tokens.push(<span key={key++} style={{ color: '#b5cea8' }}>{numMatch[0]}</span>);
      remaining = remaining.slice(numMatch[0].length);
      continue;
    }
    // Identifier / keyword
    const wordMatch = remaining.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*/);
    if (wordMatch) {
      const word = wordMatch[0];
      const isMethod = remaining.slice(word.length).match(/^\s*\(/);
      if (KEYWORDS.has(word)) {
        tokens.push(<span key={key++} style={{ color: '#569cd6' }}>{word}</span>);
      } else if (isMethod) {
        tokens.push(<span key={key++} style={{ color: '#dcdcaa' }}>{word}</span>);
      } else if (/^[A-Z]/.test(word)) {
        tokens.push(<span key={key++} style={{ color: '#4ec9b0' }}>{word}</span>);
      } else {
        tokens.push(<span key={key++} style={{ color: '#9cdcfe' }}>{word}</span>);
      }
      remaining = remaining.slice(word.length);
      continue;
    }
    // Operator / punctuation
    const opMatch = remaining.match(/^[=<>!+\-*/&|^~%?:;,.()[\]{}]+/);
    if (opMatch) {
      tokens.push(<span key={key++} style={{ color: '#d4d4d4' }}>{opMatch[0]}</span>);
      remaining = remaining.slice(opMatch[0].length);
      continue;
    }
    // Whitespace
    const wsMatch = remaining.match(/^[ \t]+/);
    if (wsMatch) {
      tokens.push(<span key={key++}>{wsMatch[0]}</span>);
      remaining = remaining.slice(wsMatch[0].length);
      continue;
    }
    // Fallback
    tokens.push(<span key={key++} style={{ color: '#d4d4d4' }}>{remaining[0]}</span>);
    remaining = remaining.slice(1);
  }

  return tokens;
}

// ─── Formatted Code View ──────────────────────────────────────────────────────
function FormattedCode({ code }: { code: string }) {
  const lines = code.split('\n');

  return (
    <div
      className="h-full overflow-auto"
      style={{
        fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
        fontSize: '0.78rem',
        lineHeight: '1.65',
      }}
    >
      <table style={{ borderSpacing: 0, width: '100%' }}>
        <tbody>
          {lines.map((line, i) => (
            <tr key={i} className="hover:bg-white/[0.025] transition-colors duration-75">
              <td
                className="select-none text-right pr-4 pl-3 border-r border-[#222]"
                style={{
                  color: '#3e3e3e',
                  minWidth: '3.2rem',
                  verticalAlign: 'top',
                  paddingTop: '0',
                  paddingBottom: '0',
                  userSelect: 'none',
                }}
              >
                {i + 1}
              </td>
              <td className="pl-4 pr-6 whitespace-pre" style={{ verticalAlign: 'top' }}>
                {line === '' ? <span>&nbsp;</span> : tokenizeLine(line)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────
export function SubmissionDetailModal({ detail, onClose }: SubmissionDetailModalProps) {
  const cfg = getStatusCfg(detail.status);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      ref={backdropRef}
      onClick={(e) => { if (e.target === backdropRef.current) onClose(); }}
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(5px)' }}
    >
      {/* Modal */}
      <div
        className="relative flex flex-col rounded-2xl overflow-hidden"
        style={{
          width: 'min(1100px, 95vw)',
          height: 'min(720px, 90vh)',
          background: '#0d0d0d',
          border: '1px solid #252525',
          boxShadow: '0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.04)',
          animation: 'modal-in 0.22s cubic-bezier(0.34,1.56,0.64,1) both',
        }}
      >
        {/* ── Header ── */}
        <div
          className="flex items-center gap-3 px-5 py-3 border-b border-[#1e1e1e] flex-shrink-0"
          style={{ background: '#111' }}
        >
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
            <div className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
            <div className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
          </div>
          <div className="flex-1 text-center">
            <span className="text-[0.7rem] font-mono text-[#444] tracking-widest uppercase">
              Submission #{detail.id}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#555] hover:text-[#ccc] hover:bg-white/8 transition-all duration-150 cursor-pointer"
            title="Close (Esc)"
          >
            <X size={15} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="flex flex-1 min-h-0">

          {/* LEFT — Source code */}
          <div
            className="flex flex-col flex-1 min-w-0 border-r border-[#1e1e1e]"
            style={{ background: '#0f0f0f' }}
          >
            {/* Code panel header */}
            <div
              className="flex items-center gap-2 px-4 py-2 border-b border-[#1a1a1a] flex-shrink-0"
              style={{ background: '#111' }}
            >
              <span className="text-[0.6rem] uppercase tracking-widest text-[#444] font-semibold">
                Source Code
              </span>
              <div className="flex-1" />
              <span
                className="text-[0.58rem] px-2 py-0.5 rounded font-mono tracking-wider"
                style={{ background: '#1a1a1a', color: '#666', border: '1px solid #2a2a2a' }}
              >
                JAVA
              </span>
            </div>
            {/* Code content */}
            <div className="flex-1 min-h-0 py-2" style={{ background: '#0f0f0f' }}>
              <FormattedCode code={detail.sourceCode} />
            </div>
          </div>

          {/* RIGHT — Info panel */}
          <div
            className="flex-shrink-0 flex flex-col gap-4 overflow-y-auto px-5 py-5"
            style={{ width: '264px', background: '#0d0d0d' }}
          >
            {/* Status */}
            <div className={`flex items-center gap-2.5 px-3 py-3 rounded-xl border ${cfg.bg} ${cfg.border}`}>
              <span className={cfg.color}>{cfg.icon}</span>
              <div>
                <p className={`text-sm font-bold leading-none ${cfg.color}`}>{cfg.label}</p>
                <p className="text-[0.58rem] text-[#555] font-mono mt-0.5 uppercase tracking-wider">Status</p>
              </div>
            </div>

            <div className="w-full h-px bg-[#1a1a1a]" />

            {/* Stats */}
            <div className="space-y-3">
              {/* Runtime */}
              <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <Zap size={11} className="text-amber-400" />
                  <p className="text-[0.58rem] text-[#555] uppercase tracking-widest font-semibold">
                    Execution Time
                  </p>
                </div>
                <p className="text-xl font-bold text-[#e8e8e8] font-mono">{formatMs(detail.executionTime)}</p>
              </div>

              {/* Memory */}
              <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <HardDrive size={11} className="text-blue-400" />
                  <p className="text-[0.58rem] text-[#555] uppercase tracking-widest font-semibold">
                    Memory Used
                  </p>
                </div>
                <p className="text-xl font-bold text-[#e8e8e8] font-mono">{formatMemory(detail.memoryUsed)}</p>
              </div>

              {/* Submitted at */}
              <div className="bg-[#141414] border border-[#1e1e1e] rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <Clock size={11} className="text-[#555]" />
                  <p className="text-[0.58rem] text-[#555] uppercase tracking-widest font-semibold">
                    Submitted At
                  </p>
                </div>
                <p className="text-[0.7rem] font-mono text-[#c8c8c8] leading-relaxed">
                  {formatDate(detail.submittedAt)}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-3 border-t border-[#1a1a1a]">
              <p className="text-[0.58rem] text-[#2e2e2e] font-mono text-center tracking-widest">
                ID · #{detail.id}
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.92) translateY(14px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}
