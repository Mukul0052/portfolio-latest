import { useEffect, useState, type FormEvent } from 'react';

const EMAIL = 'mbmukul2007@gmail.com';
const INQUIRY_TYPES = ['SDE Internship', 'Full-Stack Role', 'Project Collab', 'Hello'] as const;

interface ContactSectionProps {
  onNavigate?: (href: string) => void;
}

function formatISTTime(): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());
}

export function ContactSection({ onNavigate }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState(() => formatISTTime());
  const [inquiryType, setInquiryType] = useState<(typeof INQUIRY_TYPES)[number]>('SDE Internship');
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatISTTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback selects via prompt-free mailto if clipboard permission is blocked
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedMsg = message.trim();
    const subject = `[Portfolio · ${inquiryType}] ${name.trim() || 'Recruiter Inquiry'}`;
    const bodyLines = [
      `Type: ${inquiryType}`,
      name.trim() ? `Name: ${name.trim()}` : null,
      senderEmail.trim() ? `Reply-to: ${senderEmail.trim()}` : null,
      '',
      trimmedMsg || 'Hi Mukul, reaching out regarding an opportunity.',
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    try {
      await navigator.clipboard.writeText(`To: ${EMAIL}\nSubject: ${subject}\n\n${bodyLines}`);
      setSubmitNotice('Message copied to clipboard & opened in your mail client.');
    } catch {
      setSubmitNotice('Opening your mail client with the pre-filled message.');
    }

    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines)}`;
  };

  return (
    <section
      id="contact"
      className="relative z-10 flex min-h-svh w-full flex-col justify-between bg-[#0A0A0A] text-white border-t border-white/15 px-5 pt-28 pb-12 sm:px-8 sm:pt-32 sm:pb-16"
    >
      <div className="mx-auto flex w-full flex-1 flex-col justify-between">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 pb-20 border-b border-white/15">
          {/* Left Sticky-Style Direct Contact Rail */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10">
            <div className="flex flex-col items-start gap-5">
              <span className="inline-block border-b border-white pb-0.5 text-[14px] sm:text-[15px] font-medium tracking-[-0.01em] text-white">
                Contact
              </span>

              <h2 className="text-[32px] sm:text-[44px] font-normal leading-[1.08] tracking-[-0.03em] text-white">
                Open to SDE internships &amp; full-stack roles.
              </h2>

              <p className="max-w-[400px] text-[15px] leading-[1.55] text-white/65">
                Reach out directly by email or compose a quick note—every message goes straight to
                my inbox.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="text-[11px] uppercase tracking-[0.06em] text-white/45">
                Direct Email
              </div>

              <div className="flex flex-wrap items-stretch gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="group inline-flex items-stretch border border-white bg-white text-black text-[13px] sm:text-[14px] font-medium tracking-[-0.01em] transition-colors hover:bg-black hover:text-white cursor-pointer"
                >
                  <span className="flex items-center px-3.5 py-2.5">{EMAIL}</span>
                  <span className="flex items-center justify-center border-l border-white bg-black px-3 text-[12px] text-white transition-colors group-hover:bg-white group-hover:text-black">
                    {copied ? 'Copied ✓' : 'Copy'}
                  </span>
                </button>

                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex items-center border border-white/25 px-3.5 py-2.5 text-[13px] font-medium text-white/85 hover:border-white hover:text-white transition-colors"
                >
                  Open Mail ↗
                </a>
              </div>

              <div className="pt-2 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-white/55">
                <span>+91 98184 54637</span>
                <span>New Delhi, India</span>
              </div>
            </div>
          </div>

          {/* Right Column: crz.studio-style Underline Input Composer */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <span className="text-[12px] uppercase tracking-[0.06em] text-white/50">
                Inquiry Type
              </span>
              <div className="flex flex-wrap gap-2">
                {INQUIRY_TYPES.map((type) => {
                  const selected = inquiryType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setInquiryType(type)}
                      className={`border px-3.5 py-2 text-[13px] font-medium tracking-[-0.01em] transition-colors cursor-pointer ${
                        selected
                          ? 'border-emerald-400/80 bg-emerald-400/10 text-emerald-300'
                          : 'border-white/20 text-white/65 hover:border-white/60 hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-[12px] uppercase tracking-[0.06em] text-white/50">
                  Your Name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Recruiter or Hiring Manager"
                  className="w-full border-b border-white/25 bg-transparent py-2.5 text-[15px] text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-[12px] uppercase tracking-[0.06em] text-white/50">
                  Email / Organization
                </span>
                <input
                  type="text"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full border-b border-white/25 bg-transparent py-2.5 text-[15px] text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors"
                />
              </label>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-[12px] uppercase tracking-[0.06em] text-white/50">
                Message
              </span>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Role details, interview timeline, or project note..."
                className="w-full resize-none border-b border-white/25 bg-transparent py-2.5 text-[15px] text-white placeholder:text-white/30 focus:border-white focus:outline-none transition-colors"
              />
            </label>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                className="group inline-flex items-stretch border border-white bg-white text-black text-[13px] sm:text-[14px] font-medium tracking-[-0.01em] transition-colors hover:bg-black hover:text-white cursor-pointer"
              >
                <span className="flex items-center px-5 py-2.5">Compose &amp; Copy Message</span>
                <span
                  aria-hidden="true"
                  className="flex w-10 items-center justify-center border-l border-white bg-black text-white transition-colors group-hover:bg-white group-hover:text-black"
                >
                  →
                </span>
              </button>

              {submitNotice && (
                <span className="text-[13px] text-emerald-400">{submitNotice}</span>
              )}
            </div>
          </form>
        </div>

        {/* 3-Column Swiss Directory Footer + Live IST Clock */}
        <footer className="pt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 text-[13px] text-white/60">
          <div className="flex flex-col gap-2.5">
            <span className="text-[11px] uppercase tracking-[0.06em] text-white/40">Menu</span>
            <div className="flex flex-col items-start gap-1.5">
              <a
                href="#top"
                onClick={(e) => {
                  if (!onNavigate) return;
                  e.preventDefault();
                  onNavigate('#top');
                }}
                className="hover:text-white transition-colors"
              >
                Hero
              </a>
              <a
                href="#about"
                onClick={(e) => {
                  if (!onNavigate) return;
                  e.preventDefault();
                  onNavigate('#about');
                }}
                className="hover:text-white transition-colors"
              >
                About
              </a>
              <a
                href="#projects"
                onClick={(e) => {
                  if (!onNavigate) return;
                  e.preventDefault();
                  onNavigate('#projects');
                }}
                className="hover:text-white transition-colors"
              >
                Projects
              </a>
              <a
                href="#credentials"
                onClick={(e) => {
                  if (!onNavigate) return;
                  e.preventDefault();
                  onNavigate('#credentials');
                }}
                className="hover:text-white transition-colors"
              >
                Experience &amp; Stack
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-[11px] uppercase tracking-[0.06em] text-white/40">Links</span>
            <div className="flex flex-col items-start gap-1.5">
              <a
                href="https://www.linkedin.com/in/mukul-bhardwaj-185406298"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn ↗
              </a>
              <a
                href="https://github.com/Mukul0052"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub ↗
              </a>
              <a
                href="/Mukul-Bhardwaj-CV.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Resume (PDF) ↗
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:items-end sm:text-right">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] uppercase tracking-[0.06em] text-white/40">
                Local Time · New Delhi
              </span>
              <span className="text-[15px] font-medium text-white tabular-nums">
                {istTime} IST
              </span>
            </div>
            <span className="text-[12px] text-white/40">© 2026 Mukul Bhardwaj</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
