import { CENTRAL_ORDER, type CentralTarget } from '../engine/types';
import { centralColor, type ActiveScene } from '../scenes/scenes';

interface Props {
  onChoose: (choice: CentralTarget) => void;
  scene: ActiveScene;
}

/**
 * Two-card response: triangle vs square. Used after each stimulus flash.
 * Same glyphs as the central stimulus so the mapping is unambiguous.
 */
export default function CentralChoice({ onChoose, scene }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        gap: scene.choices > 2 ? 8 : 12,
        width: '100%',
        height: '100%',
      }}
    >
      {CENTRAL_ORDER.slice(0, scene.choices).map((t, i) => (
        <ChoiceCard key={t} target={t} index={i} onChoose={onChoose} scene={scene} />
      ))}
    </div>
  );
}

function ChoiceCard({
  target,
  index,
  onChoose,
  scene,
}: {
  target: CentralTarget;
  index: number;
  onChoose: (choice: CentralTarget) => void;
  scene: ActiveScene;
}) {
  const label = scene.def.names(scene.variant, scene.hard)[index];
  const Central = scene.def.Central;
  return (
    <button
      onClick={() => onChoose(target)}
      aria-label={label}
      style={{
        flex: 1,
        height: '100%',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 20,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: centralColor(scene),
        transition: 'transform 80ms ease, opacity 80ms ease',
      }}
    >
      <div style={{ height: '60%', aspectRatio: '1 / 1' }}>
        <Central which={target} variant={scene.variant} hard={scene.hard} />
      </div>
      {scene.choices > 2 && (
        <span style={{ position: 'absolute', top: 6, left: 10, fontSize: '0.7rem', color: 'var(--fg-dim)' }}>{index + 1}</span>
      )}
    </button>
  );
}
