import * as T from './vendor/three.module.js';

const stage = document.querySelector('.portrait-twin');
const portrait = stage.parentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, .1, 40);
const avatar = new T.Group();
scene.add(avatar);

const material = (color, roughness = .65) => new T.MeshStandardMaterial({color, roughness});
const skin = material(0xcc927b);
const hair = material(0x101521);
const jacket = material(0x192941, .43);
const shirt = material(0x090e18);
const white = material(0xffeee6);
const iris = material(0x34231e);
const lip = material(0x9d534f);
const glow = new T.MeshBasicMaterial({color:0x7edaff});
const globe = new T.SphereGeometry(1, 28, 20);

function oval(parent, surface, position, scale) {
  const mesh = new T.Mesh(globe, surface);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}
function joint(parent, x, y, z = 0) {
  const group = new T.Group();
  group.position.set(x,y,z);
  parent.add(group);
  return group;
}

oval(avatar,jacket,[0,.02,0],[.85,.99,.42]);
oval(avatar,shirt,[0,.10,.33],[.34,.79,.14]);
oval(avatar,skin,[0,.83,0],[.22,.34,.22]);
for (const side of [-1,1]) {
  oval(avatar,jacket,[side*.28,.54,.34],[.15,.28,.105]).rotation.z = side*.52;
  oval(avatar,glow,[side*.53,.39,.335],[.013,.24,.013]).rotation.z = side*-.44;
}
const head = joint(avatar,0,.92);
oval(head,skin,[0,.48,.02],[.49,.63,.43]);
oval(head,skin,[0,.25,.12],[.40,.36,.36]);
oval(head,hair,[0,.76,-.063],[.505,.39,.44]).rotation.z = .08;
for(let i=0;i<9;i++){
  const x=(i-4)*.095;
  oval(head,hair,[x,.78-.15*Math.abs(x),.30],[.13,.23+(i%3)*.019,.15]).rotation.z = -.29+i*.07;
}
for(const side of [-1,1]){
  oval(head,skin,[side*.47,.43,.01],[.073,.13,.092]);
  oval(head,white,[side*.183,.48,.396],[.104,.043,.031]);
  oval(head,iris,[side*.176,.48,.423],[.037,.038,.012]);
  oval(head,shirt,[side*.176,.48,.434],[.017,.022,.008]);
  oval(head,white,[side*.167,.49,.441],[.009,.01,.005]);
  oval(head,hair,[side*.183,.566,.409],[.109,.022,.023]).rotation.z=side*.10;
}
oval(head,skin,[0,.392,.438],[.065,.115,.084]);
oval(head,lip,[0,.248,.472],[.095,.017,.019]);

function arm(side){
  const shoulder=joint(avatar,side*.65,.56);
  oval(shoulder,jacket,[0,-.30,0],[.24,.46,.24]);
  const elbow=joint(shoulder,0,-.59,0);
  oval(elbow,jacket,[0,-.25,0],[.185,.36,.19]);
  oval(elbow,skin,[0,-.57,0],[.12,.16,.09]);
  oval(elbow,glow,[0,-.47,.16],[.14,.018,.03]);
  return {shoulder,elbow};
}
const left=arm(-1), right=arm(1);
const orbit = new T.Mesh(new T.TorusGeometry(1.34,.012,8,96),glow);
orbit.position.y=.05;
scene.add(orbit);
scene.add(new T.HemisphereLight(0xd8e9ff,0x293047,2.15));
const key=new T.DirectionalLight(0xffe5d5,2.3);
key.position.set(-3,4,5);
scene.add(key);
const rim=new T.DirectionalLight(0x379eff,3.8);
rim.position.set(3,1,-2);
scene.add(rim);

const poses=[
  [-.23,.18,-.24,-.12,0],
  [-.62,.38,-.96,-.55,-.16],
  [-.28,.26,-.52,-.45,.13],
  [-.35,.87,-.44,-1.15,-.17],
  [-.77,.52,-1,-.62,.20],
  [-.42,.37,-.7,-1.18,-.22],
  [-.35,1.02,-.42,-1.45,.10],
  [-.78,.78,-.93,-.93,-.10],
  [-.26,.98,-.36,-1.32,.15]
];
const ids=[...document.querySelectorAll('.chapter')].map(chapter=>chapter.id);
const pointer={x:0,y:0};
let renderer;
let near=false;
let seconds=0;
let last=0;

function render(now=0){
  const moving=!reduced.matches;
  const pose=poses[Math.max(0,ids.indexOf(document.body.dataset.chapter))];
  const dt=last ? Math.min(.05,(now-last)/1000) : 0;
  last=now;
  if(moving) seconds+=dt;
  const blend=moving ? 1-Math.exp(-8*dt) : 1;
  const approach=(from,to)=>T.MathUtils.lerp(from,to,blend);
  const breathe=moving ? Math.sin(seconds*2.5) : 0;
  const registered = stage.parentElement === portrait;
  avatar.position.y = breathe * (registered ? .012 : .045);
  avatar.rotation.y=approach(avatar.rotation.y,registered ? 0 : pose[4]);
  left.shoulder.rotation.z=approach(left.shoulder.rotation.z,pose[0]);
  right.shoulder.rotation.z=approach(right.shoulder.rotation.z,pose[1]+breathe*.035);
  left.elbow.rotation.x=approach(left.elbow.rotation.x,pose[2]);
  right.elbow.rotation.x=approach(right.elbow.rotation.x,pose[3]);
  head.rotation.y=approach(head.rotation.y,moving ? pointer.x*(registered ? .22 : .67) : 0);
  head.rotation.x=approach(head.rotation.x,moving ? -pointer.y*(registered ? .10 : .28) : 0);
  head.rotation.z=breathe*.03;
  orbit.rotation.set(1.13+Math.sin(seconds*.9)*.18,.19,seconds*.21);
  renderer.render(scene,camera);
}

let renderedWidth = 0;
let renderedHeight = 0;
let running = false;
let portraitFraming;
let fittedLightTheme;
function resize() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const inPortrait = stage.parentElement === portrait;
  const light = document.documentElement.dataset.theme === 'light';
  if (!width || !height) return;
  if (width === renderedWidth && height === renderedHeight && inPortrait === portraitFraming && light === fittedLightTheme) return;
  renderedWidth = width;
  renderedHeight = height;
  portraitFraming = inPortrait;
  fittedLightTheme = light;
  camera.aspect = width / height;

  if (inPortrait) {
    // Registration landmarks measured in the left panel of the source portrait.
    const photoHeight = width * 941 / (1672 / 3);
    const photoTop = (height - photoHeight) * .12;
    const eyeX = width * (light ? .498 : .522);
    const eyeY = photoTop + photoHeight * (light ? .273 : .278);
    const headWidth = width * .306;
    const targetEyeY = 1.40;
    const targetEyeDepth = .43;
    const worldPerPixel = .98 / headWidth;
    const distance = height * worldPerPixel / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
    const x = (width / 2 - eyeX) * worldPerPixel;
    const y = targetEyeY + (eyeY - height / 2) * worldPerPixel;
    camera.position.set(x, y, targetEyeDepth + distance);
    camera.lookAt(x, y, 0);
  } else {
    camera.position.set(0, .36, Math.max(5.8, 4.2 / camera.aspect));
    camera.lookAt(0, .36, 0);
  }
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
function sync(){
  if(!renderer) return;
  const light = document.documentElement.dataset.theme === 'light';
  jacket.color.setHex(light ? 0xe1e7ef : 0x192941);
  shirt.color.setHex(light ? 0xf4f5f7 : 0x090e18);
  glow.color.setHex(light ? 0x6674b8 : 0x7edaff);
  const inHero = document.body.dataset.chapter === 'intro';
  const parent = inHero ? portrait : document.querySelector('.chapter.active');
  if (stage.parentElement !== parent) {
    if (inHero) portrait.prepend(stage);
    else parent.append(stage);
  }
  stage.classList.toggle('standalone-twin', !inHero);
  const inspecting = portrait.matches(':focus-visible, .revealed, .intro-preview, .lens-tracking');
  const evidenceVisible = document.body.dataset.chapter === 'community';
  const active = !evidenceVisible && (!inHero || (near && inspecting)) && !document.hidden;
  const moving=!reduced.matches;
  const shouldRun = active && moving;
  if (running !== shouldRun) {
    running = shouldRun;
    last = 0;
    renderer.setAnimationLoop(running ? render : null);
  }
  if (active) {
    resize();
    if (!running) render(performance.now());
  }
}

try {
  renderer=new T.WebGLRenderer({alpha:true,antialias:true});
} catch {
  portrait.dataset.fallback='true';
}
if(renderer){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
  renderer.domElement.setAttribute('aria-hidden','true');
  stage.append(renderer.domElement);
  portrait.classList.add('live-twin');
  const resizeObserver=new ResizeObserver(()=>{if(near||stage.classList.contains('standalone-twin')){resize();render(performance.now());}});
  resizeObserver.observe(stage);
  const visibilityObserver=new IntersectionObserver(([entry])=>{near=entry.isIntersecting;sync();});
  visibilityObserver.observe(portrait);
  const stateObserver=new MutationObserver(sync);
  stateObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  stateObserver.observe(portrait,{attributes:true,attributeFilter:['class']});
  stateObserver.observe(document.body,{attributes:true,attributeFilter:['class','data-chapter']});
  addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse') return;
    pointer.x=event.clientX/innerWidth*2-1;
    pointer.y=event.clientY/innerHeight*2-1;
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{pointer.x=pointer.y=0;});
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur', 'click']) {
    portrait.addEventListener(event, sync);
  }
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  renderer.domElement.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    portrait.classList.remove('live-twin');
    stage.classList.add('twin-fallback');
  });
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    portrait.classList.add('live-twin');
    stage.classList.remove('twin-fallback');
    sync();
  });
}
