import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { REFERENCE_OBJECTS } from './reference.js';
import { MeasurePreview3D } from './MeasurePreview3D.js';

export type ReferenceObject = (typeof REFERENCE_OBJECTS)[number];

export interface MeasureResult {
  widthCm: number;
  heightCm: number;
  depthCm: number;
  weightKg: number;
  fragile: boolean;
  confidence: number;
  photoDataUrl: string;
}

export interface MeasureCaptureProps {
  onMeasured: (result: MeasureResult) => void;
  /**
   * Fires every time the live measurement preview updates (every box drag,
   * depth slider tweak, etc.). Used by surrounding UI to narrate or display
   * the live numbers before the user confirms.
   */
  onPreview?: (result: MeasureResult | null) => void;
  initialPhotoUrl?: string;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Mode = 'item' | 'reference';

/**
 * Zero-cost AI-assisted measurement.
 *
 * Flow:
 *  1. User uploads a photo (or captures via camera).
 *  2. User drags a box around the ITEM, then a box around the REFERENCE OBJECT.
 *  3. Pixels-per-cm derived from the known reference dims; item dims computed.
 *  4. Depth estimated as average of width/height (user can refine).
 *
 * Confidence is high when the reference box has a sensible aspect ratio
 * relative to the chosen reference object.
 */
export function MeasureCapture({ onMeasured, onPreview, initialPhotoUrl }: MeasureCaptureProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(initialPhotoUrl ?? null);
  const [refObj, setRefObj] = useState<ReferenceObject>(REFERENCE_OBJECTS[0]);
  const [mode, setMode] = useState<Mode>('item');
  const [itemBox, setItemBox] = useState<Box | null>(null);
  const [refBox, setRefBox] = useState<Box | null>(null);
  const [depthCm, setDepthCm] = useState<number>(40);
  const [weightKg, setWeightKg] = useState<number>(5);
  const [fragile, setFragile] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const [photoRendered, setPhotoRendered] = useState<{ w: number; h: number } | null>(null);

  const onFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(String(reader.result ?? ''));
    reader.readAsDataURL(file);
    setItemBox(null);
    setRefBox(null);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!containerRef.current || !photoUrl) return;
    const rect = containerRef.current.getBoundingClientRect();
    dragStart.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (mode === 'item') setItemBox({ x: dragStart.current.x, y: dragStart.current.y, w: 0, h: 0 });
    else setRefBox({ x: dragStart.current.x, y: dragStart.current.y, w: 0, h: 0 });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragStart.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const box: Box = {
      x: Math.min(dragStart.current.x, x),
      y: Math.min(dragStart.current.y, y),
      w: Math.abs(x - dragStart.current.x),
      h: Math.abs(y - dragStart.current.y),
    };
    if (mode === 'item') setItemBox(box);
    else setRefBox(box);
  };

  const onPointerUp = () => {
    dragStart.current = null;
  };

  const result = useMemo<MeasureResult | null>(() => {
    if (!photoUrl || !itemBox || !refBox || refBox.w === 0 || refBox.h === 0) return null;
    const pxPerCmW = refBox.w / refObj.widthCm;
    const pxPerCmH = refBox.h / refObj.heightCm;
    const pxPerCm = (pxPerCmW + pxPerCmH) / 2;
    if (pxPerCm <= 0.5) return null;
    const widthCm = itemBox.w / pxPerCm;
    const heightCm = itemBox.h / pxPerCm;
    const aspectAccuracy = 1 - Math.min(1, Math.abs(pxPerCmW - pxPerCmH) / pxPerCm);
    const sizeConfidence = Math.min(1, refBox.w / 40);
    const confidence = Number((aspectAccuracy * 0.6 + sizeConfidence * 0.4).toFixed(2));
    return {
      widthCm: Math.max(1, Math.round(widthCm * 10) / 10),
      heightCm: Math.max(1, Math.round(heightCm * 10) / 10),
      depthCm,
      weightKg,
      fragile,
      confidence,
      photoDataUrl: photoUrl,
    };
  }, [photoUrl, itemBox, refBox, refObj, depthCm, weightKg, fragile]);

  useEffect(() => {
    onPreview?.(result);
  }, [result, onPreview]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {!photoUrl && (
        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed #7C5CFF',
            borderRadius: 14,
            padding: 36,
            cursor: 'pointer',
            background: 'rgba(124,92,255,0.04)',
          }}
        >
          <strong>Tap to take or choose a photo</strong>
          <span style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
            Place a credit card or A4 paper next to your item.
          </span>
          <input type="file" accept="image/*" capture="environment" onChange={onFile} hidden />
        </label>
      )}
      {photoUrl && (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={refObj.code}
              onChange={(e) =>
                setRefObj(REFERENCE_OBJECTS.find((r) => r.code === e.target.value) ?? REFERENCE_OBJECTS[0])
              }
            >
              {REFERENCE_OBJECTS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.label}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setMode('item')} style={btn(mode === 'item')}>
              1. Box the item
            </button>
            <button type="button" onClick={() => setMode('reference')} style={btn(mode === 'reference')}>
              2. Box the reference
            </button>
            <button
              type="button"
              onClick={() => {
                setItemBox(null);
                setRefBox(null);
              }}
              style={btn(false)}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setPhotoUrl(null)}
              style={btn(false)}
            >
              New photo
            </button>
          </div>
          <div
            ref={containerRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            style={{
              position: 'relative',
              userSelect: 'none',
              touchAction: 'none',
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid #ddd',
            }}
          >
            <img
              ref={imgRef}
              src={photoUrl}
              alt="capture"
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                setPhotoRendered({ w: img.clientWidth, h: img.clientHeight });
              }}
              style={{ display: 'block', width: '100%', maxHeight: 460, objectFit: 'contain', background: '#000' }}
            />
            {itemBox && <BoxOverlay box={itemBox} colour="#7C5CFF" label="ITEM" />}
            {refBox && <BoxOverlay box={refBox} colour="#3DD9C9" label={refObj.label.split(' ')[0]!} />}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            <NumberField label="Depth (cm)" value={depthCm} onChange={setDepthCm} min={1} max={500} />
            <NumberField label="Weight (kg)" value={weightKg} onChange={setWeightKg} min={0.1} max={500} step={0.1} />
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={fragile} onChange={(e) => setFragile(e.target.checked)} />
              Fragile
            </label>
          </div>
          {result && itemBox && photoRendered && (
            <>
              <div style={{ background: '#F4F1FF', borderRadius: 10, padding: 12, fontSize: 14 }}>
                <strong>Measured:</strong> {result.widthCm} \u00d7 {result.heightCm} \u00d7 {result.depthCm} cm,{' '}
                {result.weightKg} kg \u2014 confidence {Math.round(result.confidence * 100)}%
              </div>
              <MeasurePreview3D
                photoDataUrl={photoUrl}
                itemBox={itemBox}
                photoRenderedWidth={photoRendered.w}
                photoRenderedHeight={photoRendered.h}
                widthCm={result.widthCm}
                heightCm={result.heightCm}
                depthCm={result.depthCm}
              />
            </>
          )}
          <button
            type="button"
            disabled={!result}
            onClick={() => result && onMeasured(result)}
            style={{
              padding: '10px 16px',
              background: result ? '#7C5CFF' : '#ccc',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              fontWeight: 600,
              cursor: result ? 'pointer' : 'not-allowed',
            }}
          >
            Confirm 3D dimensions
          </button>
        </>
      )}
    </div>
  );
}

function BoxOverlay({ box, colour, label }: { box: Box; colour: string; label: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        border: `2px solid ${colour}`,
        background: `${colour}1F`,
        boxShadow: `0 0 0 1px ${colour}66 inset`,
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: -22,
          left: 0,
          background: colour,
          color: '#fff',
          padding: '2px 6px',
          fontSize: 10,
          borderRadius: 4,
          letterSpacing: 0.5,
        }}
      >
        {label}
      </span>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', fontSize: 12, gap: 2 }}>
      {label}
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ padding: 6, borderRadius: 6, border: '1px solid #ccc' }}
      />
    </label>
  );
}

function btn(active: boolean): React.CSSProperties {
  return {
    padding: '6px 10px',
    borderRadius: 8,
    border: '1px solid #ccc',
    background: active ? '#7C5CFF' : '#fff',
    color: active ? '#fff' : '#333',
    cursor: 'pointer',
    fontSize: 12,
  };
}
