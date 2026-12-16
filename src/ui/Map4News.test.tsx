import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MAP4_UPDATES, MAP4_VERSION } from '@/engine/topics/map4extra';
import { he } from '@/i18n/he';
import { Map4News } from './Map4News';

const KEY = 'plusi:map4seen:p1';
const before = new Date(`${MAP4_VERSION}T00:00:00`).getTime() - 86_400_000;

afterEach(() => localStorage.clear());

describe('<Map4News>', () => {
  it('tells a child who saw an older day what is new, once', () => {
    localStorage.setItem(KEY, '2000-01-01');
    const { unmount } = render(<Map4News profileId="p1" createdAt={before} quiet={false} />);
    expect(
      screen.getByRole('dialog', { name: 'נוספו תרגילים חדשים לתרגול למיפוי!' }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'אחר כך' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(localStorage.getItem(KEY)).toBe(MAP4_VERSION);
    unmount();
    render(<Map4News profileId="p1" createdAt={before} quiet={false} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('tells a child from before, who has no record yet', () => {
    render(<Map4News profileId="p1" createdAt={before} quiet={false} />);
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('says nothing on her first visit, or to a child added after the newest day', () => {
    render(<Map4News profileId="p1" createdAt={before} quiet />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(localStorage.getItem(KEY)).toBe(MAP4_VERSION);
    localStorage.clear();
    render(<Map4News profileId="p1" createdAt={Date.now() + 86_400_000} quiet={false} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has a text for every day, newest first', () => {
    const texts = he as unknown as Record<string, unknown>;
    const dates = MAP4_UPDATES.map((u) => u.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const d of dates) {
      expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(typeof texts[`map4.news.${d}`]).toBe('string');
    }
  });
});
