import { describe, expect, test } from 'vitest';
import { cut, pieceAt, type Flight, type Piece } from '@/lib/journey-words';

const text = 'A map of every bench with a good view.';
const lines = (...parts: string[]) => parts.flatMap((part, i) => Array.from(part, () => i));

describe('cutting', () => {
  test('one piece per line when the lines are the same', () => {
    const same = lines('A map of every ', 'bench with a good view.');
    expect(cut(text, same, same).map(([a, b]) => text.slice(a, b))).toEqual(['A map of every', 'bench with a good view.']);
  });
  test('a piece stays on one line in both places', () => {
    const pieces = cut(text, lines('A map of every bench with ', 'a good view.'), lines('A map of every bench ', 'with a good view.'));
    expect(pieces.map(([a, b]) => text.slice(a, b))).toEqual(['A map of every bench', 'with', 'a good view.']);
  });
  test('a long word that breaks', () => expect(cut('aaaabbbb', lines('aaaa', 'bbbb'), lines('aaaaaa', 'bb'))).toEqual([[0, 4], [4, 6], [6, 8]]));
});

describe('flying', () => {
  const flight: Omit<Flight, 'pieces'> = { from: { x: 100, y: 200, fs: 100, lh: 106 }, to: { x: 900, y: 330, fs: 20, lh: 27 }, turn: [0.64, 0.76], big: 'from' };
  const piece: Piece = { from: { x: 0, w: 500, line: 1, hidden: false }, to: { x: 220, w: 104, line: 0, hidden: false } };
  test('starts and lands exactly on the real words', () => {
    expect(pieceAt(flight, piece, 0)).toEqual({ transform: 'translate(100px, 306px) scale(1, 1)', opacity: '1' });
    expect(pieceAt(flight, piece, 1)).toEqual({ transform: 'translate(1120px, 330px) scale(0.208, 0.2)', opacity: '1' });
  });
  test('a piece that changes its line is never seen crossing the others', () => {
    expect([0.6, 0.7, 0.8].map(p => pieceAt(flight, piece, p).opacity)).toEqual(['1', '0', '1']);
  });
  test('one that stays is always there', () => {
    const stays = { from: { ...piece.from, line: 0 }, to: piece.to };
    for (let p = 0; p <= 1; p += 0.01) expect(pieceAt(flight, stays, p).opacity).toBe('1');
  });
  test('what the line limit cuts off fades away', () => {
    const cutOff = { from: piece.from, to: { ...piece.to, line: 1, hidden: true } };
    expect([0, 0.6, 0.7, 1].map(p => pieceAt(flight, cutOff, p).opacity)).toEqual(['1', '1', '0', '0']);
  });
});
