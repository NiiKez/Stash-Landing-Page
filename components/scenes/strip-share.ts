/** How far the row has moved, 0 to 1: from its top at 45% of the window's height to 10% of it minus 42% of the row's own height.
    Earlier, and the first screen would be gone before anybody has seen it. A window higher than wide counts as if it lay on its side,
    just as wide: its headline ends far above the 45%, and the row would be off while that is still on its way up. */
export function stripShare(top: number, height: number, windowHeight: number, windowWidth = windowHeight) {
  const high = windowHeight * Math.min(1, windowWidth / windowHeight) ** 2;
  const from = high * 0.45, to = high * 0.1 - height * 0.42;
  return Math.min(1, Math.max(0, (from - top) / (from - to)));
}
