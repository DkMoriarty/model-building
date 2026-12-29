import {makeScene2D, Txt} from '@motion-canvas/2d';
import {all, ThreadGenerator} from '@motion-canvas/core';
import {frameAuditor} from '../../first_light/audit';
import {buildTurn, TurnStage} from '../../first_turn/world';
import {biteAct} from '../acts/bite';
import {playAct} from '../acts/play';
import {at, duration} from '../cues';

/** SPARK vs GEOMETRY: the angle that bites (docs/episodes/first_angle.md). */
export default makeScene2D(function* (view) {
  const s = buildTurn(view);
  (s.title.children()[0] as Txt).text('SPARK vs GEOMETRY');
  s.spawn(
    frameAuditor(s, duration, [
      [0, at('cUp') + 0.1, 'cold open and the cut to black'],
      [at('tossLand') - 0.6, at('back3') + 0.4, 'the shot follows the tossed angle into the dark'],
      [at('cam7'), at('glare7') + 0.5, 'the shot finds the monster in the dark, then swings to the arena'],
      [at('run9'), at('arr9') + 0.2, 'he runs back for the triangle; the camera catches him up'],
      [at('seeTri'), at('seeBack') + 0.05, 'what he sees: a cut to the triangle'],
    ], 1.8),
  );
  yield* all(story(s), s.runner(duration));
});

function* story(s: TurnStage): ThreadGenerator {
  const cast = yield* playAct(s);
  yield* biteAct(s, cast);
}
