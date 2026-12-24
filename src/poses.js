/**
 * Standalone 4-second seamless animation choreography for a cute tiny pet turtle.
 *
 * Exports:
 *   pose(action, time, baby) -> { lift, swing, retract, bite, leaf, bob, blink }
 *
 * Actions: 'wave' | 'hide' | 'munch'
 * Timing : 4.0s C2-smooth seamless loops with playful baby vs. calm adult pacing,
 *          designed for crisp silhouette legibility at low resolution.
 */

const LOOP_SECONDS = 4;
const TAU = Math.PI * 2;

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function clampSigned(value) {
  return value < -1 ? -1 : value > 1 ? 1 : value;
}

function cleanZero(value) {
  return Math.abs(value) < 1e-12 ? 0 : value;
}

/** Perlin quintic smootherstep: C2-continuous with zero velocity & acceleration at ends. */
function smootherstep(x) {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Normalized linear progress of t through [start, end]. */
function seg(t, start, end) {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

/** C2 trapezoidal envelope: 0 -> 1 on [a,b], holds 1 on [b,c], 1 -> 0 on [c,d]. */
function pulse(t, a, b, c, d) {
  if (t <= a || t >= d) return 0;
  if (t < b) return smootherstep(seg(t, a, b));
  if (t <= c) return 1;
  return 1 - smootherstep(seg(t, c, d));
}

/** C2 asymmetric hill: rises 0 -> 1 on [a, peak], falls 1 -> 0 on [peak, b]. */
function hill(t, a, peak, b) {
  if (t <= a || t >= b) return 0;
  if (t < peak) return smootherstep(seg(t, a, peak));
  return 1 - smootherstep(seg(t, peak, b));
}

/**
 * Shapes a sine wave in [-1, 1] to snap smoothly through center and dwell slightly
 * at ±1 extremes so paw wags read crisply even on low-resolution sprites.
 */
function dwellSine(sineValue) {
  return sineValue * (1.28 - 0.28 * sineValue * sineValue);
}

function inWindow(t, start, end) {
  return t >= start && t <= end;
}

function wrapTime(time) {
  if (!Number.isFinite(time)) return 0;
  const wrapped = ((time % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;
  return wrapped === LOOP_SECONDS ? 0 : wrapped;
}

function makePose({
  lift = 0,
  swing = 0,
  retract = 0,
  tuck = 0,
  bite = 0,
  leaf = 0,
  bob = 0,
  blink = false,
}) {
  return {
    lift: cleanZero(clamp01(lift)),
    swing: cleanZero(clampSigned(swing)),
    retract: cleanZero(clamp01(retract)),
    tuck: cleanZero(clamp01(tuck)), // legs in, shell on the floor: stays through the peeks, which are the head's alone
    bite: cleanZero(clamp01(bite)),
    leaf: cleanZero(clamp01(leaf)),
    bob: cleanZero(clampSigned(bob)),
    blink: Boolean(blink),
  };
}

/**
 * WAVE: Friendly paw greeting.
 * - Adult: unhurried raise, 3 warm full-arc wags, poised head perk, gentle slow blink.
 * - Baby : eager pop-up raise, 5 bouncy energetic wags with hopping paw & head, double blink.
 */
function wavePose(t, isBaby) {
  const breath = (isBaby ? 0.09 : 0.06) * Math.sin(TAU * (t / LOOP_SECONDS));

  if (isBaby) {
    const wagStart = 0.44;
    const wagEnd = 3.19;
    const wagFade = 0.12;
    const wagCycles = 5;

    const wagEnv = pulse(t, wagStart, wagStart + wagFade, wagEnd - wagFade, wagEnd);
    const wagPhase = seg(t, wagStart, wagEnd) * wagCycles * TAU;
    const swing = wagEnv * dwellSine(Math.sin(wagPhase));

    // Paw rises eagerly, then dances with a lively arc at each wag peak.
    const liftBase = pulse(t, 0.12, 0.48, 3.14, 3.62);
    const lift = liftBase * (1 - 0.14 * (1 - Math.abs(swing)) * wagEnv);

    // Weight-shift anticipation dip -> joyful perk & rhythmic bounce -> playful settle.
    const anticipation = -0.32 * hill(t, 0.02, 0.16, 0.34);
    const perk = 0.48 * pulse(t, 0.24, 0.52, 3.06, 3.52);
    const wagBounce = 0.34 * wagEnv * Math.sin(wagPhase * 2 - Math.PI * 0.5);
    const settleDip = -0.22 * hill(t, 3.36, 3.58, 3.88);
    const bob = breath + anticipation + perk + wagBounce + settleDip;

    const blink = inWindow(t, 0.34, 0.47) || inWindow(t, 3.26, 3.4);

    return makePose({ lift, swing, bob, blink });
  }

  // Calm adult wave
  const wagStart = 0.62;
  const wagEnd = 3.02;
  const wagFade = 0.18;
  const wagCycles = 3;

  const wagEnv = pulse(t, wagStart, wagStart + wagFade, wagEnd - wagFade, wagEnd);
  const wagPhase = seg(t, wagStart, wagEnd) * wagCycles * TAU;
  const swing = wagEnv * dwellSine(Math.sin(wagPhase));

  // Graceful lift with a subtle sweeping arc synced to the wag.
  const liftBase = pulse(t, 0.18, 0.68, 2.98, 3.62);
  const lift = liftBase * (1 - 0.06 * (1 - Math.abs(swing)) * wagEnv);

  // Gentle anticipation dip, serene upright greeting, subtle sway-bob, soft settle.
  const anticipation = -0.18 * hill(t, 0.04, 0.22, 0.46);
  const perk = 0.42 * pulse(t, 0.32, 0.74, 2.92, 3.58);
  const swayBob = 0.14 * wagEnv * Math.sin(wagPhase - Math.PI * 0.35);
  const settleDip = -0.12 * hill(t, 3.36, 3.62, 3.92);
  const bob = breath + anticipation + perk + swayBob + settleDip;

  const blink = inWindow(t, 2.56, 2.74);

  return makePose({ lift, swing, bob, blink });
}

/**
 * HIDE: Tuck into shell, peek twice with rising curiosity, then emerge.
 * - Adult: deliberate tuck, two cautious peeks, calm relieved emergence.
 * - Baby : zippy shy dart in, two eager peek-a-boo pokes, joyful ta-da bounce on emerge.
 */
function hidePose(t, isBaby) {
  if (isBaby) {
    const shell = pulse(t, 0.08, 0.44, 2.68, 3.12);
    const peek1 = pulse(t, 0.74, 0.94, 1.18, 1.4);
    const peek2 = pulse(t, 1.68, 1.88, 2.16, 2.4);

    // Peek 1 pokes out to retract ~0.34; Peek 2 braves further to ~0.20.
    const retract = clamp01(shell - 0.66 * peek1 - 0.8 * peek2);

    const breath = 0.08 * Math.sin(TAU * (t / LOOP_SECONDS)) * (1 - retract);
    const startleHop = 0.38 * hill(t, 0.0, 0.09, 0.2);
    const tuckDuck = -0.44 * hill(t, 0.12, 0.28, 0.48);
    const peekBob1 = 0.54 * peek1;
    const peekBob2 = 0.66 * peek2 + 0.12 * peek2 * Math.sin(seg(t, 1.84, 2.2) * TAU);
    const emergeHop1 = 0.8 * hill(t, 2.92, 3.16, 3.44);
    const emergeDip = -0.24 * hill(t, 3.32, 3.48, 3.64);
    const emergeHop2 = 0.34 * hill(t, 3.54, 3.7, 3.92);

    const bob =
      breath +
      startleHop +
      tuckDuck +
      peekBob1 +
      peekBob2 +
      emergeHop1 +
      emergeDip +
      emergeHop2;

    // Alert blink on the second braver peek and a cheerful blink after popping out.
    const blink = inWindow(t, 1.96, 2.09) || inWindow(t, 3.34, 3.47);

    return makePose({ retract, tuck: shell, bob, blink });
  }

  // Calm adult hide
  const shell = pulse(t, 0.14, 0.72, 2.94, 3.58);
  const peek1 = pulse(t, 1.04, 1.28, 1.48, 1.72);
  const peek2 = pulse(t, 2.0, 2.26, 2.46, 2.72);

  // Peek 1 cautiously reaches retract ~0.42; Peek 2 reaches ~0.28.
  const retract = clamp01(shell - 0.58 * peek1 - 0.72 * peek2);

  const breath = 0.06 * Math.sin(TAU * (t / LOOP_SECONDS)) * (1 - retract);
  const noticePerk = 0.2 * hill(t, 0.02, 0.14, 0.28);
  const tuckDuck = -0.34 * hill(t, 0.18, 0.44, 0.74);
  const peekBob1 = 0.32 * peek1;
  const peekBob2 = 0.44 * peek2;
  const emergeLift = 0.38 * hill(t, 3.16, 3.54, 3.92);

  const bob = breath + noticePerk + tuckDuck + peekBob1 + peekBob2 + emergeLift;

  const blink = inWindow(t, 2.34, 2.48) || inWindow(t, 3.66, 3.84);

  return makePose({ retract, tuck: shell, bob, blink });
}

const ADULT_CHOMPS = [
  {
    openA: 0.16,
    peak: 0.5,
    closeB: 0.7,
    chewA: 0.72,
    chewPeak: 0.84,
    chewB: 0.98,
    eatA: 0.52,
    eatB: 0.72,
    eatAmount: 0.33,
    biteAmp: 0.94,
    chewAmp: 0.22,
    bobUp: 0.38,
    bobDown: -0.46,
    chewBob: 0.16,
  },
  {
    openA: 1.1,
    peak: 1.44,
    closeB: 1.64,
    chewA: 1.66,
    chewPeak: 1.78,
    chewB: 1.92,
    eatA: 1.46,
    eatB: 1.66,
    eatAmount: 0.33,
    biteAmp: 0.92,
    chewAmp: 0.2,
    bobUp: 0.36,
    bobDown: -0.46,
    chewBob: 0.15,
  },
  {
    openA: 2.04,
    peak: 2.4,
    closeB: 2.6,
    chewA: 2.62,
    chewPeak: 2.76,
    chewB: 2.92,
    eatA: 2.42,
    eatB: 2.62,
    eatAmount: 0.34,
    biteAmp: 1.0,
    chewAmp: 0.24,
    bobUp: 0.44,
    bobDown: -0.54,
    chewBob: 0.18,
  },
];

const BABY_CHOMPS = [
  {
    openA: 0.08,
    peak: 0.28,
    closeB: 0.4,
    chewA: 0.42,
    chewPeak: 0.51,
    chewB: 0.62,
    eatA: 0.29,
    eatB: 0.41,
    eatAmount: 0.24,
    biteAmp: 0.9,
    chewAmp: 0.32,
    bobUp: 0.54,
    bobDown: -0.64,
    chewBob: 0.24,
  },
  {
    openA: 0.7,
    peak: 0.9,
    closeB: 1.02,
    chewA: 1.04,
    chewPeak: 1.13,
    chewB: 1.24,
    eatA: 0.91,
    eatB: 1.03,
    eatAmount: 0.25,
    biteAmp: 0.94,
    chewAmp: 0.3,
    bobUp: 0.56,
    bobDown: -0.66,
    chewBob: 0.24,
  },
  {
    openA: 1.32,
    peak: 1.52,
    closeB: 1.64,
    chewA: 1.66,
    chewPeak: 1.75,
    chewB: 1.86,
    eatA: 1.53,
    eatB: 1.65,
    eatAmount: 0.25,
    biteAmp: 0.96,
    chewAmp: 0.32,
    bobUp: 0.58,
    bobDown: -0.68,
    chewBob: 0.24,
  },
  {
    openA: 1.96,
    peak: 2.2,
    closeB: 2.34,
    chewA: 2.36,
    chewPeak: 2.49,
    chewB: 2.64,
    eatA: 2.21,
    eatB: 2.35,
    eatAmount: 0.26,
    biteAmp: 1.0,
    chewAmp: 0.34,
    bobUp: 0.68,
    bobDown: -0.78,
    chewBob: 0.28,
  },
];

/**
 * MUNCH: Expressive leaf-eating loop.
 * Each chomp lifts the head while opening wide, snaps shut as the leaf shrinks,
 * and follows with a cozy chew. The app plays it once, so the leaf slides in at the
 * start and is gone at the end instead of growing back.
 */
function munchPose(t, isBaby) {
  const chomps = isBaby ? BABY_CHOMPS : ADULT_CHOMPS;
  let bite = 0;
  let eaten = 0;
  let bob = (isBaby ? 0.08 : 0.05) * Math.sin(TAU * (t / LOOP_SECONDS));

  for (let i = 0; i < chomps.length; i++) {
    const c = chomps[i];
    const mainBite = c.biteAmp * hill(t, c.openA, c.peak, c.closeB);
    const chewBite = c.chewAmp * hill(t, c.chewA, c.chewPeak, c.chewB);
    if (mainBite > bite) bite = mainBite;
    if (chewBite > bite) bite = chewBite;

    // Leaf shrinks cleanly during the jaw-closing chomp impact.
    eaten += c.eatAmount * smootherstep(seg(t, c.eatA, c.eatB));

    // Head lifts slightly on mouth open, nods firmly into the chomp, then gently chews.
    bob += c.bobUp * hill(t, c.openA, c.peak - 0.03, c.closeB - 0.04);
    bob += c.bobDown * hill(t, c.peak - 0.02, c.closeB, c.chewA + 0.06);
    bob += c.chewBob * hill(t, c.chewA, c.chewPeak, c.chewB);
  }

  const leaf = clamp01(smootherstep(seg(t, 0, 0.22)) - eaten);

  if (isBaby) {
    // Happy tummy double-hop after finishing the leaf.
    bob += 0.72 * hill(t, 2.7, 2.92, 3.16);
    bob += -0.24 * hill(t, 3.08, 3.22, 3.36);
    bob += 0.4 * hill(t, 3.28, 3.48, 3.74);
  } else {
    // Content slow nod / sigh after savoring the last bite.
    bob += 0.26 * hill(t, 2.98, 3.24, 3.56);
  }

  const blink = isBaby
    ? inWindow(t, 1.16, 1.28) || inWindow(t, 2.96, 3.1)
    : inWindow(t, 3.04, 3.23);

  return makePose({ bite, leaf, bob, blink });
}

/** Gentle breathing fallback for any unrecognized action name. */
function idlePose(t, isBaby) {
  const phase = TAU * (t / LOOP_SECONDS);
  const bob = (isBaby ? 0.24 : 0.14) * Math.sin(phase * (isBaby ? 2 : 1));
  const blink = isBaby
    ? inWindow(t, 1.4, 1.53) || inWindow(t, 3.2, 3.33)
    : inWindow(t, 2.8, 2.98);
  return makePose({ bob, blink });
}

/**
 * Compute the turtle's expressive pose for a given action, time (seconds), and age.
 *
 * @param {'wave'|'hide'|'munch'} action - Animation action name.
 * @param {number} time - Elapsed time in seconds (loops seamlessly every 4s).
 * @param {boolean} baby - True for playful baby timing, false for calm adult timing.
 * @returns {{
 *   lift: number,
 *   swing: number,
 *   retract: number,
 *   bite: number,
 *   leaf: number,
 *   bob: number,
 *   blink: boolean
 * }}
 */
export function pose(action, time = 0, baby = false) {
  const t = wrapTime(time);
  const isBaby = Boolean(baby);
  const key = typeof action === 'string' ? action.trim().toLowerCase() : '';

  switch (key) {
    case 'wave':
      return wavePose(t, isBaby);
    case 'hide':
      return hidePose(t, isBaby);
    case 'munch':
      return munchPose(t, isBaby);
    default:
      return idlePose(t, isBaby);
  }
}

export default pose;
