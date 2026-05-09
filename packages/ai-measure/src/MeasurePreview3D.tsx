import { useEffect, useRef, useState } from 'react';

export interface MeasurePreview3DProps {
  photoDataUrl: string;
  /** Item bounding box in screen pixels (relative to the rendered photo). */
  itemBox: { x: number; y: number; w: number; h: number };
  /** The rendered photo's on-screen width (px) at the time the box was drawn. */
  photoRenderedWidth: number;
  /** The rendered photo's on-screen height (px) at the time the box was drawn. */
  photoRenderedHeight: number;
  widthCm: number;
  heightCm: number;
  depthCm: number;
  /** Pixels for the largest dimension of the rendered cube; default 220. */
  maxPx?: number;
  /** Speed of yaw rotation in deg/sec; default 22. */
  rotateSpeedDegPerSec?: number;
  accent?: string;
  /** Pause auto-rotate when the user hovers, default true. */
  pauseOnHover?: boolean;
}

/**
 * Pure-CSS 3D bounding-box visualiser.
 *
 *  - The cube is sized to the *real* cm ratio of the item so the user sees the
 *    proportions truthfully (220 px = the longest side, others scale).
 *  - Front + back faces sample the actual photo, cropped to the item's
 *    bounding box, so the cube looks like the item is "wrapped" in a translucent
 *    container.
 *  - The other four faces use a soft branded gradient + hairline grid to evoke
 *    a holographic scanner.
 *  - Edge labels show width / height / depth in centimetres.
 *
 * Zero new dependencies — uses CSS `transform-style: preserve-3d` and a
 * requestAnimationFrame yaw oscillator.
 */
export function MeasurePreview3D({
  photoDataUrl,
  itemBox,
  photoRenderedWidth,
  photoRenderedHeight,
  widthCm,
  heightCm,
  depthCm,
  maxPx = 220,
  rotateSpeedDegPerSec = 22,
  accent = '#7C5CFF',
  pauseOnHover = true,
}: MeasurePreview3DProps) {
  const [yaw, setYaw] = useState(-25);
  const [pitch] = useState(-12);
  const hoveredRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  // Scale the largest dim to maxPx, keeping ratios truthful.
  const longest = Math.max(widthCm, heightCm, depthCm, 1);
  const scale = maxPx / longest;
  const W = widthCm * scale;
  const H = heightCm * scale;
  const D = depthCm * scale;

  // Background-image trick: scale the full photo so that the item-box region
  // exactly fills the front face, then offset to crop.
  const bgScale = W / Math.max(itemBox.w, 1);
  const bgWidth = photoRenderedWidth * bgScale;
  const bgHeight = photoRenderedHeight * bgScale;
  const bgX = -itemBox.x * bgScale;
  const bgY = -itemBox.y * bgScale;

  useEffect(() => {
    const tick = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts;
      const dt = (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;
      if (!hoveredRef.current || !pauseOnHover) {
        setYaw((y) => (y + rotateSpeedDegPerSec * dt) % 360);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
    };
  }, [rotateSpeedDegPerSec, pauseOnHover]);

  const sceneStyle: React.CSSProperties = {
    width: '100%',
    minHeight: maxPx + 80,
    perspective: 900,
    perspectiveOrigin: '50% 40%',
    background:
      `radial-gradient(ellipse at 50% 60%, ${accent}26 0%, ${accent}08 50%, transparent 80%)`,
    borderRadius: 14,
    padding: 24,
    display: 'grid',
    placeItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  };

  const cubeStyle: React.CSSProperties = {
    position: 'relative',
    width: W,
    height: H,
    transformStyle: 'preserve-3d',
    transform: `rotateX(${pitch}deg) rotateY(${yaw}deg)`,
    transition: 'none',
  };

  const faceBase: React.CSSProperties = {
    position: 'absolute',
    boxSizing: 'border-box',
    border: `1.5px solid ${accent}`,
    boxShadow: `0 0 18px ${accent}55 inset, 0 0 18px ${accent}33`,
  };

  // Translucent gradient for non-photo faces
  const sideFaceFill = `
    linear-gradient(135deg, ${accent}33 0%, ${accent}08 60%, ${accent}1A 100%),
    repeating-linear-gradient(0deg, ${accent}22 0 1px, transparent 1px 14px),
    repeating-linear-gradient(90deg, ${accent}22 0 1px, transparent 1px 14px)
  `;

  const photoFaceStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(${accent}10, ${accent}10), url(${photoDataUrl})`,
    backgroundSize: `auto, ${bgWidth}px ${bgHeight}px`,
    backgroundPosition: `0 0, ${bgX}px ${bgY}px`,
    backgroundRepeat: 'no-repeat',
    backgroundColor: '#0c0a1d',
  };

  return (
    <div
      style={sceneStyle}
      onMouseEnter={() => (hoveredRef.current = true)}
      onMouseLeave={() => (hoveredRef.current = false)}
    >
      {/* Holographic floor ring */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 'calc(50% + ' + (H / 2 + 12) + 'px)',
          transform: 'translate(-50%, -50%)',
          width: Math.max(W, D) * 1.4,
          height: Math.max(W, D) * 0.35,
          borderRadius: '50%',
          background: `radial-gradient(ellipse, ${accent}55 0%, transparent 70%)`,
          filter: 'blur(2px)',
          pointerEvents: 'none',
        }}
      />

      <div style={cubeStyle}>
        {/* FRONT */}
        <div
          style={{
            ...faceBase,
            ...photoFaceStyle,
            width: W,
            height: H,
            transform: `translateZ(${D / 2}px)`,
          }}
        >
          <ScanLine />
        </div>
        {/* BACK */}
        <div
          style={{
            ...faceBase,
            ...photoFaceStyle,
            width: W,
            height: H,
            transform: `rotateY(180deg) translateZ(${D / 2}px)`,
            opacity: 0.85,
          }}
        />
        {/* RIGHT */}
        <div
          style={{
            ...faceBase,
            background: sideFaceFill,
            width: D,
            height: H,
            left: W / 2 - D / 2,
            transform: `rotateY(90deg) translateZ(${W / 2}px)`,
          }}
        />
        {/* LEFT */}
        <div
          style={{
            ...faceBase,
            background: sideFaceFill,
            width: D,
            height: H,
            left: W / 2 - D / 2,
            transform: `rotateY(-90deg) translateZ(${W / 2}px)`,
          }}
        />
        {/* TOP */}
        <div
          style={{
            ...faceBase,
            background: sideFaceFill,
            width: W,
            height: D,
            top: H / 2 - D / 2,
            transform: `rotateX(90deg) translateZ(${H / 2}px)`,
          }}
        />
        {/* BOTTOM */}
        <div
          style={{
            ...faceBase,
            background: sideFaceFill,
            width: W,
            height: D,
            top: H / 2 - D / 2,
            transform: `rotateX(-90deg) translateZ(${H / 2}px)`,
          }}
        />
      </div>

      {/* Dimension chips */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          display: 'flex',
          gap: 6,
          flexWrap: 'wrap',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 11,
          letterSpacing: 0.5,
        }}
      >
        <Chip label={`W ${widthCm.toFixed(1)} cm`} accent={accent} />
        <Chip label={`H ${heightCm.toFixed(1)} cm`} accent={accent} />
        <Chip label={`D ${depthCm.toFixed(1)} cm`} accent={accent} />
        <Chip
          label={`V ${((widthCm * heightCm * depthCm) / 1_000_000).toFixed(3)} m³`}
          accent={accent}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 8,
          right: 12,
          fontSize: 10,
          color: '#7d7798',
          letterSpacing: 0.4,
        }}
      >
        AI 3D scan · auto-rotating
      </div>
    </div>
  );
}

function Chip({ label, accent }: { label: string; accent: string }) {
  return (
    <span
      style={{
        background: `${accent}22`,
        color: accent,
        border: `1px solid ${accent}55`,
        borderRadius: 999,
        padding: '3px 9px',
        fontWeight: 700,
      }}
    >
      {label}
    </span>
  );
}

function ScanLine() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <style>{`
        @keyframes mp3d-scan {
          0%   { transform: translateY(-10%); opacity: 0; }
          15%  { opacity: 1; }
          85%  { opacity: 1; }
          100% { transform: translateY(110%); opacity: 0; }
        }
      `}</style>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: 6,
          background:
            'linear-gradient(180deg, transparent 0%, rgba(124,92,255,0.0) 0%, rgba(124,92,255,0.85) 50%, rgba(124,92,255,0) 100%)',
          boxShadow: '0 0 16px rgba(124,92,255,0.7)',
          animation: 'mp3d-scan 2.6s linear infinite',
        }}
      />
    </div>
  );
}
