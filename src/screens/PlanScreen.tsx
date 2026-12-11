import { useState } from 'react';
import type { UsePlayerState } from '../state/usePlayerState';
import {
  BOOSTER_SESSIONS,
  CORE_SESSIONS,
  addMonths,
  dayDate,
  dayKey,
  formatDay,
  planStatus,
  type PlanStatus,
} from '../engine/training';

interface Props {
  player: UsePlayerState;
  onBack: () => void;
  onPlay: () => void;
}

const LENGTHS = [20, 30, 45, 60, 75];

export default function PlanScreen({ player, onBack, onPlay }: Props) {
  const { plan } = player.state.settings;
  const playByDay = player.state.player.playByDay ?? {};
  const today = dayKey(Date.now());

  return (
    <div style={{ padding: '24px 20px', maxWidth: 520, margin: '0 auto', flex: 1, width: '100%' }}>
      <button onClick={onBack} style={{ color: 'var(--fg-dim)', fontSize: '0.85rem' }}>
        ‹ Back
      </button>
      <h1 style={{ fontSize: '1.7rem', fontWeight: 700, marginTop: 12, letterSpacing: '-0.02em' }}>Training plan</h1>
      {plan ? (
        <ActivePlan player={player} status={planStatus(plan, playByDay, today)} today={today} onPlay={onPlay} />
      ) : (
        <StartPlan onStart={(minutes) => player.updateSettings({ plan: { startDate: today, minutesPerSession: minutes } })} />
      )}
    </div>
  );
}

function StartPlan({ onStart }: { onStart: (minutes: number) => void }) {
  const [minutes, setMinutes] = useState(60);
  return (
    <>
      <p style={{ color: 'var(--fg-dim)', lineHeight: 1.55, marginTop: 10, fontSize: '0.95rem' }}>
        A schedule modelled on the ACTIVE trial's speed-training arm:
      </p>
      <Card>
        <Step n="1" title={`${CORE_SESSIONS} core sessions`} text="About 2 a week, so roughly 5–6 weeks." />
        <Step n="2" title={`Booster 1: ${BOOSTER_SESSIONS} sessions`} text="Starting about 11 months after you begin." />
        <Step n="3" title={`Booster 2: ${BOOSTER_SESSIONS} sessions`} text="Starting about 35 months after you begin." />
      </Card>
      <Card>
        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>How long is one session?</div>
        <div style={{ color: 'var(--fg-dim)', fontSize: '0.8rem', marginTop: 4, lineHeight: 1.5 }}>
          ACTIVE sessions were 60–75 minutes. Shorter sessions are easier to keep up, but further from the trial.
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {LENGTHS.map((m) => (
            <Chip key={m} active={m === minutes} onClick={() => setMinutes(m)}>
              {m} min
            </Chip>
          ))}
        </div>
      </Card>
      <button onClick={() => onStart(minutes)} style={primaryBtn}>
        Start my plan today
      </button>
      <p style={{ color: 'var(--fg-dim)', fontSize: '0.75rem', marginTop: 12, lineHeight: 1.5 }}>
        A day counts as a session once you've played {minutes} minutes of levels that day, in one sitting or several.
        Every stage and scene counts.
      </p>
    </>
  );
}

function ActivePlan({
  player,
  status,
  today,
  onPlay,
}: {
  player: UsePlayerState;
  status: PlanStatus;
  today: string;
  onPlay: () => void;
}) {
  const plan = player.state.settings.plan!;
  const playByDay = player.state.player.playByDay ?? {};
  const [confirmReset, setConfirmReset] = useState(false);
  const pct = Math.min(1, status.todayMinutes / plan.minutesPerSession);
  const headline = phaseHeadline(status, plan.minutesPerSession);

  return (
    <>
      <Card>
        <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{headline.title}</div>
        <div style={{ color: 'var(--fg-dim)', fontSize: '0.85rem', marginTop: 4, lineHeight: 1.5 }}>{headline.text}</div>
        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600 }}>
          <span>Today</span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {Math.floor(status.todayMinutes)} / {plan.minutesPerSession} min {status.todayDone ? '✓' : ''}
          </span>
        </div>
        <Bar fraction={pct} done={status.todayDone} />
        {!status.todayDone && (
          <button onClick={onPlay} style={{ ...primaryBtn, marginTop: 14 }}>
            Play now
          </button>
        )}
      </Card>

      <Card>
        <Track label="Core sessions" done={status.core.length} total={CORE_SESSIONS} />
        <Track
          label={`Booster 1 · from ${formatDay(status.boosterStarts[0], true)}`}
          done={status.booster1.length}
          total={BOOSTER_SESSIONS}
        />
        <Track
          label={`Booster 2 · from ${formatDay(status.boosterStarts[1], true)}`}
          done={status.booster2.length}
          total={BOOSTER_SESSIONS}
        />
      </Card>

      <Calendar playByDay={playByDay} target={plan.minutesPerSession} today={today} startDate={plan.startDate} />

      <Card>
        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Session length</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          {LENGTHS.map((m) => (
            <Chip
              key={m}
              active={m === plan.minutesPerSession}
              onClick={() => player.updateSettings({ plan: { ...plan, minutesPerSession: m } })}
            >
              {m} min
            </Chip>
          ))}
        </div>
        <div style={{ color: 'var(--fg-dim)', fontSize: '0.75rem', marginTop: 10 }}>
          Started {formatDay(plan.startDate, true)}. Changing the length re-counts past days against the new target.
        </div>
        <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {confirmReset ? (
            <>
              <button
                onClick={() => {
                  player.updateSettings({ plan: { ...plan, startDate: today } });
                  setConfirmReset(false);
                }}
                style={{ ...smallBtn, background: 'var(--danger)', color: '#fff' }}
              >
                Yes, restart from today
              </button>
              <button
                onClick={() => {
                  player.updateSettings({ plan: null });
                  setConfirmReset(false);
                }}
                style={smallBtn}
              >
                End the plan
              </button>
              <button onClick={() => setConfirmReset(false)} style={smallBtn}>
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setConfirmReset(true)} style={smallBtn}>
              Restart or end plan…
            </button>
          )}
        </div>
      </Card>
    </>
  );
}

function phaseHeadline(s: PlanStatus, minutes: number): { title: string; text: string } {
  const next = s.nextDay ? formatDay(s.nextDay) : '';
  switch (s.phase) {
    case 'core': {
      const n = s.core.length;
      if (s.todayDone)
        return {
          title: `Session ${n} of ${CORE_SESSIONS} done today ✓`,
          text: `Lovely work. Next session around ${next}.`,
        };
      return {
        title: `Session ${n + 1} of ${CORE_SESSIONS}`,
        text:
          s.nextDay && s.nextDay > dayKey(Date.now())
            ? `You trained recently — next one is due around ${next}, but playing today is fine too.`
            : `Today's a good day: play ${minutes} minutes to tick it off.`,
      };
    }
    case 'rest':
      return {
        title: 'Core training complete 🎉',
        text: `All ${CORE_SESSIONS} sessions done. Booster sessions start around ${next}. Play any time in between.`,
      };
    case 'booster1':
    case 'booster2': {
      const which = s.phase === 'booster1' ? 1 : 2;
      const done = which === 1 ? s.booster1.length : s.booster2.length;
      return {
        title: `Booster ${which}: session ${Math.min(done + (s.todayDone ? 0 : 1), BOOSTER_SESSIONS)} of ${BOOSTER_SESSIONS}`,
        text: s.todayDone ? `Done for today ✓ Next around ${next}.` : `Time for a booster: play ${minutes} minutes today.`,
      };
    }
    case 'between':
      return { title: 'Booster 1 complete 🎉', text: `Booster 2 starts around ${next}.` };
    default:
      return { title: 'Plan complete 🏆', text: 'Every core and booster session is done. Keep playing for fun.' };
  }
}

function Calendar({
  playByDay,
  target,
  today,
  startDate,
}: {
  playByDay: Record<string, number>;
  target: number;
  today: string;
  startDate: string;
}) {
  const [offset, setOffset] = useState(0);
  const first = dayDate(addMonths(today.slice(0, 8) + '01', offset));
  const year = first.getFullYear();
  const month = first.getMonth();
  const daysIn = new Date(year, month + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday first
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysIn }, (_, i) => dayKey(new Date(year, month, i + 1, 12).getTime())),
  ];
  const title = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <Card>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={() => setOffset((o) => o - 1)} aria-label="Previous month" style={navBtn}>
          ‹
        </button>
        <div style={{ fontWeight: 600 }}>{title}</div>
        <button onClick={() => setOffset((o) => o + 1)} aria-label="Next month" style={navBtn}>
          ›
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4, marginTop: 10 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--fg-dim)' }}>
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const mins = playByDay[d] ?? 0;
          const done = d >= startDate && mins >= target;
          const some = mins > 0 && !done;
          return (
            <div
              key={d}
              title={mins ? `${Math.floor(mins)} min played` : undefined}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                fontWeight: d === today ? 800 : 500,
                background: done ? 'var(--success)' : some ? 'var(--surface-deep)' : 'transparent',
                color: done ? '#fff' : 'var(--fg)',
                outline: d === today ? '2px solid var(--accent)' : 'none',
                position: 'relative',
              }}
            >
              {done ? '✓' : Number(d.slice(8))}
              {some && (
                <span
                  style={{ position: 'absolute', bottom: 3, width: 4, height: 4, borderRadius: 2, background: 'var(--accent-warm)' }}
                />
              )}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 10, fontSize: '0.7rem', color: 'var(--fg-dim)' }}>
        <span>
          <b style={{ color: 'var(--success)' }}>✓</b> session done
        </span>
        <span>
          <b style={{ color: 'var(--accent-warm)' }}>•</b> played some
        </span>
      </div>
    </Card>
  );
}

function Track({ label, done, total }: { label: string; done: number; total: number }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
        <span style={{ fontWeight: 600 }}>{label}</span>
        <span style={{ color: 'var(--fg-dim)', fontVariantNumeric: 'tabular-nums' }}>
          {done} / {total}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            style={{ flex: 1, height: 10, borderRadius: 5, background: i < done ? 'var(--success)' : 'var(--surface-deep)' }}
          />
        ))}
      </div>
    </div>
  );
}

function Bar({ fraction, done }: { fraction: number; done: boolean }) {
  return (
    <div style={{ height: 10, borderRadius: 999, background: 'var(--surface-deep)', overflow: 'hidden', marginTop: 6 }}>
      <div
        style={{
          width: `${Math.round(fraction * 100)}%`,
          height: '100%',
          background: done ? 'var(--success)' : 'var(--accent-warm)',
          transition: 'width 300ms ease',
        }}
      />
    </div>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
      <div
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          background: 'var(--accent)',
          color: 'var(--accent-fg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: '0.8rem',
          flexShrink: 0,
        }}
      >
        {n}
      </div>
      <div>
        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{title}</div>
        <div style={{ color: 'var(--fg-dim)', fontSize: '0.8rem' }}>{text}</div>
      </div>
    </div>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 16, marginTop: 12 }}>{children}</div>
  );
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      style={{
        background: active ? 'var(--accent)' : 'var(--surface-deep)',
        color: active ? 'var(--accent-fg)' : 'var(--fg)',
        borderRadius: 999,
        padding: '8px 14px',
        fontSize: '0.85rem',
        fontWeight: 600,
        minHeight: 36,
      }}
    >
      {children}
    </button>
  );
}

const primaryBtn: React.CSSProperties = {
  width: '100%',
  marginTop: 16,
  background: 'var(--accent)',
  color: 'var(--accent-fg)',
  borderRadius: 12,
  padding: '14px 16px',
  fontWeight: 700,
  fontSize: '1rem',
};

const smallBtn: React.CSSProperties = {
  background: 'var(--surface-deep)',
  color: 'var(--fg)',
  borderRadius: 8,
  padding: '8px 12px',
  fontSize: '0.8rem',
  fontWeight: 600,
};

const navBtn: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 18,
  background: 'var(--surface-deep)',
  fontSize: '1.1rem',
};
