import {useState} from 'react';
import {ChevronDown} from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'apk-choice',
    question: 'Which APK should I download?',
    answer:
      'Pick arm64-v8a for almost every modern Android phone. If you run an older 32-bit device or are unsure about your CPU architecture, pick the universal APK from GitHub Releases instead. Android 8.0 or newer is required.',
  },
  {
    id: 'no-bundled-media',
    question: 'Does Yakusoku include anime, manga, or extensions?',
    answer:
      'No. Yakusoku is a client app only and bundles zero media, sources, or pre-installed extension repositories. It supports standard repo.json, index.min.json, and direct Protobuf Index V2 (index.pb and index.pb.gz) feeds that you choose to add yourself.',
  },
  {
    id: 'differences-aniyomi',
    question: 'How is Yakusoku different from stock Aniyomi?',
    answer:
      'Yakusoku adds the on-device YTIE recommendation engine across anime and manga, unified navigation and history, encrypted local profiles, silent hourly background library updates, and 6 Dark and Light surface options. It uses package ID app.yakusoku, so it installs cleanly side by side.',
  },
  {
    id: 'encrypted-profiles',
    question: 'How do encrypted local profiles work?',
    answer:
      'You can export your library, settings, and learned YTIE profile to a single password-protected .txt file encrypted with AES-256-GCM and PBKDF2-SHA256 at 310,000 iterations. There are no cloud accounts or recovery servers, so keep your password safe. Standard .tachibk backups remain supported.',
  },
  {
    id: 'offline-downloads',
    question: 'Does Yakusoku support offline downloads?',
    answer:
      'No. Offline downloads are intentionally removed to keep storage handling, background services, and overall app complexity lean. Yakusoku focuses on online streaming, reading, local profiles, and on-device discovery.',
  },
];

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string>('apk-choice');

  return (
    <div id="faq" className="mt-12 max-w-4xl lg:mt-14">
      <h2 className="poster-heading">Questions before you install.</h2>

      <div
        className="mt-6 divide-y border-b border-t"
        style={{borderColor: 'var(--hairline)'}}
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
                  className="flex min-h-[52px] w-full items-center justify-between gap-4 py-3 text-left text-[length:var(--text-body)] font-bold transition-colors duration-150 hover:text-[#8F6B24]"
                  style={{color: 'var(--text-primary)'}}
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 transition-transform duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      color: isOpen ? '#8F6B24' : 'var(--text-muted)',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                    aria-hidden="true"
                  />
                </button>
              </h3>

              <div id={`faq-panel-${item.id}`} hidden={!isOpen} className="pb-5">
                <p
                  className="max-w-[65ch] text-[length:var(--text-body)] leading-relaxed"
                  style={{color: 'var(--text-muted)'}}
                >
                  {item.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
