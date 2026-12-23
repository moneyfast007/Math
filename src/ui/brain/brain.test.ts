// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { worldsFor } from '@/engine/journey';
import { topicsForGrade } from '@/engine/registry';
import { emptyProgress, emptyTopicStats } from '@/state/schema';
import { buildBrain, domainsOf, regionCenters, VIEW } from './brain';

/** A child with these stations done in these worlds (true: the whole world, review too). */
function brainOf(grade: 0 | 4, done: Record<string, number | true>) {
  const progress = emptyProgress();
  for (const [id, n] of Object.entries(done)) {
    const count = n === true ? 10 : n;
    const levels = Array.from({ length: count }, (_, i) => i + 1);
    const stars: Record<string, number> = {};
    for (const l of levels) stars[String(l)] = 2;
    if (n === true) stars['review'] = 3;
    progress.topics[id] = {
      ...emptyTopicStats(Math.min(count + 1, 10)),
      completedLevels: levels,
      reviewPassed: n === true,
      stars,
    };
  }
  return buildBrain(worldsFor(grade, progress));
}

describe('the brain', () => {
  it('knows what every journey world is about', () => {
    for (const grade of [0, 1, 2, 3, 4, 5, 6] as const)
      for (const topic of topicsForGrade(grade))
        if (!topic.track) expect(domainsOf(topic.id), topic.id).not.toHaveLength(0);
  });

  it('starts dark: every point there, none lit, no connections', () => {
    const brain = brainOf(4, {});
    expect(brain.regions).toHaveLength(topicsForGrade(4).filter((t) => !t.track).length);
    expect(brain.litNeurons).toBe(0);
    expect(brain.litLinks).toBe(0);
    for (const r of brain.regions) expect(r.neurons.length).toBeGreaterThan(0);
  });

  it('lights a point for every finished station, and joins those in a row', () => {
    const brain = brainOf(4, { 'big-numbers': 4 });
    expect(brain.litNeurons).toBe(4);
    expect(brain.litLinks).toBe(3);
  });

  it('joins related worlds once she is halfway through both, and strongly once both are done', () => {
    const half = brainOf(4, { 'long-mul-div': 5, 'fraction-ops': 5 });
    const bridge = half.links.find((l) => l.bridge && l.lit);
    expect(bridge).toBeDefined();
    expect(bridge?.strong).toBe(false);
    const done = brainOf(4, { 'long-mul-div': true, 'fraction-ops': true });
    expect(done.links.some((l) => l.bridge && l.lit && l.strong)).toBe(true);
    // Not far enough in one of them: not joined yet.
    const early = brainOf(4, { 'long-mul-div': 5, 'fraction-ops': 2 });
    expect(early.links.some((l) => l.bridge && l.lit)).toBe(false);
  });

  it('does not join worlds about other things', () => {
    const brain = brainOf(4, { 'fraction-ops': true, 'angles-4': true });
    expect(brain.links.some((l) => l.bridge && l.lit)).toBe(false);
  });

  it('keeps every point inside the picture, the same each time', () => {
    for (const grade of [0, 4] as const) {
      const a = brainOf(grade, {});
      const b = brainOf(grade, {});
      for (const [i, r] of a.regions.entries())
        for (const [k, n] of r.neurons.entries()) {
          expect(n.x).toBeGreaterThan(0);
          expect(n.x).toBeLessThan(VIEW.width);
          expect(n.y).toBeGreaterThan(0);
          expect(n.y).toBeLessThan(VIEW.height);
          expect(b.regions[i]?.neurons[k]).toEqual(n);
        }
    }
    expect(regionCenters(16)).toHaveLength(16);
  });
});
