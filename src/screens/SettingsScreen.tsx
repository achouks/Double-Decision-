import { useState } from 'react';
import BigButton from '../components/BigButton';
import Toggle from '../components/Toggle';
import Slider from '../components/Slider';
import { MAX_TRIALS_PER_LEVEL, MIN_TRIALS_PER_LEVEL } from '../engine/constants';
import type { UsePlayerState } from '../state/usePlayerState';
import type { SceneId, ThemeId } from '../engine/types';
import { HARD_SCENE_LABELS, SCENES } from '../scenes/scenes';

interface Props {
  player: UsePlayerState;
  onBack: () => void;
}

const SCENE_OPTIONS: { id: SceneId; label: string }[] = [
  ...SCENES.map((sc) => ({ id: sc.id as SceneId, label: sc.label })),
  { id: 'surprise', label: 'Surprise me' },
];

// '' means "use the theme's own colour".
const CENTRAL_COLORS: { value: string; label: string }[] = [
  { value: '', label: 'Scene default' },
  { value: '#2563eb', label: 'Blue' },
  { value: '#16a34a', label: 'Green' },
  { value: '#9333ea', label: 'Purple' },
  { value: '#dc2626', label: 'Red' },
  { value: '#0d9488', label: 'Teal' },
];
const TARGET_COLORS: { value: string; label: string }[] = [
  { value: '', label: 'Scene default' },
  { value: '#f59e0b', label: 'Amber' },
  { value: '#facc15', label: 'Yellow' },
  { value: '#db2777', label: 'Pink' },
  { value: '#0891b2', label: 'Cyan' },
  { value: '#e11d48', label: 'Crimson' },
];

const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'light', label: 'Light Paper' },
  { id: 'mono', label: 'Mono' },
  { id: 'indigo', label: 'Indigo Night' },
  { id: 'forest', label: 'Forest' },
  { id: 'amber', label: 'Amber' },
];

export default function SettingsScreen({ player, onBack }: Props) {
  const s = player.state.settings;
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <>
      <button
        onClick={onBack}
        style={{ color: 'var(--fg-dim)', fontSize: '0.85rem', alignSelf: 'flex-start', marginBottom: 12 }}
      >
        ‹ Back
      </button>
      <div style={{ fontSize: '1.2rem', fontWeight: 700, textAlign: 'center', marginBottom: 16 }}>Settings</div>

      <Row label={`Trials per level · ${s.trialsPerLevel}`} sub="More trials = steadier threshold, longer levels">
        <Slider
          min={MIN_TRIALS_PER_LEVEL}
          max={MAX_TRIALS_PER_LEVEL}
          step={5}
          value={s.trialsPerLevel}
          ariaLabel="Trials per level"
          onChange={(v) => player.updateSettings({ trialsPerLevel: v })}
        />
      </Row>

      <Row label="Post-stimulus mask" sub="Classic UFOV uses one; BrainHQ doesn't. Off makes it easier.">
        <Toggle
          label="Post-stimulus mask"
          checked={s.useMask}
          onChange={(v) => player.updateSettings({ useMask: v })}
        />
      </Row>

      <Row label="Theme">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {THEMES.map((t) => (
            <Pill key={t.id} active={t.id === s.theme} onClick={() => player.updateSettings({ theme: t.id })}>
              {t.label}
            </Pill>
          ))}
        </div>
      </Row>

      <Row label="Scene" sub="Surprise me picks a different scene each level.">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {SCENE_OPTIONS.map((sc) => (
            <Pill key={sc.id} active={sc.id === s.scene} onClick={() => player.updateSettings({ scene: sc.id })}>
              {sc.label}
            </Pill>
          ))}
        </div>
      </Row>

      {s.scene === 'surprise' && (
        <Row
          label="Surprise me picks from"
          sub={
            s.surpriseMode === 'specific'
              ? (s.surprisePool ?? []).length === 0
                ? 'Tap the themes to include. Until you pick one, all themes are used.'
                : `${(s.surprisePool ?? []).length} of ${SCENES.length} themes. Tap to add or remove.`
              : 'Every theme.'
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <Pill active={s.surpriseMode !== 'specific'} onClick={() => player.updateSettings({ surpriseMode: 'all' })}>
                All themes
              </Pill>
              <Pill
                active={s.surpriseMode === 'specific'}
                onClick={() => player.updateSettings({ surpriseMode: 'specific' })}
              >
                Specific themes
              </Pill>
            </div>
            {s.surpriseMode === 'specific' && (
              <div
                role="group"
                aria-label="Themes for Surprise me"
                style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}
              >
                {SCENES.map((sc) => {
                  const pool = s.surprisePool ?? [];
                  const on = pool.includes(sc.id);
                  return (
                    <Pill
                      key={sc.id}
                      active={on}
                      onClick={() =>
                        player.updateSettings({
                          surprisePool: on ? pool.filter((x) => x !== sc.id) : [...pool, sc.id],
                        })
                      }
                    >
                      {on ? '✓ ' : ''}
                      {sc.label}
                    </Pill>
                  );
                })}
              </div>
            )}
          </div>
        </Row>
      )}

      <Row
        label="Hard mode"
        sub={`4 look-alike choices in the centre instead of 2. ${
          HARD_SCENE_LABELS.length === SCENES.length
            ? 'Works in every scene.'
            : `Works in ${HARD_SCENE_LABELS.join(', ')}; other scenes stay at 2.`
        } Best times are kept separately.`}
      >
        <Toggle label="Hard mode" checked={s.hard} onChange={(v) => player.updateSettings({ hard: v })} />
      </Row>

      <Row label="Centre colour" sub="Both centre options share one colour, so you judge by shape.">
        <Swatches
          options={CENTRAL_COLORS}
          value={s.centralColor}
          fallback="var(--accent)"
          onPick={(v) => player.updateSettings({ centralColor: v })}
        />
      </Row>

      <Row label="Target colour" sub="Used for the target and the hollow decoys.">
        <Swatches
          options={TARGET_COLORS}
          value={s.targetColor}
          fallback="var(--accent-warm)"
          onPick={(v) => player.updateSettings({ targetColor: v })}
        />
      </Row>

      <Row label="Sound effects" sub="A chime for right answers, a low tone for misses.">
        <Toggle label="Sound effects" checked={s.sound} onChange={(v) => player.updateSettings({ sound: v })} />
      </Row>

      <div style={{ fontSize: '0.7rem', color: 'var(--fg-dim)', textAlign: 'center', marginTop: 8, lineHeight: 1.6 }}>
        Keyboard: <b>A</b> or <b>←</b> for the left answer · <b>L</b> or <b>→</b> for the right. Hard mode: keys <b>1</b>–<b>4</b>. Locating the target is tap/click only.
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 24 }}>
        {!confirmingReset ? (
          <button
            onClick={() => setConfirmingReset(true)}
            style={{ color: 'var(--danger)', fontSize: '0.85rem' }}
          >
            Reset all progress
          </button>
        ) : (
          <div style={{ background: 'var(--surface)', padding: 12, borderRadius: 12 }}>
            <div style={{ fontSize: '0.85rem', marginBottom: 8 }}>Erase all attempts and reset settings?</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <BigButton onClick={() => setConfirmingReset(false)}>Cancel</BigButton>
              <BigButton
                primary
                onClick={() => {
                  player.resetAll();
                  setConfirmingReset(false);
                }}
              >
                Reset
              </BigButton>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <div>
        <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{label}</div>
        {sub && <div style={{ fontSize: '0.7rem', color: 'var(--fg-dim)', marginTop: 2 }}>{sub}</div>}
      </div>
      <div style={{ flexShrink: 0, maxWidth: '55%' }}>{children}</div>
    </div>
  );
}

function Swatches({
  options,
  value,
  fallback,
  onPick,
}: {
  options: { value: string; label: string }[];
  value: string;
  fallback: string;
  onPick: (v: string) => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.label}
            onClick={() => onPick(o.value)}
            aria-label={o.label}
            aria-pressed={active}
            title={o.label}
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: o.value || fallback,
              border: active ? '3px solid var(--fg)' : '1px solid var(--border)',
              boxShadow: active ? '0 0 0 2px var(--bg) inset' : 'none',
              position: 'relative',
              fontSize: '0.6rem',
              fontWeight: 700,
              color: 'var(--bg)',
            }}
          >
            {o.value === '' ? 'T' : ''}
          </button>
        );
      })}
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'var(--accent)' : 'var(--surface-deep)',
        color: active ? 'var(--accent-fg)' : 'var(--fg)',
        borderRadius: 6,
        padding: '4px 8px',
        fontSize: '0.75rem',
        fontWeight: 600,
      }}
    >
      {children}
    </button>
  );
}
