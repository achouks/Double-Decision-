import { CORE_SESSIONS, dayKey, planStatus } from '../engine/training';
import type { TrainingPlan } from '../engine/types';
import { STAGES, type StageConfig } from '../engine/stages';
import type { Player } from '../engine/types';

interface Props {
  player: Player;
  hard: boolean;
  plan: TrainingPlan | null;
  onPlan: () => void;
  onProgress: () => void;
  onPickStage: (stageId: number) => void;
  onAbout: () => void;
  onSettings: () => void;
}

export default function MenuScreen({ player, hard, plan, onPlan, onProgress, onPickStage, onAbout, onSettings }: Props) {
  const bests = hard ? player.bestHardByStage ?? {} : player.bestThresholdByStage;
  return (
    <>
      <header style={{ marginTop: 8, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <div style={{ color: 'var(--fg-dim)', fontSize: '0.8rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Rebuild Your Focus
          </div>
          <button
            onClick={onSettings}
            style={{ color: 'var(--fg-dim)', fontSize: '0.85rem', textDecoration: 'underline', textDecorationStyle: 'dotted' }}
          >
            Settings
          </button>
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginTop: 4, letterSpacing: '-0.02em' }}>
          Double Decision
          {hard && (
            <span
              style={{
                marginLeft: 10,
                fontSize: '0.8rem',
                verticalAlign: 'middle',
                padding: '3px 10px',
                borderRadius: 999,
                background: 'var(--danger)',
                color: '#fff',
                letterSpacing: 0,
              }}
            >
              Hard mode
            </span>
          )}
        </h1>
        <p style={{ color: 'var(--fg-dim)', marginTop: 8, lineHeight: 1.5, fontSize: '0.95rem' }}>
          Identify the central shape while a peripheral target appears somewhere
          else on screen. Each stage shortens the time you have to do both.
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 10, marginBottom: 18 }}>
        <PlanTile player={player} plan={plan} onClick={onPlan} />
        <button onClick={onProgress} style={tileStyle}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Progress</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--fg-dim)', marginTop: 4 }}>
            {(player.progress ?? []).length
              ? `${(player.progress ?? []).length} levels charted`
              : 'See yourself get faster'}
          </div>
        </button>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {STAGES.map((stage) => (
          <StageRow
            key={stage.id}
            stage={stage}
            best={bests[stage.id]?.thresholdMs ?? null}
            onPick={() => onPickStage(stage.id)}
          />
        ))}
      </section>

      <footer style={{ marginTop: 32, color: 'var(--fg-dim)', fontSize: '0.8rem', textAlign: 'center' }}>
        <button onClick={onAbout} style={{ textDecoration: 'underline' }}>
          What does the science actually say?
        </button>
      </footer>
    </>
  );
}

function StageRow({
  stage,
  best,
  onPick,
}: {
  stage: StageConfig;
  best: number | null;
  onPick: () => void;
}) {
  return (
    <button
      onClick={onPick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: 16,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        textAlign: 'left',
        transition: 'transform 80ms ease, background 120ms ease',
      }}
    >
      <div
        aria-hidden
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          background: 'var(--surface-deep)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.2rem',
          fontWeight: 700,
          color: 'var(--fg)',
        }}
      >
        {stage.id}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: '1rem' }}>{stage.label}</div>
        <div style={{ fontSize: '0.82rem', color: 'var(--fg-dim)', marginTop: 2 }}>
          {describeStage(stage)}
        </div>
      </div>
      <div style={{ textAlign: 'right', minWidth: 70 }}>
        {best !== null ? (
          <>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-warm)' }}>
              {Math.round(best)}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--fg-dim)', letterSpacing: '0.04em' }}>MS BEST</div>
          </>
        ) : (
          <div style={{ fontSize: '0.85rem', color: 'var(--fg-dim)' }}>Not played</div>
        )}
      </div>
    </button>
  );
}

function describeStage(stage: StageConfig): string {
  const rings = stage.eccentricities.length === 1 ? 'one ring' : `${stage.eccentricities.length} rings`;
  const slots = stage.slotsPerRing === 1 ? 'fixed top slot' : `${stage.slotsPerRing} positions × ${rings}`;
  const distract = stage.distractors === 0 ? 'no clutter' : `${stage.distractors} distractors`;
  return `${slots}, ${distract}`;
}

const tileStyle: React.CSSProperties = {
  background: 'var(--surface)',
  borderRadius: 14,
  padding: '12px 14px',
  textAlign: 'left',
  minHeight: 64,
};

function PlanTile({ player, plan, onClick }: { player: Player; plan: TrainingPlan | null; onClick: () => void }) {
  if (!plan) {
    return (
      <button onClick={onClick} style={tileStyle}>
        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Training plan</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--fg-dim)', marginTop: 4 }}>Start an ACTIVE-style schedule</div>
      </button>
    );
  }
  const st = planStatus(plan, player.playByDay ?? {}, dayKey(Date.now()));
  const pct = Math.min(1, st.todayMinutes / plan.minutesPerSession);
  const label =
    st.phase === 'core'
      ? `Session ${Math.min(st.core.length + (st.todayDone ? 0 : 1), CORE_SESSIONS)} of ${CORE_SESSIONS}`
      : st.phase === 'rest'
        ? 'Core done · boosters later'
        : st.phase === 'done'
          ? 'Plan complete'
          : 'Booster sessions';
  return (
    <button onClick={onClick} style={tileStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{label}</span>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: st.todayDone ? 'var(--success)' : 'var(--fg-dim)', whiteSpace: 'nowrap' }}>
          {st.todayDone ? 'Today ✓' : `${Math.floor(st.todayMinutes)}/${plan.minutesPerSession} min`}
        </span>
      </div>
      <div style={{ height: 6, borderRadius: 999, background: 'var(--surface-deep)', overflow: 'hidden', marginTop: 8 }}>
        <div style={{ width: `${Math.round(pct * 100)}%`, height: '100%', background: st.todayDone ? 'var(--success)' : 'var(--accent-warm)' }} />
      </div>
    </button>
  );
}
