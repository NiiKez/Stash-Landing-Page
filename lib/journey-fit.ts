/* Long ideas are set smaller. Both functions only read the page and write one size. */

/** The Capture card: `idea` × 1, 0.86 … until the words fit the space they have. `data-mirror` holds the same words as the field. */
export function fitIdea(card: HTMLElement) {
  const mirror = card.querySelector<HTMLElement>('[data-mirror]')!, space = mirror.parentElement!;
  for (const k of [1, 0.86, 0.74, 0.63, 0.53, 0.44]) {
    card.style.setProperty('--k', String(k));
    if (mirror.offsetHeight <= space.clientHeight + 2) break;
  }
  card.toggleAttribute('data-small', parseFloat(getComputedStyle(card).fontSize) < 24);
}

/** The project's name: the largest of s, m and l that fits its lines and its box. More than 26 characters start at m. x is as large as the box allows. */
export function fitName(name: HTMLElement) {
  const room = name.parentElement!.clientHeight + 2;
  for (const size of name.textContent.length <= 26 ? 'smlx' : 'mlx') {
    name.dataset.size = size;
    // The margins take back the room around the letters
    const { marginTop, marginBottom } = getComputedStyle(name);
    if (name.scrollHeight <= name.clientHeight + 6 && name.offsetHeight + parseFloat(marginTop) + parseFloat(marginBottom) <= room) break;
  }
}
