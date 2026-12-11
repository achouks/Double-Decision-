import React from 'react';
import ReactDOM from 'react-dom/client';
import { CENTRAL_ORDER } from './engine/types';
import { SCENES, centralColor, targetColor, type ActiveScene } from './scenes/scenes';
import './index.css';

function Cell({ label, color, children, tag }: { label: string; color: string; children: React.ReactNode; tag?: string }) {
  return (
    <div style={{ width: 104, textAlign: 'center' }}>
      <div style={{ width: 88, height: 88, margin: '0 auto', background: '#fff', border: '1px solid #ddd', borderRadius: 14, padding: 10, color, position: 'relative' }}>
        {children}
        {tag && <span style={{ position: 'absolute', top: 3, right: 6, fontSize: 9, fontWeight: 700, color: tag === 'HARD' ? '#c93737' : '#2a9b56' }}>{tag}</span>}
      </div>
      <div style={{ fontSize: 11, marginTop: 4, color: '#333', lineHeight: 1.2 }}>{label}</div>
    </div>
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '12px 16px', borderTop: '1px solid #e5e2dc' }}>
      <div style={{ width: 120, fontWeight: 700, fontSize: 14, paddingTop: 34 }}>{title}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1 }}>{children}</div>
    </div>
  );
}

function Gallery() {
  let n = 0;
  const id = () => ++n;
  return (
    <div style={{ width: 1180, padding: '16px 0' }}>
      <div style={{ padding: '0 16px 10px', fontSize: 20, fontWeight: 800 }}>Double Decision · every symbol</div>
      <div style={{ padding: '0 16px 10px', fontSize: 12, color: '#666' }}>
        <b style={{ color: '#2a9b56' }}>EASY</b> = Classic centre pair · <b style={{ color: '#c93737' }}>HARD</b> = extra look-alikes added in Hard mode · Target = solid one to find · Decoy = hollow look-alike
      </div>
      {SCENES.map((def) => {
        const scene = (hard: boolean, variant = 0): ActiveScene => ({ def, variant, hard, choices: hard ? 4 : 2 });
        const C = def.Central, T = def.Target, D = def.Decoy;
        const cells: React.ReactNode[] = [];
        const names = def.names(0, def.hardVariants > 0);
        names.forEach((name, i) => cells.push(
          <Cell key={name} tag={i < 2 ? 'EASY' : 'HARD'} label={`#${id()} ${name}`} color={centralColor(scene(i >= 2))}>
            <C which={CENTRAL_ORDER[i]} variant={0} hard={i >= 2} />
          </Cell>));
        cells.push(<Cell key="t" label={`#${id()} Target: ${def.words.target}`} color={targetColor(scene(false))}><T /></Cell>);
        cells.push(<Cell key="d" label={`#${id()} Decoy`} color={targetColor(scene(false))}><D /></Cell>);
        return <Row key={def.id} title={def.label}>{cells}</Row>;
      })}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<Gallery />);
