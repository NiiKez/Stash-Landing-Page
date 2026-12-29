'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { EXAMPLES } from '@/content/examples';
import { MVP_START } from '@/content/project';

/* The visitor's words, and which MVP boxes they ticked. Nothing here is stored or sent. */

type Idea = {
  idea: string;
  /** When someone stops typing, when another example comes, and on Save. Not with every letter: the journey measures itself again. */
  setIdea: (text: string) => void;
  done: readonly boolean[];
  toggle: (index: number) => void;
};
const Context = createContext<Idea | null>(null);

export function IdeaProvider({ children }: { children: ReactNode }) {
  const [idea, setIdea] = useState<string>(EXAMPLES[0]);
  const [done, setDone] = useState(MVP_START);
  const toggle = useCallback((index: number) => setDone(list => list.map((d, i) => (i === index ? !d : d))), []);
  const value = useMemo(() => ({ idea, setIdea, done, toggle }), [idea, done, toggle]);
  return <Context value={value}>{children}</Context>;
}

export function useIdea() {
  const value = useContext(Context);
  if (!value) throw new Error('useIdea needs an IdeaProvider');
  return value;
}

/** “  a   map ” → “a map” */
export const cleanIdea = (text: string) => text.replace(/\s+/g, ' ').trim();
