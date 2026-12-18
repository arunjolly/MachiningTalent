import { ExtrudeGeometry, Group, MathUtils, Path, Shape, Vector3 } from 'three';
import { metal, mountAssembly, ring } from './machined';

const turn = Math.PI * 2;
const sector = turn / 3;

function mill(profile, z, depth, finish = 1, bevel = 0.012) {
  const geometry = new ExtrudeGeometry(profile, {
    depth,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 24,
  });
  const mesh = metal(geometry, finish, 0, true);
  mesh.position.z = z;
  return mesh;
}

function socket(x, y, z, radius) {
  const head = new Shape().absarc(0, 0, radius, 0, turn);
  const hex = new Path();
  for (let i = 0; i < 6; i++) {
    const a = (i * turn) / 6;
    const u = 0.52 * radius * Math.cos(a),
      v = 0.52 * radius * Math.sin(a);
    if (i === 0) hex.moveTo(u, v);
    else hex.lineTo(u, v);
  }
  hex.closePath();
  head.holes.push(hex);
  const bolt = mill(head, z - 0.08, 0.08, 0.42, 0.006);
  bolt.position.x = x;
  bolt.position.y = y;
  return bolt;
}

// Cut one third of the face, leaving parallel ways between adjacent sectors.
function arcPlate(inner, outer) {
  const shape = new Shape();
  const a = Math.asin(0.264 / outer),
    b = Math.asin(0.264 / inner);
  shape.absarc(0, 0, outer, a, sector - a);
  shape.absarc(0, 0, inner, sector - b, b, true);
  shape.closePath();
  return shape;
}

function faceplate() {
  const panel = new Group();
  const face = arcPlate(0.59, 1.99);
  for (const [angle, r, size] of [
    [30, 1.51, 0.15],
    [90, 1.51, 0.15],
    [60, 0.91, 0.095],
  ]) {
    const a = (angle * turn) / 360;
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    face.holes.push(new Path().absarc(x, y, size, 0, turn));
    panel.add(socket(x, y, 0.435, size * 0.79));
  }
  panel.add(mill(face, 0.04, 0.43, 0.88));
  for (const r of [0.685, 1.16, 1.765, 1.85]) {
    panel.add(mill(arcPlate(r, r + 0.016), 0.481, 0.004, 0.16, 0.002));
  }
  return panel;
}

function steppedJaw() {
  const jaw = new Group();
  // The stepped profile is milled on its side, then stood up on the slide.
  const side = new Shape();
  side.moveTo(0.24, 0.55);
  side.lineTo(1.75, 0.55);
  side.lineTo(1.75, 1.19);
  side.lineTo(1.04, 1.19);
  side.lineTo(1.04, 1.01);
  side.lineTo(0.66, 1.01);
  side.lineTo(0.66, 0.83);
  side.lineTo(0.24, 0.83);
  side.closePath();
  const block = mill(side, 0, 0.42, 0.9, 0.023);
  block.rotation.x = Math.PI / 2;
  block.position.y = 0.21;
  const rail = new Shape();
  rail.moveTo(0.32, -0.222);
  rail.lineTo(1.8, -0.222);
  rail.lineTo(1.8, 0.222);
  rail.lineTo(0.32, 0.222);
  rail.closePath();
  jaw.add(block, mill(rail, 0.1, 0.43, 0.36));
  for (const x of [1.23, 1.56]) {
    const seat = ring(0.139, 0.011, 1.207, 0.018, 0.075, 36);
    seat.position.x = x;
    jaw.add(seat, socket(x, 0, 1.234, 0.108));
  }
  // Shallow serrations across the gripping lands.
  const groove = new Shape();
  groove.moveTo(0, -0.207);
  groove.lineTo(0.012, -0.207);
  groove.lineTo(0.012, 0.207);
  groove.lineTo(0, 0.207);
  groove.closePath();
  const tooth = mill(groove, 0, 0.005, 0.16, 0.002);
  for (let i = 0; i < 6; i++) {
    for (const [start, z] of [
      [0.27, 0.853],
      [0.71, 1.033],
    ]) {
      const rib = tooth.clone();
      rib.position.set(start + i * 0.052, 0, z);
      jaw.add(rib);
    }
  }
  return jaw;
}

function buildChuck(assembly) {
  const spindle = new Group(),
    flange = new Group(),
    sleeve = new Group();
  assembly.add(spindle);
  spindle.add(
    flange,
    sleeve,
    ring(2.005, 0.58, -0.45, 0.48, 0.65),
    ring(2.025, 1.98, -0.41, 0.115),
    ring(2.023, 1.98, -0.267, 0.2, 0.4),
    ring(2.025, 1.98, -0.047, 0.079),
    ring(0.574, 0.433, -0.22, 0.66, 0.48),
    ring(0.536, 0.446, 0.43, 0.035),
  );
  const plate = new Shape().absarc(0, 0, 1.9, 0, turn);
  for (let i = 0; i < 12; i++) {
    const a = (turn * i) / 12;
    plate.holes.push(new Path().absarc(1.58 * Math.cos(a), 1.58 * Math.sin(a), 0.117, 0, turn));
  }
  plate.holes.push(new Path().absarc(0, 0, 0.75, 0, turn));
  flange.add(mill(plate, -0.75, 0.28, 0.54), ring(1.34, 0.76, -0.85, 0.09));
  sleeve.add(
    ring(0.421, 0.32, -1.11, 1.51, 0.84),
    ring(0.68, 0.32, -1.24, 0.14),
    ring(0.568, 0.365, -0.94, 0.35, 0.58),
  );
  const panel = faceplate(),
    jaw = steppedJaw(),
    slides = [];
  for (let i = 0; i < 3; i++) {
    const way = new Group(),
      slide = jaw.clone();
    way.rotation.z = sector * i;
    way.add(panel.clone(), slide);
    spindle.add(way);
    slides.push(slide);
  }

  const axis = new Vector3(0, 0, 1),
    direction = new Vector3();
  return (t) => {
    const tilt = 0.57 + t * 0.62;
    direction.set(-0.91 * Math.sin(tilt), -0.415 * Math.sin(tilt), Math.cos(tilt));
    assembly.quaternion.setFromUnitVectors(axis, direction.normalize());
    assembly.scale.setScalar(0.995 - 0.245 * t);
    spindle.rotation.z = -0.42 + 2.05 * t;

    const open = MathUtils.smoothstep(t, 0, 0.45);
    const separate = MathUtils.smoothstep(t, 0.2, 1);
    for (const slide of slides) {
      slide.position.set(0.3 * open + 0.18 * separate, 0, 1.35 * separate);
    }
    flange.position.z = -1.48 * separate;
    sleeve.position.z = -0.1 * open - 2.36 * separate;
  };
}

export function mount(canvas) {
  return mountAssembly(canvas, buildChuck);
}
