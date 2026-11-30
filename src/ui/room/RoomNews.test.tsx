import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { roomOpened } from './room';
import { RoomNews } from './RoomNews';

describe('<RoomNews>', () => {
  it('shows nothing when the round opened nothing', () => {
    const { container } = render(<RoomNews items={roomOpened(6, 9)} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('names what opened, and a touch goes to the room', () => {
    render(<RoomNews items={roomOpened(3, 6)} />);
    fireEvent.click(screen.getByRole('button', { name: 'חדש בחדר של פלוסי: כדור!' }));
    expect(window.location.pathname).toBe('/room');
  });

  it('names every thing when one round opened two', () => {
    render(<RoomNews items={roomOpened(4, 12)} />);
    expect(screen.getByRole('button', { name: 'חדש בחדר של פלוסי: כדור, עציץ!' })).toBeVisible();
  });
});
