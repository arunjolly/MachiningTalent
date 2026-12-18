import { ExtrudeGeometry, Group, Path, Shape, Vector3 } from 'three';
import { metal, mountAssembly, ring } from './machined';

const turn = Math.PI * 2;
const pitch = 0.55;

// Sample both flanks and the rounded tip of each tooth, reversing the
// radial relief for the internally cut ring gear.
function teeth(path, count, internal) {
  const radius = (pitch * count) / 18;
  const profile = [
    [-0.49, -1.16],
    [-0.4, -1.14],
    [-0.35, -1],
    [-0.25, 0],
    [-0.15, 0.86],
    [-0.11, 0.97],
    [0.11, 0.97],
    [0.15, 0.86],
    [0.25, 0],
    [0.35, -1],
    [0.4, -1.14],
  ];
  for (let i = 0; i < count; i++) {
    for (const [index, [offset, height]] of profile.entries()) {
      const a = (turn * (i + offset)) / count;
      const r = radius + (internal ? -1 : 1) * height * 0.056;
      const x = r * Math.cos(a),
        y = r * Math.sin(a);
      if (i === 0 && index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
  }
  path.closePath();
}

function bore(shape, x, y, radius) {
  shape.holes.push(new Path().absarc(x, y, radius, 0, turn));
}

function cut(shape, z, depth, finish) {
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelThickness: 0.014,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 18,
  });
  const part = metal(geometry, finish, 0, true);
  part.position.z = z;
  return part;
}

function circle(count, radius, place) {
  for (let i = 0; i < count; i++) {
    const a = (turn * i) / count;
    place(radius * Math.cos(a), radius * Math.sin(a), a);
  }
}

function pin(x, y, z, r) {
  const socket = ring(r, r * 0.53, z, 0.045, 0.7, 32);
  socket.position.set(x, y, 0);
  const recess = ring(r * 0.65, r * 0.44, z + 0.013, 0.026, 0.21, 6);
  socket.add(recess);
  return socket;
}

function housing() {
  const drum = new Group();
  const rim = new Shape().absarc(0, 0, 2.04, 0, turn);
  const track = new Path();
  teeth(track, 54, true);
  rim.holes.push(track);
  circle(12, 1.88, (x, y) => {
    bore(rim, x, y, 0.082);
    drum.add(pin(x, y, 0.22, 0.077));
  });
  drum.add(
    cut(rim, -0.27, 0.54, 0.83),
    ring(2.071, 1.99, -0.31, 0.12),
    ring(2.055, 2.01, -0.19, 0.32, 0.37),
    ring(2.07, 2.01, 0.13, 0.16),
    ring(2.01, 1.995, 0.28, 0.012, 0.3),
    ring(1.778, 1.756, 0.28, 0.012),
    ring(2.06, 2.01, -0.065, 0.045),
  );
  return drum;
}

function planet() {
  const wheel = new Group();
  const shape = new Shape();
  teeth(shape, 18, false);
  bore(shape, 0, 0, 0.215);
  circle(6, 0.35, (x, y) => bore(shape, x, y, 0.071));
  wheel.add(
    cut(shape, -0.23, 0.46, 1),
    ring(0.455, 0.435, 0.24, 0.014, 0.6),
    ring(0.249, 0.16, 0.226, 0.056, 0.5),
    ring(0.207, 0.153, 0.265, 0.034),
  );
  return wheel;
}

function buildGearbox(assembly) {
  const drum = housing(),
    carrier = new Group(),
    hub = new Group(),
    shaft = new Group();
  assembly.add(drum, carrier, hub, shaft);

  const plate = new Shape().absarc(0, 0, 1.56, 0, turn);
  bore(plate, 0, 0, 0.32);
  circle(3, 0.97, (x, y) => bore(plate, -x, -y, 0.39));
  carrier.add(cut(plate, -0.46, 0.16, 0.12), ring(0.79, 0.33, -0.62, 0.16));
  const wheels = [];
  const prototype = planet();
  circle(3, 2 * pitch, (x, y) => {
    const wheel = prototype.clone();
    wheel.position.set(x, y, 0);
    wheels.push(wheel);
    const axle = ring(0.148, 0.045, -0.3, 0.63, 0.88, 48);
    axle.position.set(x, y, 0);
    carrier.add(wheel, axle, pin(x, y, 0.319, 0.11));
  });

  const sun = new Shape();
  teeth(sun, 18, false);
  bore(sun, 0, 0, 0.25);
  hub.add(
    cut(sun, -0.27, 0.54, 0.7),
    ring(0.43, 0.24, 0.282, 0.055),
    ring(0.375, 0.24, 0.33, 0.064, 0.48),
    ring(0.323, 0.24, 0.384, 0.047),
  );
  shaft.add(
    ring(0.236, 0.09, -0.71, 1.42),
    ring(0.288, 0.224, 0.44, 0.081, 0.52),
    ring(0.223, 0.095, 0.71, 0.12, 0.93, 12),
    ring(0.169, 0.095, 0.83, 0.03),
  );

  const axis = new Vector3(0, 0, 1),
    direction = new Vector3();
  return (t) => {
    const angle = 0.5 + 0.61 * t;
    direction.set(-0.89 * Math.sin(angle), -0.456 * Math.sin(angle), Math.cos(angle));
    assembly.quaternion.setFromUnitVectors(axis, direction.normalize());
    assembly.scale.setScalar(1.025 - 0.23 * t);

    // With the 54-tooth ring fixed, the 18-tooth sun turns four times
    // per carrier revolution. Each planet spins backwards in its carrier.
    const orbit = 0.38 + 1.55 * t;
    carrier.rotation.z = orbit;
    hub.rotation.z = shaft.rotation.z = 4 * orbit;
    for (const wheel of wheels) wheel.rotation.z = Math.PI / 18 - 3 * orbit;
    drum.position.z = -1.95 * t;
    hub.position.z = 1.46 * t;
    shaft.position.z = 2.69 * t;
  };
}

export function mount(canvas) {
  return mountAssembly(canvas, buildGearbox);
}
