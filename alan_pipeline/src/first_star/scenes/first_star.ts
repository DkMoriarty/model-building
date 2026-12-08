import {makeScene2D} from '@motion-canvas/2d';
import {all, ThreadGenerator} from '@motion-canvas/core';
import {frameAuditor} from '../../first_light/audit';
import {finaleAct, orbitAct} from '../acts/finale';
import {openingAct} from '../acts/opening';
import {buildEquation} from '../acts/equation';
import {triesAct} from '../acts/tries';
import {at, duration} from '../cues';
import {buildWorld, StarStage} from '../world';

/**
 * FIRST STAR. Spark lives on a tiny round world. One star falls out of his
 * sky; he wants to put it back. Gravity brings every throw back down, the
 * goggles-sling throws higher and still falls, a sideways sling throw goes
 * into orbit and hits him from behind, and a sling throw on the run is
 * faster than escape speed: the star goes home. One timeline, built from
 * audio/first_star/story.json by tools/first_star_timeline.py; every flight
 * comes from tools/first_star_plans.py.
 */
export default makeScene2D(function* (view) {
  const stage = buildWorld(view);
  buildEquation(stage);
  stage.spawn(
    frameAuditor(stage, duration, [
      [at('bonk2'), at('upLaugh') + 0.6, 'flat on his face: the rotated rig puts his feet where his head was; checked by eye'],
      [at('pullOut2'), at('pushEnd'), 'the star leaves; Spark is a small figure on the rim of his world, by design'],
    ], 1.8),
  );
  yield* all(story(stage), stage.runner(duration));
});

function* story(s: StarStage): ThreadGenerator {
  yield* openingAct(s);
  yield* triesAct(s);
  yield* orbitAct(s);
  yield* finaleAct(s);
}
