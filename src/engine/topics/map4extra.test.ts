// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { he } from '@/i18n/he';
import { EXTRA_FRACTION_STORIES, EXTRA_TWO_STEP, extraFractionFacts } from './map4extra';
import { seededRng } from '../rng';

const texts = he as unknown as Record<string, unknown>;

describe('the stories added day by day', () => {
  it('each has its text, with no math signs, and ids do not repeat', () => {
    const ids = [...EXTRA_FRACTION_STORIES.map((s) => s.id), ...EXTRA_TWO_STEP.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      const text = texts[`r4.x.${id}`];
      expect(typeof text, id).toBe('string');
      expect(text, id).not.toMatch(/[+×÷=]/);
    }
  });

  it('every fraction story has numbers to tell, and nothing taken away is more than there was', () => {
    for (const s of EXTRA_FRACTION_STORIES) {
      const facts = extraFractionFacts().filter((f) => f.id === s.id);
      expect(facts.length, s.id).toBeGreaterThan(0);
      for (const f of facts) if (f.op === 'sub') expect(f.p, s.id).toBeGreaterThan(f.q);
    }
  });

  it('two-step stories add up, and their examples are of other answers', () => {
    for (const s of EXTRA_TWO_STEP) {
      const rng = seededRng(4);
      for (let i = 0; i < 200; i++) {
        const m = s.make(rng);
        expect(m.answer, s.id).toBeGreaterThanOrEqual(0);
        expect(m.answer, s.id).toBeLessThan(1000);
        expect(Number.isInteger(m.answer), s.id).toBe(true);
        expect(m.display, s.id).toContain('?');
        expect(m.examples[0], s.id).not.toBe(m.examples[1]);
      }
    }
  });
});
