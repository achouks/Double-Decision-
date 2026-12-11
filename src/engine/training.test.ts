import { describe, expect, it } from 'vitest';
import { addDays, addMonths, attemptMinutes, mergeDays, mergeProgress, planStatus } from './training';
import { pickScene } from '../scenes/scenes';

const plan = { startDate: '2026-12-01', minutesPerSession: 30 };

describe('training plan', () => {
  it('adds months safely at month ends', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-12-01', 11)).toBe('2027-11-01');
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });

  it('counts a day as a session only when it reaches the target minutes', () => {
    const st = planStatus(plan, { '2026-12-02': 31, '2026-12-05': 12, '2026-11-20': 90 }, '2026-12-05');
    expect(st.core).toEqual(['2026-12-02']); // before-start day and short day don't count
    expect(st.phase).toBe('core');
    expect(st.todayMinutes).toBe(12);
    expect(st.todayDone).toBe(false);
    expect(st.nextDay).toBe('2026-12-05'); // due (3 days after last session)
  });

  it('suggests a rest after a session today and moves to boosters after 10 sessions', () => {
    const days: Record<string, number> = {};
    for (let i = 0; i < 10; i++) days[addDays('2026-12-01', i * 3)] = 40;
    const done = planStatus(plan, days, '2026-12-28');
    expect(done.core).toHaveLength(10);
    expect(done.phase).toBe('rest');
    expect(done.nextDay).toBe('2027-11-01');

    days['2027-11-03'] = 45;
    const b = planStatus(plan, days, '2027-11-03');
    expect(b.phase).toBe('booster1');
    expect(b.booster1).toEqual(['2027-11-03']);
    expect(b.todayDone).toBe(true);
    expect(b.nextDay).toBe('2027-11-06');
  });

  it('caps idle levels and merges logs without double counting', () => {
    expect(attemptMinutes({ startedAt: 0, finishedAt: 3 * 60_000 })).toBe(3);
    expect(attemptMinutes({ startedAt: 0, finishedAt: 90 * 60_000 })).toBe(20);
    expect(mergeDays({ a: 10 }, { a: 25, b: 5 })).toEqual({ a: 25, b: 5 });
    const p = (id: string, at: number) => ({ id, at, stage: 1, ms: 200, hard: false });
    expect(mergeProgress([p('x', 2), p('y', 1)], [p('x', 2), p('z', 3)]).map((q) => q.id)).toEqual(['y', 'x', 'z']);
  });
});

describe('Surprise me pool', () => {
  it('draws only from the chosen themes', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) seen.add(pickScene('surprise', false, Math.random, ['fruit', 'birds', 'cards']).def.id);
    expect([...seen].sort()).toEqual(['birds', 'cards', 'fruit']);
  });
  it('uses every theme when none are chosen', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 600; i++) seen.add(pickScene('surprise', false, Math.random, []).def.id);
    expect(seen.size).toBe(9);
  });
});
