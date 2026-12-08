import { describe, it, expect } from 'bun:test';
import { STAGES, stageAt, nextStage } from '../src/lib/stages';
import { STUDIES } from '../src/content/studies';

describe('fasting stages', () => {
  it('start at 0h and are in increasing order', () => {
    expect(STAGES[0].fromH).toBe(0);
    for (let i = 1; i < STAGES.length; i++) expect(STAGES[i].fromH).toBeGreaterThan(STAGES[i - 1].fromH);
  });
  it('finds the current and next stage', () => {
    expect(stageAt(0).id).toBe(STAGES[0].id);
    expect(stageAt(13).fromH).toBeLessThanOrEqual(13);
    expect(nextStage(13)!.fromH).toBeGreaterThan(13);
    expect(nextStage(1000)).toBeNull();
  });
  it('only cite studies that exist in the library', () => {
    const ids = new Set(STUDIES.map(s => s.id));
    for (const st of STAGES) {
      expect(st.sources.length).toBeGreaterThan(0);
      for (const src of st.sources) expect(ids.has(src)).toBe(true);
    }
  });
  it('every study has a DOI link', () => {
    for (const s of STUDIES) expect(s.doi).toMatch(/^10\.\d{4,}\//);
  });
});
