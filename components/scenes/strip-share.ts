/** How far the row has moved, 0 to 1: from its top at 45% of the window's height to 10% of it minus 42% of the row's own height.
    Earlier, and the first screen would be gone before anybody has seen it. */
export function stripShare(top: number, height: number, windowHeight: number) {
  const from = windowHeight * 0.45, to = windowHeight * 0.1 - height * 0.42;
  return Math.min(1, Math.max(0, (from - top) / (from - to)));
}
