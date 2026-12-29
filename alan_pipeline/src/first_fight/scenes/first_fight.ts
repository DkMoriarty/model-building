import {Line, makeScene2D, Node, Txt} from '@motion-canvas/2d';
import {all, ThreadGenerator} from '@motion-canvas/core';
import {INK} from '../../components/maths';
import {frameAuditor} from '../../first_light/audit';
import {buildTurn, FLOOR, TurnStage} from '../../first_turn/world';
import {chopAct} from '../acts/chop';
import {duelAct, kitFor, XW} from '../acts/duel';
import {at, duration} from '../cues';
import {Foe} from '../foe';

/** SPARK vs GEOMETRY, the fight: every hit gives it another side (docs/episodes/first_fight.md). */
export default makeScene2D(function* (view) {
  const s = buildTurn(view);
  (s.title.children()[0] as Txt).text('SPARK vs GEOMETRY');
  s.spawn(
    frameAuditor(s, duration, [
      [0, at('up') + 0.1, 'cold open and the cut to black'],
      [at('fling'), at('butt1') + 0.2, 'he is thrown'],
      [at('sky'), at('skyL'), 'bitten, straight up'],
      [at('chase'), at('wedge'), 'the chase'],
      [at('run5'), duration, 'he runs out of the film'],
    ], 1.8),
  );
  yield* all(story(s), s.runner(duration));
});

function* story(s: TurnStage): ThreadGenerator {
  const k = kitFor(s);
  // The first corner he will cut off: 0.34 of a side of the triangle.
  const a = 0.34 * 2 * 133 * Math.sin(Math.PI / 3);
  const h = (a * Math.sqrt(3)) / 2;
  const wedge = new Node({position: [XW, FLOOR - 4 - h / 3], children: [new Line({points: [[-a / 2, h / 3], [0, (-2 * h) / 3], [a / 2, h / 3]], closed: true, fill: INK, stroke: INK, lineWidth: 7, lineJoin: 'round'})]});
  s.props.add(wedge);
  const foe = new Foe(s.props);
  foe.closed(true);
  yield* duelAct(s, k, foe, wedge);
  yield* chopAct(s, k, foe, wedge);
}
