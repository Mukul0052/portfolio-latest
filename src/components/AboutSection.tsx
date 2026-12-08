import { useEffect, useRef, useState } from 'react';
import { DotPortraitCanvas } from './DotPortraitCanvas';

const ABOUT_WORDS = [
  'I’m',
  'Mukul',
  'Bhardwaj,',
  'a',
  'B.Tech',
  'Computer',
  'Science',
  'student',
  'in',
  'New',
  'Delhi',
  'building',
  'full-stack',
  'web',
  'software—from',
  'responsive',
  'React',
  'and',
  'Next.js',
  'interfaces',
  'to',
  'structured',
  'SQL',
  'backends',
  'and',
  'real-world',
  'dashboards.',
];

const SNAPSHOT_ROWS = [
  { label: 'Education', value: 'B.Tech CSE · BPIT (GGSIPU), 2028' },
  { label: 'Experience', value: 'DMRC · IT Department Trainee' },
  { label: 'Core Stack', value: 'TypeScript, React, Next.js, Python, FastAPI, SQL' },
];

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const next = Math.min(1, Math.max(0, -rect.top / scrollable));
      progressRef.current = next;
      setScrollProgress(next);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  // Snapshot cards appear once the headline finishes assembling, then gently exit near 100%
  const snapshotOpacity =
    scrollProgress < 0.25
      ? Math.max(0, (scrollProgress - 0.12) / 0.13)
      : scrollProgress > 0.78
        ? Math.max(0, 1 - (scrollProgress - 0.78) / 0.22)
        : 1;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 h-[250vh] w-full bg-[#FAFAFA] text-[#0A0A0A] shadow-[0_-20px_60px_rgba(0,0,0,0.45)]"
    >
      <div className="sticky top-0 flex min-h-svh w-full flex-col justify-between px-5 pb-4 pt-24 sm:px-8 sm:pb-8 sm:pt-32">
        <div className="my-auto grid grid-cols-1 items-center gap-4 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left column: underlined About label + scroll-reactive ink dot portrait */}
          <div className="lg:col-span-5 flex flex-col items-start gap-2.5 sm:gap-6">
            <span className="inline-block border-b border-[#0A0A0A] pb-0.5 text-[14px] sm:text-[15px] font-medium tracking-[-0.01em] text-[#0A0A0A]">
              About
            </span>

            <DotPortraitCanvas progressRef={progressRef} />
          </div>

          {/* Right column: scroll-scrubbed editorial statement + placement snapshot */}
          <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-10">
            <p className="text-[19px] sm:text-[34px] lg:text-[42px] font-normal leading-[1.2] sm:leading-[1.16] tracking-[-0.025em] sm:tracking-[-0.03em] text-[#0A0A0A]">
              {ABOUT_WORDS.map((word, idx) => {
                // Staggered reveal from scroll 0.04 -> 0.42; clean exit fade 0.80 -> 1.00
                const start = 0.04 + (idx / ABOUT_WORDS.length) * 0.28;
                const end = start + 0.12;
                const enterT = Math.min(1, Math.max(0, (scrollProgress - start) / (end - start)));
                const exitT =
                  scrollProgress > 0.80
                    ? Math.min(1, Math.max(0, (scrollProgress - 0.80) / 0.20))
                    : 0;

                const opacity = (0.16 + 0.84 * enterT) * (1 - exitT * 0.85);
                const isTransitioning =
                  (enterT > 0.02 && enterT < 0.98) || (exitT > 0.02 && exitT < 0.98);
                const blurPx = isTransitioning ? (1 - enterT) * 4.5 + exitT * 3.5 : 0;
                const translateY = (1 - enterT) * 10 - exitT * 8;

                return (
                  <span
                    key={`${word}-${idx}`}
                    style={{
                      opacity,
                      filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                      transform:
                        Math.abs(translateY) > 0.2
                          ? `translateY(${translateY.toFixed(1)}px)`
                          : undefined,
                    }}
                    className="mr-[0.26em] inline-block"
                  >
                    {word}
                  </span>
                );
              })}
            </p>

            {/* Architectural 1px hairline placement snapshot */}
            <div
              style={{ opacity: snapshotOpacity }}
              className="grid grid-cols-1 border-t border-[#E0E0E0] sm:grid-cols-3 transition-opacity duration-200"
            >
              {SNAPSHOT_ROWS.map((item) => (
                <div
                  key={item.label}
                  className="border-b border-[#E0E0E0] py-2 sm:py-3.5 sm:border-r sm:last:border-r-0 sm:px-4 sm:first:pl-0"
                >
                  <div className="text-[10px] sm:text-[12px] uppercase tracking-[0.06em] text-[#737373]">
                    {item.label}
                  </div>
                  <div className="mt-0.5 sm:mt-1 text-[12px] sm:text-[14px] font-medium leading-snug tracking-[-0.01em] text-[#0A0A0A]">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom slim scroll-scrub progress bar */}
        <div className="flex items-center justify-between gap-4 pt-4 text-[12px] tracking-[-0.01em] text-[#737373]">
          <span>Hover portrait · Scroll to disperse</span>
          <div className="h-[1px] flex-1 max-w-[200px] bg-[#E0E0E0] overflow-hidden">
            <div
              className="h-full bg-[#0A0A0A]"
              style={{ width: `${Math.round(scrollProgress * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
