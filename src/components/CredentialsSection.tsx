import { useState } from 'react';
import { LiquidFlowCanvas } from './LiquidFlowCanvas';

interface CredentialColumn {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  itemsLabel: string;
  items: string[];
}

const COLUMNS: CredentialColumn[] = [
  {
    index: '01',
    title: 'DMRC Internship',
    subtitle: 'IT Dept Trainee · Jun–Jul 2026',
    description:
      'Built a full-stack Housekeeping Management Information System (HMIS) with Next.js, TypeScript, Tailwind CSS, and MySQL to replace paper-based station logs.',
    itemsLabel: 'Delivered',
    items: [
      '17-table MySQL schema integration',
      'Station-scoped RBAC & multi-role views',
      '6 parameterized REST API routes',
      'Recharts manpower & chemical KPIs',
    ],
  },
  {
    index: '02',
    title: 'Engineering Stack',
    subtitle: 'Frontend to Relational Database',
    description:
      'Focused on strongly-typed interfaces, structured SQL data modeling, role-based access control, and fast, maintainable web architecture.',
    itemsLabel: 'Core Tools',
    items: [
      'React · Next.js · TypeScript · Tailwind',
      'Python · FastAPI · REST APIs · JWT',
      'PostgreSQL · MySQL · Supabase · RBAC',
      'Figma · Vite · Git · DSA & DBMS',
    ],
  },
  {
    index: '03',
    title: 'Education & Hackathons',
    subtitle: 'B.Tech CSE · New Delhi',
    description:
      'Pursuing B.Tech in Computer Science (Lateral Entry) at BPIT (GGSIPU, 2028) after completing a CSE Diploma at DSEU with a 9.21 final-semester SGPA.',
    itemsLabel: 'Highlights',
    items: [
      'Smart India Hackathon solo prototype',
      'FrontEnd Battle 3.0 · IIT Bhubaneswar',
      'Mission Y4 Prakasam Police Hackathon',
      'Deloitte & TCS Forage data simulations',
    ],
  },
];

export function CredentialsSection() {
  // Allows touch/click toggling in addition to desktop hover curtain slide
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const isAnyCurtainOpen = pinnedIdx !== null || hoveredIdx !== null;

  return (
    <section
      id="credentials"
      className="relative z-10 flex min-h-svh w-full flex-col justify-between bg-[#FAFAFA] text-[#0A0A0A] border-t border-[#E0E0E0] px-5 pt-28 pb-10 sm:px-8 sm:pt-32 sm:pb-12"
    >
      <div className="mx-auto flex w-full flex-1 flex-col justify-between gap-10">
        {/* Top Swiss Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col items-start gap-4">
            <span className="inline-block border-b border-[#0A0A0A] pb-0.5 text-[14px] sm:text-[15px] font-medium tracking-[-0.01em] text-[#0A0A0A]">
              Experience &amp; Capabilities
            </span>
            <h2 className="max-w-[700px] text-[28px] sm:text-[40px] lg:text-[46px] font-normal leading-[1.08] tracking-[-0.03em] text-[#0A0A0A]">
              Production internship work, backed by CS fundamentals.
            </h2>
          </div>

          <a
            href="/Mukul-Bhardwaj-CV.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-stretch self-start sm:self-auto border border-[#0A0A0A] bg-[#0A0A0A] text-white text-[13px] font-medium tracking-[-0.01em] transition-colors hover:bg-white hover:text-[#0A0A0A]"
          >
            <span className="flex items-center px-4 py-2">Full CV (PDF)</span>
            <span
              aria-hidden="true"
              className="flex w-9 items-center justify-center border-l border-[#0A0A0A] bg-white text-[#0A0A0A] transition-colors group-hover:bg-[#0A0A0A] group-hover:text-white"
            >
              ↗
            </span>
          </a>
        </div>

        {/* 3-Column Tall Architectural Grid over a Live Shared WebGL Liquid Canvas */}
        <div className="relative overflow-hidden border-t border-l border-[#E0E0E0] bg-black">
          {/* Live interactive WebGL shader pauses while all 3 paper curtains are closed */}
          <LiquidFlowCanvas paused={!isAnyCurtainOpen} />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3">
            {COLUMNS.map((col, idx) => {
              const isOpen = pinnedIdx === idx;
              return (
                <article
                  key={col.index}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                  onClick={() => setPinnedIdx((prev) => (prev === idx ? null : idx))}
                  className={`group relative flex min-h-[380px] sm:min-h-[440px] lg:min-h-[58svh] cursor-pointer flex-col justify-between gap-10 overflow-hidden border-r border-b border-[#E0E0E0]/80 p-6 sm:p-8 lg:p-10 transition-colors duration-500 ${
                    isOpen ? 'text-white' : 'text-[#0A0A0A] hover:text-white focus-within:text-white'
                  }`}
                >
                  {/* Solid #FAFAFA paper curtain slides downward on hover/click to reveal WebGL underneath */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-10 bg-[#FAFAFA] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen
                        ? 'translate-y-full'
                        : 'translate-y-0 group-hover:translate-y-full group-focus-within:translate-y-full'
                    }`}
                  />

                  <div className="relative z-20 flex flex-col gap-5">
                    <div
                      className={`flex items-center justify-between text-[12px] tracking-[0.06em] uppercase transition-colors duration-300 ${
                        isOpen
                          ? 'text-emerald-400'
                          : 'text-[#737373] group-hover:text-emerald-400 group-focus-within:text-emerald-400'
                      }`}
                    >
                      <span>{col.index}</span>
                      <span>{col.subtitle}</span>
                    </div>

                    <h3 className="text-[28px] sm:text-[32px] lg:text-[34px] font-medium leading-[1.1] tracking-[-0.025em]">
                      {col.title}
                    </h3>

                    <p
                      className={`text-[15px] leading-[1.58] transition-colors duration-300 ${
                        isOpen
                          ? 'text-white/85'
                          : 'text-[#4A4A4A] group-hover:text-white/85 group-focus-within:text-white/85'
                      }`}
                    >
                      {col.description}
                    </p>
                  </div>

                  <div
                    className={`relative z-20 border-t pt-5 transition-colors duration-300 ${
                      isOpen
                        ? 'border-white/20'
                        : 'border-[#E0E0E0] group-hover:border-white/20 group-focus-within:border-white/20'
                    }`}
                  >
                    <div
                      className={`text-[11px] uppercase tracking-[0.06em] transition-colors duration-300 ${
                        isOpen
                          ? 'text-white/55'
                          : 'text-[#737373] group-hover:text-white/55 group-focus-within:text-white/55'
                      }`}
                    >
                      {col.itemsLabel}
                    </div>
                    <ul className="mt-3 flex flex-col gap-2 text-[14px] font-medium tracking-[-0.01em]">
                      {col.items.map((item) => (
                        <li key={item} className="flex items-center gap-2.5">
                          <span
                            className={`h-1 w-1 rounded-full transition-colors duration-300 ${
                              isOpen
                                ? 'bg-emerald-400'
                                : 'bg-[#0A0A0A]/40 group-hover:bg-emerald-400 group-focus-within:bg-emerald-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
