import { useEffect, useRef } from 'react';
import type { PageKey } from '../i18n/types';
import {
  cloudArtPoints,
  dashboardRadarPoints,
  dataAnalyticsPoints,
  ringPos,
  visorPoints,
  type PointSet,
} from './particleShapes';

interface Props {
  label: string;
  page?: PageKey;
  wordA?: string;
  wordB?: string;
  className?: string;
}

const CLOUD_K = 0.8;
const COLS = 46;
const ROWS = 30;
const TERRAIN_POINTS = 54000;
const STARS = 110;
const N = 6200;
const DEPTH = 26;
const HOLD = 3.4;
const MORPH = 1.7;
const STAGES = 2;
const ZMIN = -3;
const GXN = COLS * 2 + 1;
const GZN = (ROWS - ZMIN) * 2 + 1;

function readColor(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function rgbTriple(hex: string, fb: [number, number, number]): [number, number, number] {
  const h = hex.replace('#', '');
  if (h.length !== 6) return fb;
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

interface Target {
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  s: Float32Array;
  c: Float32Array;
  g: Float32Array;
  q: Float32Array;
}

export function GridField({
  label,
  page = 'overview',
  wordA = 'CROWD',
  wordB = 'CRUSH',
  className = '',
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;

    const showWave = page !== 'dashboard';

    let reduce = false;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
    void 0;
  }
    const fg = rgbTriple(readColor('--text', '#E2CCD2'), [226, 204, 210]);
    const accent = rgbTriple(readColor('--accent', '#FF4D5E'), [255, 77, 94]);
    const strong = rgbTriple(readColor('--text-strong', '#FCF4F6'), [252, 244, 246]);

    const rnd = (() => {
      let s = 1234567;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    })();

    const tx = new Float32Array(TERRAIN_POINTS);
    const tz = new Float32Array(TERRAIN_POINTS);
    const inv0 = 1 / ((ZMIN + 9) * (ZMIN + 9));
    const inv1 = 1 / ((ROWS + 9) * (ROWS + 9));
    for (let i = 0; i < TERRAIN_POINTS; i++) {
      tx[i] = rnd() * COLS;
      tz[i] = 1 / Math.sqrt(inv0 - rnd() * (inv0 - inv1)) - 9;
    }
    const starX = Array.from({ length: STARS }, () => rnd());
    const starY = Array.from({ length: STARS }, () => rnd());
    const starP = Array.from({ length: STARS }, () => rnd() * Math.PI * 2);

    const hg = new Float32Array(GXN * GZN);
    const sg = new Float32Array(GXN * GZN);
    const ng = new Float32Array(GXN * GZN);

    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const pvx = new Float32Array(N);
    const pvy = new Float32Array(N);

    const delay = new Float32Array(N);
    const delay2 = new Float32Array(N);
    const phase = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      delay[i] = rnd();
      delay2[i] = rnd();
      phase[i] = rnd() * Math.PI * 2;
    }
    let targets: Target[] = [];

    let w = 0;
    let h = 0;
    let U = 200;
    let cx = 0;
    let cy = 0;
    let img: ImageData | null = null;
    const rot = { yaw: 0, pitch: 0 };
    const ptr = { x: -1, y: -1, sx: -1, sy: -1, power: 0 };
    let raf = 0;
    let visible = true;
    let alive = true;
    let clockAcc = 0;
    let lastT = 0;
    let tm = 0;
    let cloudS = 200;
    let waveDy = 0;
    let waveRoll = 0;
    const t0 = performance.now();

    const textTarget = (word: string, targetW: number, maxH: number, tint: number): Target => {
      const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
      const probe = document.createElement('canvas').getContext('2d');
      const base = 100;
      let size = base;
      if (probe) {
        probe.font = `900 ${base}px ${family}`;
        size = Math.min((targetW / (probe.measureText(word).width || 1)) * base, maxH / 0.78);
      }
      const tc = document.createElement('canvas');
      const tctx = tc.getContext('2d', { willReadFrequently: true });
      const out: Target = {
        x: new Float32Array(N),
        y: new Float32Array(N),
        z: new Float32Array(N),
        s: new Float32Array(N),
        c: new Float32Array(N),
        g: new Float32Array(N),
        q: new Float32Array(N),
      };
      if (!tctx) return out;
      tctx.font = `900 ${size}px ${family}`;
      const tw = Math.ceil(tctx.measureText(word).width) + 4;
      tc.width = tw;
      tc.height = Math.ceil(size * 1.2);
      tctx.font = `900 ${size}px ${family}`;
      tctx.textBaseline = 'middle';
      tctx.fillStyle = '#fff';
      tctx.fillText(word, 2, size * 0.6);
      const data = tctx.getImageData(0, 0, tc.width, tc.height).data;
      const list: number[] = [];
      for (let y = 0; y < tc.height; y++) {
        for (let x = 0; x < tc.width; x++) {
          if ((data[(y * tc.width + x) * 4 + 3] ?? 0) > 128) list.push(x, y);
        }
      }
      const cnt = list.length / 2;
      if (cnt === 0) return out;
      for (let i = 0; i < N; i++) {
        const k = Math.floor(rnd() * cnt) * 2;
        const front = rnd() < 0.4;
        const d = front ? 0 : rnd() * DEPTH;
        out.x[i] = (list[k] ?? 0) - tc.width / 2 + d * 0.55;
        out.y[i] = (list[k + 1] ?? 0) - tc.height / 2 + d * 0.55;
        out.z[i] = -d;
        out.s[i] = front ? 1 : 0.72 - (d / DEPTH) * 0.4;
        out.c[i] = tint;
      }
      return out;
    };

    const fromSet = (set: PointSet, scale: number): Target => {
      const out: Target = {
        x: new Float32Array(N),
        y: new Float32Array(N),
        z: new Float32Array(N),
        s: new Float32Array(N),
        c: new Float32Array(N),
        g: new Float32Array(N),
        q: new Float32Array(N),
      };
      for (let i = 0; i < N; i++) {
        out.x[i] = (set.x[i] ?? 0) * scale;
        out.y[i] = (set.y[i] ?? 0) * scale;
        out.z[i] = (set.z[i] ?? 0) * scale;
        out.s[i] = set.s[i] ?? 0.6;
        out.c[i] = set.t[i] ?? 0.5;
        out.g[i] = set.g[i] ?? 0;
        out.q[i] = set.q[i] ?? 0;
      }
      return out;
    };

    const buildTargets = () => {
      U = Math.max(145, Math.min(h * 0.44, w * 0.33));
      cloudS = U * 1.35 * CLOUD_K;
      cx = w * 0.52;
      cy = showWave ? h * 0.38 : h * 0.46;

      const stage0 =
        page === 'dashboard'
          ? fromSet(dashboardRadarPoints(N, rnd), U * 1.42)
          : fromSet(visorPoints(N, rnd), U * 1.38);
      const stage1 =
        page === 'dashboard'
          ? fromSet(dataAnalyticsPoints(N, rnd), U * 1.42)
          : fromSet(cloudArtPoints(N, rnd), U * 1.32);

      targets = [
        stage0,
        stage1,
        textTarget(wordA, U * 1.85, U * 0.66, 1),
        textTarget(wordB, U * 1.85, U * 0.66, 0.4),
      ];

      const first = targets[0];
      if (first) {
        for (let i = 0; i < N; i++) {
          px[i] = cx + (first.x[i] ?? 0);
          py[i] = cy + (first.y[i] ?? 0);
        }
      }
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = w;
      canvas.height = h;
      img = ctx.createImageData(w, h);
      buildTargets();
    };

    const kOf = (gz: number) => (w * 0.62) / (gz + 3 + 6);
    const projX = (gx: number, k: number) => w * 0.55 + (gx - COLS / 2) * k;
    const HZ = 0.5;
    const projY = (y: number, k: number) => h * HZ + (4.2 - y) * k;

    const baseHeight = (gx: number, gz: number, t: number) =>
      2.3 * Math.sin(gx * 0.15 - t * 0.35 + 1.3 * Math.sin(gz * 0.1)) +
      1.2 * Math.sin(gx * 0.29 - gz * 0.2 - t * 0.6) +
      0.8 * Math.sin(gz * 0.23 - t * 0.4) +
      0.07 * Math.sin(gx * 1.2 - t * 2);

    const pointerToGrid = () => {
      if (ptr.sx < 0) return null;
      const f = w * 0.62;
      const dy = ptr.sy - h * HZ;
      if (dy < 8) return null;
      const kk = dy / 4.2;
      return { gx: (ptr.sx - w * 0.55) / kk + COLS / 2, gz: f / kk - 9 };
    };

    const plot = (
      data: Uint8ClampedArray,
      ix: number,
      iy: number,
      c: [number, number, number],
      a: number,
    ) => {
      if (ix < 0 || iy < 0 || ix >= w || iy >= h || a <= 0) return;
      const i = (iy * w + ix) * 4;
      const oa = (data[i + 3] ?? 0) / 255;
      const na = oa + a * (1 - oa);
      const wo = (oa * (1 - a)) / na;
      const wn = a / na;
      data[i] = (data[i] ?? 0) * wo + c[0] * wn;
      data[i + 1] = (data[i + 1] ?? 0) * wo + c[1] * wn;
      data[i + 2] = (data[i + 2] ?? 0) * wo + c[2] * wn;
      data[i + 3] = na * 255;
    };

    const drawTerrain = (data: Uint8ClampedArray, t: number) => {
      data.fill(0);

      for (let s = 0; s < STARS; s++) {
        const tw = reduce ? 0.7 : 0.5 + 0.5 * Math.sin(t * 1.3 + (starP[s] ?? 0));
        plot(
          data,
          Math.floor((starX[s] ?? 0) * w),
          Math.floor((starY[s] ?? 0) * h * (showWave ? 0.46 : 0.85)),
          fg,
          0.18 + 0.4 * tw,
        );
      }

      if (!showWave) return;
      const g = pointerToGrid();

      for (let j = 0; j < GZN; j++) {
        const gz = ZMIN + j * 0.5;
        for (let i = 0; i < GXN; i++) {
          const gx = i * 0.5;
          let near = 0;
          if (g) {
            const dx = gx - g.gx;
            const dz = gz - g.gz;
            near = Math.exp(-(dx * dx + dz * dz) / 18) * ptr.power;
          }
          const k = j * GXN + i;
          hg[k] = baseHeight(gx, gz, t) + near * 1.8;
          ng[k] = near;
        }
      }
      for (let j = 0; j < GZN; j++) {
        for (let i = 0; i < GXN; i++) {
          const k = j * GXN + i;
          const hl = hg[j * GXN + Math.max(0, i - 1)] ?? 0;
          const hr = hg[j * GXN + Math.min(GXN - 1, i + 1)] ?? 0;
          const hn = hg[Math.max(0, j - 1) * GXN + i] ?? 0;
          const hf = hg[Math.min(GZN - 1, j + 1) * GXN + i] ?? 0;
          const lit = 0.3 + (hf - hn) * 0.55 - (hr - hl) * 0.22;
          sg[k] = Math.max(0.04, Math.min(1, lit));
        }
      }

      for (let p = 0; p < TERRAIN_POINTS; p++) {
        const gx = tx[p] ?? 0;
        const gz = tz[p] ?? 0;
        const fi = gx * 2;
        const fj = (gz - ZMIN) * 2;
        const i0 = Math.min(GXN - 2, Math.floor(fi));
        const j0 = Math.min(GZN - 2, Math.floor(fj));
        const fx = fi - i0;
        const fz = fj - j0;
        const a00 = j0 * GXN + i0;
        const hgt =
          (hg[a00] ?? 0) * (1 - fx) * (1 - fz) +
          (hg[a00 + 1] ?? 0) * fx * (1 - fz) +
          (hg[a00 + GXN] ?? 0) * (1 - fx) * fz +
          (hg[a00 + GXN + 1] ?? 0) * fx * fz;
        const lit =
          (sg[a00] ?? 0) * (1 - fx) * (1 - fz) +
          (sg[a00 + 1] ?? 0) * fx * (1 - fz) +
          (sg[a00 + GXN] ?? 0) * (1 - fx) * fz +
          (sg[a00 + GXN + 1] ?? 0) * fx * fz;
        const near = ng[a00] ?? 0;
        const k = kOf(gz);
        const sx = Math.round(projX(gx, k));
        const sy = Math.round(projY(hgt, k));
        const depth = Math.max(0, 1 - (gz - ZMIN) / (ROWS - ZMIN));
        const edge = Math.min(1, (gz - ZMIN) / 5);
        const a = (0.03 + Math.pow(lit, 1.7) * 1.25) * (0.35 + 0.65 * depth) * edge;
        const color = near > 0.2 ? accent : lit > 0.62 ? strong : fg;
        plot(data, sx, sy, color, near > 0.2 ? Math.min(1, a + near * 0.5) : a);
        if (k > 30) plot(data, sx + 1, sy, color, a * 0.7);
      }
    };

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const smooth = (v: number) => v * v * (3 - 2 * v);

    const drawParticles = (data: Uint8ClampedArray, t: number) => {
      const dt = Math.min(0.1, Math.max(0, t - lastT));
      lastT = t;
      const L = HOLD + MORPH;
      const hasPtr = ptr.x >= 0;

      let want = 0;
      if (hasPtr && !reduce) {
        const nx = (ptr.x - cx) / U;
        const ny = (ptr.y - cy) / (U * 0.62);
        want = clamp01((1.2 - Math.hypot(nx, ny)) / 0.4);
      }
      tm += (want - tm) * 0.07;

      if (!reduce && !(tm > 0.15 && clockAcc % L < HOLD)) clockAcc += dt;
      const clock = reduce ? 0 : clockAcc;
      const stage = Math.floor(clock / L) % STAGES;
      const local = clock % L;
      const m = clamp01((local - HOLD) / MORPH);
      const ia = targets[stage];
      const ib = targets[(stage + 1) % STAGES];
      const ta = targets[STAGES + stage];
      const tb = targets[STAGES + ((stage + 1) % STAGES)];
      if (!ia || !ib || !ta || !tb) return;

      const ampImg = [0.3, 0.2];
      const ampBase =
        (ampImg[stage] ?? 0.2) +
        ((ampImg[(stage + 1) % STAGES] ?? 0.2) - (ampImg[stage] ?? 0.2)) * smooth(m);
      const amp = ampBase + (0.06 - ampBase) * smooth(tm);

      const yawT = reduce ? 0 : Math.sin(t * 0.5) * amp;
      const pitchT = reduce ? 0 : Math.cos(t * 0.4) * 0.04;
      rot.yaw += (yawT - rot.yaw) * 0.07;
      rot.pitch += (pitchT - rot.pitch) * 0.07;
      const cyaw = Math.cos(rot.yaw);
      const syaw = Math.sin(rot.yaw);
      const cpit = Math.cos(rot.pitch);
      const spit = Math.sin(rot.pitch);

      const RING_SPIN = [0.55, -0.38];

      const move = (
        id: number,
        x: number,
        y: number,
        z: number,
        q: number,
      ): [number, number, number] => {
        if (id <= 0) return [x, y, z];
        if (id <= 2) {
          if (reduce) return [x, y, z];
          const p = ringPos(id - 1, q + (RING_SPIN[id - 1] ?? 0) * t);
          return [p[0] * cloudS * 0.85, p[1] * cloudS * 0.85, p[2] * cloudS * 0.85];
        }
        if (id >= 100) {
          if (reduce) return [x, y, z];
          const pi = id - 100;
          if (pi === 0) {
            const guardBob = Math.sin(t * 2.6) * 1.8;
            return [x, y + guardBob, z];
          }
          const ring = pi <= 6 ? 1 : pi <= 18 ? 2 : 3;
          const indivPhase = pi * 1.73;
          const pushWave = Math.sin(t * 2.5 - ring * 0.55 + Math.sin(indivPhase) * 0.65);
          const radialCompress = 0.91 - pushWave * (ring === 1 ? 0.075 : ring === 2 ? 0.065 : 0.055);
          const jostleX = Math.sin(t * 2.1 + indivPhase) * 2.6;
          const jostleY = Math.cos(t * 2.4 + indivPhase * 1.2) * 2.2;
          const jostleZ = Math.cos(t * 1.8 + indivPhase * 0.8) * 2.4;
          return [
            x * radialCompress + jostleX,
            y * radialCompress + jostleY,
            z * radialCompress + jostleZ,
          ];
        }
        if (id === 15) {
          if (reduce) return [x, y, z];
          const pulse = 0.9 + 0.1 * Math.sin(t * 3.4 - q * 2);
          return [x * pulse, y * pulse, z * pulse];
        }
        if (id === 16) {
          if (reduce) return [x, y, z];
          const flow = ((t * 0.85 + q) % 1) * 0.24;
          const k = 1 - flow;
          return [x * k, y * k, z * k];
        }
        if (id === 20) {
          const yawA = -0.36 + (reduce ? 0 : Math.sin(t * 0.85) * 0.36);
          const pitchA = 0.14 + (reduce ? 0 : Math.cos(t * 0.68) * 0.16);
          const rollA = -0.08 + (reduce ? 0 : Math.sin(t * 0.52) * 0.09);
          const cyA = Math.cos(yawA);
          const syA = Math.sin(yawA);
          const cpA = Math.cos(pitchA);
          const spA = Math.sin(pitchA);
          const crA = Math.cos(rollA);
          const srA = Math.sin(rollA);

          const x1 = x * cyA + z * syA;
          const z1 = -x * syA + z * cyA;
          const y2 = y * cpA - z1 * spA;
          const z2 = y * spA + z1 * cpA;
          const x3 = x1 * crA - y2 * srA;
          const y3 = x1 * srA + y2 * crA;

          const ox = -U * 0.32 + (reduce ? 0 : Math.cos(t * 0.9) * 10);
          const oy = -U * 0.18 + (reduce ? 0 : Math.sin(t * 1.4) * 13);
          const oz = U * 0.14 + (reduce ? 0 : Math.sin(t * 0.75) * 12);
          return [x3 + ox, y3 + oy, z2 + oz];
        }
        if (id === 21 || id === 22) {
          let lz = z;
          if (id === 21 && !reduce) {
            const pulse = Math.max(0, Math.sin(t * 4.2 - q * 1.4)) * 5.0;
            lz += z >= 0 ? pulse : -pulse * 0.6;
          }
          const yawB = 0.32 + (reduce ? 0 : -Math.sin(t * 0.72 + 1.3) * 0.34);
          const pitchB = 0.12 + (reduce ? 0 : Math.sin(t * 0.58 + 2.0) * 0.14);
          const rollB = 0.06 + (reduce ? 0 : Math.cos(t * 0.48 + 0.9) * 0.07);
          const cyB = Math.cos(yawB);
          const syB = Math.sin(yawB);
          const cpB = Math.cos(pitchB);
          const spB = Math.sin(pitchB);
          const crB = Math.cos(rollB);
          const srB = Math.sin(rollB);

          const x1 = x * cyB + lz * syB;
          const z1 = -x * syB + lz * cyB;
          const y2 = y * cpB - z1 * spB;
          const z2 = y * spB + z1 * cpB;
          const x3 = x1 * crB - y2 * srB;
          const y3 = x1 * srB + y2 * crB;

          const ox = U * 0.28 + (reduce ? 0 : Math.sin(t * 0.78 + 1.8) * 11);
          const oy = U * 0.14 + (reduce ? 0 : Math.cos(t * 1.25 + 1.1) * 14);
          const oz = -U * 0.08 + (reduce ? 0 : Math.cos(t * 0.65 + 0.7) * 12);
          return [x3 + ox, y3 + oy, z2 + oz];
        }
        if (id === 30) {
          return [x, y, z];
        }
        if (id === 31) {
          if (reduce) return [x, y, z];
          const dz = Math.sin(t * 2.2 - q * 1.5) * 4.5;
          return [x, y, z + dz];
        }
        if (id === 32) {
          if (reduce) return [x, y, z];
          const dz = Math.cos(t * 2.0 + q * 1.8) * 3.5;
          return [x, y, z + dz];
        }
        if (id === 33) {
          if (reduce) return [x, y, z];
          const dy = Math.sin(t * 3.0 - q * 6.0) * 4.5;
          return [x, y + dy, z];
        }
        if (id === 40) {
          return [x, y, z];
        }
        if (id === 41) {
          if (reduce) return [x, y, z];
          const barWave = Math.sin(t * 2.3 + q * 0.95) * 7.5;
          const heightFactor = clamp01((U * 0.45 - y) / (U * 0.9));
          return [x, y - barWave * heightFactor, z];
        }
        if (id === 42) {
          if (reduce) return [x, y, z];
          const trendWave = Math.sin(t * 2.6 - q * 4.2) * 6.5;
          return [x, y + trendWave, z];
        }
        if (id === 43) {
          if (reduce) return [x, y, z];
          const pulse = Math.sin(t * 4.0 - q * 8.0) * 5.0;
          return [x, y + pulse, z + Math.cos(t * 3.5 - q * 6.0) * 4.0];
        }
        return [x, y, z];
      };

      const D = 900;
      const radius = 80;
      const refGz = 15;
      const refK = kOf(refGz);
      const hC = showWave ? baseHeight(COLS / 2, refGz, t) : 0;
      const slope = showWave
        ? (baseHeight(COLS / 2 + 2, refGz, t) - baseHeight(COLS / 2 - 2, refGz, t)) / 4
        : 0;
      const waveDyT = reduce || !showWave ? 0 : -hC * refK * 0.55;
      const waveRollT =
        reduce || !showWave ? 0 : Math.max(-0.14, Math.min(0.14, -Math.atan(slope) * 0.45));
      waveDy += (waveDyT - waveDy) * 0.12;
      waveRoll += (waveRollT - waveRoll) * 0.12;
      const cr = Math.cos(waveRoll);
      const sr = Math.sin(waveRoll);

      for (let i = 0; i < N; i++) {
        const e = smooth(clamp01(m * 1.7 - (delay[i] ?? 0) * 0.7));
        const et = smooth(clamp01(tm * 1.7 - (delay2[i] ?? 0) * 0.7));
        const swirl = Math.sin(e * Math.PI);
        const swirlT = Math.sin(et * Math.PI);
        const ph = phase[i] ?? 0;

        const ga = ia.g[i] ?? 0;
        const gb = ib.g[i] ?? 0;
        const pa = move(ga, ia.x[i] ?? 0, ia.y[i] ?? 0, ia.z[i] ?? 0, ia.q[i] ?? 0);
        const pb = move(gb, ib.x[i] ?? 0, ib.y[i] ?? 0, ib.z[i] ?? 0, ib.q[i] ?? 0);
        const ax = pa[0];
        const ay = pa[1];
        const bx = pb[0];
        const by = pb[1];
        const ix = ax + (bx - ax) * e;
        const iy = ay + (by - ay) * e;
        const iz = pa[2] + (pb[2] - pa[2]) * e;

        const gx = (ta.x[i] ?? 0) + ((tb.x[i] ?? 0) - (ta.x[i] ?? 0)) * e;
        const gy = (ta.y[i] ?? 0) + ((tb.y[i] ?? 0) - (ta.y[i] ?? 0)) * e;
        const gz = (ta.z[i] ?? 0) + ((tb.z[i] ?? 0) - (ta.z[i] ?? 0)) * e;
        const flow = reduce ? 0 : Math.sin(ix * 0.021 - t * 1.1 + iy * 0.012);
        const X =
          ix +
          (gx - ix) * et +
          (swirl * Math.cos(ph * 3 + t) + swirlT * Math.cos(ph * 2 + t * 1.3)) * 34;
        const Y =
          iy +
          (gy - iy) * et +
          (swirl * Math.sin(ph * 2 + t) + swirlT * Math.sin(ph * 3 + t * 1.2)) * 34 +
          flow * 2;
        const Z = iz + (gz - iz) * et + (swirl + swirlT) * Math.cos(ph * 5) * 30 + flow * 4;
        const x1 = X * cyaw + Z * syaw;
        const z1 = -X * syaw + Z * cyaw;
        const y2 = Y * cpit - z1 * spit;
        const z2 = Y * spit + z1 * cpit;
        const sc = D / (D - z2);
        const rx = x1 * sc;
        const ry = y2 * sc;
        const tgx = cx + rx * cr - ry * sr;
        const tgy = cy + waveDy + rx * sr + ry * cr;
        let x = px[i] ?? tgx;
        let y = py[i] ?? tgy;
        let vx = pvx[i] ?? 0;
        let vy = pvy[i] ?? 0;
        if (reduce) {
          x = tgx;
          y = tgy;
        } else {
          if (hasPtr) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < radius && dist > 0.01) {
              const f = (1 - dist / radius) * 2.4;
              vx += (dx / dist) * f;
              vy += (dy / dist) * f;
            }
          }
          vx += (tgx - x) * 0.12;
          vy += (tgy - y) * 0.12;
          vx *= 0.78;
          vy *= 0.78;
          x += vx;
          y += vy;
        }
        px[i] = x;
        py[i] = y;
        pvx[i] = vx;
        pvy[i] = vy;
        const disp = Math.min(1, Math.hypot(x - tgx, y - tgy) / 40);
        const si = (ia.s[i] ?? 0.6) + ((ib.s[i] ?? 0.6) - (ia.s[i] ?? 0.6)) * e;
        const sg2 = (ta.s[i] ?? 0.6) + ((tb.s[i] ?? 0.6) - (ta.s[i] ?? 0.6)) * e;
        let shade = si + (sg2 - si) * et;
        const gm = e < 0.5 ? ga : gb;
        if (gm === 1 || gm === 2) {
          const qm = e < 0.5 ? (ia.q[i] ?? 0) : (ib.q[i] ?? 0);
          const dash = Math.pow(0.5 + 0.5 * Math.sin(qm * 7), 2);
          shade *= (0.35 + 0.9 * dash) * (1 - et) + et;
        }
        const ci = (ia.c[i] ?? 0.5) + ((ib.c[i] ?? 0.5) - (ia.c[i] ?? 0.5)) * e;
        const cg = (ta.c[i] ?? 0.5) + ((tb.c[i] ?? 0.5) - (ta.c[i] ?? 0.5)) * e;
        const tint = ci + (cg - ci) * et;
        const bright = Math.min(1, shade * (0.78 + (sc - 0.9) * 1.6));
        const col: [number, number, number] =
          disp > 0.15
            ? accent
            : [
                accent[0] + (strong[0] - accent[0]) * tint,
                accent[1] + (strong[1] - accent[1]) * tint,
                accent[2] + (strong[2] - accent[2]) * tint,
              ];
        const ix2 = Math.round(x);
        const iy2 = Math.round(y);
        plot(data, ix2, iy2, col, bright);
        plot(data, ix2 + 1, iy2, col, bright * 0.5);
        plot(data, ix2, iy2 + 1, col, bright * 0.5);
      }
    };

    const draw = (now: number) => {
      if (!img) return;
      const t = reduce ? 0 : (now - t0) / 1000;
      if (ptr.x >= 0) {
        if (ptr.sx < 0) {
          ptr.sx = ptr.x;
          ptr.sy = ptr.y;
        }
        ptr.sx += (ptr.x - ptr.sx) * 0.14;
        ptr.sy += (ptr.y - ptr.sy) * 0.14;
        ptr.power += (1 - ptr.power) * 0.08;
      } else {
        ptr.power += (0 - ptr.power) * 0.06;
      }
      drawTerrain(img.data, t);
      drawParticles(img.data, t);
      ctx.putImageData(img, 0, 0);
    };

    const loop = (now: number) => {
      draw(now);
      raf = visible && alive ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (reduce) {
        draw(performance.now());
        return;
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
    };
    const onLeave = () => {
      ptr.x = -1;
      ptr.y = -1;
      ptr.sx = -1;
      ptr.sy = -1;
    };
    const onDown = () => {
      if (reduce) return;
      const L = HOLD + MORPH;
      const local = clockAcc % L;
      clockAcc += local < HOLD ? HOLD - local : L - local + HOLD;
    };

    resize();
    start();

    void document.fonts?.ready.then(() => {
      if (!alive) return;
      buildTargets();
      if (reduce) draw(performance.now());
    });

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(performance.now());
    });
    ro.observe(wrap);

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) start();
    });
    io.observe(wrap);
    wrap.addEventListener('pointermove', onMove, { passive: true });
    wrap.addEventListener('pointerleave', onLeave, { passive: true });
    wrap.addEventListener('pointerdown', onDown, { passive: true });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointerdown', onDown);
    };
  }, [page, wordA, wordB]);

  return (
    <div ref={wrapRef} className={`cursor-pointer ${className}`}>
      <canvas ref={canvasRef} className="size-full" role="img" aria-label={label} />
    </div>
  );
}
