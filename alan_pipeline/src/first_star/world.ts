import {Circle, Gradient, Line, Node, Txt, View2D} from '@motion-canvas/2d';
import {createSignal, easeInOutCubic, easeOutCubic, SimpleSignal, ThreadGenerator, Vector2} from '@motion-canvas/core';
import {Pose} from '../components/StickFigure';
import {BIPED, CHUNKY, strokeOf, withAlpha} from '../figureSpec';
import {buildStage, Stage, toAbs} from '../first_light/stage';
import {prng} from '../space_duel/physics';
import {Typography} from '../styles';
import {Flight, physics} from './cues';

/**
 * FIRST STAR's world: a tiny round planet (radius 20 m) under a night sky.
 * The planet's top is the stage floor; its centre is far below it. Spark
 * stands on the surface at an arc position (spark.x, in px along the
 * surface), mounted on a pivot at the planet's centre, so walking, jogging
 * and sprinting all follow the curve with no foot slip. The camera can roll,
 * so Spark stays upright wherever he is on his world. The sky is at
 * infinity: it turns with the camera's roll but never pans or zooms.
 */

export const PX = physics.px;
export const R_PX = physics.R * PX;
export const FLOOR = physics.floor;
export const C = new Vector2(0, FLOOR + R_PX);
export const STAR_GOLD = '#ffd166';
export const STAR_CORE = '#fff6dc';
export const SKY_R = 600; // where the socket sits in the sky, px from the frame centre
export const STRAP = '#5fbfb3';

const deg = (r: number) => (r * 180) / Math.PI;

/** A point on (or above) the planet: arc metres, height and forward offset (facing right) in metres. */
export function surf(sArc: number, up = 0, fwd = 0): Vector2 {
  const phi = sArc / physics.R;
  const r = physics.R + up;
  const x = r * Math.sin(phi) + fwd * Math.cos(phi);
  const yUp = r * Math.cos(phi) - fwd * Math.sin(phi);
  return new Vector2(x * PX, C.y - yUp * PX);
}
/** The unit "up" at a world point (away from the centre), y down. */
export function upAt(p: Vector2): Vector2 {
  return p.sub(C).normalized;
}
/** Arc metres of the surface point under a world point. */
export function arcOf(p: Vector2): number {
  return Math.atan2(p.x, C.y - p.y) * physics.R;
}

/** The star's position on a flight at time t (one sample per frame). */
export function flightAt(f: Flight, t: number): Vector2 {
  const i = Math.max(0, Math.min(f.path.length - 1, Math.round((t - f.t0) * 60)));
  const [x, y] = f.path[i];
  return new Vector2(x, y);
}
/** Velocity (px/s) on a flight at time t, from the samples. */
/** Put the star on a flight: position and velocity follow the plan, frame by frame. */
export function onFlight(s: StarStage, f: Flight): void {
  s.starPos(() => flightAt(f, s.time()));
  s.starVel(() => flightVel(f, s.time()));
}
export function flightVel(f: Flight, t: number): Vector2 {
  const i = Math.max(1, Math.min(f.path.length - 1, Math.round((t - f.t0) * 60)));
  const [x0, y0] = f.path[i - 1];
  const [x1, y1] = f.path[i];
  return new Vector2((x1 - x0) * 60, (y1 - y0) * 60);
}

export interface StarStage extends Stage {
  roll: SimpleSignal<number, void>;
  sky: Node;
  pivot: Node;
  mount: Node;
  /** The star: position in world px. */
  star: Node;
  starPos: SimpleSignal<Vector2, void>;
  /** The star's velocity (px/s), for the trailing strap. */
  starVel: SimpleSignal<Vector2, void>;
  /** The goggles strap: 'none', 'held' (hand to star), 'free' (trailing behind the star). */
  strap: SimpleSignal<'none' | 'held' | 'free', void>;
  strapHand: SimpleSignal<Vector2, void>;
  /** The socket: the star's own place in the sky (0 = star there, 1 = empty ring). */
  socket: Node;
  socketEmpty: SimpleSignal<number, void>;
  socketStar: Circle;
  surface: Node;
  /** Spark's stand height for a pose (pelvis y in the mount's frame). */
  standY(pose: Pose): number;
  /** A point in Spark's frame (forward/up metres from his soles) as world px. */
  local(fwd: number, up: number): Vector2;
  phi(): number;
  /** The sky direction (screen) of the socket, for the current roll. */
  socketScreen(): Vector2;
  worldToScreen(p: Vector2): Vector2;
}

export function buildWorld(view: View2D): StarStage {
  const base = buildStage(view, 'FIRST STAR', CHUNKY);
  const s = base as StarStage;
  // No room here: drop the lamp pool and the floor line.
  for (const c of [...s.back.children()]) c.remove();
  s.title.children()[1].remove();
  s.title.add(
    new Line({
      points: [
        [-280, 70],
        [280, 70],
      ],
      stroke: STAR_GOLD,
      lineWidth: 4,
    }),
  );
  const roll = createSignal(0);
  s.roll = roll;
  s.world.rotation(() => -roll());
  s.world.position(() => s.cam().scale(s.zoom()).rotate(-roll()).scale(-1).add(s.shake()));

  // ---- the sky: stars at infinity, turning with the roll only.
  const rand = prng(1969);
  const sky = new Node({rotation: () => -roll()});
  for (let i = 0; i < 320; i++) {
    const r = Math.sqrt(rand()) * 1250;
    const a = rand() * Math.PI * 2;
    const big = rand() < 0.08;
    const phase = rand() * 6.28;
    const rate = 0.6 + rand() * 1.6;
    const base = big ? 0.75 : 0.25 + rand() * 0.4;
    sky.add(
      new Circle({
        x: r * Math.cos(a),
        y: r * Math.sin(a),
        size: big ? 4.5 : 2 + rand() * 1.5,
        fill: rand() < 0.15 ? '#cfe3ff' : '#ffffff',
        opacity: () => base * (0.75 + 0.25 * Math.sin(s.time() * rate + phase)),
      }),
    );
  }
  const sockAng = (physics.socketDeg * Math.PI) / 180;
  const sockAt = new Vector2(SKY_R * Math.sin(sockAng), -SKY_R * Math.cos(sockAng));
  const socketEmpty = createSignal(0);
  s.socketEmpty = socketEmpty;
  const socketStar = new Circle({
    size: 14,
    fill: STAR_CORE,
    shadowColor: STAR_GOLD,
    shadowBlur: 24,
    opacity: () => 1 - socketEmpty(),
  });
  s.socketStar = socketStar;
  const twinkle = (len: number) =>
    new Line({
      points: [
        [-len, 0],
        [len, 0],
      ],
      stroke: STAR_CORE,
      lineWidth: 2,
      lineCap: 'round',
      opacity: () => (1 - socketEmpty()) * (0.55 + 0.35 * Math.sin(s.time() * 2.3)),
    });
  const ring = new Circle({
    size: 34,
    stroke: STAR_GOLD,
    lineWidth: 2,
    lineDash: [5, 6],
    opacity: () => socketEmpty() * 0.8,
    rotation: () => s.time() * 12,
  });
  const socket = new Node({position: sockAt, children: [ring, twinkle(16), new Node({rotation: 90, children: [twinkle(16)]}), socketStar]});
  sky.add(socket);
  s.socket = socket;
  s.sky = sky;
  view.insert(sky, 0);

  // ---- the planet: a soft halo, the body, a lit rim, and stones for scale.
  s.back.add(
    new Circle({
      position: C,
      size: (R_PX + 520) * 2,
      fill: new Gradient({
        type: 'radial',
        fromRadius: R_PX - 40,
        toRadius: R_PX + 520,
        stops: [
          {offset: 0, color: 'rgba(120,150,210,0.10)'},
          {offset: 1, color: 'rgba(120,150,210,0)'},
        ],
      }),
    }),
  );
  const tiers = strokeOf(BIPED) * 0.8;
  s.back.add(
    new Circle({
      position: C,
      size: R_PX * 2,
      fill: new Gradient({
        type: 'radial',
        from: [0, -R_PX * 0.6],
        to: [0, 0],
        fromRadius: 0,
        toRadius: R_PX * 1.3,
        stops: [
          {offset: 0, color: '#3a4152'},
          {offset: 1, color: '#1b1e27'},
        ],
      }),
      stroke: '#8a93a8',
      lineWidth: tiers * 0.66,
    }),
  );
  const surface = new Node({position: C});
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2 + rand() * 0.05;
    const size = 8 + rand() * 18;
    const k = new Circle({
      x: Math.sin(a) * (R_PX + size * 0.2),
      y: -Math.cos(a) * (R_PX + size * 0.2),
      width: size * 1.6,
      height: size,
      rotation: deg(a),
      fill: '#4a5165',
      stroke: '#8a93a8',
      lineWidth: 2,
    });
    // Keep the stage clear where the story happens.
    const arc = (a > Math.PI ? a - 2 * Math.PI : a) * physics.R;
    if (arc > -6 && arc < 10.5) continue;
    if (arc > -37 && arc < -23) continue;
    surface.add(k);
  }
  s.back.add(surface);
  s.surface = surface;

  // ---- Spark on the pivot at the planet's centre.
  const spark = s.spark.body;
  spark.remove();
  const pivot = new Node({position: C, rotation: () => deg(spark.x() / R_PX)});
  const mount = new Node({position: () => new Vector2(-spark.x(), -C.y)});
  pivot.add(mount);
  mount.add(spark);
  s.cast.add(pivot);
  s.pivot = pivot;
  s.mount = mount;

  // ---- the star and the goggles strap.
  const starPos = createSignal(new Vector2(0, -5000)) as unknown as SimpleSignal<Vector2, void>;
  s.starPos = starPos;
  const strap = createSignal<'none' | 'held' | 'free'>('none');
  s.strap = strap;
  const strapHand = createSignal(Vector2.zero) as unknown as SimpleSignal<Vector2, void>;
  s.strapHand = strapHand;
  // The free strap trails behind the star's motion.
  const starVel = createSignal(new Vector2(0, -1)) as unknown as SimpleSignal<Vector2, void>;
  s.starVel = starVel;
  const trailDir = () => {
    const v = starVel();
    return v.magnitude > 1 ? v.normalized : new Vector2(0, -1);
  };
  const strapEnd = () => {
    const p = starPos();
    if (strap() === 'held') return strapHand();
    return p.sub(trailDir().scale(physics.slingL * PX));
  };
  const strapLine = new Line({
    points: () => [starPos(), strapEnd()],
    stroke: STRAP,
    lineWidth: () => Math.max(3, 2.2 / s.zoom()),
    lineCap: 'round',
    opacity: () => (strap() === 'none' ? 0 : 1),
  });
  // The goggles' lenses ride on the star end of the strap.
  const lens = (k: number) =>
    new Circle({
      position: () => {
        const p = starPos();
        const d = strapEnd().sub(p).normalized;
        return p.add(d.scale(26)).add(d.perpendicular.scale(k * 9));
      },
      size: 16,
      fill: '#16302d',
      stroke: '#9ff0e6',
      lineWidth: 2.5,
      opacity: () => (strap() === 'none' ? 0 : 1),
    });
  const starR = physics.starR * PX;
  const glow = () => Math.max(1, 0.45 / s.zoom());
  const star = new Node({
    position: () => starPos(),
    children: [
      new Circle({
        size: () => starR * 7 * glow(),
        fill: new Gradient({
          type: 'radial',
          fromRadius: 0,
          toRadius: starR * 3.5,
          stops: [
            {offset: 0, color: withAlpha(STAR_GOLD, 0.45)},
            {offset: 1, color: withAlpha(STAR_GOLD, 0)},
          ],
        }),
        scale: () => glow(),
      }),
      new Circle({size: () => starR * 2 * glow(), fill: STAR_CORE, shadowColor: STAR_GOLD, shadowBlur: 20}),
    ],
  });
  s.props.add([strapLine, lens(-1), lens(1), star]);
  s.star = star;

  s.standY = (pose: Pose) => {
    const saved = spark.y();
    const savedPose = Object.fromEntries(Object.keys(pose).map(k => [k, spark.joints[k as keyof Pose]()]));
    spark.setPose(pose);
    spark.y(0);
    const sole = strokeOf(CHUNKY) * 0.5 * Math.abs(spark.scale.y());
    const footY = (n: Node) => n.absolutePosition().transformAsPoint(mount.worldToLocal()).y;
    const lowest = Math.max(footY(spark.bones.leftFoot), footY(spark.bones.rightFoot));
    const y = FLOOR - sole - lowest;
    spark.setPose(savedPose as Pose);
    spark.y(saved);
    return y;
  };
  s.phi = () => spark.x() / R_PX;
  s.local = (fwd: number, up: number) => {
    const f = spark.scale.x() < 0 ? -1 : 1;
    return surf(spark.x() / PX, up, fwd * f);
  };
  s.socketScreen = () => sockAt.rotate(-roll());
  s.worldToScreen = (p: Vector2) => toAbs(s, p).transformAsPoint(view.worldToLocal());
  return s;
}

/** Frame two world points (e.g. Spark's head and the star) inside the safe area, upright for the current roll. */
export function frameBoth(s: StarStage, a: () => Vector2, b: () => Vector2, opts: {pad?: number; maxZoom?: number; minZoom?: number; lift?: number} = {}): {cam: () => Vector2; zoom: () => number} {
  const pad = opts.pad ?? 260;
  const maxZoom = opts.maxZoom ?? 1.3;
  const minZoom = opts.minZoom ?? 0.1;
  const span = () => {
    const d = b().sub(a()).rotate(-s.roll());
    return {w: Math.abs(d.x) + pad * 2, h: Math.abs(d.y) + pad * 2};
  };
  const zoom = () => {
    const {w, h} = span();
    return Math.max(minZoom, Math.min(maxZoom, Math.min(1920 / w, 1080 / h) * 0.82));
  };
  const cam = () => a().add(b()).scale(0.5).add(new Vector2(0, -(opts.lift ?? 0)).rotate(s.roll()));
  return {cam, zoom};
}

/**
 * Blend the camera from where it is to a moving target over `d` seconds, then
 * follow it. With an `anchor` (a world point, e.g. Spark), the move keeps
 * that point gliding straight across the screen from where it starts to
 * where it ends, and the zoom changes geometrically, so a big pull-out never
 * swings the subject out of frame on the way.
 */
export function* camTo(s: StarStage, target: {cam: () => Vector2; zoom: () => number}, d: number, ease = easeInOutCubic, anchor?: () => Vector2): ThreadGenerator {
  const c0 = s.cam();
  const z0 = s.zoom();
  const k = createSignal(0);
  if (anchor) {
    const rot = () => s.roll();
    const scr = (c: Vector2, z: number) => anchor().sub(c).rotate(-rot()).scale(z);
    const q0 = scr(c0, z0);
    const zoom = () => z0 * Math.pow(target.zoom() / z0, ease(k()));
    s.zoom(zoom);
    s.cam(() => {
      const q = Vector2.lerp(q0, scr(target.cam(), target.zoom()), ease(k()));
      return anchor().sub(q.scale(1 / zoom()).rotate(rot()));
    });
  } else {
    s.cam(() => Vector2.lerp(c0, target.cam(), ease(k())));
    s.zoom(() => z0 + (target.zoom() - z0) * ease(k()));
  }
  yield* k(1, d, t => t);
  s.cam(() => target.cam());
  s.zoom(() => target.zoom());
}
/** Freeze the camera where it is now. */
export function holdCam(s: StarStage): void {
  s.cam(s.cam());
  s.zoom(s.zoom());
}

/** Sky roll to keep Spark upright. */
export function followRoll(s: StarStage): void {
  s.roll(() => deg(s.phi()));
}

/**
 * A label that names a rule after the audience has seen it work (style bible
 * section 7): gold letter-spaced caps over a monospace line of real numbers,
 * pinned next to a world point, kept inside the safe margin.
 */
export function label(s: StarStage, anchor: () => Vector2, title: string, body: string, offset: [number, number] = [0, -120]): Node {
  const node = new Node({opacity: 0});
  const t = new Txt({text: title, fill: STAR_GOLD, fontFamily: Typography.family, fontSize: 30, fontWeight: 700, letterSpacing: 9, y: -26});
  const b = new Txt({text: body, fill: '#e9ecf4', fontFamily: Typography.mono, fontSize: 30, y: 22});
  const rule = new Line({
    points: [
      [-150, -2],
      [150, -2],
    ],
    stroke: STAR_GOLD,
    lineWidth: 2,
    opacity: 0.8,
  });
  node.add([t, rule, b]);
  const halfW = 300;
  node.position(() => {
    const p = s.worldToScreen(anchor()).add(offset);
    return new Vector2(Math.max(-960 + 96 + halfW, Math.min(960 - 96 - halfW, p.x)), Math.max(-540 + 96 + 50, Math.min(540 - 96 - 50, p.y)));
  });
  s.hud.insert(node, 0);
  return node;
}
export function* showLabel(n: Node, hold: number): ThreadGenerator {
  yield* n.opacity(1, 0.3, easeOutCubic);
  yield* n.opacity(1, hold);
  yield* n.opacity(0, 0.4);
}

/**
 * A node's position in world space, from its own transforms up to the world
 * node only: unlike first_light's worldOf it does not read the camera, so a
 * camera that follows Spark (or the star in his hand) has no circular signal.
 */
export function worldOf(s: Stage, n: Node, local: Vector2 = Vector2.zero): Vector2 {
  let m = new DOMMatrix();
  for (let c: Node | null = n; c && c !== s.world; c = c.parent()) m = c.localToParent().multiply(m);
  return local.transformAsPoint(m);
}
