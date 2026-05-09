/**
 * Browser-native Web Speech API wrapper.
 * Zero cost, no API keys. Falls back gracefully when SpeechSynthesis is unavailable.
 *
 * Voice picking is biased toward warm, natural female voices because Aria, the
 * AI concierge, is intentionally a soft / friendly persona.  We rank candidates
 * by a hand-tuned preference list of high-quality voices that ship with macOS,
 * iOS, Windows 10/11 (Edge) and Chrome OS so the user gets the best pick that
 * is locally installed.
 */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface SpeakOptions {
  text: string;
  voiceHint?: 'female' | 'male';
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  onBoundary?: (ev: SpeechSynthesisEvent) => void;
  onEnd?: () => void;
}

let cachedVoices: SpeechSynthesisVoice[] = [];

function ensureVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  if (cachedVoices.length > 0) return cachedVoices;
  cachedVoices = window.speechSynthesis.getVoices();
  if (cachedVoices.length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      cachedVoices = window.speechSynthesis.getVoices();
    };
  }
  return cachedVoices;
}

/**
 * Hand-curated ranking of warm / sweet female voices. Earlier entries win.
 * Patterns are matched case-insensitively against `voice.name`.
 */
const PREFERRED_FEMALE: RegExp[] = [
  /microsoft.*aria/i,
  /microsoft.*jenny/i,
  /microsoft.*sara/i,
  /microsoft.*libby/i,
  /microsoft.*natasha/i,
  /google.*english.*female/i,
  /google.*uk.*english.*female/i,
  /^samantha$/i,
  /samantha.*enhanced/i,
  /^karen$/i,
  /^moira$/i,
  /^tessa$/i,
  /^fiona$/i,
  /^victoria$/i,
  /^serena$/i,
  /^allison$/i,
  /^ava$/i,
  /^susan$/i,
  /^shelley$/i,
  /^kate$/i,
  /female/i,
];

const PREFERRED_MALE: RegExp[] = [
  /microsoft.*guy/i,
  /microsoft.*davis/i,
  /^daniel$/i,
  /^alex$/i,
  /^oliver$/i,
  /^arthur$/i,
  /^fred$/i,
  /male/i,
];

/**
 * Score a voice for "natural / sweet" quality.
 *  - "premium" / "enhanced" voices are noticeably better
 *  - "novelty" voices (Albert, Jester, Whisper…) are downgraded.
 */
function naturalnessScore(v: SpeechSynthesisVoice): number {
  let s = 0;
  if (/enhanced|premium|natural|neural|online/i.test(v.name)) s += 6;
  if (/novelty|cellos|hysterical|whisper|trinoids|zarvox|albert|bahh|deranged|bad news|good news|jester|organ/i.test(v.name)) s -= 8;
  return s;
}

function pickVoice(hint?: 'female' | 'male', lang = 'en-SG'): SpeechSynthesisVoice | null {
  const voices = ensureVoices();
  if (voices.length === 0) return null;

  const langPrefix = (lang.split('-')[0] ?? 'en').toLowerCase();
  const sameLang = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  // We prefer voices whose lang matches; if none we widen to all English voices,
  // and finally to any voice at all.
  const englishOnly = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = sameLang.length > 0 ? sameLang : englishOnly.length > 0 ? englishOnly : voices;

  const patterns = hint === 'male' ? PREFERRED_MALE : PREFERRED_FEMALE;
  for (const re of patterns) {
    const matches = pool.filter((v) => re.test(v.name));
    if (matches.length === 0) continue;
    matches.sort((a, b) => naturalnessScore(b) - naturalnessScore(a));
    return matches[0]!;
  }
  // Last resort: the highest-quality voice in the pool.
  return [...pool].sort((a, b) => naturalnessScore(b) - naturalnessScore(a))[0] ?? voices[0]!;
}

export function speak(opts: SpeakOptions): Promise<void> {
  return new Promise((resolve) => {
    if (!isSpeechSupported()) {
      opts.onEnd?.();
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(opts.text);
    const v = pickVoice(opts.voiceHint ?? 'female', opts.lang ?? 'en-GB');
    if (v) u.voice = v;
    // Defaults tuned for "warm / sweet": slightly slower, slightly higher pitch.
    u.rate = opts.rate ?? 0.95;
    u.pitch = opts.pitch ?? 1.15;
    u.volume = opts.volume ?? 1;
    u.onboundary = (ev: SpeechSynthesisEvent) => opts.onBoundary?.(ev);
    u.onend = () => {
      opts.onEnd?.();
      resolve();
    };
    u.onerror = () => {
      opts.onEnd?.();
      resolve();
    };
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}

/**
 * For diagnostics / a settings panel: lists voice names with metadata.
 */
export function listVoiceNames(): Array<{ name: string; lang: string; localService: boolean }> {
  return ensureVoices().map((v) => ({ name: v.name, lang: v.lang, localService: v.localService }));
}
