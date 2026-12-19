// 模板：把参数变成由零件组成的模型。
import * as THREE from 'three';
import type { CopParams, Figure } from './params';
import { ballGeometry, plateGeometry, ringGeometry, rodGeometry, tubeGeometry } from './parts';

export function buildFigure(figure: Figure): THREE.Group {
  const group = figure.template === 'rotaxane' ? buildRotaxane(figure) : buildCop(figure);
  group.traverse((o) => {
    o.castShadow = o.receiveShadow = true;
  });
  return group;
}

const material = (color: string, roughness: number) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });

/** 轮烷：轴沿 x，环居中等距排列，两端为封端球。 */
function buildRotaxane({ rotaxane: p, style }: Figure) {
  const group = new THREE.Group();
  const inner = Math.min(p.ringInner, p.ringOuter - 0.08);
  const ring = ringGeometry(p.ringOuter, inner, p.ringLength).rotateZ(Math.PI / 2);
  const colors = { M: material(style.ringM, style.roughness), P: material(style.ringP, style.roughness) };
  const pitch = p.ringLength + p.gap;

  for (let i = 0; i < p.ringCount; i++) {
    const hand = p.chirality === 'alternate' ? (i % 2 ? 'P' : 'M') : p.chirality;
    const mesh = new THREE.Mesh(ring, colors[hand]);
    mesh.position.x = (i - (p.ringCount - 1) / 2) * pitch;
    group.add(mesh);
    if (p.cutLine) {
      const line = dashedCircle(p.ringOuter + 0.004);
      line.position.x = mesh.position.x;
      group.add(line);
    }
  }

  const ringsLength = p.ringCount * pitch - p.gap;
  const stopperX = ringsLength / 2 + p.axleMargin + p.stopperRadius;
  const axle = new THREE.Mesh(
    rodGeometry(p.axleRadius, 2 * stopperX).rotateZ(Math.PI / 2),
    material(style.axle, style.roughness * 0.8),
  );
  group.add(axle);

  const stopper = ballGeometry(p.stopperRadius);
  const stopperMaterial = material(style.stopper, style.roughness);
  for (const x of [-stopperX, stopperX]) {
    const mesh = new THREE.Mesh(stopper, stopperMaterial);
    mesh.position.x = x;
    group.add(mesh);
  }
  return group;
}

/** 表示剪切位置的虚线圈，位于 yz 平面。 */
function dashedCircle(radius: number) {
  const group = new THREE.Group();
  const dashes = 44;
  const dash = new THREE.TorusGeometry(radius, 0.013, 8, 8, (2 * Math.PI * 0.58) / dashes).rotateY(Math.PI / 2);
  const black = new THREE.MeshBasicMaterial({ color: '#111111' });
  for (let i = 0; i < dashes; i++) {
    const mesh = new THREE.Mesh(dash, black);
    mesh.rotation.x = (i * 2 * Math.PI) / dashes;
    group.add(mesh);
  }
  return group;
}

/** 连接臂绕轴的螺旋方向：左手为 M，右手为 P。没有扭转或上下未连接时返回 null。 */
export function helicity({ linker, twist }: CopParams): 'M' | 'P' | null {
  if (linker === 'precursor' || twist === 0) return null;
  return twist > 0 ? 'M' : 'P';
}

/** COP：上下两个棱柱环，每条边的中点伸出一根连接臂。轴沿 y。 */
function buildCop({ cop: p, style }: Figure) {
  const group = new THREE.Group();
  const wall = Math.min(p.pillarWall, p.pillarRadius - 0.2);
  const half = p.cavityLength / 2;
  const twist = THREE.MathUtils.degToRad(p.twist);
  const radius = p.pillarRadius - wall / 2;

  const pillar = ringGeometry(p.pillarRadius, p.pillarRadius - wall, p.pillarHeight, p.sides, 0.03);
  const pillarMaterial = material(style.pillar, style.roughness);
  for (const side of [-1, 1]) {
    const mesh = new THREE.Mesh(pillar, pillarMaterial);
    mesh.position.y = side * (half + p.pillarHeight / 2);
    mesh.rotation.y = (-side * twist) / 2;
    group.add(mesh);
  }

  const tubeMaterial = material(style.linker, style.roughness);
  const node = ballGeometry(p.nodeRadius);
  const nodeMaterial = material(p.linker === 'precursor' ? style.aldehyde : style.node, style.roughness * 0.8);
  const addTube = (curve: THREE.Curve<THREE.Vector3>) =>
    group.add(new THREE.Mesh(tubeGeometry(curve, p.linkerRadius), tubeMaterial));
  const addNode = (position: THREE.Vector3) => {
    const mesh = new THREE.Mesh(node, nodeMaterial);
    mesh.position.copy(position);
    group.add(mesh);
  };

  const plateLength = Math.min(p.plateLength, p.cavityLength - 0.8);
  const plate = p.linker === 'rigid' ? plateGeometry(p.plate, p.plateWidth, plateLength) : null;
  // 连接臂两端伸进棱柱环一点，避免接缝
  const sink = Math.min(0.1, p.pillarHeight / 2);

  for (let k = 0; k < p.sides; k++) {
    const angle = Math.PI / 2 + ((k + 0.5) * 2 * Math.PI) / p.sides;
    const at = (t: number, y: number) => onCylinder(radius, angle + twist * (t - 0.5), y);
    const outward = onCylinder(1, angle, 0);
    const sideways = tangent(outward);
    const bottom = at(0, -half - sink);
    const top = at(1, half + sink);
    const ends = [
      { from: bottom, side: 1 },
      { from: top, side: -1 },
    ];

    if (p.linker === 'flexible') {
      const points = Array.from({ length: 41 }, (_, i) => {
        const t = i / 40;
        const bend = p.waviness * Math.sin(Math.PI * t) * Math.sin(4 * Math.PI * t) * 1.3;
        return at(t, THREE.MathUtils.lerp(bottom.y, top.y, t))
          .addScaledVector(sideways, bend)
          .addScaledVector(outward, 0.5 * bend);
      });
      const curve = new THREE.CatmullRomCurve3(points);
      addTube(curve);
      addNode(curve.getPointAt(0.22));
      addNode(curve.getPointAt(0.78));
    } else if (p.linker === 'precursor') {
      const reach = Math.min(0.75, half * 0.45);
      for (const { from, side } of ends) {
        // 两环各自转过半个扭转角，臂要沿所在那条边的朝向外弯
        const facing = new THREE.Vector3(from.x, 0, from.z).normalize();
        const end = from.clone().addScaledVector(facing, p.waviness);
        end.y += side * (reach + sink);
        addTube(arm(from, end, new THREE.Vector3(0, side, 0), tangent(facing), side * p.waviness));
        addNode(end);
      }
    } else {
      // 刚性：连接片居中并沿两端连线倾斜，上下各接一段弯臂
      const center = at(0.5, 0);
      const up = top.clone().sub(bottom).normalize();
      const facing = outward.clone().addScaledVector(up, -outward.dot(up)).normalize();
      const mesh = new THREE.Mesh(plate!, tubeMaterial);
      mesh.position.copy(center);
      mesh.quaternion.setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, facing), up, facing),
      );
      group.add(mesh);
      // 六边形的尖端比弯臂窄，弯臂要伸进去更多才不露缝
      const overlap = p.plate === 'hexagon' ? Math.min(0.2, plateLength / 4) : 0.05;
      for (const { from, side } of ends) {
        const end = center.clone().addScaledVector(up, -side * (plateLength / 2 - overlap));
        const curve = arm(from, end, up.clone().multiplyScalar(side), sideways, side * p.waviness);
        addTube(curve);
        addNode(curve.getPointAt(0.55));
      }
    }
  }
  return group;
}

const onCylinder = (radius: number, angle: number, y: number) =>
  new THREE.Vector3(radius * Math.cos(angle), y, radius * Math.sin(angle));

/** 水平面内与径向垂直的方向。 */
const tangent = (radial: THREE.Vector3) => new THREE.Vector3(-radial.z, 0, radial.x);

/** S 形弯臂：从 from 垂直于环面出发，沿 direction 方向到达 to。 */
function arm(from: THREE.Vector3, to: THREE.Vector3, direction: THREE.Vector3, sideways: THREE.Vector3, bend: number) {
  const reach = from.distanceTo(to) * 0.45;
  const vertical = new THREE.Vector3(0, Math.sign(to.y - from.y), 0);
  return new THREE.CubicBezierCurve3(
    from,
    from.clone().addScaledVector(vertical, reach).addScaledVector(sideways, 2 * bend),
    to.clone().addScaledVector(direction, -reach).addScaledVector(sideways, -2 * bend),
    to,
  );
}
