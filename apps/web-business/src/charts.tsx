import { Box, Typography } from '@mui/material';

/**
 * Tiny dependency-free SVG chart primitives:
 *  - Sparkline (line + area fill)
 *  - Donut (multi-segment ring with centre label)
 *  - HorizontalBars (label + value bars, sortable by value)
 */

export function Sparkline({
  values,
  width = 220,
  height = 60,
  colour = '#7C5CFF',
  fill = 'rgba(124,92,255,.18)',
}: {
  values: number[];
  width?: number;
  height?: number;
  colour?: string;
  fill?: string;
}) {
  if (values.length === 0) return <svg width={width} height={height} />;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(1, max - min);
  const stepX = values.length > 1 ? width / (values.length - 1) : 0;
  const points = values.map((v, i) => {
    const x = i * stepX;
    const y = height - 4 - ((v - min) / range) * (height - 8);
    return [x, y] as const;
  });
  const path = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  const area = `${path} L ${width.toFixed(2)} ${height} L 0 ${height} Z`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={area} fill={fill} stroke="none" />
      <path d={path} fill="none" stroke={colour} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === points.length - 1 ? 3 : 1.5} fill={colour} />
      ))}
    </svg>
  );
}

export interface DonutSegment {
  id: string;
  label: string;
  value: number;
  colour: string;
}

export function Donut({
  segments,
  size = 180,
  thickness = 24,
  centreLabel,
  centreValue,
}: {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  centreLabel?: string;
  centreValue?: string;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = size / 2 - thickness / 2 - 4;
  const cx = size / 2;
  const cy = size / 2;
  let acc = 0;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#241d4a" strokeWidth={thickness} />
        {total > 0 &&
          segments
            .filter((s) => s.value > 0)
            .map((s, i) => {
              const startA = (acc / total) * 2 * Math.PI - Math.PI / 2;
              acc += s.value;
              const endA = (acc / total) * 2 * Math.PI - Math.PI / 2;
              const large = endA - startA > Math.PI ? 1 : 0;
              const x1 = cx + r * Math.cos(startA);
              const y1 = cy + r * Math.sin(startA);
              const x2 = cx + r * Math.cos(endA);
              const y2 = cy + r * Math.sin(endA);
              return (
                <path
                  key={s.id}
                  d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
                  fill="none"
                  stroke={s.colour}
                  strokeWidth={thickness}
                  strokeLinecap="butt"
                  opacity={i === 0 ? 1 : 0.95}
                />
              );
            })}
        {centreValue && (
          <text x={cx} y={cy - 4} textAnchor="middle" fontSize="22" fontWeight="700" fill="#F2EFFF">
            {centreValue}
          </text>
        )}
        {centreLabel && (
          <text x={cx} y={cy + 16} textAnchor="middle" fontSize="10" fill="#A89FE0" letterSpacing="1">
            {centreLabel.toUpperCase()}
          </text>
        )}
      </svg>
      <Box sx={{ flex: 1 }}>
        {segments
          .filter((s) => s.value > 0)
          .map((s) => (
            <Box key={s.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: 5, bgcolor: s.colour }} />
              <Typography sx={{ fontSize: 12, flex: 1 }}>{s.label}</Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{s.value}</Typography>
            </Box>
          ))}
        {total === 0 && (
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>No data yet</Typography>
        )}
      </Box>
    </Box>
  );
}

export function HorizontalBars({
  rows,
  formatValue = (v) => String(v),
  height = 26,
  colour = '#7C5CFF',
}: {
  rows: Array<{ id: string; label: string; value: number; subtitle?: string }>;
  formatValue?: (v: number) => string;
  height?: number;
  colour?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
      {rows.map((r) => {
        const pct = (r.value / max) * 100;
        return (
          <Box key={r.id}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{r.label}</Typography>
              <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                {formatValue(r.value)} {r.subtitle && <span style={{ opacity: 0.6 }}>· {r.subtitle}</span>}
              </Typography>
            </Box>
            <Box
              sx={{
                position: 'relative',
                height,
                bgcolor: 'rgba(124,92,255,.12)',
                borderRadius: 1,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  bottom: 0,
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${colour}, ${colour}AA)`,
                  borderRadius: 1,
                  transition: 'width .4s',
                }}
              />
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
