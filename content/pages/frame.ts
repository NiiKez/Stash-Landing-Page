/* The words around every page: top bar, footer, skip links, and the page for addresses that don't exist. */

export const FRAME = {
  home: 'Stash, home',
  topNav: 'Main',
  footNav: 'Footer',
  skip: 'Skip to content',
  still: 'Show this page without animation',
  updated: 'Last updated',
} as const;

export const LOST = {
  title: 'Page not found',
  description: 'This page does not exist.',
  h1: 'Nothing stashed here.',
  sentence: 'There is no page at this address. It may have moved.',
  button: 'Go home',
  nav: 'All pages',
} as const;
