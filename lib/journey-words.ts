import { inOut, lerp, part } from '@/components/journey/timeline';

/* The idea's words on their way: from the Capture card to the list, and from the list to the headline.
   The same words break into lines differently in each place. So they fly in pieces that stay on one line in both,
   and while they are small, for a moment, the pieces that belong on another line fade out here and in there. */

/** A text on the page: its corner, font size and line height */
export type Spot = { x: number; y: number; fs: number; lh: number };
type End = { x: number; w: number; line: number; hidden: boolean };
export type Piece = { from: End; to: End };
export type Flight = {
  from: Spot; to: Spot;
  /** Between these the lines change */
  turn: readonly [number, number];
  /** They are drawn like the bigger end, so they are only ever made smaller */
  big: 'from' | 'to';
  pieces: (Piece & { el: HTMLElement })[];
};

/** Where a piece is at p, 0 to 1. At both ends it lies exactly on the real words. */
export function pieceAt(f: Omit<Flight, 'pieces'>, { from, to }: Piece, p: number) {
  const t = inOut(p), turn = part(p, ...f.turn), slide = inOut(part(turn, 0.4, 0.6));
  const fs = lerp(f.from.fs, f.to.fs, t);
  const line = turn < 0.5 ? from.line : to.line;
  // Along a line everything keeps its proportions until the lines change
  const along = (a: number, b: number) => lerp(a / f.from.fs, b / f.to.fs, slide) * fs;
  const x = lerp(f.from.x, f.to.x, t) + along(from.x, to.x);
  const y = lerp(f.from.y, f.to.y, t) + line * lerp(f.from.lh / f.from.fs, f.to.lh / f.to.fs, t) * fs;
  const moves = from.line !== to.line;
  const before = from.hidden ? 0 : moves || to.hidden ? 1 - part(turn, 0, 0.4) : 1;
  const after = to.hidden ? 0 : moves || from.hidden ? part(turn, 0.6, 1) : 1;
  return {
    transform: `translate(${x}px, ${y}px) scale(${along(from.w, to.w) / (f.big === 'from' ? from : to).w}, ${fs / f[f.big].fs})`,
    opacity: String(turn < 0.5 ? before : after),
  };
}

/** Cuts a text where a line ends in either place. `a` and `b` say for each letter on which line it is. */
export function cut(text: string, a: readonly number[], b: readonly number[]) {
  const pieces: [from: number, to: number][] = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i < text.length && a[i] === a[i - 1] && b[i] === b[i - 1]) continue;
    // Without the spaces at its ends
    const words = text.slice(start, i), first = start + words.length - words.trimStart().length;
    if (words.trim()) pieces.push([first, first + words.trim().length]);
    start = i;
  }
  return pieces;
}

/** Reads a text on the page: where each letter is, and on which line */
export function read(el: Element, base: DOMRect) {
  const node = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode() as Text | null;
  if (!node) return null;
  const range = document.createRange(), box = el.getBoundingClientRect(), style = getComputedStyle(el);
  const rect = (from: number, to: number) => {
    range.setStart(node, from);
    range.setEnd(node, to);
    return range.getBoundingClientRect();
  };
  const lines: number[] = [], tops: number[] = [], letter = rect(0, 1).height;
  const add = (from: number, to: number) => {
    const r = rect(from, to);
    // Only a word that breaks inside has to be read letter by letter
    if (to - from > 1 && r.height > letter * 1.5) return false;
    // What has no size, like the space at the end of a line, is where the letter before it is
    if (r.width && !(r.top < tops[tops.length - 1] + r.height / 2)) tops.push(r.top);
    while (lines.length < to) lines.push(Math.max(0, tops.length - 1));
    return true;
  };
  for (const { 0: word, index } of node.data.matchAll(/\s+|\S+/g)) {
    if (!add(index, index + word.length)) for (let i = index; i < index + word.length; i++) add(i, i + 1);
  }
  const end = (from: number, to: number): End => {
    const r = rect(from, to), line = lines[from];
    return { x: r.left - box.left, w: r.width, line, hidden: tops[line] + r.height / 2 > box.bottom };
  };
  const spot: Spot = { x: box.left - base.left, y: tops[0] - base.top, fs: parseFloat(style.fontSize), lh: parseFloat(style.lineHeight) };
  return { text: node.data, lines, end, spot, style, height: letter };
}

type Read = ReturnType<typeof read>;
/** The pieces between two places. Only reads: `put` writes them, once everything has been read. */
export function fly(a: Read, b: Read, big: 'from' | 'to', turn: Flight['turn']) {
  if (!a || !b || a.text !== b.text) return null;
  const { style: { fontSize, letterSpacing, direction }, height } = big === 'from' ? a : b;
  const pieces = cut(a.text, a.lines, b.lines).map(([i, j]) => {
    const el = document.createElement('span');
    el.textContent = a.text.slice(i, j);
    return { el, from: a.end(i, j), to: b.end(i, j) };
  });
  return { from: a.spot, to: b.spot, turn, big, pieces, style: { fontSize, letterSpacing, lineHeight: `${height}px`, direction } };
}
export function put(host: HTMLElement, flight: ReturnType<typeof fly>): Flight | null {
  host.replaceChildren(...(flight?.pieces.map(piece => piece.el) ?? []));
  Object.assign(host.style, flight?.style);
  return flight;
}
