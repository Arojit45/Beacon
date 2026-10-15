import type {
  Problem,
  SubmissionState,
  ActiveProblemTab,
} from '@/features/workspace/types/workspace.types';
import { DifficultyBadge } from '@/components/ui/Badge';
import { Tag } from '@/components/ui/Tag';
import { Bookmark, ThumbsUp, ThumbsDown, Star, RefreshCw, Loader2 } from 'lucide-react';
import { SubmissionResultPanel } from '../SubmissionResult';
import { PastSubmissionsPanel } from '../SubmissionResult';
import { Notepad } from './Notepad';
import { cn } from '@/lib/utils';
import { getFriendlyErrorMessage } from '@/utils/errorUtils';

interface ProblemPanelProps {
  problem: Problem | null;
  problemId: number;
  isLoading?: boolean;
  error?: string | null;
  submission: SubmissionState;
  activeTab: ActiveProblemTab;
  onTabChange: (tab: ActiveProblemTab) => void;
}

const TABS: { id: ActiveProblemTab; label: string }[] = [
  { id: 'description', label: 'Description' },
  { id: 'submission', label: 'Submission' },
  { id: 'notes', label: 'Notes' },
  { id: 'record', label: 'Record' },
];

export function ProblemPanel({
  problem,
  problemId,
  isLoading,
  error,
  submission,
  activeTab,
  onTabChange,
}: ProblemPanelProps) {
  // ── Loading state ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 bg-[#0f0f0f] text-[#555]">
        <Loader2 size={28} className="animate-spin text-amber-500" />
        <p className="text-sm">Loading problem…</p>
      </div>
    );
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (error || !problem) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 bg-[#0f0f0f] text-[#555] px-6 text-center">
        <p className="text-sm font-semibold text-red-400">{getFriendlyErrorMessage(error ?? 'Problem not found').title}</p>
        <p className="text-xs text-[#444]">{getFriendlyErrorMessage(error ?? 'Problem not found').description}</p>
      </div>
    );
  }

  // ── Determine which examples to render ────────────────────────────────────
  // Normalise literal "\n" strings (two chars backslash+n) sent by API into real newlines
  const normaliseInput = (s: string) => s.replace(/\\n/g, '\n');

  const examples: { id: number; input: string; output: string; explanation?: string }[] =
    problem.apiTestCases && problem.apiTestCases.length > 0
      ? problem.apiTestCases.map((tc) => ({
          id: tc.id,
          input: normaliseInput(tc.input),
          output: tc.expectedOutput,
        }))
      : (problem.examples ?? []);

  const likes = problem.likes ?? 0;
  const dislikes = problem.dislikes ?? 0;

  return (
    <div className="h-full flex flex-col bg-[#0f0f0f] overflow-hidden">
      {/* ── Panel Header: Difficulty badge + bookmark ── */}
      <div className="flex items-center justify-between px-4 pt-3 pb-0 flex-shrink-0">
        <DifficultyBadge difficulty={problem.difficulty} />
        <button className="p-1.5 rounded-lg text-[#555] hover:text-amber-500 hover:bg-amber-500/10 transition-all duration-150 cursor-pointer">
          <Bookmark size={15} />
        </button>
      </div>

      {/* ── Tabs: Description | Submission ── */}
      <div className="flex items-end gap-0 px-4 mt-2 border-b border-[#1f1f1f] flex-shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'relative px-3 pb-2 text-[0.8rem] font-medium transition-all duration-150 cursor-pointer',
              activeTab === tab.id
                ? 'text-amber-400'
                : 'text-[#555] hover:text-[#888]',
            )}
          >
            {tab.label}
            {/* Active underline */}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-amber-400 rounded-full" />
            )}
            {/* Submission dot indicator when a result is available */}
            {tab.id === 'submission' && submission.phase === 'done' && activeTab !== 'submission' && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
            )}
            {/* Submitting pulse */}
            {tab.id === 'submission' && submission.phase === 'submitting' && activeTab !== 'submission' && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>
        ))}
      </div>

      {/* ── Tab Content ── */}
      {activeTab === 'submission' ? (
        /* Submission panel — fills remaining height */
        <div className="flex-1 overflow-y-auto">
          <SubmissionResultPanel submission={submission} />
        </div>
      ) : activeTab === 'notes' ? (
        /* Notes tab — rich notepad with auto-save */
        <div className="flex-1 min-h-0 overflow-hidden">
          <Notepad problemId={problemId} />
        </div>
      ) : activeTab === 'record' ? (
        /* Record tab — past submissions list */
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <PastSubmissionsPanel problemId={problemId} />
        </div>
      ) : (
        /* Description tab — scrollable content */
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Title */}
          <h1 className="text-[1.15rem] font-bold text-[#e8e8e8] leading-snug tracking-tight">
            {problem.title}
          </h1>

          {/* Topic tags */}
          <div className="flex flex-wrap gap-1.5">
            <Tag>{problem.topic}</Tag>
            {problem.topicTags?.filter(t => t.name !== problem.topic).map((tag) => (
              <Tag key={tag.id}>{tag.name}</Tag>
            ))}
          </div>

          {/* Description */}
          <div
            className="text-[0.875rem] text-[#c0c0c0] leading-[1.75] font-[450] tracking-[0.01em]"
            dangerouslySetInnerHTML={{
              __html: problem.description
                .replace(
                  /<code>/g,
                  '<code class="bg-[#1f1f1f] text-amber-400 px-1.5 py-0.5 rounded-md text-[0.78rem] font-mono border border-[#2a2a2a] tracking-normal">',
                )
                .replace(/\n\n/g, '</p><p class="mt-3">'),
            }}
          />

          {/* Examples */}
          {examples.length > 0 && (
            <div className="space-y-5">
              {examples.map((example, i) => (
                <div key={example.id}>
                  <p className="text-[0.875rem] font-semibold text-[#e0e0e0] mb-2.5 tracking-tight">
                    Example {i + 1}:
                  </p>
                  <div className="bg-[#161616] border border-[#242424] rounded-xl overflow-hidden">
                    <div className="px-4 py-3 space-y-2">
                      {example.input.split('\n').filter((l) => l.trim()).map((line, li) => (
                        <div key={li} className="flex items-baseline gap-2 text-[0.8rem] leading-relaxed">
                          <span
                            className="text-[#686868] font-medium shrink-0 min-w-[3.5rem] text-right"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                          >
                            {li === 0 ? 'Input:' : ''}
                          </span>
                          <code className="text-[#d4d4d4] font-mono tracking-wide">{line}</code>
                        </div>
                      ))}
                      <div className="border-t border-[#1e1e1e] my-0.5" />
                      <div className="flex items-baseline gap-2 text-[0.8rem] leading-relaxed">
                        <span
                          className="text-[#686868] font-medium shrink-0 min-w-[3.5rem] text-right"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                          Output:
                        </span>
                        <code className="text-[#4ec9b0] font-mono font-medium tracking-wide">
                          {example.output}
                        </code>
                      </div>
                      {'explanation' in example && example.explanation && (
                        <>
                          <div className="border-t border-[#1e1e1e] my-0.5" />
                          <div className="flex items-start gap-2 text-[0.78rem] leading-relaxed">
                            <span
                              className="text-[#686868] font-medium shrink-0 min-w-[3.5rem] text-right pt-px"
                              style={{ fontFamily: 'Inter, sans-serif' }}
                            >
                              Expl:
                            </span>
                            <span className="text-[#888] leading-relaxed">
                              {example.explanation}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {problem.constraints && problem.constraints.length > 0 && (
            <div>
              <p className="text-[0.875rem] font-semibold text-[#e0e0e0] mb-3 tracking-tight">
                Constraints:
              </p>
              <ul className="space-y-2">
                {problem.constraints.map((c, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-[#444] mt-[0.3rem] flex-shrink-0 text-[0.6rem]">●</span>
                    <code
                      className="text-[0.8rem] text-[#c8c8c8] leading-relaxed font-mono tracking-wide"
                      style={{ fontFamily: '"JetBrains Mono", "Fira Code", monospace' }}
                    >
                      {c}
                    </code>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Companies */}
          {problem.companies && problem.companies.length > 0 && (
            <div>
              {/* Section header */}
              <div className="flex items-center gap-2 mb-3">
                <p className="text-[0.875rem] font-semibold text-[#e0e0e0] tracking-tight">
                  Asked by Companies
                </p>
                <span
                  className="text-[0.65rem] font-semibold px-1.5 py-0.5 rounded-full"
                  style={{
                    background: 'linear-gradient(135deg, rgba(251,191,36,0.15), rgba(251,146,60,0.15))',
                    color: '#f59e0b',
                    border: '1px solid rgba(251,191,36,0.2)',
                  }}
                >
                  {problem.companies.length}
                </span>
              </div>

              {/* Company chips */}
              <div className="flex flex-wrap gap-2">
                {problem.companies.map((company) => {
                  const slug = company.toLowerCase().replace(/\s+/g, '');
                  const logoUrl = `https://logo.clearbit.com/${slug}.com`;
                  const fallbackUrl = `https://www.google.com/s2/favicons?sz=32&domain=${slug}.com`;
                  return (
                    <div
                      key={company}
                      className="group flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all duration-200 cursor-default"
                      style={{
                        background: 'linear-gradient(135deg, #161616, #1a1a1a)',
                        border: '1px solid #242424',
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.border = '1px solid rgba(251,191,36,0.35)';
                        (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg, #1c1c1c, #202020)';
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.border = '1px solid #242424';
                        (e.currentTarget as HTMLElement).style.background = 'linear-gradient(135deg, #161616, #1a1a1a)';
                      }}
                    >
                      {/* Company Logo */}
                      <div className="w-4 h-4 rounded-sm overflow-hidden flex-shrink-0 flex items-center justify-center">
                        <img
                          src={logoUrl}
                          alt={company}
                          className="w-4 h-4 object-contain"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (img.src !== fallbackUrl) {
                              img.src = fallbackUrl;
                            } else {
                              img.style.display = 'none';
                            }
                          }}
                        />
                      </div>
                      {/* Company name */}
                      <span className="text-[0.75rem] font-medium text-[#b0b0b0] group-hover:text-[#d0d0d0] transition-colors duration-150 tracking-wide">
                        {company}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Panel Footer — likes/dislikes (only in description tab) ── */}
      {activeTab === 'description' && (
        <div className="flex items-center gap-3 px-4 py-3 border-t border-[#1f1f1f] flex-shrink-0">
          <button className="flex items-center gap-1.5 text-xs text-[#666] hover:text-green-400 transition-colors duration-150 cursor-pointer group">
            <ThumbsUp size={14} className="group-hover:scale-110 transition-transform duration-150" />
            <span>{likes.toLocaleString()}</span>
          </button>
          <button className="flex items-center gap-1.5 text-xs text-[#666] hover:text-red-400 transition-colors duration-150 cursor-pointer group">
            <ThumbsDown size={14} className="group-hover:scale-110 transition-transform duration-150" />
            <span>{dislikes.toLocaleString()}</span>
          </button>
          <div className="flex-1" />
          <button className="p-1.5 rounded-lg text-[#555] hover:text-amber-500 hover:bg-amber-500/10 transition-all duration-150 cursor-pointer">
            <Star size={14} />
          </button>
          <button className="p-1.5 rounded-lg text-[#555] hover:text-[#ccc] hover:bg-white/5 transition-all duration-150 cursor-pointer">
            <RefreshCw size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
