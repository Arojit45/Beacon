interface AITeacherTypingIndicatorProps {
  visible: boolean;
}

export function AITeacherTypingIndicator({ visible }: AITeacherTypingIndicatorProps) {
  if (!visible) return null;
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#555] animate-[fadeIn_0.2s_ease-out]">
      <span className="inline-flex gap-0.5">
        <span className="w-1 h-1 rounded-full bg-violet-500/60 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '0ms' }} />
        <span className="w-1 h-1 rounded-full bg-violet-500/60 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '150ms' }} />
        <span className="w-1 h-1 rounded-full bg-violet-500/60 animate-[bounce_0.8s_ease-in-out_infinite]" style={{ animationDelay: '300ms' }} />
      </span>
      <span>AI Teacher is thinking…</span>
    </div>
  );
}
