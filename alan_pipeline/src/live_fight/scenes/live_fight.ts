import {Line, makeScene2D, Node, Txt} from '@motion-canvas/2d';
import {all, createSignal, ThreadGenerator, useTime, Vector2, waitFor} from '@motion-canvas/core';
import {frameAuditor} from '../../first_light/audit';
import {buildTurn, FLOOR, TurnStage} from '../../first_turn/world';
import {v2} from '../../first_angle/parts';
import {chopAct} from '../acts/chop';
import {duelAct, kitFor, XW} from '../acts/duel';
import {at, Cue, duration} from '../cues';
import {Foe, HEAT, pip} from '../foe';
import {backdrop, clock, DARK, loadNumbers, Mark, mark, Mood, NUM, Skin, TEAL, YELLOW} from '../live';

/** SPARK vs GEOMETRY, alive: the fight, with digits that fight back (docs/episodes/live_fight.md). */
export default makeScene2D(function* (view) {
  yield* loadNumbers();
  const s = buildTurn(view);
  clock.now = () => s.time();
  s.title.removeChildren();
  const word = (text: string, x: number, fill: string, size = 118) => new Txt({text, x, fill, fontFamily: NUM, fontSize: size, letterSpacing: 5, stroke: DARK, lineWidth: 16, strokeFirst: true});
  s.title.add(new Node({children: [word('SPARK', -385, TEAL), word('vs', -165, '#ffffff', 78), word('GEOMETRY', 175, YELLOW)]}));
  s.spawn(
    frameAuditor(s, duration, [
      [0, at('up') + 0.1, 'cold open and the cut to black'],
      [at('fling'), at('butt1') + 0.2, 'he is thrown'],
      [at('sky'), at('skyL'), 'bitten, straight up'],
      [at('chase'), at('wedge'), 'the chase'],
      [at('swal') - 0.4, at('kaboom') + 0.1, 'inside the monster'],
      [at('off9') + 0.9, duration, 'they ride out of the film'],
    ], 1.8),
  );
  const foe = new Foe(s.props);
  foe.closed(true);
  const room = createSignal<{p: Vector2; c: string} | null>(null);
  const lit = s as unknown as {room: typeof room};
  lit.room = room;
  backdrop(s, () => room()?.p ?? foe.head(), () => room()?.c ?? foe.col());
  const skin = new Skin(s);
  s.spawn(feel(skin));
  s.spawn(marks(s));
  yield* all(story(s, foe), s.runner(duration));
});

function* story(s: TurnStage, foe: Foe): ThreadGenerator {
  const k = kitFor(s);
  // The first corner he will cut off: 0.34 of a side of the triangle.
  const a = 0.34 * 2 * 133 * Math.sin(Math.PI / 3);
  const h = (a * Math.sqrt(3)) / 2;
  const tip = pip(s.props, [v2(-a / 2, h / 3), v2(0, (-2 * h) / 3), v2(a / 2, h / 3)], v2(XW, FLOOR - 4 - h / 3), HEAT['3']);
  tip.look(v2(-1, -0.4));
  yield* duelAct(s, k, foe, tip.node);
  yield* chopAct(s, k, foe, tip);
}

/** What his goggles show, cue by cue. */
const MOODS: [Cue, Mood][] = [
  ['open', 'wide'], ['cTrip', 'x'], ['cDown', 'wide'], ['up', 'dot'], ['drop', 'dot'], ['bonk', 'x'], ['land1', 'dot'], ['windF', 'mad'], ['dust', 'happy'], ['back', 'x'], ['land2', 'dot'], ['mad', 'mad'], ['st4', 'shut'],
  ['twist', 'mad'], ['ha1', 'happy'], ['huh1', 'dot'], ['fling', 'wide'], ['butt1', 'x'], ['stand1', 'wide'], ['guard', 'mad'], ['w1', 'x'], ['w2', 'wide'], ['w4', 'x'], ['w5', 'mad'], ['over', 'wide'], ['catch', 'mad'], ['grin1', 'happy'],
  ['yank', 'mad'], ['snap1', 'mad'], ['toss1', 'happy'], ['bow1', 'shut'], ['ha2', 'happy'], ['bite', 'wide'], ['rn1', 'x'], ['rn2', 'wide'], ['tug', 'shut'], ['off', 'x'], ['n1', 'wide'], ['grab', 'mad'], ['ha3', 'happy'],
  ['tri', 'wide'], ['punch', 'x'], ['butt2', 'x'], ['dizzy', 'dizzy'], ['smirk', 'dizzy'], ['tm1', 'x'], ['tm2', 'wide'], ['zen', 'shut'], ['chop4', 'mad'], ['twink', 'happy'], ['four', 'dot'], ['huh4', 'wide'], ['box', 'x'], ['mm1', 'dot'], ['mm3', 'wide'],
  ['shrugM', 'shut'], ['upW', 'mad'], ['landU', 'happy'], ['five', 'wide'], ['pr1', 'mad'], ['yank7', 'wide'], ['butt7', 'x'], ['ha7', 'dizzy'], ['rage', 'mad'], ['blow', 'happy'], ['bow2', 'shut'], ['nudge', 'dot'], ['turn1', 'wide'], ['flat', 'x'], ['peel', 'dizzy'], ['again', 'mad'],
  ['onTop', 'happy'], ['faster', 'wide'], ['butt3', 'x'], ['g1', 'dot'], ['g2', 'wide'], ['trip', 'x'], ['down', 'wide'], ['wedge', 'shut'], ['peek', 'dot'], ['ps1', 'wide'], ['ha4', 'happy'],
  ['rumb', 'dot'], ['rumb2', 'wide'], ['rise1', 'wide'], ['roar', 'shut'], ['glance', 'wide'], ['yell', 'x'], ['snatch', 'x'], ['hoist', 'wide'], ['ram', 'x'], ['sure', 'cute'], ['seize', 'wide'], ['fall9', 'x'], ['crush1', 'wide'], ['flee', 'wide'],
  ['stop9', 'shut'], ['halt9', 'cute'], ['pick9', 'mad'], ['face9', 'cute'], ['bump', 'happy'], ['glare', 'mad'], ['box9', 'shut'], ['bl2', 'dot'], ['bat9', 'mad'], ['eyeh', 'happy'], ['wheel9', 'mad'],
  ['kaboom', 'x'], ['landS', 'dizzy'], ['calm9', 'dot'], ['tiny', 'wide'], ['scar', 'cute'], ['kiss', 'happy'],
];
function* feel(skin: Skin): ThreadGenerator {
  for (const [c, m] of [...MOODS].sort((a, b) => at(a[0]) - at(b[0]))) {
    yield* waitFor(Math.max(0, at(c) - useTime()));
    skin.mood(m);
  }
}
const MARKS: [Cue, number, Mark, number][] = [
  ['open', 0.1, 'sweat', 1.4], ['bonk', 0.1, '!', 0.3], ['gig1', 0.1, '?', 0.3], ['huh1', 0, '?', 0.35], ['stand1', 0.05, '!', 0.4], ['w1', 0.02, 'stars', 0.25], ['over', 0, 'sweat', 0.35], ['bite', 0, '!', 0.4], ['rn1', 0, 'sweat', 0.8], ['tri', 0.1, '!', 0.4],
  ['dizzy', 0, 'stars', 1.0], ['four', 0, '?', 0.35], ['five', 0.05, '!', 0.3], ['butt7', 0, 'stars', 0.5], ['turn1', 0.05, '!', 0.6], ['peel', 0.4, 'stars', 0.4], ['faster', 0, 'sweat', 0.8], ['butt3', 0.05, 'stars', 0.5], ['g3', 0, 'sweat', 0.6],
  ['chase', 0.2, 'sweat', 1.4], ['down', 0, '!', 0.3], ['ps1', 0, 'sweat', 0.9], ['rumb', 0.1, '?', 0.4], ['rise3', 0, 'sweat', 0.7], ['yell', 0, '!', 0.3], ['hoist', 0, 'sweat', 1.6], ['sure', 0.1, '?', 0.45], ['crush1', 0.1, '!', 0.4],
  ['stop9', 0.1, 'sweat', 0.5], ['pick9', 0.05, '!', 0.3], ['landS', 0, 'stars', 0.6], ['kiss', 0.05, 'heart', 0.5], ['hug9', 0.15, 'heart', 1.1],
];
function* marks(s: TurnStage): ThreadGenerator {
  for (const [c, d, k, hold] of [...MARKS].sort((a, b) => at(a[0]) + a[1] - at(b[0]) - b[1])) {
    yield* waitFor(Math.max(0, at(c) + d - useTime()));
    s.spawn(mark(s, k, hold));
  }
}
void Line;
