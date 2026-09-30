import { X, Sparkles } from 'lucide-react';
import { useEffect } from 'react';

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
}

export function ComingSoonModal({ isOpen, onClose, featureName }: ComingSoonModalProps) {
  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-sm bg-[#121212] border border-[#2a2a2a] rounded-2xl shadow-2xl p-6 text-center animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-[#666] hover:text-[#ccc] hover:bg-white/5 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>
        
        <div className="w-14 h-14 mx-auto bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-2xl flex items-center justify-center mb-5 mt-2">
          <Sparkles size={28} />
        </div>
        
        <h3 className="text-xl font-bold text-white mb-2">Coming Soon!</h3>
        <p className="text-sm text-[#888] mb-6 leading-relaxed">
          We're working hard to bring you the new <strong className="text-amber-400 font-semibold">{featureName}</strong> experience. Stay tuned!
        </p>
        
        <button 
          onClick={onClose}
          className="w-full py-2.5 bg-amber-400 text-black font-bold rounded-xl hover:bg-amber-300 transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
