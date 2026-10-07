import { createPortal } from 'react-dom';
import { Mic, X, AlertTriangle } from 'lucide-react';

interface MicPermissionModalProps {
  /** 'prompt' = browser will show permission dialog; 'denied' = already blocked */
  permissionState: 'prompt' | 'denied';
  onAllow: () => void;
  onCancel: () => void;
}

export function MicPermissionModal({ permissionState, onAllow, onCancel }: MicPermissionModalProps) {
  const isDenied = permissionState === 'denied';

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl border border-[#2a2a3e] bg-[#0e0e1c]
          shadow-[0_24px_80px_rgba(0,0,0,0.8),0_0_0_1px_rgba(139,92,246,0.1)]
          p-6 flex flex-col gap-5 animate-[fadeIn_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onCancel}
          className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-lg text-[#444]
            hover:text-red-400 hover:bg-red-900/10 transition-all duration-150 cursor-pointer"
          aria-label="Cancel"
        >
          <X size={14} />
        </button>

        {/* Icon */}
        <div className="flex items-center justify-center">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center
            ${isDenied
              ? 'bg-red-900/20 border border-red-500/30'
              : 'bg-violet-900/20 border border-violet-500/30'
            }`}
          >
            {isDenied
              ? <AlertTriangle size={28} className="text-red-400" />
              : <Mic size={28} className="text-violet-400" />
            }
          </div>
        </div>

        {/* Text */}
        <div className="text-center space-y-2">
          <h3 className="text-base font-semibold text-[#e8e8e8]">
            {isDenied ? 'Microphone Access Blocked' : 'Microphone Access Required'}
          </h3>
          <p className="text-xs text-[#777] leading-relaxed">
            {isDenied
              ? 'Your browser has blocked microphone access for this site. To use voice input, open your browser settings and allow microphone access for this page, then reload.'
              : 'To use voice input, Beacon needs access to your microphone. Click "Allow" below — your browser will ask you to grant permission.'
            }
          </p>
        </div>

        {/* Browser tip for denied */}
        {isDenied && (
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-[#1a1a2a] border border-[#2a2a3a]">
            <span className="text-[10px] text-[#555] leading-relaxed">
              💡 In Chrome: click the 🔒 lock icon in the address bar → Site settings → Microphone → Allow
            </span>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl text-xs font-medium text-[#666]
              border border-[#2a2a3a] hover:border-[#3a3a4a] hover:text-[#aaa]
              transition-all duration-150 cursor-pointer"
          >
            Cancel
          </button>
          {!isDenied && (
            <button
              id="mic-permission-allow-btn"
              onClick={onAllow}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl
                text-xs font-semibold text-white bg-violet-600 border border-violet-500
                hover:bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.35)]
                transition-all duration-150 cursor-pointer"
            >
              <Mic size={13} />
              Allow Mic Access
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
