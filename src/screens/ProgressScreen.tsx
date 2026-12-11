import { useEffect, useMemo, useRef, useState } from 'react';
import type { Player, ProgressPoint } from '../engine/types';
import { STAGES } from '../engine/stages';
import { dayKey, formatDay } from '../engine/training';
import { Card, Chip } from './PlanScreen';

interface Props {
  player: Player;
  hard: boolean;
  onBack: () => void;
}

export default function ProgressScreen({ player, hard: hardSetting, onBack }: Props) {
  const all = player.progress ?? [];
  const hasHard = all.some((p) => p.hard);
  const [hard, setHard] = useState(hardSetting && hasHard);
  const counts = useMemo(() => {
    const c: Record<number, number> = {};
    for (const p of all) if (p.hard === hard) c[p.stage] = (c[p.stage] ?? 0) + 1;
    return c;
  }, [all, hard]);
  const firstWithData = STAGES.find((s) => (counts[s.id] ?? 0) > 0)?.id ?? 1;
  const [stage, setStage] = useState(firstWithData);
  useEffect(() => {
    if ((counts[stage] ?? 0) === 0 && (counts[firstWithData] ?? 0) > 0) setStage(firstWithData);
  }, [counts, stage, firstWithData]);

  const points = all.filter((p) => p.stage === stage && p.hard === hard);

  return (
    <div style={{ padding: '24px 20px', maxWidth: 620, margin: '0 auto', flex: 1, width: '100%' }}>
      <button onClick={onBack} style={{ color: 'var(--fg-dim)', fontSize: '0.85rem' }}>
        ‹ Back
      </button>
      <h1 style={{ fontSize: '1.7rem', fontWeight: 700, marginTop: 12, letterSpacing: '-0.02em' }}>Your progress</h1>
      <p style={{ color: 'var(--fg-dim)', fontSize: '0.9rem', marginTop: 6, lineHeight: 1.5 }}>
        Each dot is one finished level: the display time you could handle. Higher on the chart means faster.
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
        {STAGES.map((s) => (
          <Chip key={s.id} active={s.id === stage} onClick={() => setStage(s.id)}>
            Stage {s.id}
            <span style={{ opacity: 0.7, fontWeight: 500 }}> · {counts[s.id] ?? 0}</span>
          </Chip>
        ))}
      </div>
      {hasHard && (
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <Chip active={!hard} onClick={() => setHard(false)}>
            Classic
          </Chip>
          <Chip active={hard} onClick={() => setHard(true)}>
            Hard mode
          </Chip>
        </div>
      )}

      <Card>
        {points.length === 0 ? (
          <Empty text={`No Stage ${stage}${hard ? ' Hard mode' : ''} results yet. Finish a level to see your first dot.`} />
        ) : (
          <>
            <Summary points={points} />
            <Chart points={points} />
            {points.length === 1 && (
              <div style={{ color: 'var(--fg-dim)', fontSize: '0.8rem', marginTop: 8 }}>
                One more level on this stage and you'll see a line.
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div style={{ color: 'var(--fg-dim)', fontSize: '0.9rem', padding: '28px 4px', textAlign: 'center' }}>{text}</div>;
}

function Summary({ points }: { points: ProgressPoint[] }) {
  const first = points[0].ms;
  const latest = points[points.length - 1].ms;
  const best = Math.min(...points.map((p) => p.ms));
  const change = first > 0 ? Math.round(((first - latest) / first) * 100) : 0;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
      <Stat label="First" value={`${first} ms`} />
      <Stat label="Latest" value={`${latest} ms`} sub={points.length > 1 ? (change > 0 ? `${change}% faster` : change < 0 ? `${-change}% slower` : 'same') : undefined} good={change > 0} />
      <Stat label="Best" value={`${best} ms`} />
    </div>
  );
}

function Stat({ label, value, sub, good }: { label: string; value: string; sub?: string; good?: boolean }) {
  return (
    <div style={{ background: 'var(--surface-deep)', borderRadius: 10, padding: '10px 12px' }}>
      <div style={{ fontSize: '0.7rem', color: 'var(--fg-dim)' }}>{label}</div>
      <div style={{ fontSize: '1.15rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{value}</div>
      {sub && <div style={{ fontSize: '0.7rem', fontWeight: 600, color: good ? 'var(--success)' : 'var(--fg-dim)' }}>{sub}</div>}
    </div>
  );
}

/** Line chart, faster (lower ms) at the top, drawn at real pixel size. */
function Chart({ points }: { points: ProgressPoint[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(520);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = 240;
  const pad = { l: 52, r: 14, t: 30, b: 34 };
  const values = points.map((p) => p.ms);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = Math.max(20, hi - lo);
  const yMin = Math.max(0, lo - span * 0.15);
  const yMax = hi + span * 0.15;
  const x = (i: number) => pad.l + (points.length === 1 ? (w - pad.l - pad.r) / 2 : (i / (points.length - 1)) * (w - pad.l - pad.r));
  // Faster = lower ms = higher on screen.
  const y = (v: number) => pad.t + ((v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
  const ticks = [0, 1, 2, 3].map((k) => yMin + ((yMax - yMin) * k) / 3);
  const best = Math.min(...values);
  const narrow = w < 420;
  const firstDay = dayKey(points[0].at);
  const lastDay = dayKey(points[points.length - 1].at);

  return (
    <div ref={box} style={{ width: '100%', marginTop: 14 }}>
      <svg width={w} height={H} role="img" aria-label={`Threshold over ${points.length} levels, from ${values[0]} to ${values[values.length - 1]} milliseconds`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth="1" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--fg-dim)">
              {Math.round(t)} ms
            </text>
          </g>
        ))}
        <line x1={pad.l} x2={w - pad.r} y1={y(best)} y2={y(best)} stroke="var(--success)" strokeWidth="1.5" strokeDasharray="5 4" />
        {!narrow && (
          <text x={w - pad.r} y={y(best) - 6} textAnchor="end" fontSize="11" fontWeight="600" fill="var(--success)">
            best {best} ms
          </text>
        )}
        {points.length > 1 && (
          <polyline
            points={points.map((p, i) => `${x(i)},${y(p.ms)}`).join(' ')}
            fill="none"
            stroke="var(--accent-warm)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
        {points.map((p, i) => (
          <circle key={p.id} cx={x(i)} cy={y(p.ms)} r={points.length > 60 ? 2.5 : 4} fill="var(--accent-warm)" stroke="var(--surface)" strokeWidth="1.5">
            <title>{`${formatDay(dayKey(p.at))}: ${p.ms} ms`}</title>
          </circle>
        ))}
        <text x={pad.l} y={H - 10} fontSize="11" fill="var(--fg-dim)">
          {formatDay(firstDay)}
        </text>
        {points.length > 1 && (
          <text x={w - pad.r} y={H - 10} textAnchor="end" fontSize="11" fill="var(--fg-dim)">
            {formatDay(lastDay)}
          </text>
        )}
        <text x={4} y={12} fontSize="10" fontWeight="700" fill="var(--fg-dim)">
          ↑ faster
        </text>
      </svg>
    </div>
  );
}
