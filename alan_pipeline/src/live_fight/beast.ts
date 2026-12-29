import {Circle, Line, Node} from '@motion-canvas/2d';
import {createSignal, SimpleSignal, Vector2, Vector2Signal} from '@motion-canvas/core';
import {FLOOR, TurnStage} from '../first_turn/world';
import {HEAT, pip, Pip, pol} from './foe';
import {clock, DARK, eye} from './live';

/**
 * Every corner Spark cut off, back as one thing. A dark body wearing the
 * scraps as spikes; each scrap is a little triangle with an eye of its own,
 * and that is all that is left when it bursts.
 */
const v2 = (x: number, y: number) => new Vector2(x, y);
export const LIME = '#b8ff3a';
export const BR = 270;
export const NS = 26;
const HIDE = '#0c0920';
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
type Num = SimpleSignal<number, void>;

export interface Shard extends Pip {
  free: Vector2Signal<void>;
  rot: Num;
  size: Num;
  /** 1 = part of the monster. */
  k: Num;
  /** Where it stands on the floor. */
  ground: number;
}
export interface Arm {
  on: Num;
  /** Where the arm ends, what the claws close round, and how wide. */
  tip: Vector2Signal<void>;
  grip: Vector2Signal<void>;
  r: Num;
}

export class Beast {
  public readonly pos: Vector2Signal<void> = Vector2.createSignal(v2(4090, FLOOR - 250));
  public readonly g = createSignal(0);
  public readonly swell = createSignal(1);
  public readonly sq = createSignal(0);
  public readonly lean = createSignal(0);
  public readonly open = createSignal(0);
  public readonly look: Vector2Signal<void> = Vector2.createSignal(v2(-0.8, 0.2));
  public readonly mad = createSignal(1);
  public readonly lid = createSignal(1);
  /** The eye that takes the hit. */
  public readonly ouch = createSignal(0);
  /** 1 = we can see into its stomach. */
  public readonly lamp = createSignal(0);
  /** All the scraps jump for joy. */
  public readonly cheer = createSignal(0);
  public readonly shards: Shard[] = [];
  public readonly arms: Arm[];
  public readonly gone = createSignal(false);

  public constructor(s: TurnStage) {
    const R = () => BR * this.g() * this.swell();
    const body = () => {
      const c = this.pos();
      const t = clock.now();
      return Array.from({length: 30}, (_, i) => {
        const r = R() * (i % 2 ? 1.02 : 0.9) * (1 + 0.025 * Math.sin(t * 4 + i * 1.7));
        const p = c.add(pol(i * 12, r).mul(v2(1 + this.sq(), 1 - this.sq())));
        return v2(p.x + this.sway(p.y), Math.min(FLOOR - 4, p.y));
      });
    };
    const here = () => (this.g() > 0.02 && !this.gone() ? 1 : 0);
    const root = new Node({opacity: here});
    this.arms = [-1, 1].map(() => ({on: createSignal(0), tip: Vector2.createSignal(this.pos()), grip: Vector2.createSignal(this.pos()), r: createSignal(60)}));
    s.props.add(root);
    // ---- arms, behind the body: a dark rope with spikes along it.
    const bend = (a: Arm, j: number) => {
      const p0 = this.pos().add(v2(-0.72 * R(), (j ? 0.25 : -0.2) * R()));
      const p2 = a.tip();
      const m = p0.add(p2).scale(0.5).add(v2(-20, -150 + 26 * Math.sin(clock.now() * 6 + j)));
      return (u: number) => p0.scale((1 - u) ** 2).add(m.scale(2 * u * (1 - u))).add(p2.scale(u * u));
    };
    this.arms.forEach((a, j) => {
      const pts = () => {
        const f = bend(a, j);
        return Array.from({length: 17}, (_, i) => f(i / 16));
      };
      const vis = () => (a.on() > 0.5 ? 1 : 0);
      root.add(new Line({points: pts, stroke: DARK, lineWidth: 62, lineCap: 'round', lineJoin: 'round', opacity: vis}));
      root.add(new Line({points: pts, stroke: LIME, lineWidth: 50, lineCap: 'round', lineJoin: 'round', opacity: vis}));
      root.add(new Line({points: pts, stroke: HIDE, lineWidth: 34, lineCap: 'round', lineJoin: 'round', opacity: vis}));
      // The claws are in front of whoever is in them.
      for (const q of [-155, -90, -25, 90]) {
        s.fx.add(
          new Line({
            closed: true,
            fill: HIDE,
            stroke: LIME,
            lineWidth: 7,
            lineJoin: 'round',
            opacity: () => vis() * here(),
            points: () => {
              const c = a.grip();
              const r = a.r();
              return [c.add(pol(q - 15, r + 26)), c.add(pol(q + 15, r + 26)), c.add(pol(q + 4, r * 0.62))];
            },
          }),
        );
      }
    });
    // ---- body
    root.add(new Line({points: body, closed: true, stroke: DARK, lineWidth: 26, lineJoin: 'round'}));
    root.add(new Line({points: body, closed: true, fill: HIDE, stroke: LIME, lineWidth: 10, lineJoin: 'round'}));
    // ---- scraps
    for (let i = 0; i < NS; i++) {
      const col = HEAT[['3', '4', '5', '6', '7'][i % 5]];
      const h = 44;
      const p = pip(s.props, [v2(-h * 0.87, h / 2), v2(0, -h), v2(h * 0.87, h / 2)], Vector2.zero, col);
      const sh: Shard = {...p, free: Vector2.createSignal(v2(-9999, 0)), rot: createSignal(0), size: createSignal(0.62), k: createSignal(0), ground: FLOOR - 4 - h * 0.31 - 5};
      const rim = i < 18;
      const a = rim ? 172 + (i * 196) / 17 : i < 22 ? 158 + (i - 18) * 14 : -14 + (i - 22) * 12;
      const f = rim ? 1.0 : 0.84;
      const slot = () => {
        const q = this.pos().add(pol(a, R() * f).mul(v2(1 + this.sq(), 1 - this.sq())));
        return v2(q.x + this.sway(q.y), Math.min(FLOOR - 30, q.y));
      };
      p.node.position(() => {
        const k = sh.k();
        const e = sh.free();
        const up = this.cheer() * 78 * Math.abs(Math.sin(clock.now() * 7.5 + i * 0.8));
        return k <= 0 ? e.add(v2(0, -up)) : Vector2.lerp(e, slot(), k).add(v2(0, -260 * 4 * k * (1 - k)));
      });
      p.node.rotation(() => lerp(sh.rot(), a + 90, sh.k()));
      p.node.scale(() => lerp(sh.size(), (0.85 + 0.5 * ((i * 7) % 5) / 5) * Math.max(0.3, this.g()) * this.swell(), sh.k()));
      this.shards.push(sh);
    }
    // ---- face, over the scraps
    const look = () => this.look();
    const lid = () => Math.max(this.lid(), clock.now() % 3.7 > 3.62 ? 1 : 0);
    const mouth = (top: boolean) => Array.from({length: 13}, (_, i) => {
      const u = i / 6 - 1;
      const base = 60 - 46 * u * u;
      return v2(u * 168, base + (1 - u * u) * (top ? -34 * this.open() : 14 + 150 * this.open()));
    });
    const teeth = (top: boolean, n: number) => Array.from({length: n}, (_, i) => new Line({
      closed: true,
      fill: '#ffffff',
      points: () => {
        const e = mouth(top);
        const at = (u: number) => {
          const x = u * 12;
          const j = Math.min(11, Math.floor(x));
          return Vector2.lerp(e[j], e[j + 1], x - j);
        };
        const u = (i + 0.5) / n;
        const h = (top ? 1 : -1) * (16 + 34 * Math.min(1, this.open())) * (1 - (2 * u - 1) ** 2 * 0.5);
        return [at(u - 0.44 / n), at(u + 0.44 / n), at(u).add(v2(0, h))];
      },
    }));
    root.moveToTop();
    const face = new Node({
      opacity: here,
      position: () => this.pos().add(v2(this.sway(this.pos().y - 60), 0)),
      rotation: () => this.lean() * 0.6,
      scale: () => v2(this.g() * this.swell() * (1 + this.sq()), this.g() * this.swell() * (1 - this.sq())),
      children: [
        new Node({y: () => -52 * this.lamp(), children: [
        new Line({closed: true, points: () => [...mouth(true), ...mouth(false).reverse()], fill: '#3a0716', stroke: LIME, lineWidth: 9, lineJoin: 'round'}),
        ...teeth(true, 9),
        ...teeth(false, 8),
        ]}),
        new Node({position: () => v2(-84, -86 - 34 * this.lamp()), children: [eye(58, () => LIME, look, () => Math.max(lid(), this.ouch()), () => this.mad(), -1), new Circle({size: 126, fill: '#ff3b5c', opacity: () => 0.42 * this.ouch()})]}),
        new Node({position: () => v2(70, -98 - 34 * this.lamp()), children: [eye(44, () => LIME, look, lid, () => this.mad(), 1)]}),
        new Node({position: () => v2(-2, -178 - 28 * this.lamp()), children: [eye(22, () => LIME, look, lid, () => 0, 1)]}),
        new Circle({y: 142, size: 224, fill: '#4a1238', stroke: LIME, lineWidth: 8, scale: () => this.lamp(), opacity: () => (this.lamp() > 0.02 ? 1 : 0), children: [new Circle({size: 170, fill: '#7a2350', opacity: 0.6})]}),
      ],
    });
    // Body first, scraps next, face last.
    for (const sh of this.shards) sh.node.moveToTop();
    s.props.add(face);
  }
  /** It leans from the floor up. */
  public sway(y: number): number {
    return Math.tan((this.lean() * Math.PI) / 180) * (FLOOR - y);
  }
  /** The middle of its stomach, and how wide it is. */
  public stomach(): {c: Vector2; r: number} {
    return {c: this.pos().add(v2(0, 142 * this.swell())), r: 112 * this.swell()};
  }
  public mouthAt(): Vector2 {
    return this.pos().add(v2(this.sway(this.pos().y), (64 + 58 * this.open()) * this.g() * this.swell()));
  }
  public eyeAt(): Vector2 {
    return this.pos().add(v2(-84 + this.sway(this.pos().y - 86), -86).scale(this.g() * this.swell()));
  }
}
