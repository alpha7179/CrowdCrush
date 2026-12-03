export interface PointSet {
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  s: Float32Array;
  t: Float32Array;
  g: Float32Array;
  q: Float32Array;
}

type Rnd = () => number;

function alloc(n: number): PointSet {
  return {
    x: new Float32Array(n),
    y: new Float32Array(n),
    z: new Float32Array(n),
    s: new Float32Array(n),
    t: new Float32Array(n),
    g: new Float32Array(n),
    q: new Float32Array(n),
  };
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

function writer(set: PointSet) {
  let k = 0;
  const max = set.x.length;
  return {
    get count() {
      return k;
    },
    get full() {
      return k >= max;
    },
    target(add: number) {
      return Math.min(max, k + Math.max(0, Math.round(add)));
    },
    push(x: number, y: number, z: number, s: number, t: number, g = 0, q = 0) {
      if (k >= max) return;
      set.x[k] = x;
      set.y[k] = y;
      set.z[k] = z;
      set.s[k] = s;
      set.t[k] = t;
      set.g[k] = g;
      set.q[k] = q;
      k++;
    },
  };
}

function transform(set: PointSet, yaw: number, pitch: number, dx: number, dy: number) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  for (let i = 0; i < set.x.length; i++) {
    const x = set.x[i] ?? 0;
    const y = set.y[i] ?? 0;
    const z = set.z[i] ?? 0;
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    set.x[i] = x1 + dx;
    set.y[i] = y2 + dy;
    set.z[i] = z2;
  }
}

const RINGS: [number, number, number, number][] = [
  [0.94, 0.94, -0.45, 1.18],
  [0.94, 0.94, 0.45, -1.18],
];

export function ringPos(ring: number, phi: number): [number, number, number] {
  const r = RINGS[ring];
  if (!r) return [0, 0, 0];
  const lx = r[0] * Math.cos(phi);
  const ly = r[0] * Math.sin(phi);

  const y1 = ly * Math.cos(r[3]);
  const z1 = ly * Math.sin(r[3]);
  const c = Math.cos(r[2]);
  const sn = Math.sin(r[2]);
  return [lx * c - y1 * sn, lx * sn + y1 * c - 0.02, z1];
}

export function denseCrowdPoints(n: number, rnd: Rnd): PointSet {
  const out = alloc(n);
  const w = writer(out);

  interface PersonSpec {
    px: number;
    pz: number;
    dist: number;
    ang: number;
    isCenter: boolean;
    ring: number;
  }

  const people: PersonSpec[] = [{ px: 0, pz: 0, dist: 0, ang: 0, isCenter: true, ring: 0 }];

  const ringConfigs: [number, number, number][] = [
    [6, 0.165, 1],
    [12, 0.325, 2],
    [18, 0.49, 3],
  ];

  for (const [cnt, radius, ringIdx] of ringConfigs) {
    for (let i = 0; i < cnt; i++) {
      const baseAng = (i / cnt) * Math.PI * 2 + (ringIdx % 2) * (Math.PI / cnt);
      const jitterR = (rnd() - 0.5) * 0.016;
      const jitterA = (rnd() - 0.5) * 0.035;
      const r = radius + jitterR;
      const a = baseAng + jitterA;
      const px = Math.cos(a) * r * 1.08;
      const pz = Math.sin(a) * r * 1.02;
      people.push({ px, pz, dist: r, ang: a, isCenter: false, ring: ringIdx });
    }
  }

  const ptsPerPerson = Math.floor((n * 0.88) / people.length);

  for (let pi = 0; pi < people.length; pi++) {
    const p = people[pi]!;
    const target = w.target(ptsPerPerson);

    const groupId = 100 + pi;
    const leanX = p.isCenter ? 0 : -Math.cos(p.ang) * 0.018;
    const leanZ = p.isCenter ? 0 : -Math.sin(p.ang) * 0.018;
    const baseY = p.isCenter ? -0.03 : p.ring * 0.015;

    const faceYaw = p.ang + Math.PI / 2;
    const cA = Math.cos(faceYaw);
    const sA = Math.sin(faceYaw);

    while (w.count < target && !w.full) {
      const part = rnd();

      if (part < 0.48) {
        const ph = rnd() * Math.PI * 2;
        const isRim = rnd() < 0.45;
        const u = isRim ? (rnd() - 0.5) * 0.35 : -0.25 - rnd() * 0.75;
        const rr = Math.sqrt(Math.max(0, 1 - u * u));
        const headR = p.isCenter ? 0.048 : 0.041;
        const nx = rr * Math.cos(ph);
        const ny = u;
        const nz = rr * Math.sin(ph);

        const x = p.px + leanX + nx * headR;
        const y = baseY - 0.19 + ny * headR * 1.05;
        const z = p.pz + leanZ + nz * headR;

        const topLight = clamp(0.65 - ny * 0.35 + nz * 0.15);
        const s = p.isCenter ? 1.0 : isRim ? 0.96 : clamp(0.7 + topLight * 0.3);
        const t = p.isCenter
          ? 0.98
          : p.ring === 1
            ? 0.08
            : p.ring === 2
              ? 0.28
              : 0.72;
        w.push(x, y, z, s, t, groupId, p.ang);
      } else if (part < 0.9) {
        const ty = rnd() * 0.75;
        const halfW = (p.isCenter ? 0.072 : 0.064) * (1 - ty * 0.25);
        const halfD = (p.isCenter ? 0.04 : 0.035) * (1 - ty * 0.2);

        const ph = rnd() * Math.PI * 2;
        const shell = rnd() < 0.88 ? 1 : 0.75 + rnd() * 0.25;
        const lx = Math.cos(ph) * halfW * shell;
        const lz = Math.sin(ph) * halfD * shell;

        const rx = lx * cA - lz * sA;
        const rz = lx * sA + lz * cA;

        const inwardDot = -(rx * Math.cos(p.ang) + rz * Math.sin(p.ang)) / (halfW || 1);
        const isPressingFront = inwardDot > 0.1;

        const x = p.px + leanX * (1 - ty * 0.4) + rx;
        const y = baseY - 0.11 + ty * 0.22;
        const z = p.pz + leanZ * (1 - ty * 0.4) + rz;

        const isTopShoulder = ty < 0.18;
        const s = p.isCenter ? 0.96 : isTopShoulder ? 0.94 : 0.62;
        const t = p.isCenter
          ? 0.92
          : p.ring === 1
            ? 0.03
            : p.ring === 2
              ? isPressingFront
                ? 0.06
                : 0.24
              : isPressingFront
                ? 0.16
                : 0.65;
        w.push(x, y, z, s, t, groupId, p.ang);
      } else {
        const side = rnd() < 0.5 ? -1 : 1;
        const u = rnd();
        if (p.isCenter) {
          const ax = side * (0.076 - u * 0.06);
          const ay = baseY - 0.09 + u * 0.04;
          const az = 0.05 + Math.sin(u * Math.PI) * 0.028;
          w.push(p.px + ax, ay, p.pz + az, 1.0, 0.02, groupId, p.ang);
        } else {
          const lx = side * 0.064 * (1 - u * 0.2);
          const lz = -0.018 - u * 0.038;
          const rx = lx * cA - lz * sA;
          const rz = lx * sA + lz * cA;
          w.push(
            p.px + leanX + rx,
            baseY - 0.09 + u * 0.12,
            p.pz + leanZ + rz,
            0.85,
            p.ring <= 2 ? 0.05 : 0.3,
            groupId,
            p.ang,
          );
        }
      }
    }
  }

  const nRings = w.target(n * 0.07);
  while (w.count < nRings && !w.full) {
    const ph = rnd() * Math.PI * 2;
    const isInnerShield = rnd() < 0.55;
    const r = isInnerShield ? 0.105 + (rnd() - 0.5) * 0.008 : 0.245 + (rnd() - 0.5) * 0.01;
    const x = Math.cos(ph) * r * 1.08;
    const z = Math.sin(ph) * r * 1.02;
    const y = isInnerShield ? -0.1 + (rnd() - 0.5) * 0.04 : -0.06 + Math.sin(ph * 6) * 0.015;
    w.push(x, y, z, 1.0, 0.02, 15, ph);
  }

  while (!w.full) {
    const sector = Math.floor(rnd() * 12);
    const ang = (sector / 12) * Math.PI * 2;
    const u = rnd();
    const r = 0.56 - u * 0.44;
    const x = Math.cos(ang) * r * 1.08 + (rnd() - 0.5) * 0.01;
    const z = Math.sin(ang) * r * 1.02 + (rnd() - 0.5) * 0.01;
    const y = -0.04 - u * 0.04;
    w.push(x, y, z, 0.96, 0.02, 16, u + sector * 0.3);
  }

  transform(out, -0.52, -0.68, 0.0, 0.02);
  return out;
}

export function vrHapticSuitPoints(n: number, rnd: Rnd): PointSet {
  const out = alloc(n);
  const w = writer(out);

  const vrScale = 0.36;
  const HX = 0.72;
  const halfH = (x: number) =>
    0.37 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / HX, 4.2)), 1 / 4.2);
  const NOSE = 0.24;
  const NC = -0.12;

  const bottomAt = (x: number) =>
    halfH(x) -
    (Math.abs(x - NC) < NOSE
      ? 0.2 * (0.5 + 0.5 * Math.cos((Math.PI * (x - NC)) / NOSE)) ** 0.8
      : 0);
  const lensZ = (x: number, y: number) => 0.3 * (1 - (x / HX) ** 2) + 0.05 * (1 - (y / 0.4) ** 2);
  const light = (nx: number, ny: number, nz: number) => {
    const m = Math.hypot(nx, ny, nz) || 1;
    return clamp(0.5 + 0.55 * ((-0.5 * nx - 0.7 * ny + 0.5 * nz) / m));
  };
  const inside = (x: number, y: number) => y >= -halfH(x) && y <= bottomAt(x);

  const pushVr = (lx: number, ly: number, lz: number, s: number, t: number) => {
    w.push(lx * vrScale, ly * vrScale, (lz + 0.18) * vrScale, s, t, 20, 0);
  };

  const nLens = w.target(n * 0.22);
  while (w.count < nLens && !w.full) {
    const x = (rnd() * 2 - 1) * HX;
    const y = (rnd() * 2 - 1) * 0.4;
    if (!inside(x, y)) continue;
    const grad = clamp(1 - (x / HX + 1) / 1.1);
    const refl = clamp(0.5 - (y / 0.4) * 0.6);
    pushVr(x, y, lensZ(x, y), 0.3 + 0.45 * grad + 0.14 * refl * grad, 0.88);
  }

  const nRim = w.target(n * 0.06);
  while (w.count < nRim && !w.full) {
    const x = (rnd() * 2 - 1) * HX;
    const top = rnd() < 0.5;
    const y = top ? -halfH(x) : bottomAt(x);
    pushVr(x, y, lensZ(x, y) - rnd() * 0.05, top ? 0.98 : 0.82, 0.96);
  }

  const dots: [number, number][] = [
    [-0.46, -0.24],
    [-0.4, -0.24],
    [0.28, -0.26],
    [0.34, -0.26],
  ];
  dots.forEach(([dx, dy]) => {
    for (let q = 0; q < 8; q++) {
      const x = dx + (rnd() - 0.5) * 0.016;
      const y = dy + (rnd() - 0.5) * 0.016;
      pushVr(x, y, lensZ(x, y) + 0.015, 1.0, 0.08);
    }
  });

  const arm = (sg: number, tau: number) => {
    const hook = Math.max(0, tau - 0.72);
    return {
      x: sg * (0.72 - 0.17 * tau * tau),
      y: -0.1 + 0.05 * tau + 3.0 * hook * hook,
      z: 0.02 - 0.8 * tau,
      r: tau < 0.22 ? 0.088 : 0.064 - 0.032 * clamp((tau - 0.22) / 0.78),
    };
  };
  const nArm = w.target(n * 0.15);
  while (w.count < nArm && !w.full) {
    const sg = rnd() < 0.5 ? -1 : 1;
    const tau = rnd();
    const p = arm(sg, tau);
    const ang = rnd() * Math.PI * 2;
    const nx = Math.cos(ang);
    const ny = Math.sin(ang);
    const seam = Math.abs(tau - 0.22) < 0.012 || Math.abs(tau - 0.52) < 0.009 ? 0.32 : 0;
    const base = tau < 0.22 ? 0.3 : 0.22;
    pushVr(
      p.x + nx * p.r,
      p.y + ny * p.r * 1.12,
      p.z,
      clamp(base + 0.5 * light(nx * sg, ny, 0) + seam),
      0.78,
    );
  }

  const suitScale = 0.81;
  const vestHalfW = (y: number): number => {
    if (y < -0.22) {
      return 0.29 + (y + 0.38) * 0.25;
    }
    if (y < 0.04) {
      return 0.34 - Math.abs(y + 0.1) * 0.08;
    }
    return 0.32 - (y - 0.04) * 0.16;
  };

  const vestNeckGap = (y: number): number => {
    if (y < -0.14) {
      return Math.max(0, (-0.14 - y) * 0.62);
    }
    return 0;
  };

  const vestDepth = (x: number, y: number): number => {
    const hw = vestHalfW(y) || 0.3;
    const nx = clamp(Math.abs(x) / hw, 0, 1);
    return 0.145 * Math.sqrt(Math.max(0.08, 1 - nx * nx * 0.82));
  };

  const colsX = [-0.19, -0.075, 0.075, 0.19];
  const rowsY = [-0.16, -0.05, 0.06, 0.17, 0.28];
  const nHapticNodes = w.target(n * 0.25);
  while (w.count < nHapticNodes && !w.full) {
    const ci = Math.floor(rnd() * colsX.length);
    const ri = Math.floor(rnd() * rowsY.length);
    const isFront = rnd() < 0.72;
    const cx = colsX[ci]! * (1 - ri * 0.035);
    const cy = rowsY[ri]!;
    const cz = (isFront ? 1 : -1) * (vestDepth(cx, cy) + 0.012);

    const a = rnd() * Math.PI * 2;
    const ring = rnd() < 0.65;
    const padR = ring ? 0.028 : 0.024 * Math.sqrt(rnd());
    const px = (cx + Math.cos(a) * padR) * suitScale;
    const py = (cy + Math.sin(a) * padR * 1.15) * suitScale;
    const pz = cz * suitScale;
    const phaseVal = ri * 0.7 + Math.abs(ci - 1.5) * 0.5;

    w.push(px, py, pz, isFront ? 1.0 : 0.8, ring ? 0.04 : 0.16, 21, phaseVal);
  }

  while (!w.full) {
    const y = -0.38 + rnd() * 0.76;
    const hw = vestHalfW(y);
    const gap = vestNeckGap(y);

    if (rnd() < 0.3) {
      const edgeType = rnd();
      if (edgeType < 0.45) {
        const sg = rnd() < 0.5 ? -1 : 1;
        const x = sg * hw;
        const z = (rnd() * 2 - 1) * vestDepth(x, y);
        w.push(x * suitScale, y * suitScale, z * suitScale, 0.95, 0.78, 22, y);
      } else if (edgeType < 0.75 && y >= -0.16) {
        const x = (rnd() < 0.5 ? -1 : 1) * 0.016;
        const z = vestDepth(0, y) + 0.005;
        w.push(x * suitScale, y * suitScale, z * suitScale, 0.92, 0.52, 22, y);
      } else {
        const sg = rnd() < 0.5 ? -1 : 1;
        const x = gap > 0 ? sg * gap : (rnd() * 2 - 1) * hw;
        const borderY = gap > 0 ? y : 0.38;
        const z = (rnd() < 0.75 ? 1 : -1) * vestDepth(x, borderY);
        w.push(x * suitScale, borderY * suitScale, z * suitScale, 0.96, 0.82, 22, borderY);
      }
    } else {
      const sg = rnd() < 0.5 ? -1 : 1;
      const xMag = gap + rnd() * Math.max(0.02, hw - gap);
      if (y < -0.12 && xMag > 0.24) continue;
      const x = sg * xMag;
      const d = vestDepth(x, y);
      const front = rnd() < 0.65 ? 1 : -1;
      const z = front * d;
      const lightVal = clamp(0.44 + front * 0.35 - (xMag / hw) * 0.2);
      w.push(x * suitScale, y * suitScale, z * suitScale, lightVal, 0.66, 22, y);
    }
  }

  return out;
}

export function dashboardRadarPoints(n: number, rnd: Rnd): PointSet {
  const out = alloc(n);
  const w = writer(out);

  const W = 1.32;
  const H = 0.84;
  const hw = W / 2;
  const hh = H / 2;

  const nFrame = w.target(n * 0.26);
  while (w.count < nFrame && !w.full) {
    const mode = rnd();
    if (mode < 0.44) {
      const horiz = rnd() < 0.6;
      const side = rnd() < 0.5 ? -1 : 1;
      const x = horiz ? (rnd() - 0.5) * W : side * hw;
      const y = horiz ? side * hh : (rnd() - 0.5) * H;
      const z = rnd() < 0.7 ? -0.04 : -0.08;
      w.push(x, y, z, 0.94, 0.86, 30, 0);
    } else if (mode < 0.68) {
      if (rnd() < 0.76) {
        const x = (rnd() - 0.5) * W;
        const y = -0.31;
        w.push(x, y, -0.03, 0.82, 0.78, 30, 1);
      } else {
        const dotIdx = Math.floor(rnd() * 3);
        const cx = -hw + 0.08 + dotIdx * 0.055;
        const cy = -0.365;
        const a = rnd() * Math.PI * 2;
        const r = 0.014 * Math.sqrt(rnd());
        w.push(
          cx + Math.cos(a) * r,
          cy + Math.sin(a) * r,
          -0.02,
          1.0,
          dotIdx === 0 ? 0.03 : 0.85,
          30,
          2,
        );
      }
    } else {
      const boxes = [
        { cx: -0.3, cy: 0.05, bw: 0.56, bh: 0.6 },
        { cx: 0.3, cy: -0.11, bw: 0.56, bh: 0.28 },
        { cx: 0.3, cy: 0.21, bw: 0.56, bh: 0.28 },
      ];
      const b = boxes[Math.floor(rnd() * boxes.length)]!;
      const horiz = rnd() < 0.56;
      const side = rnd() < 0.5 ? -1 : 1;
      const x = b.cx + (horiz ? (rnd() - 0.5) * b.bw : (side * b.bw) / 2);
      const y = b.cy + (horiz ? (side * b.bh) / 2 : (rnd() - 0.5) * b.bh);
      w.push(x, y, 0.01, 0.75, 0.76, 30, 3);
    }
  }

  const donutCx = -0.3;
  const donutCy = 0.05;
  const nDonut = w.target(n * 0.3);
  while (w.count < nDonut && !w.full) {
    const sub = rnd();
    if (sub < 0.82) {
      const ang = rnd() * Math.PI * 2;
      const normAng = ((ang + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (normAng < 0.08 || Math.abs(normAng - Math.PI * 1.52) < 0.08) continue;
      const isPrimaryArc = normAng < Math.PI * 1.52;

      const rOuter = isPrimaryArc ? 0.225 : 0.205;
      const rInner = 0.13;
      const isEdge = rnd() < 0.45;
      const r = isEdge
        ? rnd() < 0.55
          ? rOuter
          : rInner
        : rInner + rnd() * (rOuter - rInner);
      const zBase = isPrimaryArc ? 0.085 : 0.045;
      const zThick = (rnd() - 0.5) * 0.032;

      const x = donutCx + Math.cos(ang) * r;
      const y = donutCy + Math.sin(ang) * r;
      const z = zBase + zThick;
      w.push(
        x,
        y,
        z,
        isPrimaryArc ? (isEdge ? 1.0 : 0.88) : 0.72,
        isPrimaryArc ? (isEdge ? 0.02 : 0.12) : 0.84,
        31,
        normAng,
      );
    } else {
      const ang = rnd() * Math.PI * 2;
      const r = rnd() < 0.65 ? 0.068 : rnd() * 0.045;
      const x = donutCx + Math.cos(ang) * r;
      const y = donutCy + Math.sin(ang) * r;
      w.push(x, y, 0.09, 0.96, r > 0.05 ? 0.92 : 0.04, 31, ang);
    }
  }

  const barCardCx = 0.3;
  const barCardCy = -0.11;
  const fills = [0.86, 0.64, 0.92, 0.74];
  const nBars = w.target(n * 0.22);
  while (w.count < nBars && !w.full) {
    const row = Math.floor(rnd() * 4);
    const fillRatio = fills[row]!;
    const u = rnd();
    const barW = 0.46;
    const x = barCardCx - barW / 2 + u * barW;
    const yCenter = barCardCy - 0.085 + row * 0.056;
    const y = yCenter + (rnd() - 0.5) * 0.02;
    const isActive = u <= fillRatio;
    const isHighlightRow = row === 0 || row === 2;
    const z = isActive ? 0.08 : 0.035;

    w.push(
      x,
      y,
      z,
      isActive ? 0.98 : 0.48,
      isActive ? (isHighlightRow ? 0.04 : 0.88) : 0.72,
      32,
      row + u,
    );
  }

  const waveCx = 0.3;
  const waveCy = 0.21;
  const waveW = 0.48;
  while (!w.full) {
    const u = rnd();
    const x = waveCx - waveW / 2 + u * waveW;
    const mode = rnd();
    const wave1 =
      Math.sin(u * Math.PI * 3.2 - 0.4) * 0.058 + Math.cos(u * Math.PI * 1.6) * 0.024;
    const wave2 = Math.cos(u * Math.PI * 2.6 + 0.8) * 0.042;

    if (mode < 0.56) {
      const y = waveCy - wave1 + (rnd() - 0.5) * 0.01;
      w.push(x, y, 0.09, 1.0, 0.03, 33, u);
    } else if (mode < 0.82) {
      const isArea = rnd() < 0.5;
      const y = isArea ? waveCy + 0.09 - rnd() * (0.09 + wave1) : waveCy - wave2;
      w.push(x, y, 0.055, isArea ? 0.52 : 0.82, isArea ? 0.22 : 0.88, 33, u);
    } else {
      const peaks = [0.22, 0.54, 0.84];
      const pu = peaks[Math.floor(rnd() * peaks.length)]!;
      const px = waveCx - waveW / 2 + pu * waveW;
      const py =
        waveCy -
        (Math.sin(pu * Math.PI * 3.2 - 0.4) * 0.058 + Math.cos(pu * Math.PI * 1.6) * 0.024);
      const a = rnd() * Math.PI * 2;
      const r = 0.016 * Math.sqrt(rnd());
      w.push(px + Math.cos(a) * r, py + Math.sin(a) * r, 0.1, 1.0, 0.96, 33, pu);
    }
  }

  transform(out, -0.32, -0.22, 0.0, 0.01);
  return out;
}

export function dataAnalyticsPoints(n: number, rnd: Rnd): PointSet {
  const out = alloc(n);
  const w = writer(out);

  const floorY = 0.34;
  const barCount = 7;
  const barHeights = [0.24, 0.35, 0.3, 0.47, 0.43, 0.58, 0.68];
  const barX = (idx: number) => -0.51 + idx * 0.17;

  const trendY = (u: number) => {
    const idxF = clamp(u, 0, 1) * (barCount - 1);
    const i0 = Math.min(barCount - 2, Math.floor(idxF));
    const f = idxF - i0;
    const s = f * f * (3 - 2 * f);
    const h0 = barHeights[i0]!;
    const h1 = barHeights[i0 + 1]!;
    const h = h0 + (h1 - h0) * s;
    return floorY - h - 0.09;
  };

  const nAxes = w.target(n * 0.2);
  while (w.count < nAxes && !w.full) {
    const mode = rnd();
    if (mode < 0.55) {
      const isXLine = rnd() < 0.55;
      if (isXLine) {
        const gz = -0.26 + Math.floor(rnd() * 5) * 0.13;
        const gx = -0.64 + rnd() * 1.28;
        w.push(gx, floorY, gz, 0.72, 0.8, 40, 0);
      } else {
        const gx = -0.6 + Math.floor(rnd() * 9) * 0.15;
        const gz = -0.26 + rnd() * 0.52;
        w.push(gx, floorY, gz, 0.68, 0.76, 40, 0);
      }
    } else {
      const level = Math.floor(rnd() * 5);
      const gy = floorY - (level + 1) * 0.145;
      const gx = -0.64 + rnd() * 1.28;
      const isTick = gx < -0.58;
      w.push(gx, gy, -0.24, isTick ? 0.94 : 0.56, isTick ? 0.15 : 0.78, 40, level);
    }
  }

  const nBars = w.target(n * 0.45);
  const hw = 0.048;
  const hd = 0.052;
  while (w.count < nBars && !w.full) {
    const bi = Math.floor(rnd() * barCount);
    const cx = barX(bi);
    const bh = barHeights[bi]!;
    const topY = floorY - bh;
    const isHighlight = bi >= 5;

    const part = rnd();
    if (part < 0.26) {
      const lx = (rnd() * 2 - 1) * hw;
      const lz = -0.05 + (rnd() * 2 - 1) * hd;
      w.push(cx + lx, topY, lz, 0.98, isHighlight ? 0.04 : 0.88, 41, bi);
    } else if (part < 0.7) {
      const sx = rnd() < 0.5 ? -1 : 1;
      const sz = rnd() < 0.5 ? -1 : 1;
      const u = rnd();
      const y = floorY - u * bh;
      w.push(
        cx + sx * hw,
        y,
        -0.05 + sz * hd,
        0.92,
        isHighlight ? 0.06 + (1 - u) * 0.2 : 0.52 + u * 0.35,
        41,
        bi,
      );
    } else {
      const u = rnd();
      const y = floorY - u * bh;
      const frontFace = rnd() < 0.6;
      const lx = frontFace ? (rnd() * 2 - 1) * hw : (rnd() < 0.5 ? -1 : 1) * hw;
      const lz = -0.05 + (frontFace ? hd : (rnd() * 2 - 1) * hd);
      w.push(
        cx + lx,
        y,
        lz,
        0.65 + u * 0.25,
        isHighlight ? 0.1 + (1 - u) * 0.25 : 0.62,
        41,
        bi,
      );
    }
  }

  const nTrend = w.target(n * 0.26);
  const trendZ = 0.16;
  while (w.count < nTrend && !w.full) {
    const mode = rnd();
    if (mode < 0.48) {
      const u = rnd();
      const x = -0.51 + u * 1.02;
      const y = trendY(u) + (rnd() - 0.5) * 0.016;
      const z = trendZ + (rnd() - 0.5) * 0.016;
      w.push(x, y, z, 1.0, 0.02, 42, u);
    } else if (mode < 0.72) {
      const bi = Math.floor(rnd() * barCount);
      const u = bi / (barCount - 1);
      const cx = barX(bi);
      const cy = trendY(u);
      const th = rnd() * Math.PI * 2;
      const cs = rnd() * 2 - 1;
      const sn = Math.sqrt(Math.max(0, 1 - cs * cs));
      const nr = 0.03 * Math.cbrt(rnd());
      w.push(
        cx + sn * Math.cos(th) * nr,
        cy + sn * Math.sin(th) * nr,
        trendZ + cs * nr,
        1.0,
        rnd() < 0.45 ? 0.96 : 0.03,
        42,
        u,
      );
    } else {
      const u = rnd();
      const v = Math.pow(rnd(), 0.75);
      const x = -0.51 + u * 1.02;
      const top = trendY(u);
      const y = floorY - v * (floorY - top);
      w.push(x, y, trendZ - 0.01, 0.52 + v * 0.35, 0.12 + (1 - v) * 0.35, 42, u);
    }
  }

  while (!w.full) {
    const u = rnd();
    const x = -0.51 + u * 1.02;
    const y = trendY(u) + (rnd() - 0.5) * 0.028;
    const z = trendZ + 0.02 + (rnd() - 0.5) * 0.02;
    w.push(x, y, z, 1.0, 0.92, 43, u);
  }

  transform(out, -0.42, -0.34, 0.0, 0.02);
  return out;
}

export const visorPoints = denseCrowdPoints;
export const cloudArtPoints = vrHapticSuitPoints;
