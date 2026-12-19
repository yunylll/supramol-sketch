// 基础零件：环、棱柱环、轴、球、弯管、连接片。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/**
 * 带倒角的环，轴线沿 y。把圆角矩形截面绕 y 轴扫一圈得到。
 * sides 为边数时是棱柱环（outer/inner 为边心距，一条棱朝向 +z）；省略时是圆环。
 */
export function ringGeometry(outer: number, inner: number, height: number, sides?: number, bevel = 0.05) {
  const segments = sides ?? 160;
  const b = Math.min(bevel, (outer - inner) / 2.01, height / 2.01);
  const h = height / 2 - b;
  const corners: [number, number][] = [
    [outer - b, h],
    [inner + b, h],
    [inner + b, -h],
    [outer - b, -h],
  ];
  const arc = 6;
  const profile: { r: number; y: number; nr: number; ny: number }[] = [];
  corners.forEach(([r, y], c) => {
    for (let i = 0; i <= arc; i++) {
      const a = ((c + i / arc) * Math.PI) / 2;
      profile.push({ r: r + b * Math.cos(a), y: y + b * Math.sin(a), nr: Math.cos(a), ny: Math.sin(a) });
    }
  });

  const step = (2 * Math.PI) / segments;
  const stretch = 1 / Math.cos(step / 2);
  const positions: number[] = [];
  const normals: number[] = [];
  const index: number[] = [];
  const m = profile.length;
  for (let s = 0; s < segments; s++) {
    const start = Math.PI / 2 + s * step;
    const base = positions.length / 3;
    for (const a of [start, start + step]) {
      // 棱柱每个侧面用统一法线，保持棱角；圆环用各自角度的法线，保持光滑
      const na = sides ? start + step / 2 : a;
      for (const p of profile) {
        positions.push(p.r * stretch * Math.cos(a), p.y, p.r * stretch * Math.sin(a));
        normals.push(p.nr * Math.cos(na), p.ny, p.nr * Math.sin(na));
      }
    }
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m;
      index.push(base + i, base + j, base + m + i, base + j, base + m + j, base + m + i);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(index);
  return geometry;
}

export const ballGeometry = (radius: number) => new THREE.SphereGeometry(radius, 64, 48);

export const rodGeometry = (radius: number, length: number) =>
  new THREE.CylinderGeometry(radius, radius, length, 64);

export const tubeGeometry = (curve: THREE.Curve<THREE.Vector3>, radius: number) =>
  new THREE.TubeGeometry(curve, 80, radius, 24);

/** 连接片：长边沿 y，正面朝 z。 */
export function plateGeometry(shape: 'box' | 'hexagon', width: number, length: number): THREE.BufferGeometry {
  const depth = 0.24;
  if (shape === 'box') return new RoundedBoxGeometry(width, length, depth, 5, 0.08);
  const bevel = 0.03;
  const hexagon = new THREE.Shape(
    Array.from({ length: 6 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 3;
      return new THREE.Vector2(
        (Math.cos(a) / Math.cos(Math.PI / 6)) * (width / 2 - bevel),
        Math.sin(a) * (length / 2 - bevel),
      );
    }),
  );
  const geometry = new THREE.ExtrudeGeometry(hexagon, {
    depth: depth - 2 * bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
  });
  return geometry.translate(0, 0, bevel - depth / 2);
}
