import { useEffect, useState } from 'react';
import { PROJECTS, type ProjectItem } from '../data/projects';

interface LightboxState {
  projectTitle: string;
  src: string;
  label: string;
  caption: string;
}

export function ProjectsSection() {
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  // Track active screen per project so switching back remembers the last viewed tab
  const [screenIndices, setScreenIndices] = useState<Record<string, number>>(() =>
    Object.fromEntries(PROJECTS.map((p) => [p.id, 0])),
  );
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const activeProject = PROJECTS[activeProjectIdx];
  const activeScreenIdx = screenIndices[activeProject.id] ?? 0;
  const activeScreen = activeProject.screens[activeScreenIdx] ?? activeProject.screens[0];

  const setProjectScreen = (projectId: string, idx: number) => {
    setScreenIndices((prev) => ({ ...prev, [projectId]: idx }));
  };

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const countLabel = String(PROJECTS.length).padStart(2, '0');

  return (
    <section
      id="projects"
      className="relative z-10 w-full bg-[#0A0A0A] text-white border-t border-white/15 px-5 pt-28 pb-20 sm:px-8 sm:pt-32 sm:pb-28"
    >
      <div className="mx-auto w-full">
        {/* Top Swiss Section Header */}
        <div className="flex flex-col gap-4 border-b border-white/15 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col items-start gap-4">
            <span className="inline-block border-b border-white pb-0.5 text-[14px] sm:text-[15px] font-medium tracking-[-0.01em] text-white">
              Projects
            </span>
            <h2 className="text-[30px] sm:text-[42px] lg:text-[48px] font-normal leading-[1.08] tracking-[-0.03em] text-white">
              Selected builds, engineered end-to-end.
            </h2>
          </div>

          <div className="flex items-center gap-2 text-[13px] tracking-[-0.01em] text-white/55">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>[{countLabel} Live Deployments]</span>
          </div>
        </div>

        {/* Desktop Split: Left Ruled Index + Right Sticky 16:10 Preview Stage */}
        <div className="mt-10 hidden lg:grid lg:grid-cols-12 lg:gap-12">
          {/* Left Ruled Project Index */}
          <div className="lg:col-span-5 flex flex-col border-t border-white/15">
            {PROJECTS.map((project, idx) => {
              const isActive = idx === activeProjectIdx;
              return (
                <div
                  key={project.id}
                  className={`border-b border-white/15 py-7 transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveProjectIdx(idx)}
                    onMouseEnter={() => setActiveProjectIdx(idx)}
                    className="w-full text-left focus-visible:outline-1 focus-visible:outline-white focus-visible:outline-offset-4 cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-block h-1.5 w-1.5 rounded-full transition-colors ${
                            isActive ? 'bg-emerald-400' : 'bg-white/25'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="text-[12px] font-medium tracking-[0.06em] text-white/50">
                          {project.index}
                        </span>
                        <h3 className="text-[26px] font-medium tracking-[-0.025em] text-white">
                          {project.title}
                        </h3>
                      </div>
                      <span className="text-[12px] text-white/45">{project.year}</span>
                    </div>

                    <p className="mt-1.5 pl-8 text-[13px] text-white/60">{project.category}</p>
                  </button>

                  {isActive && (
                    <div className="mt-5 pl-8 flex flex-col gap-5">
                      <p className="text-[15px] leading-[1.55] text-white/85">{project.summary}</p>

                      <ul className="flex flex-col gap-2 border-l border-emerald-400/40 pl-3.5 text-[13px] leading-snug text-white/70">
                        {project.highlights.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium tracking-[0.02em] text-white/75"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="pt-1">
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-stretch border border-white bg-white text-black text-[13px] font-medium tracking-[-0.01em] transition-colors hover:bg-black hover:text-white focus-visible:outline-1 focus-visible:outline-white focus-visible:outline-offset-4"
                        >
                          <span className="flex items-center px-4 py-2">Live Demo</span>
                          <span
                            aria-hidden="true"
                            className="flex w-9 items-center justify-center border-l border-white bg-black text-white transition-colors group-hover:bg-white group-hover:text-black"
                          >
                            ↗
                          </span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Sticky Preview Stage */}
          <div className="lg:col-span-7">
            <div className="sticky top-28 flex flex-col gap-4">
              {/* Browser Frame Header */}
              <div className="flex items-center justify-between border border-white/15 bg-[#111111] px-4 py-2.5 text-[12px] text-white/60">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400/90" aria-hidden="true" />
                  <span className="font-medium text-white/90">
                    {activeProject.index} / {activeProject.title}
                  </span>
                  <span className="text-white/30">—</span>
                  <span className="truncate max-w-[300px]">
                    {activeProject.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        projectTitle: activeProject.title,
                        ...activeScreen,
                      })
                    }
                    className="text-white/65 hover:text-white transition-colors cursor-pointer"
                  >
                    Expand [+]
                  </button>
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/85 hover:text-emerald-400 transition-colors"
                  >
                    Visit ↗
                  </a>
                </div>
              </div>

              {/* 16:10 Exact-Fit Screenshot Frame */}
              <div className="group relative aspect-[16/10] w-full overflow-hidden border border-white/15 bg-[#141414]">
                <img
                  key={activeScreen.src}
                  src={activeScreen.src}
                  alt={`${activeProject.title} — ${activeScreen.label}`}
                  onClick={() =>
                    setLightbox({
                      projectTitle: activeProject.title,
                      ...activeScreen,
                    })
                  }
                  className="h-full w-full object-cover cursor-zoom-in transition-transform duration-500 group-hover:scale-[1.012]"
                />

                {/* Landing.love-inspired hover external action */}
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${activeProject.title} live demo`}
                  className="absolute right-4 bottom-4 flex h-10 w-10 items-center justify-center border border-white/80 bg-black/85 text-white opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 hover:bg-white hover:text-black"
                >
                  ↗
                </a>
              </div>

              {/* Screen Switcher Tabs + Caption */}
              <div className="flex flex-col gap-3 border-b border-white/15 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Project screens">
                  {activeProject.screens.map((screen, sIdx) => {
                    const selected = sIdx === activeScreenIdx;
                    return (
                      <button
                        key={screen.label}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setProjectScreen(activeProject.id, sIdx)}
                        className={`border px-3 py-1.5 text-[12px] font-medium tracking-[-0.01em] transition-colors cursor-pointer ${
                          selected
                            ? 'border-emerald-400/70 bg-emerald-400/10 text-emerald-300'
                            : 'border-white/15 bg-transparent text-white/60 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        {screen.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 text-[12px] text-white/50">
                  <button
                    type="button"
                    aria-label="Previous screen"
                    onClick={() =>
                      setProjectScreen(
                        activeProject.id,
                        (activeScreenIdx - 1 + activeProject.screens.length) %
                          activeProject.screens.length,
                      )
                    }
                    className="border border-white/15 px-2.5 py-1 hover:border-white/50 hover:text-white transition-colors cursor-pointer"
                  >
                    ←
                  </button>
                  <span>
                    0{activeScreenIdx + 1} / 0{activeProject.screens.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next screen"
                    onClick={() =>
                      setProjectScreen(
                        activeProject.id,
                        (activeScreenIdx + 1) % activeProject.screens.length,
                      )
                    }
                    className="border border-white/15 px-2.5 py-1 hover:border-white/50 hover:text-white transition-colors cursor-pointer"
                  >
                    →
                  </button>
                </div>
              </div>

              <p className="text-[13px] text-white/65">{activeScreen.caption}</p>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Stacked Cards (< lg) */}
        <div className="mt-8 flex flex-col divide-y divide-white/15 border-y border-white/15 lg:hidden">
          {PROJECTS.map((project) => (
            <MobileProjectCard
              key={project.id}
              project={project}
              screenIdx={screenIndices[project.id] ?? 0}
              onSelectScreen={(idx) => setProjectScreen(project.id, idx)}
              onExpand={(screen) =>
                setLightbox({
                  projectTitle: project.title,
                  ...screen,
                })
              }
            />
          ))}
        </div>
      </div>

      {/* Clean Lightbox Modal for Full-Resolution Inspection */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${lightbox.projectTitle} — ${lightbox.label}`}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl border border-white/20 bg-[#0A0A0A]"
          >
            <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 text-[13px]">
              <span className="font-medium text-white">
                {lightbox.projectTitle} — {lightbox.label}
              </span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="border border-white/20 px-2.5 py-1 text-[12px] text-white/80 hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                Close [Esc]
              </button>
            </div>
            <div className="aspect-[16/10] w-full bg-[#111111]">
              <img
                src={lightbox.src}
                alt={`${lightbox.projectTitle} — ${lightbox.label}`}
                className="h-full w-full object-contain"
              />
            </div>
            <p className="border-t border-white/15 px-4 py-3 text-[13px] text-white/65">
              {lightbox.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function MobileProjectCard({
  project,
  screenIdx,
  onSelectScreen,
  onExpand,
}: {
  project: ProjectItem;
  screenIdx: number;
  onSelectScreen: (idx: number) => void;
  onExpand: (screen: ProjectItem['screens'][number]) => void;
}) {
  const current = project.screens[screenIdx] ?? project.screens[0];

  return (
    <article className="py-8 flex flex-col gap-5">
      <div className="flex items-baseline justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
          <span className="text-[12px] font-medium tracking-[0.06em] text-white/50">
            {project.index}
          </span>
          <h3 className="text-[22px] font-medium tracking-[-0.02em] text-white">
            {project.title}
          </h3>
        </div>
        <span className="text-[12px] text-white/45">{project.year}</span>
      </div>

      <p className="text-[13px] text-white/60 -mt-3">{project.category}</p>

      <div className="aspect-[16/10] w-full overflow-hidden border border-white/15 bg-[#141414]">
        <img
          src={current.src}
          alt={`${project.title} — ${current.label}`}
          onClick={() => onExpand(current)}
          className="h-full w-full object-cover cursor-zoom-in"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {project.screens.map((screen, idx) => (
          <button
            key={screen.label}
            type="button"
            onClick={() => onSelectScreen(idx)}
            className={`border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              idx === screenIdx
                ? 'border-emerald-400/70 bg-emerald-400/10 text-emerald-300'
                : 'border-white/15 text-white/60'
            }`}
          >
            {screen.label}
          </button>
        ))}
      </div>

      <p className="text-[14px] leading-[1.5] text-white/85">{project.summary}</p>

      <ul className="flex flex-col gap-1.5 border-l border-emerald-400/40 pl-3 text-[12px] leading-snug text-white/70">
        {project.highlights.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-1.5">
        {project.stack.map((tech) => (
          <span
            key={tech}
            className="border border-white/15 bg-white/[0.03] px-2 py-0.5 text-[11px] text-white/75"
          >
            {tech}
          </span>
        ))}
      </div>

      <div>
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-stretch border border-white bg-white text-black text-[13px] font-medium"
        >
          <span className="flex items-center px-3.5 py-2">Live Demo</span>
          <span
            aria-hidden="true"
            className="flex w-8 items-center justify-center border-l border-white bg-black text-white"
          >
            ↗
          </span>
        </a>
      </div>
    </article>
  );
}
