import { useEffect, useRef, useState } from 'react';
import { isSpeechSupported, speak, stopSpeaking } from './speech.js';

export interface DialogStep {
  speaker: 'avatar' | 'user';
  text: string;
}
export type DialogScript = DialogStep[];

export interface AvatarChatProps {
  script: DialogScript;
  autoplay?: boolean;
  voiceHint?: 'female' | 'male';
  size?: number;
  accent?: string;
  /** Override the default soft pitch — handy for variant emotions. */
  pitch?: number;
  /** Override default speaking rate. */
  rate?: number;
  onComplete?: () => void;
}

/**
 * Stylised 3D-character SVG avatar inspired by a charcoal-bun-with-glasses look:
 *  - Messy top bun (radial-gradient charcoal hair) with hair-tie wrap + stray wisps
 *  - Side-swept fringe + two front locks framing the cheeks
 *  - Hair flowing past shoulders with subtle highlights
 *  - Soft peach skin with cheek blush and a small smile
 *  - Big round black-rim glasses with light reflections
 *  - Large expressive eyes with multiple highlights (blink loop)
 *  - Cream knitted turtleneck collar at the base
 *  - Idle "breathing" + halo pulse + speaking glow
 *
 * Mouth amplitude is driven by an oscillator while the Web Speech API
 * synthesizer is talking. Voice selection is biased toward warm female voices
 * (see speech.ts).
 */
export function AvatarChat(props: AvatarChatProps) {
  const {
    script,
    autoplay = true,
    voiceHint = 'female',
    size = 240,
    accent = '#7C5CFF',
    pitch,
    rate,
  } = props;
  const [stepIndex, setStepIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [mouth, setMouth] = useState(0.06);
  const [blink, setBlink] = useState(false);
  const [muted, setMuted] = useState(!isSpeechSupported());
  const cancelRef = useRef<() => void>(() => {});

  // Mouth oscillator while speaking
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (speaking) {
      interval = setInterval(() => {
        setMouth(0.18 + Math.random() * 0.62);
      }, 95);
    } else {
      setMouth(0.06);
    }
    return () => interval && clearInterval(interval);
  }, [speaking]);

  // Idle blink loop
  useEffect(() => {
    let mounted = true;
    const loop = async () => {
      while (mounted) {
        await new Promise((r) => setTimeout(r, 2400 + Math.random() * 2600));
        if (!mounted) return;
        setBlink(true);
        await new Promise((r) => setTimeout(r, 130));
        if (!mounted) return;
        setBlink(false);
      }
    };
    loop();
    return () => {
      mounted = false;
    };
  }, []);

  // Drive script
  useEffect(() => {
    if (!autoplay) return;
    setStepIndex(0);
    let cancelled = false;
    cancelRef.current = () => {
      cancelled = true;
      stopSpeaking();
    };
    (async () => {
      for (let i = 0; i < script.length; i++) {
        if (cancelled) return;
        setStepIndex(i);
        const step = script[i]!;
        if (step.speaker !== 'avatar') continue;
        if (muted) {
          setSpeaking(true);
          await new Promise((r) => setTimeout(r, Math.max(1500, step.text.length * 35)));
          setSpeaking(false);
        } else {
          setSpeaking(true);
          await speak({ text: step.text, voiceHint, pitch, rate });
          setSpeaking(false);
        }
      }
      if (!cancelled) props.onComplete?.();
    })();
    return () => cancelRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [script, autoplay, muted, voiceHint, pitch, rate]);

  const current = script[stepIndex];

  // Mouth dynamics
  const mouthOpen = 1 + mouth * 7;            // px vertical opening
  const mouthWidthExtra = mouth * 3;          // small widening when louder
  const eyeOpen = blink ? 0.05 : 1;           // 0..1 multiplier on eye height

  const svgHeight = (size * 260) / 240;       // viewBox is 240×260 (portrait)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div
        style={{
          width: size,
          height: svgHeight,
          display: 'grid',
          placeItems: 'center',
          animation: 'aria-breath 4.6s ease-in-out infinite',
        }}
      >
        <style>{`
          @keyframes aria-breath {
            0%, 100% { transform: translateY(0) scale(1); }
            50%      { transform: translateY(-2px) scale(1.012); }
          }
          @keyframes aria-halo {
            0%, 100% { opacity: .55; }
            50%      { opacity: .9; }
          }
        `}</style>
        <svg
          width={size}
          height={svgHeight}
          viewBox="0 0 240 260"
          style={{
            filter: speaking
              ? `drop-shadow(0 6px 22px ${accent}80)`
              : `drop-shadow(0 4px 14px ${accent}33)`,
            transition: 'filter .25s',
            overflow: 'visible',
          }}
        >
          <defs>
            {/* Halo aura */}
            <radialGradient id="halo" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
              <stop offset="55%" stopColor={accent} stopOpacity="0.12" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            {/* Skin (peachy) */}
            <radialGradient id="skin" cx="40%" cy="35%" r="75%">
              <stop offset="0%" stopColor="#FFF1E2" />
              <stop offset="55%" stopColor="#FFD9C0" />
              <stop offset="100%" stopColor="#E9B294" />
            </radialGradient>
            {/* Skin shading on the right cheek/jaw */}
            <linearGradient id="faceShade" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#C99078" stopOpacity="0" />
              <stop offset="100%" stopColor="#C99078" stopOpacity="0.45" />
            </linearGradient>
            {/* Charcoal hair */}
            <radialGradient id="hair" cx="40%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#8A8590" />
              <stop offset="35%" stopColor="#5A5560" />
              <stop offset="70%" stopColor="#332E3A" />
              <stop offset="100%" stopColor="#1B1822" />
            </radialGradient>
            {/* Bun highlight (catches light) */}
            <radialGradient id="bunHi" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#C7C2CD" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#7F7A88" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#7F7A88" stopOpacity="0" />
            </radialGradient>
            {/* Lip pink */}
            <linearGradient id="lipPink" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#F2A4A4" />
              <stop offset="100%" stopColor="#D67A85" />
            </linearGradient>
            {/* Blush */}
            <radialGradient id="blush" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF95A8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FF95A8" stopOpacity="0" />
            </radialGradient>
            {/* Iris */}
            <radialGradient id="iris" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#3a2c4a" />
              <stop offset="55%" stopColor="#1a1226" />
              <stop offset="100%" stopColor="#0a0612" />
            </radialGradient>
            {/* Glass tint */}
            <radialGradient id="lensTint" cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
              <stop offset="60%" stopColor="#ffffff" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            {/* Sweater knit */}
            <linearGradient id="sweater" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#F1E6D3" />
              <stop offset="100%" stopColor="#D4C5AA" />
            </linearGradient>
          </defs>

          {/* Halo */}
          <circle
            cx="120"
            cy="135"
            r="118"
            fill="url(#halo)"
            style={{ animation: speaking ? 'aria-halo 1.8s ease-in-out infinite' : 'none' }}
          />

          {/* ------- Back hair (behind everything) ------- */}
          <path
            d="M62 132
               Q50 100 78 76
               Q62 110 58 142
               Q56 178 70 218
               L60 252
               Q42 200 50 156
               Q52 138 62 132 Z"
            fill="url(#hair)"
          />
          <path
            d="M178 132
               Q190 100 162 76
               Q178 110 182 142
               Q184 178 170 218
               L180 252
               Q198 200 190 156
               Q188 138 178 132 Z"
            fill="url(#hair)"
          />

          {/* ------- Sweater turtleneck ------- */}
          <path
            d="M30 260
               L30 244
               Q60 222 120 220
               Q180 222 210 244
               L210 260 Z"
            fill="url(#sweater)"
          />
          {/* Knit ribbing hint */}
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={`knit-${i}`}
              x1={36 + i * 12}
              y1={244}
              x2={36 + i * 12}
              y2={260}
              stroke="#B9AB8E"
              strokeWidth="0.6"
              opacity="0.55"
            />
          ))}
          {/* Collar shadow */}
          <path
            d="M70 232 Q120 224 170 232 Q120 240 70 232 Z"
            fill="#B9AB8E"
            opacity="0.45"
          />

          {/* ------- Neck ------- */}
          <path
            d="M100 210 Q120 226 140 210 L144 232 L96 232 Z"
            fill="url(#skin)"
          />
          <path
            d="M100 210 Q120 220 140 210 L142 218 Q120 226 98 218 Z"
            fill="#C99078"
            opacity="0.35"
          />

          {/* ------- Face oval ------- */}
          <path
            d="M70 138
               Q70 92 120 84
               Q170 92 170 138
               Q170 192 142 212
               Q120 224 98 212
               Q70 192 70 138 Z"
            fill="url(#skin)"
          />
          {/* Right-side shading */}
          <path
            d="M120 84
               Q170 92 170 138
               Q170 192 142 212
               L120 218 Z"
            fill="url(#faceShade)"
            opacity="0.55"
          />

          {/* ------- Front fringe (covers forehead, side-swept) ------- */}
          <path
            d="M68 122
               Q70 76 120 70
               Q175 76 178 124
               Q172 110 158 104
               Q140 100 124 118
               Q116 104 96 102
               Q78 104 68 122 Z"
            fill="url(#hair)"
          />
          {/* Fringe lighter strands */}
          <path
            d="M82 100 Q120 84 158 100 L156 108 Q120 92 84 108 Z"
            fill="#7F7A88"
            opacity="0.35"
          />
          <path
            d="M88 110 Q120 96 152 110"
            stroke="#A09BAA"
            strokeWidth="1.2"
            opacity="0.5"
            fill="none"
          />

          {/* ------- Bun (top of head) ------- */}
          <g transform="rotate(-7 120 50)">
            {/* Main bun mass */}
            <ellipse cx="120" cy="50" rx="44" ry="34" fill="url(#hair)" />
            {/* Twist 1 */}
            <ellipse cx="106" cy="40" rx="22" ry="14" fill="#3F3A45" opacity="0.85" />
            {/* Twist 2 */}
            <ellipse cx="132" cy="46" rx="18" ry="11" fill="#2A2530" opacity="0.85" />
            {/* Bun highlight */}
            <ellipse cx="106" cy="38" rx="20" ry="11" fill="url(#bunHi)" />
            {/* Bun shine streak */}
            <path
              d="M92 36 Q110 28 132 32"
              stroke="#C7C2CD"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.55"
              fill="none"
            />
          </g>
          {/* Bun base (hair-tie wrap) */}
          <ellipse cx="120" cy="80" rx="30" ry="9" fill="#1B1822" />
          <path
            d="M94 80 Q120 86 146 80"
            stroke="#3F3A45"
            strokeWidth="1.2"
            opacity="0.7"
            fill="none"
          />
          {/* Stray strand from top */}
          <path
            d="M140 18 Q150 6 156 12"
            stroke="#3F3A45"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M96 22 Q86 14 80 20"
            stroke="#3F3A45"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />

          {/* ------- Side / cheek hair locks ------- */}
          {/* Outer locks flowing past shoulder */}
          <path
            d="M70 132
               Q56 168 64 210
               Q60 184 66 158
               Q66 144 70 134 Z"
            fill="url(#hair)"
          />
          <path
            d="M170 132
               Q184 168 176 210
               Q180 184 174 158
               Q174 144 170 134 Z"
            fill="url(#hair)"
          />
          {/* Front locks framing the cheeks (signature of the reference) */}
          <path
            d="M76 138
               Q66 178 86 208
               Q82 188 84 170
               Q84 152 80 140 Z"
            fill="url(#hair)"
          />
          <path
            d="M164 138
               Q174 178 154 208
               Q158 188 156 170
               Q156 152 160 140 Z"
            fill="url(#hair)"
          />
          {/* Lock highlights */}
          <path
            d="M78 146 Q72 178 82 200"
            stroke="#7F7A88"
            strokeWidth="1.1"
            opacity="0.45"
            fill="none"
          />
          <path
            d="M162 146 Q168 178 158 200"
            stroke="#7F7A88"
            strokeWidth="1.1"
            opacity="0.45"
            fill="none"
          />

          {/* ------- Eyebrows (above glasses) ------- */}
          <path
            d="M80 124 Q98 116 112 122"
            stroke="#26222e"
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M128 122 Q142 116 160 124"
            stroke="#26222e"
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />

          {/* ------- Eyes (large, expressive) ------- */}
          {/* Eye whites */}
          <ellipse cx="96" cy="148" rx="11" ry={11 * eyeOpen} fill="#fff" />
          <ellipse cx="144" cy="148" rx="11" ry={11 * eyeOpen} fill="#fff" />
          {/* Iris */}
          <circle cx="96" cy="150" r={9 * eyeOpen} fill="url(#iris)" />
          <circle cx="144" cy="150" r={9 * eyeOpen} fill="url(#iris)" />
          {/* Pupils */}
          <circle cx="96" cy="150" r={4 * eyeOpen} fill="#0a0612" />
          <circle cx="144" cy="150" r={4 * eyeOpen} fill="#0a0612" />
          {/* Big highlights (top-left of each iris) */}
          <ellipse cx="92.5" cy="146" rx={3.6 * eyeOpen} ry={4.2 * eyeOpen} fill="#fff" />
          <ellipse cx="140.5" cy="146" rx={3.6 * eyeOpen} ry={4.2 * eyeOpen} fill="#fff" />
          {/* Small secondary highlights */}
          <circle cx="100" cy="153" r={1.4 * eyeOpen} fill="#fff" opacity="0.85" />
          <circle cx="148" cy="153" r={1.4 * eyeOpen} fill="#fff" opacity="0.85" />
          {/* Lower eye shine */}
          <ellipse cx="96" cy="155.5" rx={5 * eyeOpen} ry={1 * eyeOpen} fill="#fff" opacity="0.35" />
          <ellipse cx="144" cy="155.5" rx={5 * eyeOpen} ry={1 * eyeOpen} fill="#fff" opacity="0.35" />
          {/* Upper-lid lash line */}
          <path
            d={`M85 ${139 - 0.5} Q96 ${137 - 0.5} 107 ${139 - 0.5}`}
            stroke="#1f1a26"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity={eyeOpen}
            fill="none"
          />
          <path
            d={`M133 ${139 - 0.5} Q144 ${137 - 0.5} 155 ${139 - 0.5}`}
            stroke="#1f1a26"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity={eyeOpen}
            fill="none"
          />

          {/* ------- Glasses frames (over eyes) ------- */}
          {/* Left lens */}
          <circle
            cx="96"
            cy="150"
            r="22"
            fill="url(#lensTint)"
            stroke="#1c1820"
            strokeWidth="2.6"
          />
          {/* Right lens */}
          <circle
            cx="144"
            cy="150"
            r="22"
            fill="url(#lensTint)"
            stroke="#1c1820"
            strokeWidth="2.6"
          />
          {/* Bridge */}
          <path
            d="M118 150 Q120 146 122 150"
            stroke="#1c1820"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
          />
          {/* Temple stems (small visible bit) */}
          <path
            d="M74 150 L66 152"
            stroke="#1c1820"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M166 150 L174 152"
            stroke="#1c1820"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Glass shine reflections */}
          <path
            d="M83 138 Q91 132 100 136"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
            fill="none"
          />
          <path
            d="M131 138 Q139 132 148 136"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
            fill="none"
          />

          {/* ------- Cheek blush ------- */}
          <ellipse cx="86" cy="180" rx="13" ry="7" fill="url(#blush)" />
          <ellipse cx="154" cy="180" rx="13" ry="7" fill="url(#blush)" />

          {/* ------- Nose ------- */}
          <path
            d="M118 168 Q116 180 120 184 Q124 184 126 182"
            stroke="#C28D72"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
            fill="none"
          />
          <ellipse cx="120" cy="186" rx="1.6" ry="0.9" fill="#A06A55" opacity="0.6" />

          {/* ------- Mouth (small smile + speaking opening) ------- */}
          {/* Upper lip */}
          <path
            d={`M${108 - mouthWidthExtra / 2} 196
                Q114 192 120 194
                Q126 192 ${132 + mouthWidthExtra / 2} 196
                Q126 198 120 197
                Q114 198 ${108 - mouthWidthExtra / 2} 196 Z`}
            fill="url(#lipPink)"
          />
          {/* Mouth opening */}
          <ellipse
            cx="120"
            cy={198 + mouthOpen / 2}
            rx={6.5 + mouthWidthExtra / 2}
            ry={mouthOpen / 2}
            fill="#3a1322"
          />
          {/* Tooth highlight (only when not too open) */}
          <ellipse
            cx="120"
            cy={196 + mouthOpen / 4}
            rx={Math.max(0, 4.5 - mouthOpen / 3)}
            ry={Math.max(0, 1.2 - mouthOpen / 8)}
            fill="#fff"
            opacity={Math.max(0, 0.7 - mouthOpen / 10)}
          />
          {/* Lower lip */}
          <path
            d={`M${110 - mouthWidthExtra / 2} ${198 + mouthOpen}
                Q120 ${204 + mouthOpen} ${130 + mouthWidthExtra / 2} ${198 + mouthOpen}
                Q120 ${201 + mouthOpen / 2} ${110 - mouthWidthExtra / 2} ${198 + mouthOpen} Z`}
            fill="url(#lipPink)"
            opacity="0.95"
          />
          {/* Lip gloss highlight */}
          <path
            d={`M114 ${200 + mouthOpen} Q120 ${198 + mouthOpen} 126 ${200 + mouthOpen}`}
            stroke="#FFE3E5"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.7"
            fill="none"
          />

          {/* Subtle chin shadow */}
          <ellipse cx="120" cy="216" rx="14" ry="2.2" fill="#A06A55" opacity="0.18" />
        </svg>
      </div>

      <div
        style={{
          maxWidth: 360,
          minHeight: 64,
          padding: '10px 14px',
          background: `linear-gradient(135deg, ${accent}14, ${accent}08)`,
          border: `1px solid ${accent}33`,
          borderRadius: 14,
          fontSize: 14,
          lineHeight: 1.5,
          textAlign: 'center',
          color: '#1a1538',
          boxShadow: `0 4px 14px ${accent}1A`,
        }}
      >
        {current?.text ?? '\u2026'}
      </div>
      <div style={{ display: 'flex', gap: 8, fontSize: 12, opacity: 0.7 }}>
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          style={{
            background: 'transparent',
            border: '1px solid #ccc',
            borderRadius: 8,
            padding: '4px 10px',
            cursor: 'pointer',
          }}
        >
          {muted ? 'Unmute' : 'Mute'}
        </button>
        <span>
          {stepIndex + 1} / {script.length}
        </span>
      </div>
    </div>
  );
}
