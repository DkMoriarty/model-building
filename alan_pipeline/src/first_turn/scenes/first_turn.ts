import {makeScene2D} from '@motion-canvas/2d';
import {all, ThreadGenerator} from '@motion-canvas/core';
import {frameAuditor} from '../../first_light/audit';
import {coldOpen} from '../acts/coldOpen';
import {hungerAct} from '../acts/hunger';
import {Cast, lineAct} from '../acts/line';
import {Plane, turnAct} from '../acts/turn';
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
      [at('infStir'), at('proofIn'), 'cut to infinity waking far down the line: Spark is off screen by design'],
      [at('infGrow'), at('iPoint'), 'cut to infinity growing on the false statement: Spark is off screen by design'],
      [at('roll'), at('rollStop'), 'the camera rides infinity down the line, then swings to the arena'],
      [at('blast'), at('knocked') + 0.3, 'the burp throws Spark across the frame'],
    ], 1.8),
  );
  yield* all(story(stage), stage.runner(duration));
});

function* story(s: TurnStage): ThreadGenerator {
  yield* coldOpen(s);
  const cast: Partial<Cast> = {};
  yield* lineAct(s, cast);
  const plane: Partial<Plane> = {};
  yield* turnAct(s, cast as Cast, plane);
  yield* hungerAct(s, cast as Cast, plane as Plane);
}
