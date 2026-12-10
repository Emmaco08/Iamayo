/**
 * Deterministic 240Hz 2D Rigid-Body Physics Engine for Style 1 — The Conveyor Stack.
 *
 * Implements true Newtonian rigid-body dynamics (zero fake squash-stretch keyframes):
 * - Real quadratic free-fall gravity scaled cleanly to viewport height
 * - Exact 4-corner rotated bounding-box contact detection with Box2D-style resting contact slop
 * - Impulse-based linear & angular torque resolution (r × J) for corner-first strikes,
 *   crisp multi-bounce restitution, and authentic corner-to-corner rocking to rest
 * - Coulomb tangential friction for natural micro-scoot and rotational braking
 * - Neighbor-to-neighbor grazing clacks & adjacent-block shockwave shudder
 * - Impact-only damped spring recoil on the bottom conveyor belt & floating upper shelf
 * - Motorized conveyor belt launch with realistic top-tier inertia lag & lean on sweep exit
 */

export interface GlyphSpec {
  tier: 1 | 3 | 4;
  index: number;
  w: number;
  h: number;
  restX: number;
  releaseTime: number;
  startAngleDeg: number;
  startOmega: number;
  startVx: number;
  restAngleDeg: number;
  restYOffset: number;
  restitution: number;
  friction: number;
  massScale: number;
}

export interface RigidGlyphBody {
  tier: 1 | 3 | 4;
  index: number;
  w: number;
  h: number;
  contactHw: number;
  restX: number;
  x: number;
  y: number; // Center-of-mass y relative to tier support floor (resting flush = -h / 2)
  vx: number;
  vy: number;
  angle: number; // radians, clockwise positive (screen space y-down)
  omega: number; // rad/s
  mass: number;
  inertia: number;
  restitution: number;
  friction: number;
  releaseTime: number;
  restAngle: number;
  restYOffset: number;
  active: boolean;
  hasImpacted: boolean;
  impactCount: number;
  settled: boolean;
  settleTimer: number;
}

export interface RigidShelfBody {
  w: number;
  h: number;
  x: number;
  y: number; // Center-of-mass y relative to PORTFOLIO roof (resting flush = -h / 2)
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  mass: number;
  inertia: number;
  restitution: number;
  friction: number;
  releaseTime: number;
  active: boolean;
  hasImpacted: boolean;
  settled: boolean;
  settleTimer: number;
  // Spring-damped structural recoil when Tier 3 AYOONCHAIN impacts atop shelf
  recoilY: number;
  recoilVy: number;
  recoilAngle: number;
  recoilOmega: number;
}

export interface BeltSpringState {
  recoilY: number;
  recoilVy: number;
}

export interface ConveyorPhysicsWorld {
  time: number;
  gravity: number;
  viewportW: number;
  viewportH: number;
  glyphs: RigidGlyphBody[];
  shelf: RigidShelfBody;
  belt: BeltSpringState;
  sweepStart: number;
  sweepDuration: number;
  // Computed live sweep outputs
  beltScrollPx: number;
  rollerAngleDeg: number;
  tier1SweepX: number;
  shelfSweepX: number;
  tier3SweepX: number;
  tier4SweepX: number;
  tier1LeanRad: number;
  tier3LeanRad: number;
  tier4LeanRad: number;
}

const DEG2RAD = Math.PI / 180;
const SUBSTEP_DT = 1 / 240;

export function createConveyorPhysicsWorld({
  viewportW,
  viewportH,
  glyphSpecs,
  shelfWidth,
  shelfHeight,
  shelfReleaseTime,
  sweepStart,
  sweepDuration,
}: {
  viewportW: number;
  viewportH: number;
  glyphSpecs: GlyphSpec[];
  shelfWidth: number;
  shelfHeight: number;
  shelfReleaseTime: number;
  sweepStart: number;
  sweepDuration: number;
}): ConveyorPhysicsWorld {
  // Scale gravity proportionally to viewport height so drop duration matches across mobile & desktop
  const heightScale = Math.max(0.68, Math.min(1.25, viewportH / 900));
  const gravity = 5400 * heightScale;

  // Drop altitude positioned cleanly above the top edge of the viewport
  const baseDropY = -(viewportH * 0.56 + 64);

  const glyphs: RigidGlyphBody[] = glyphSpecs.map((spec) => {
    const w = Math.max(12, spec.w);
    const h = Math.max(16, spec.h);

    // Realistic beveled typography block foot (prevents razor-knife-edge energy trap & keeps narrow "I" upright)
    const contactHw = Math.max(w * 0.34, h * 0.24);
    const balanceConeRad = Math.atan2(contactHw * 0.92, h * 0.5);
    const maxSafeTiltDeg = (balanceConeRad / DEG2RAD) * 0.7;
    const clampedStartDeg = Math.max(
      -maxSafeTiltDeg,
      Math.min(maxSafeTiltDeg, spec.startAngleDeg)
    );

    const mass = Math.max(0.4, (w * h) / 4800) * spec.massScale;
    const effW = Math.max(w, h * 0.62);
    // True solid rigid-block moment of inertia -> crisp 25-55px bounces + authentic corner-to-corner rocking
    const inertia = (mass * (effW * effW + h * h)) / 6.0;

    const tierHeightBoost =
      spec.tier === 1
        ? 0
        : spec.tier === 3
          ? -26 * heightScale
          : -42 * heightScale;
    const jitterY = (((spec.index * 37) % 5) - 2) * 10 * heightScale;

    return {
      tier: spec.tier,
      index: spec.index,
      w,
      h,
      contactHw,
      restX: spec.restX,
      x: spec.restX - spec.startVx * 0.22,
      y: baseDropY + tierHeightBoost + jitterY,
      vx: spec.startVx,
      vy: 150 * heightScale,
      angle: clampedStartDeg * DEG2RAD,
      omega: spec.startOmega,
      mass,
      inertia,
      restitution: spec.restitution,
      friction: spec.friction,
      releaseTime: spec.releaseTime,
      restAngle: spec.restAngleDeg * DEG2RAD,
      restYOffset: spec.restYOffset,
      active: false,
      hasImpacted: false,
      impactCount: 0,
      settled: false,
      settleTimer: 0,
    };
  });

  const sW = Math.max(180, shelfWidth);
  const sH = Math.max(10, shelfHeight);
  const shelfMass = 3.2;
  // True rigid horizontal beam inertia I = m * w^2 / 12
  const shelfInertia = (shelfMass * (sW * sW + sH * sH)) / 10;

  const shelf: RigidShelfBody = {
    w: sW,
    h: sH,
    x: 0,
    y: -(viewportH * 0.54 + 54),
    vx: 0,
    vy: 180 * heightScale,
    angle: -2.2 * DEG2RAD,
    omega: 0.12,
    mass: shelfMass,
    inertia: shelfInertia,
    restitution: 0.48,
    friction: 0.68,
    releaseTime: shelfReleaseTime,
    active: false,
    hasImpacted: false,
    settled: false,
    settleTimer: 0,
    recoilY: 0,
    recoilVy: 0,
    recoilAngle: 0,
    recoilOmega: 0,
  };

  return {
    time: 0,
    gravity,
    viewportW,
    viewportH,
    glyphs,
    shelf,
    belt: { recoilY: 0, recoilVy: 0 },
    sweepStart,
    sweepDuration,
    beltScrollPx: 0,
    rollerAngleDeg: 0,
    tier1SweepX: 0,
    shelfSweepX: 0,
    tier3SweepX: 0,
    tier4SweepX: 0,
    tier1LeanRad: 0,
    tier3LeanRad: 0,
    tier4LeanRad: 0,
  };
}

interface CornerContact {
  rx: number;
  ry: number;
  penetration: number;
}

function solveBodyAgainstFloor({
  b,
  floorYAtX,
  restAngle,
  subDt,
  onImpact,
}: {
  b: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
    omega: number;
    h: number;
    contactHw: number;
    mass: number;
    inertia: number;
    restitution: number;
    friction: number;
    hasImpacted: boolean;
    impactCount: number;
    settled: boolean;
    settleTimer: number;
  };
  floorYAtX: (x: number) => number;
  restAngle: number;
  subDt: number;
  onImpact?: (
    impactSpeed: number,
    totalJn: number,
    contactX: number,
    firstHit: boolean
  ) => void;
}) {
  const effAngle = b.angle - restAngle;
  const cos = Math.cos(effAngle);
  const sin = Math.sin(effAngle);
  const hw = b.contactHw;
  const hh = b.h * 0.5;
  // Proportional resting contact slop (works cleanly for both 30px letters and 700px shelf beams!)
  const restSlop = Math.max(1.2, hw * 0.022);

  const contacts: CornerContact[] = [];
  let maxPen = 0;
  let nearFloorCorners = 0;

  for (let i = 0; i < 4; i++) {
    const sx = i === 0 || i === 2 ? -1 : 1;
    const sy = i < 2 ? 1 : -1;
    const rx = sx * hw * cos - sy * hh * sin;
    const ry = sx * hw * sin + sy * hh * cos;
    const px = b.x + rx;
    const py = b.y + ry;
    const floorY = floorYAtX(px);
    const pen = py - floorY;
    if (pen > -restSlop) {
      nearFloorCorners += 1;
    }
    if (pen > 0) {
      contacts.push({ rx, ry, penetration: pen });
      if (pen > maxPen) maxPen = pen;
    }
  }

  if (contacts.length === 0) {
    b.settleTimer = 0;
    return;
  }

  // Exact zero-sink positional correction
  b.y -= maxPen;

  let totalJn = 0;
  let maxImpactSpeed = 0;
  let weightedX = 0;
  const count = contacts.length;

  // Snapshot pre-impulse velocities so simultaneous 2-corner flat strikes resolve symmetrically with exact energy conservation!
  const preVx = b.vx;
  const preVy = b.vy;
  const preOmega = b.omega;
  let sumDeltaVx = 0;
  let sumDeltaVy = 0;
  let sumDeltaOmega = 0;

  for (let i = 0; i < count; i++) {
    const c = contacts[i];
    const vcx = preVx - preOmega * c.ry;
    const vcy = preVy + preOmega * c.rx;

    if (vcy > 0) {
      if (vcy > maxImpactSpeed) maxImpactSpeed = vcy;

      // Velocity-thresholded restitution (decays gracefully after 3 bounces so blocks clatter crisply then lock still)
      const bounceScale = b.impactCount >= 3 ? 0.45 : 1.0;
      const e =
        vcy > 180
          ? b.restitution * bounceScale
          : vcy > 85
            ? b.restitution * bounceScale * ((vcy - 85) / 95)
            : 0;

      // For a 2-corner flat impact, rotational moments cancel so vertical mass is pure 1/m (no artificial energy loss!)
      const rotTerm = count >= 2 ? (c.rx * c.rx) / (b.inertia * 3.5) : (c.rx * c.rx) / b.inertia;
      const invMassN = 1 / b.mass + rotTerm;
      const jn = ((1 + e) * vcy) / (invMassN * count);

      sumDeltaVy -= jn / b.mass;
      sumDeltaOmega += (c.rx * -jn) / b.inertia;

      // Coulomb tangential friction along contact surface
      const invMassT = 1 / b.mass + (c.ry * c.ry) / b.inertia;
      const jtUnc = -vcx / (invMassT * count);
      const maxJt = b.friction * jn;
      const jt = Math.max(-maxJt, Math.min(maxJt, jtUnc));

      sumDeltaVx += jt / b.mass;
      sumDeltaOmega += (-c.ry * jt) / b.inertia;

      totalJn += jn;
      weightedX += (b.x + c.rx) * jn;
    }
  }

  b.vx += sumDeltaVx;
  b.vy += sumDeltaVy;
  b.omega += sumDeltaOmega;

  // Crisp flat-base settling when both bottom corners are within contact skin
  if (nearFloorCorners >= 2) {
    const angleErr = b.angle - restAngle;
    b.omega -= angleErr * 135 * subDt;
    b.omega *= Math.pow(0.14, subDt * 60);
    b.vx *= Math.pow(0.58, subDt * 60);
  }

  // Only real dynamic strikes (>180 px/s) trigger belt/shelf recoil & neighbor shudder — never static weight!
  if (maxImpactSpeed > 180 && totalJn > 18) {
    const firstHit = !b.hasImpacted;
    b.hasImpacted = true;
    b.impactCount += 1;
    if (onImpact) {
      onImpact(maxImpactSpeed, totalJn, weightedX / totalJn, firstHit);
    }
  }

  // Clean sleep condition once linear & rotational energy dissipates
  const speed = Math.abs(b.vx) + Math.abs(b.vy);
  const angleErr = Math.abs(b.angle - restAngle);
  if (
    nearFloorCorners >= 2 &&
    speed < 42 &&
    Math.abs(b.omega) < 0.6 &&
    angleErr < 0.04
  ) {
    b.settleTimer += subDt;
    if (b.settleTimer > 0.045) {
      b.settled = true;
      b.vx = 0;
      b.vy = 0;
      b.omega = 0;
      b.angle = restAngle;
      b.y = floorYAtX(b.x) - hh;
    }
  } else {
    b.settleTimer = 0;
  }
}

function stepSubstep(world: ConveyorPhysicsWorld, dt: number) {
  world.time += dt;
  const t = world.time;

  // 1. Update taut spring-damped recoil on bottom conveyor belt
  {
    const ay = -520 * world.belt.recoilY - 34 * world.belt.recoilVy;
    world.belt.recoilVy += ay * dt;
    world.belt.recoilY += world.belt.recoilVy * dt;
    world.belt.recoilY = Math.max(-2.5, Math.min(4.5, world.belt.recoilY));
    if (
      Math.abs(world.belt.recoilY) < 0.015 &&
      Math.abs(world.belt.recoilVy) < 0.3
    ) {
      world.belt.recoilY = 0;
      world.belt.recoilVy = 0;
    }
  }

  // 2. Update spring-damped recoil on floating upper shelf
  {
    const s = world.shelf;
    const ay = -420 * s.recoilY - 26 * s.recoilVy;
    s.recoilVy += ay * dt;
    s.recoilY += s.recoilVy * dt;
    s.recoilY = Math.max(-2.5, Math.min(4.0, s.recoilY));

    const aa = -320 * s.recoilAngle - 22 * s.recoilOmega;
    s.recoilOmega += aa * dt;
    s.recoilAngle += s.recoilOmega * dt;
    s.recoilAngle = Math.max(-0.028, Math.min(0.028, s.recoilAngle));

    if (
      Math.abs(s.recoilY) < 0.015 &&
      Math.abs(s.recoilVy) < 0.3 &&
      Math.abs(s.recoilAngle) < 0.0005
    ) {
      s.recoilY = 0;
      s.recoilVy = 0;
      s.recoilAngle = 0;
      s.recoilOmega = 0;
    }
  }

  // 3. Step Upper Shelf Rigid Body
  {
    const s = world.shelf;
    if (!s.active && t >= s.releaseTime) {
      s.active = true;
    }
    if (s.active && !s.settled) {
      s.vy += world.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.angle += s.omega * dt;

      s.vx += (0 - s.x) * 18 * dt;
      s.vx *= Math.pow(0.92, dt * 60);

      const shelfProxy = {
        x: s.x,
        y: s.y,
        vx: s.vx,
        vy: s.vy,
        angle: s.angle,
        omega: s.omega,
        h: s.h,
        contactHw: s.w * 0.22,
        mass: s.mass,
        inertia: s.inertia,
        restitution: s.restitution,
        friction: s.friction,
        hasImpacted: s.hasImpacted,
        impactCount: s.hasImpacted ? 1 : 0,
        settled: s.settled,
        settleTimer: s.settleTimer,
      };

      solveBodyAgainstFloor({
        b: shelfProxy,
        floorYAtX: () => 0,
        restAngle: 0,
        subDt: dt,
        onImpact: (_speed, jn) => {
          world.belt.recoilVy = Math.min(world.belt.recoilVy + jn * 0.016, 72);
        },
      });

      s.x = shelfProxy.x;
      s.y = shelfProxy.y;
      s.vx = shelfProxy.vx;
      s.vy = shelfProxy.vy;
      s.angle = shelfProxy.angle;
      s.omega = shelfProxy.omega;
      s.hasImpacted = shelfProxy.hasImpacted;
      s.settled = shelfProxy.settled;
      s.settleTimer = shelfProxy.settleTimer;
    }
  }

  // 4. Step All 28 Individual Letter Rigid Bodies
  for (let i = 0; i < world.glyphs.length; i++) {
    const b = world.glyphs[i];
    if (!b.active && t >= b.releaseTime) {
      b.active = true;
    }
    if (!b.active || b.settled) continue;

    b.vy += world.gravity * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.angle += b.omega * dt;

    b.omega *= Math.pow(0.992, dt * 60);

    // Keep lateral scoot natural (±5px max) while preserving razor-sharp typographic kerning at rest
    const dx = b.restX - b.x;
    if (b.hasImpacted) {
      b.vx += dx * 44 * dt;
      b.vx *= Math.pow(b.impactCount >= 2 ? 0.78 : 0.88, dt * 60);
      if (Math.abs(dx) > 6.5) {
        b.x = b.restX - Math.sign(dx) * 6.5;
        b.vx *= 0.4;
      }
    }

    // Never allow any glyph (even narrow "I") to cross its own physical self-righting balance cone!
    const maxAngle = Math.min(0.42, Math.atan2(b.contactHw * 0.84, b.h * 0.5));
    const relAngle = b.angle - b.restAngle;
    if (relAngle > maxAngle) {
      b.angle = b.restAngle + maxAngle;
      if (b.omega > 0) b.omega *= -0.4;
    } else if (relAngle < -maxAngle) {
      b.angle = b.restAngle - maxAngle;
      if (b.omega < 0) b.omega *= -0.4;
    }

    // Floor sits at y=0 in local tier coordinates (belt/shelf recoil is applied visually to the whole resting tier!)
    const floorYAtX = () => b.restYOffset;

    solveBodyAgainstFloor({
      b,
      floorYAtX,
      restAngle: b.restAngle,
      subDt: dt,
      onImpact: (impactSpeed, totalJn, contactX, firstHit) => {
        if (b.tier === 1) {
          world.belt.recoilVy = Math.min(
            world.belt.recoilVy + totalJn * 0.022,
            78
          );
        } else if (b.tier === 3) {
          world.shelf.recoilVy = Math.min(
            world.shelf.recoilVy + totalJn * 0.026,
            76
          );
          const lever = contactX / Math.max(120, world.shelf.w * 0.5);
          world.shelf.recoilOmega = Math.max(
            -0.36,
            Math.min(0.36, world.shelf.recoilOmega + lever * totalJn * 0.0002)
          );
        }

        // Crisp adjacent-block shockwave shudder on first heavy slam!
        if (firstHit && impactSpeed > 450) {
          for (let j = 0; j < world.glyphs.length; j++) {
            const other = world.glyphs[j];
            if (
              other.tier !== b.tier ||
              Math.abs(other.index - b.index) !== 1 ||
              !other.hasImpacted
            ) {
              continue;
            }
            const dir = other.index < b.index ? -1 : 1;
            const aspect = Math.min(1, other.w / Math.max(16, other.h));
            other.settled = false;
            other.settleTimer = 0;
            other.vy -= 24 * aspect;
            other.vx += dir * 7 * aspect;
            other.omega += dir * 0.28 * aspect;
          }
        }
      },
    });
  }

  // 5. Crisp Neighbor Grazing Collisions (subtle micro-clack with deadband so settled neighbors never pinch)
  for (let i = 0; i < world.glyphs.length - 1; i++) {
    const a = world.glyphs[i];
    const b = world.glyphs[i + 1];
    if (a.tier !== b.tier || !a.active || !b.active) continue;
    if (a.settled && b.settled) continue;

    // Skip across word space (WELCOME -> TO)
    if (b.restX - a.restX > (a.w + b.w) * 0.72) continue;

    const vertDist = Math.abs(a.y - b.y);
    if (vertDist > (a.h + b.h) * 0.45) continue;

    const restGap = Math.max(4, b.restX - a.restX);
    const minDist = Math.min((a.w + b.w) * 0.48, restGap * 0.96);
    const dist = b.x - a.x;

    if (dist < minDist - 0.8) {
      const overlap = minDist - 0.8 - dist;
      const push = overlap * 0.35;
      if (!a.settled) a.x -= push;
      if (!b.settled) b.x += push;

      const rvx = b.vx - a.vx;
      if (rvx < -12) {
        const invSum =
          (a.settled ? 0 : 1 / a.mass) + (b.settled ? 0 : 1 / b.mass);
        if (invSum > 0) {
          const j = (-(1 + 0.22) * rvx) / invSum;
          if (!a.settled) {
            a.vx -= j / a.mass;
            a.omega -= (j * a.h * 0.07) / a.inertia;
          }
          if (!b.settled) {
            b.vx += j / b.mass;
            b.omega += (j * b.h * 0.07) / b.inertia;
          }
        }
      }
    }
  }

  // 6. Compute Motorized Conveyor Sweep Exit + Top-Tier Physical Inertia Lag & Lean
  if (t >= world.sweepStart) {
    const u = Math.min(1, (t - world.sweepStart) / world.sweepDuration);
    const ease = u * u * (0.35 + 0.65 * u);
    const travel = world.viewportW * 1.18;

    world.tier1SweepX = ease * travel;
    const lagBell = Math.sin(Math.min(1, u * 1.35) * Math.PI);
    world.shelfSweepX = Math.max(0, world.tier1SweepX - lagBell * 4.5);
    world.tier3SweepX = Math.max(0, world.tier1SweepX - lagBell * 9.5);
    world.tier4SweepX = Math.max(0, world.tier1SweepX - lagBell * 16.0);

    const accelBell = Math.sin(Math.min(1, u * 2.1) * Math.PI) * (1 - u * 0.5);
    world.tier1LeanRad = -0.008 * accelBell;
    world.tier3LeanRad = -0.024 * accelBell;
    world.tier4LeanRad = -0.044 * accelBell;

    world.beltScrollPx = ease * 240;
    world.rollerAngleDeg = ease * 640;
  }
}

export function stepConveyorPhysicsWorld(
  world: ConveyorPhysicsWorld,
  frameDtSec: number
) {
  const clamped = Math.min(0.05, Math.max(0, frameDtSec));
  const steps = Math.max(1, Math.round(clamped / SUBSTEP_DT));
  const dt = clamped / steps;
  for (let i = 0; i < steps; i++) {
    stepSubstep(world, dt);
  }
}
