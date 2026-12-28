import {useEffect, useRef, useState} from 'react';
import {Check, ChevronDown, Copy} from 'lucide-react';
import {REPO_URL} from '../data/assets';
import {ScrollReveal3D} from './ScrollReveal3D';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  extra?: 'obtainium';
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'apk-choice',
    question: 'Which APK should I download?',
    answer:
      'Pick the arm64-v8a build for almost every modern Android phone. If you use an older device or are not sure which architecture your phone runs, download the universal APK from the releases page instead.',
  },
  {
    id: 'play-protect',
    question: 'Why does Google Play Protect show an "unknown app" prompt?',
    answer:
      'Yakusoku is distributed directly from GitHub Releases rather than the Google Play Store, so Play Protect shows its standard prompt for sideloaded APKs. Tap Scan app to let Play Protect verify the signed release package before installing.',
  },
  {
    id: 'ytie',
    question: 'How does YTIE personalize recommendations without an account?',
    answer:
      'YTIE is Yakusoku’s custom-built, Kotlin-authoritative taste engine that runs entirely on your device across both Anime and Manga. It supports cross-media taste transfer between what you watch and read, shows transparent reasons why each title is recommended, and never sends data to a server or stores search-query text by default.',
  },
  {
    id: 'updates',
    question: 'How do updates work?',
    answer:
      'Yakusoku includes a built-in in-app updater that checks GitHub Releases directly and selects the matching APK ABI for your device. If you prefer managing sideloaded apps externally, you can also track updates with Obtainium using the repository URL below.',
    extra: 'obtainium',
  },
  {
    id: 'downloads-sources',
    question: 'Does Yakusoku support offline downloads or include media sources?',
    answer:
      'No. Offline downloads are intentionally removed to keep the app lean, and Yakusoku bundles zero media content or extensions. It is compatible with standard Aniyomi extension repositories that you choose to add yourself.',
  },
];

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string>('apk-choice');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyRepoUrl() {
    let copied = false;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(REPO_URL);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = REPO_URL;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      try {
        textarea.focus();
        textarea.select();
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      } finally {
        document.body.removeChild(textarea);
      }
    }

    setCopiedUrl(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedUrl(false);
      copyTimerRef.current = null;
    }, 2000);
  }

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative mx-auto max-w-4xl px-5 py-20 sm:px-6 lg:py-24"
    >
      <ScrollReveal3D>
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium" style={{color: 'var(--accent)'}}>
            Install Guide &amp; FAQ
          </p>
          <h2
            id="faq-heading"
            className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-[#F5F4F0] text-balance"
          >
            Common questions before you install.
          </h2>
        </div>
      </ScrollReveal3D>

      <ScrollReveal3D delay={80}>
        <div
          className="divide-y divide-white/[0.08] rounded-[24px] border backdrop-blur-xl transition-colors duration-300"
          style={{
            backgroundColor: 'rgba(var(--card-rgb), 0.8)',
            borderColor: 'var(--hairline)',
          }}
        >
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    className="flex min-h-[64px] w-full items-center justify-between gap-4 px-6 py-5 text-left text-[15px] font-medium text-[#F5F4F0] transition-colors hover:bg-white/[0.025]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'text-[#9CA3AF]'
                      }`}
                      style={isOpen ? {color: 'var(--accent)'} : undefined}
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                <div
                  id={`faq-panel-${item.id}`}
                  hidden={!isOpen}
                  className="px-6 pb-6"
                >
                  <p className="max-w-2xl text-[15px] leading-relaxed text-[#B0B7C3]">
                    {item.answer}
                  </p>

                  {item.extra === 'obtainium' && (
                    <div
                      className="mt-4 flex flex-col gap-2.5 rounded-2xl border p-3 sm:flex-row sm:items-center sm:justify-between"
                      style={{
                        backgroundColor: 'rgba(var(--bg-rgb), 0.78)',
                        borderColor: 'var(--hairline)',
                      }}
                    >
                      <code className="truncate font-mono text-xs text-[#F5F4F0]">
                        {REPO_URL}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyRepoUrl}
                        aria-live="polite"
                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-xs font-medium transition-colors duration-200 hover:bg-white/[0.08]"
                        style={
                          copiedUrl
                            ? {
                                backgroundColor: 'rgba(var(--accent-rgb), 0.18)',
                                borderColor: 'var(--accent)',
                                color: 'var(--accent)',
                              }
                            : {
                                backgroundColor: 'var(--elevated)',
                                borderColor: 'rgba(255, 255, 255, 0.08)',
                                color: '#F5F4F0',
                              }
                        }
                      >
                        {copiedUrl ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#B0B7C3]" aria-hidden="true" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollReveal3D>
    </section>
  );
}
