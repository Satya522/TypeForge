import { memo, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface TypingAreaProps {
  text: string;
  typed: string;
  currentIndex: number;
  finished: boolean;
  fontClass?: string;
}

// Memoized component to render typing text with auto-scroll and visible newline guides.
const TypingArea = memo(({ text, typed, currentIndex, finished, fontClass = 'font-code' }: TypingAreaProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const caret = caretRef.current;
    const container = containerRef.current;
    if (!caret || !container) return;

    const caretTop = caret.offsetTop;
    const containerHeight = container.clientHeight;
    const targetScrollTop = Math.max(0, caretTop - containerHeight * 0.42);
    if (Math.abs(container.scrollTop - targetScrollTop) > 16) {
      container.scrollTo({ top: targetScrollTop, behavior: 'smooth' });
    }
  }, [currentIndex]);

  return (
    <div
      ref={containerRef}
      className="relative max-h-[38dvh] w-full overflow-y-auto pr-2 text-xl leading-[1.7] tracking-wide select-none whitespace-pre-wrap break-words [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:text-2xl lg:text-[30px]"
      style={{ fontFamily: `var(--font-${fontClass}), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` }}
    >
      {text.split('').map((char, idx) => {
        let className = '';
        const isTyped = idx < typed.length;
        const isCorrect = isTyped && typed[idx] === char;
        const isWrong = isTyped && typed[idx] !== char;

        if (isCorrect) {
          className = 'text-slate-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.14)]';
        } else if (isWrong) {
          className = 'text-rose-400 bg-rose-500/20 border-b-2 border-rose-500 rounded-[2px] px-[1px] -mx-[1px]';
        } else {
          className = 'text-slate-400/75';
        }

        const isCaret = idx === currentIndex && !finished;
        const isNewline = char === '\n';

        return (
          <span
            key={idx}
            ref={isCaret ? caretRef : undefined}
            className={cn('relative transition-colors duration-100', className)}
          >
            {isCaret && (
              <span className="absolute -left-[2px] top-[12%] z-10 h-[76%] w-[3px] rounded-full bg-[#39FF14] shadow-[0_0_12px_#39FF14] animate-[pulse_1s_ease-in-out_infinite]" />
            )}
            {isNewline ? (
              <>
                <span className="mx-0.5 text-[0.72em] opacity-45">↵</span>
                {'\n'}
              </>
            ) : (
              char
            )}
          </span>
        );
      })}
    </div>
  );
});

TypingArea.displayName = 'TypingArea';

export default TypingArea;
