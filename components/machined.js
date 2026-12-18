import {
  Group,
  LatheGeometry,
  OrthographicCamera,
  Mesh,
  DoubleSide,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
  MathUtils,
  SRGBColorSpace,
} from 'three';

// Reflect broad studio lights and narrow strip lights in the machined surfaces.
const vertexShader = `
  varying vec3 n, local;
  #ifdef BRUSHED
    varying vec3 radial;
    varying float face;
  #endif
  void main() {
    #ifdef BRUSHED
      radial = normalMatrix * vec3(position.xy, 0.);
      face = abs(normal.z);
    #endif
    local = position;
    n = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
const fragmentShader = `
  varying vec3 n, local;
  #ifdef BRUSHED
    varying vec3 radial;
    varying float face;
  #endif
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
    #ifdef BRUSHED
      // A broad reflection across each turned face follows the radial tool marks.
      vec3 d = normalize(radial);
      float streak = dot(d, normalize(vec3(.53, .81, .27)));
      float bounce = dot(d, normalize(vec3(-.84, .42, .15)));
      vec3 brushed = vec3(.045,.078,.115) + .25*c;
      brushed += vec3(.85,.92,1.) * band(streak,.28);
      brushed += vec3(.25,.44,.64) * band(bounce,.32);
      brushed += vec3(.18,.28,.38) * band(streak+.41,.09);
      c = mix(c, brushed, smoothstep(.9,1.,face));
    #endif
    c = pow(c,vec3(1.32))*finish*(1.+grain*.02);
    float u=clamp((radius-.37)/1.62,0.,1.);
    float base=.015+.91*pow(1.-(radius-.33)/1.67,3.4);
    float height=clamp((local.z-base)/(.31+1.18*pow(1.-u,2.05)-base),0.,1.);
    c *= mix(1., .12+.97*height,blade);
    gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
  }
`;

export function metal(geometry, finish = 1, blade = 0, brushed = false) {
  return new Mesh(
    geometry,
    new ShaderMaterial({
      defines: brushed ? { BRUSHED: 1 } : {},
      uniforms: { finish: { value: finish }, blade: { value: blade } },
      vertexShader,
      fragmentShader,
      side: DoubleSide,
    }),
  );
}

// Lathe the cross section around the spindle axis. Split the hard shoulders.
export function turned(profile, finish = 1, segments = 144) {
  const geometry = new LatheGeometry(
    profile.map(([r, z]) => new Vector2(r, z)),
    segments,
  );
  geometry.rotateX(Math.PI / 2);
  return metal(geometry, finish);
}

export function ring(r, bore, z, depth, finish = 1, segments = 144) {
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

export function mountAssembly(canvas, build) {
  const hero = canvas.closest('.story');
  const figure = canvas.parentElement;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(),
    camera = new OrthographicCamera(-3.4, 3.4, 2.55, -2.55, 0.1, 30);
  camera.position.z = 12;
  const assembly = new Group();
  scene.add(assembly);
  const pose = build(assembly);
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
    pose(t);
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
