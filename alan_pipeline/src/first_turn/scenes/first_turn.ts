import {makeScene2D} from '@motion-canvas/2d';
import {all, ThreadGenerator} from '@motion-canvas/core';
import {frameAuditor} from '../../first_light/audit';
import {coldOpen} from '../acts/coldOpen';
import {lineAct} from '../acts/line';
import {at, duration} from '../cues';
import {buildTurn, TurnStage} from '../world';

/**
 * FIRST TURN. Spark and the numbers: payoff first (e^{iπ} + 1 = 0 locks and
 * infinity shatters), then the rewind to how he got there. One timeline,
 * built from audio/first_turn/story.json by tools/first_turn_timeline.py;
 * every value on screen is asserted in tools/first_turn_maths.py.
 */
export default makeScene2D(function* (view) {
  const stage = buildTurn(view);
  stage.spawn(
    frameAuditor(stage, duration, [
      [at('walkIn'), at('walkIn') + 0.6, 'Spark walks in from off frame'],
      [at('hole'), at('climb'), 'sunk to the waist in the 0: his feet are below the floor by design'],
      [at('pullOut'), at('run0') + 1.0, 'wide shot down the line to infinity: Spark is small by design, then the camera catches him up'],
    ], 1.8),
  );
  yield* all(story(stage), stage.runner(duration));
});

function* story(s: TurnStage): ThreadGenerator {
  yield* coldOpen(s);
  yield* lineAct(s);
}
