import { Capture } from './Capture';
import { Project } from './Project';
import { Saved } from './Saved';
import { Stage } from './Stage';

/** The first three scenes. In the HTML they stand below each other, each complete; `run` pins them to one stage. */
export function Journey() {
  return (
    <Stage>
      <Capture />
      <Saved />
      <Project />
    </Stage>
  );
}
