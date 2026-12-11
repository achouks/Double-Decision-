import { useEffect, useRef, useState } from 'react';
import { playSound, unlockAudio } from '../audio/sfx';
import Playfield from '../components/Playfield';
import CentralChoice from '../components/CentralChoice';
import { getStage, totalSlots } from '../engine/stages';
import { CENTRAL_ORDER, type SessionAttempt, type Settings } from '../engine/types';
import { pickScene, type ActiveScene } from '../scenes/scenes';
import { useTrialRunner } from '../state/useTrialRunner';

interface Props {
  stageId: number;
  settings: Settings;
  onComplete: (attempt: SessionAttempt) => void;
  onQuit: () => void;
}

/**
 * Wraps the trial runner with a "Get ready" preview screen and quit affordance.
 * Play begins on first click so the user is committed before the timer starts.
 */
export default function PlayScreen({ stageId, settings, onComplete, onQuit }: Props) {
  const stage = getStage(stageId);
  const [started, setStarted] = useState(false);
  // One scene per level: "Surprise me" picks here.
  const [scene] = useState<ActiveScene>(() =>
    pickScene(
      settings.scene,
      settings.hard,
      Math.random,
      settings.surpriseMode === 'specific' ? settings.surprisePool ?? [] : [],
    ),
  );

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        padding: '12px 12px env(safe-area-inset-bottom)',
        gap: 12,
        // Stimuli flash fast; accidental drags shouldn't start text selection.
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      {started ? (
        <RunnerView stageId={stageId} settings={settings} scene={scene} onComplete={onComplete} onQuit={onQuit} />
      ) : (
        <ReadyView
          stageId={stageId}
          stageLabel={stage.label}
          scene={scene}
          surprise={settings.scene === 'surprise'}
          onStart={() => {
            if (settings.sound) unlockAudio();
            setStarted(true);
          }}
          onQuit={onQuit}
        />
      )}
    </div>
  );
}

function ReadyView({
  stageId,
  stageLabel,
  scene,
  surprise,
  onStart,
  onQuit,
}: {
  stageId: number;
  stageLabel: string;
  scene: ActiveScene;
  surprise: boolean;
  onStart: () => void;
  onQuit: () => void;
}) {
  const stage = getStage(stageId);
  const hasLocate = totalSlots(stage) > 1;
  const w = scene.def.words;
  const centre = scene.hard ? `One of four look-alike ${w.centreKind === 'one' ? 'items' : `${w.centreKind}s`}` : cap(w.centreDesc);
  const target = w.targetLong;
  const decoys = ` among ${w.decoys}`;
  const thing = w.centreKind;
  const where = w.target;
  return (
    <>
      <TopBar
        leftLabel="‹ Menu"
        onLeft={onQuit}
        center={`Stage ${stageId} · ${stageLabel}`}
        right={null}
      />
      <Playfield stage={stage} scene={scene} display={{ kind: 'preview' }} />
      <div
        style={{
          textAlign: 'center',
          color: 'var(--fg-dim)',
          maxWidth: 520,
          margin: '0 auto',
          padding: '0 16px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 14,
        }}
      >
        {(surprise || scene.hard) && (
          <div style={{ fontWeight: 700, color: 'var(--fg)', fontSize: '1rem' }}>
            {surprise ? `Today's scene: ${scene.def.label}` : ''}
            {surprise && scene.hard ? ' · ' : ''}
            {scene.hard ? <span style={{ color: 'var(--danger)' }}>Hard mode</span> : ''}
          </div>
        )}
        <p style={{ lineHeight: 1.45, fontSize: '0.95rem' }}>
          Stare at the centre dot. <strong style={{ color: 'var(--fg)' }}>{centre}</strong> flashes
          there while <strong style={{ color: 'var(--accent-warm)' }}>{target}</strong> appears
          {stage.distractors > 0 ? decoys : ''} on the rim. Tap the {thing} you saw
          {hasLocate ? `, then tap where the ${where} ${where.endsWith('s') ? 'were' : 'was'}` : ''} — all without moving your eyes.
        </p>
        <button
          onClick={onStart}
          style={{
            alignSelf: 'center',
            padding: '16px 56px',
            fontSize: '1.05rem',
            fontWeight: 700,
            background: 'var(--accent)',
            color: 'var(--accent-fg)',
            borderRadius: 999,
          }}
        >
          Start
        </button>
      </div>
    </>
  );
}

function RunnerView({
  stageId,
  settings,
  scene,
  onComplete,
  onQuit,
}: {
  stageId: number;
  settings: Settings;
  scene: ActiveScene;
  onComplete: (attempt: SessionAttempt) => void;
  onQuit: () => void;
}) {
  const stage = getStage(stageId);
  const hasLocate = totalSlots(stage) > 1;
  const runner = useTrialRunner({
    stageId,
    trialsPerLevel: settings.trialsPerLevel,
    useMask: settings.useMask,
    onComplete,
    choices: scene.choices,
    hard: scene.hard,
    scene: scene.def.id,
  });

  // Allow keyboard central responses: A = triangle, L = square. The locate
  // step is pointer-only — there's no sensible key mapping for 8–24 slots.
  // Live streak of fully-correct trials, plus sound effects on feedback.
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const lastFeedback = useRef<number>(-1);
  const streakRef = useRef(0);
  useEffect(() => {
    const p = runner.phase;
    if (p.name !== 'feedback' || lastFeedback.current === p.trialIndex) return;
    lastFeedback.current = p.trialIndex;
    const next = p.correct ? streakRef.current + 1 : 0;
    streakRef.current = next;
    setStreak(next);
    setBestStreak((b) => Math.max(b, next));
    if (settings.sound) playSound(!p.correct ? 'bad' : next % 5 === 0 ? 'streak' : 'good');
  }, [runner.phase, settings.sound]);

  const phaseName = runner.phase.name;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (phaseName !== 'response') return;
      if (scene.choices > 2) {
        const n = Number(e.key);
        if (n >= 1 && n <= scene.choices) {
          e.preventDefault();
          runner.respond(CENTRAL_ORDER[n - 1]);
        }
        return;
      }
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        e.preventDefault();
        runner.respond('A');
      } else if (e.key === 'l' || e.key === 'L' || e.key === 'ArrowRight') {
        e.preventDefault();
        runner.respond('B');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phaseName, runner.respond, scene.choices]);

  const display = (() => {
    switch (runner.phase.name) {
      case 'iti':
      case 'responsePause':
      case 'response':
      case 'complete':
        return { kind: 'blank' as const };
      case 'stimulus':
        return { kind: 'stimulus' as const, spec: runner.phase.spec };
      case 'mask':
        return { kind: 'mask' as const };
      case 'locate':
        return { kind: 'locate' as const };
      case 'feedback':
        return {
          kind: 'feedback' as const,
          spec: runner.phase.spec,
          chosenSlot: runner.phase.chosenSlot,
        };
    }
  })();

  // Trial number: trialsCompleted is incremented once both parts are answered,
  // so during all in-trial phases we're still on (trialsCompleted + 1). After
  // feedback fires, trialsCompleted already reflects this trial.
  const inFlightTrial =
    runner.phase.name === 'feedback' || runner.phase.name === 'complete';
  const currentTrialNumber = Math.min(
    runner.trialsCompleted + (inFlightTrial ? 0 : 1),
    settings.trialsPerLevel,
  );

  return (
    <>
      <TopBar
        leftLabel="Quit"
        onLeft={onQuit}
        center={`Trial ${currentTrialNumber} / ${settings.trialsPerLevel}`}
        right={`${Math.round(runner.currentDurationMs)} ms`}
      />
      <ProgressStrip
        fraction={runner.trialsCompleted / settings.trialsPerLevel}
        streak={streak}
        bestStreak={bestStreak}
      />
      <Playfield stage={stage} scene={scene} display={display} onPickSlot={runner.locate} />
      {/* Fixed-height bottom slot so the playfield never jumps between phases. */}
      <div
        style={{
          height: 'min(150px, 18vh)',
          flexShrink: 0,
          width: 'min(86vw, 640px)',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'center',
        }}
      >
        {runner.phase.name === 'response' && <CentralChoice onChoose={runner.respond} scene={scene} />}
        {runner.phase.name === 'locate' && (
          <PromptBar>Where {scene.def.words.target.endsWith('s') ? 'were' : 'was'} the {scene.def.words.target}? Tap the spot.</PromptBar>
        )}
        {runner.phase.name === 'feedback' && (
          <FeedbackBar
            centralCorrect={runner.phase.centralCorrect}
            peripheralCorrect={hasLocate ? runner.phase.peripheralCorrect : null}
            centreLabel={cap(scene.def.words.centreKind === 'one' ? 'centre' : scene.def.words.centreKind)}
            targetLabel={cap(scene.def.words.target)}
          />
        )}
      </div>
    </>
  );
}

function PromptBar({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="status"
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 20,
        color: 'var(--fg)',
        fontSize: '1rem',
        fontWeight: 600,
      }}
    >
      {children}
    </div>
  );
}

function ProgressStrip({
  fraction,
  streak,
  bestStreak,
}: {
  fraction: number;
  streak: number;
  bestStreak: number;
}) {
  const pct = Math.max(0, Math.min(1, fraction)) * 100;
  return (
    <div style={{ width: 'min(86vw, 640px)', margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12 }}>
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Level progress"
        style={{ flex: 1, height: 6, borderRadius: 999, background: 'var(--surface-deep)', overflow: 'hidden' }}
      >
        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent-warm)', transition: 'width 200ms ease' }} />
      </div>
      <div
        style={{
          fontSize: '0.8rem',
          fontWeight: 700,
          fontVariantNumeric: 'tabular-nums',
          color: streak >= 3 ? 'var(--accent-warm)' : 'var(--fg-dim)',
          whiteSpace: 'nowrap',
          transform: streak > 0 && streak % 5 === 0 ? 'scale(1.15)' : 'none',
          transition: 'transform 150ms ease, color 150ms ease',
        }}
        aria-live="polite"
      >
        Streak {streak}
        <span style={{ fontWeight: 500, color: 'var(--fg-dim)' }}> · best {bestStreak}</span>
      </div>
    </div>
  );
}

function FeedbackBar({
  centralCorrect,
  peripheralCorrect,
  centreLabel,
  targetLabel,
}: {
  centreLabel: string;
  targetLabel: string;
  centralCorrect: boolean;
  /** null hides the chip (single-slot stages have no locate step). */
  peripheralCorrect: boolean | null;
}) {
  return (
    <div
      role="status"
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 20,
      }}
    >
      <FeedbackChip label={centreLabel} correct={centralCorrect} />
      {peripheralCorrect !== null && (
        <FeedbackChip label={targetLabel} correct={peripheralCorrect} />
      )}
    </div>
  );
}

function FeedbackChip({ label, correct }: { label: string; correct: boolean }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 16px',
        borderRadius: 999,
        background: correct ? 'var(--success)' : 'var(--danger)',
        color: 'var(--accent-fg)',
        fontSize: '0.95rem',
        fontWeight: 700,
      }}
    >
      {label} {correct ? '✓' : '✗'}
    </span>
  );
}

function TopBar({
  leftLabel,
  onLeft,
  center,
  right,
}: {
  leftLabel: string;
  onLeft: () => void;
  center: string;
  right: string | null;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '4px 4px 0',
        color: 'var(--fg-dim)',
        fontSize: '0.85rem',
      }}
    >
      <button onClick={onLeft} style={{ color: 'var(--fg-dim)' }}>
        {leftLabel}
      </button>
      <div style={{ fontWeight: 600, color: 'var(--fg)' }}>{center}</div>
      <div style={{ fontVariantNumeric: 'tabular-nums', minWidth: 60, textAlign: 'right' }}>
        {right ?? ''}
      </div>
    </div>
  );
}

function cap(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
