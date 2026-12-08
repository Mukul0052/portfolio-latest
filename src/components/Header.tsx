import type { MouseEvent } from 'react';

interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

interface HeaderProps {
  isLightBg?: boolean;
  isScrolled?: boolean;
  onNavigate?: (href: string) => void;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Resume', href: '/Mukul-Bhardwaj-CV.pdf', external: true },
];

function RollerText({ text }: { text: string }) {
  return (
    <span className="roller">
      <span className="roller-track">
        <span className="roller-copy">{text}</span>
        <span className="roller-copy" aria-hidden="true">
          {text}
        </span>
      </span>
    </span>
  );
}

export function Header({ isLightBg = false, isScrolled = false, onNavigate }: HeaderProps) {
  const handleInternalLink = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(href);
  };

  const backdropClass = !isScrolled
    ? 'bg-transparent'
    : isLightBg
      ? 'bg-gradient-to-b from-[#FAFAFA] from-78% to-transparent pb-6'
      : 'bg-gradient-to-b from-[#0A0A0A] from-78% to-transparent pb-6';

  return (
    <header className={`fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-8 sm:py-6 pointer-events-none ${backdropClass}`}>
      <div className="flex items-center justify-between gap-3">
        {/* Left brand mark */}
        <a
          href="#top"
          onClick={(e) => handleInternalLink(e, '#top')}
          className={`pointer-events-auto text-lg sm:text-2xl font-bold tracking-[-0.04em] leading-none hover:opacity-80 transition-opacity ${
            isLightBg ? 'text-[#0A0A0A]' : 'text-white'
          }`}
        >
          MB
        </a>

        {/* Centered horizontal navigation links */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto flex items-center gap-3.5 sm:gap-8 md:gap-12 lg:gap-16 text-[13px] sm:text-[16px] font-medium leading-none tracking-[-0.015em]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              onClick={!item.external ? (e) => handleInternalLink(e, item.href) : undefined}
              className={`group py-1 focus-visible:outline-1 focus-visible:outline-offset-2 ${
                isLightBg
                  ? 'text-[#0A0A0A]/90 hover:text-[#0A0A0A] focus-visible:outline-[#0A0A0A]'
                  : 'text-white/95 hover:text-white focus-visible:outline-white'
              }`}
            >
              <RollerText text={item.label} />
            </a>
          ))}
        </nav>

        {/* Top-right split CTA matching crz.studio; flips cleanly between dark & light sections */}
        <a
          href="#contact"
          onClick={(e) => handleInternalLink(e, '#contact')}
          aria-label="Scroll to contact section"
          className={`pointer-events-auto group inline-flex items-stretch border text-[12px] sm:text-[15px] font-medium tracking-[-0.01em] transition-colors focus-visible:outline-1 focus-visible:outline-offset-4 ${
            isLightBg
              ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white hover:bg-white hover:text-[#0A0A0A] focus-visible:outline-[#0A0A0A]'
              : 'border-white bg-white text-black hover:bg-black hover:text-white focus-visible:outline-white'
          }`}
        >
          <span className="flex items-center px-2.5 py-1.5 sm:px-5 sm:py-2.5 whitespace-nowrap">
            <RollerText text="Get in touch" />
          </span>
          <span
            aria-hidden="true"
            className={`flex w-7 sm:w-11 items-center justify-center border-l transition-colors ${
              isLightBg
                ? 'border-[#0A0A0A] bg-white text-[#0A0A0A] group-hover:bg-[#0A0A0A] group-hover:text-white'
                : 'border-white bg-black text-white group-hover:bg-white group-hover:text-black'
            }`}
          >
            →
          </span>
        </a>
      </div>
    </header>
  );
}
