import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  OrthographicCamera,
  Mesh,
  DoubleSide,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  MathUtils,
  SRGBColorSpace,
} from 'three';

// Reflect broad studio lights and narrow strip lights in the machined surfaces.
const vertexShader = `
  varying vec3 n, local;
  void main() {
    local = position;
    n = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
const fragmentShader = `
  varying vec3 n, local;
  uniform float finish, blade;
  float band(float x, float w) { return exp(-x*x/(w*w)); }
  void main(){
    vec3 normal = normalize(n);
    vec3 r = reflect(vec3(0.,0.,-1.), normal);
    float a = dot(r, normalize(vec3(.28,.97,-.15)));
    float b = dot(r, normalize(vec3(.92,-.36,.1)));
    float f = pow(1.-abs(normal.z), 3.);
    vec3 c = vec3(.013,.022,.04) + vec3(.065,.1,.135)*(.5+.5*a);
    c += vec3(.7,.82,.93)*band(a-.78,.15) + vec3(.84,.94,1.)*band(a-.52,.055);
    c += vec3(.34,.62,.93)*band(a+.68,.13) + vec3(.5,.75,1.)*band(a+.9,.035);
    c += vec3(.51,.6,.68)*band(b+.87,.088) + vec3(.8,.91,1.)*band(b-.88,.09);
    c += vec3(.17,.3,.46)*band(a+.08,.035) + vec3(.18,.37,.6)*f;
    float radius = length(local.xy);
    float grain = sin((radius+local.z*.33)*570.);
    c = pow(c,vec3(1.32))*finish*(1.+grain*.02);
    float u=clamp((radius-.37)/1.62,0.,1.);
    float base=.015+.91*pow(1.-(radius-.33)/1.67,3.4);
    float height=clamp((local.z-base)/(.31+1.18*pow(1.-u,2.05)-base),0.,1.);
    c *= mix(1., .12+.97*height,blade);
    gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
  }
`;

function metal(geometry, finish = 1, blade = 0) {
  return new Mesh(
    geometry,
    new ShaderMaterial({
      uniforms: { finish: { value: finish }, blade: { value: blade } },
      vertexShader,
      fragmentShader,
      side: DoubleSide,
    }),
  );
}

// Lathe the cross section around the spindle axis. Split the hard shoulders.
function turned(profile, finish = 1, segments = 144) {
  const geometry = new LatheGeometry(
    profile.map(([r, z]) => new Vector2(r, z)),
    segments,
  );
  geometry.rotateX(Math.PI / 2);
  return metal(geometry, finish);
}

function ring(r, bore, z, depth, finish = 1, segments = 144) {
  const d = Math.min(0.023, depth * 0.26, (r - bore) * 0.2);
  return turned(
    [
      [bore, z],
      [r - d, z],
      [r, z + d],
      [r, z + depth - d],
      [r - d, z + depth],
      [bore + d, z + depth],
      [bore, z + depth - d],
      [bore, z],
    ],
    finish,
    segments,
  );
}

function hub(r) {
  return 0.015 + 0.91 * Math.pow(1 - (r - 0.33) / 1.67, 3.4);
}

// Sweep a thin, rounded blade section between the contoured hub and the shroud line.
function vanes() {
  const points = [],
    indices = [];
  const steps = 48,
    profile = [
      [0, 0],
      [0.01, 1],
      [0.18, 1],
      [0.36, 1],
      [0.53, 1],
      [0.69, 1],
      [0.84, 1],
      [0.97, 1],
      [1, 0.68],
      [1.005, 0],
      [1, -0.68],
      [0.97, -1],
      [0.84, -1],
      [0.69, -1],
      [0.53, -1],
      [0.36, -1],
      [0.18, -1],
      [0.01, -1],
    ];
  const sides = profile.length;
  for (let k = 0; k < 24; k++) {
    const splitter = k % 2;
    const base = points.length / 3;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        u = splitter ? 0.32 + 0.68 * t : t;
      for (const [v, side] of profile) {
        const r = 0.37 + 1.62 * u + 0.24 * v * (1 - u) ** 2;
        const tip = 0.325 + 1.18 * (1 - u) ** 2.05;
        const z = hub(r) * (1 - v) + tip * v - 0.015;
        const angle =
          (k * Math.PI) / 12 +
          1.23 * u -
          0.21 * u * u +
          v * (0.34 * (1 - u) - 0.09) +
          (side * (0.014 + 0.017 * (1 - u))) / r;
        points.push(r * Math.cos(angle), r * Math.sin(angle), z);
      }
      const row = base + i * sides;
      if (i < steps)
        for (let j = 0; j < sides; j++) {
          const a = row + j,
            b = row + ((j + 1) % sides);
          indices.push(a, b, a + sides, b, b + sides, a + sides);
        }
    }
    for (const row of [base, base + steps * sides]) {
      const edge = points.length / 3;
      points.push(...points.slice(row * 3, (row + sides) * 3));
      for (let j = 1; j < sides - 1; j++) indices.push(edge, edge + j, edge + j + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return metal(geometry, 0.9, 1);
}

export function mountImpeller(canvas, hero) {
  const figure = canvas.parentElement;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(),
    camera = new OrthographicCamera(-3.4, 3.4, 2.55, -2.55, 0.1, 30);
  camera.position.z = 12;
  const assembly = new Group(),
    rotor = new Group(),
    back = new Group(),
    shaft = new Group(),
    nut = new Group();
  scene.add(assembly);
  assembly.add(rotor, back, shaft, nut);
  const curve = Array.from({ length: 60 }, (_, i) => {
    const r = 2 - (i * 1.67) / 59;
    return [r, hub(r)];
  });
  rotor.add(
    turned(
      [[0.175, -0.16], [1.95, -0.16], [2, -0.12], ...curve, [0.31, 0.94], [0.18, 0.94], [0.175, -0.16]],
      0.18,
    ),
    vanes(),
    ring(2.012, 1.981, -0.145, 0.14),
    ring(2.014, 1.98, -0.105, 0.021, 0.36),
    ring(0.335, 0.185, 0.915, 0.072),
    ring(0.32, 0.176, 0.984, 0.025, 0.5),
  );
  back.add(
    ring(1.88, 0.21, -0.34, 0.177, 0.73),
    ring(1.9, 1.83, -0.3, 0.07),
    ring(1.72, 0.22, -0.415, 0.083, 0.48),
    ring(0.76, 0.23, -0.55, 0.14),
  );
  for (let i = 0; i < 16; i++) {
    const bolt = ring(0.085, 0.045, -0.167, 0.027, 0.57, 6);
    bolt.position.set(1.465 * Math.cos((i * Math.PI) / 8), 1.465 * Math.sin((i * Math.PI) / 8), 0);
    back.add(bolt);
  }
  shaft.add(
    ring(0.38, 0.11, -1.02, 0.47),
    ring(0.31, 0.1, -1.39, 0.37, 0.73),
    ring(0.17, 0.065, -0.55, 1.74),
  );
  nut.add(
    ring(0.31, 0.178, 1.012, 0.065),
    ring(0.272, 0.175, 1.08, 0.19, 0.93, 6),
    ring(0.222, 0.157, 1.27, 0.046),
  );
  for (let i = 0; i < 5; i++) nut.add(ring(0.17, 0.153, 1.32 + i * 0.025, 0.022, 0.54));

  let frame = 0,
    visible = true;
  function render() {
    frame = 0;
    const rect = hero.getBoundingClientRect();
    const sticky = hero.firstElementChild;
    const distance = rect.height - sticky.getBoundingClientRect().height;
    const t =
      distance > 1
        ? MathUtils.smoothstep(sticky.getBoundingClientRect().top - rect.top, 0, distance)
        : MathUtils.smoothstep(
            window.scrollY,
            0,
            sticky.firstElementChild.offsetHeight * (innerWidth > 900 ? 0.32 : 0.49),
          );
    const slope = 0.56 + 0.79 * t;
    assembly.quaternion.setFromUnitVectors(
      new Vector3(0, 0, 1),
      new Vector3(-Math.sin(slope) * 0.88, -Math.sin(slope) * 0.475, Math.cos(slope)).normalize(),
    );
    rotor.rotation.z = -0.1 + t * 2.4;
    back.rotation.z = t * 1.25;
    nut.rotation.z = t * 4;
    back.position.z = -t * 1.15;
    shaft.position.z = -t * 1.74;
    nut.position.z = t * 1.57;
    assembly.scale.setScalar(1.035 - 0.22 * t);
    renderer.render(scene, camera);
    if (!figure.dataset.ready) figure.dataset.ready = 'true';
  }
  function requestFrame() {
    if (visible && !frame) frame = requestAnimationFrame(render);
  }
  const size = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    requestFrame();
  });
  size.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    requestFrame();
  });
  observer.observe(canvas);
  window.addEventListener('scroll', requestFrame, { passive: true });
  return () => {
    observer.disconnect();
    size.disconnect();
    window.removeEventListener('scroll', requestFrame);
    cancelAnimationFrame(frame);
    scene.traverse((item) => {
      if (item.isMesh) {
        item.geometry.dispose();
        item.material.dispose();
      }
    });
    renderer.dispose();
    delete figure.dataset.ready;
  };
}
