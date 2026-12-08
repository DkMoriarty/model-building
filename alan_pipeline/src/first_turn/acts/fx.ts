import {Line} from '@motion-canvas/2d';
import {all, easeInCubic, easeOutCubic, ThreadGenerator, useTime, Vector2, waitFor} from '@motion-canvas/core';
import {Stage} from '../../first_light/stage';

/** A decaying screen shake, deterministic (no random state). */
export function* shakeFx(s: Stage, amp: number, d: number): ThreadGenerator {
  const t0 = useTime();
  while (useTime() - t0 < d) {
    const u = (useTime() - t0) / d;
    const k = amp * (1 - u) * (1 - u);
    const t = useTime() * 60;
    s.shake(new Vector2(k * Math.sin(t * 2.3), k * Math.cos(t * 3.1)));
    yield* waitFor(1 / 60);
  }
  s.shake(Vector2.zero);
}

/** A burst of short strokes flying out of a world point and falling. */
export function* chips(s: Stage, at: Vector2, color: string, n = 8, speed = 260): ThreadGenerator {
  const tasks: ThreadGenerator[] = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.1 + 0.8 * ((i + 0.5) / n));
    const v = speed * (0.7 + 0.6 * (((i * 7) % 5) / 5));
    const c = new Line({
      points: [
        [-7, 0],
        [7, 0],
      ],
      stroke: color,
      lineWidth: 5,
      lineCap: 'round',
      position: at,
    });
    s.fx.add(c);
    const end = at.add(new Vector2(Math.cos(a) * v * 0.6, Math.sin(a) * v * 0.35 + 120));
    tasks.push(all(c.position(end, 0.6, easeOutCubic), c.rotation(360, 0.6), c.opacity(0, 0.6, easeInCubic)));
  }
  yield* all(...tasks);
}
