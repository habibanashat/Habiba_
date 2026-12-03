
/* =====================================================================
   0. SVG GENERATORS (sunflower geometry)
===================================================================== */
const svgNS = "http://www.w3.org/2000/svg";

function buildPetals(target, count, rx, ry, cy, cx, cyC){
  const g = document.getElementById(target);
  if(!g) return [];
  const made = [];
  for(let i=0;i<count;i++){
    const p = document.createElementNS(svgNS,"ellipse");
    p.setAttribute("cx", cx); p.setAttribute("cy", cy);
    p.setAttribute("rx", rx); p.setAttribute("ry", ry);
    p.setAttribute("fill","none");
    p.setAttribute("transform", `rotate(${(360/count)*i} ${cx} ${cyC})`);
    g.appendChild(p); made.push(p);
  }
  return made;
}
/* loader mark: 14 petals around (50,50) */
const loaderPetals = buildPetals("petals", 14, 4.6, 14, 28, 50, 50);
/* photo ring: 34 fine petals around (100,100) */
buildPetals("ringPetals", 34, 2.4, 9.5, 12, 100, 100);
/* hero background flower: 20 petals around (200,200) */
buildPetals("bigPetals", 20, 20, 74, 108, 200, 200);

/* =====================================================================
   1. CONFIG
===================================================================== */
gsap.registerPlugin(ScrollTrigger);
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const fly       = document.getElementById("flyPhoto");
const inner     = document.getElementById("photoInner");
const mask      = document.getElementById("photoMask");
const slotHome  = document.getElementById("slotHome");
const slotAbout = document.getElementById("slotAbout");

const R_HOME  = [64,36,48,52, 52,44,56,48];   // organic blob
const R_ABOUT = [56,44,62,38, 44,60,40,56];   // petal-leaf
const radius = (t) => {
  const v = R_HOME.map((n,i)=> n + (R_ABOUT[i]-n)*t);
  return `${v[0]}% ${v[1]}% ${v[2]}% ${v[3]}% / ${v[4]}% ${v[5]}% ${v[6]}% ${v[7]}%`;
};
const lerp  = (a,b,t)=> a + (b-a)*t;
const clamp = (v,a,b)=> Math.min(b, Math.max(a,v));
const easeTravel = gsap.parseEase("power2.inOut");

/* =====================================================================
   2. MEASURE + RENDER THE TRAVELING PHOTO
===================================================================== */
const S = {};
function measure(){
  const sy = window.scrollY || window.pageYOffset;
  const h = slotHome.getBoundingClientRect();
  const a = slotAbout.getBoundingClientRect();
  S.hL = h.left; S.hT = h.top + sy;  S.hW = h.width; S.hH = h.height;
  S.aL = a.left; S.aT = a.top  + sy; S.aW = a.width; S.aH = a.height;

  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  /* finish the flight when the about-slot is roughly centred in the viewport */
  S.end = clamp(S.aT - (window.innerHeight - S.aH) / 2, 1, maxScroll);
  S.arc = window.innerWidth > 1024 ? 62 : 0;
}

const setX = gsap.quickSetter(fly,"x","px");
const setY = gsap.quickSetter(fly,"y","px");
const setR = gsap.quickSetter(fly,"rotation","deg");

let progress = 0;
function render(){
  const sy = window.scrollY || window.pageYOffset;
  progress = clamp(sy / S.end, 0, 1);
  const e = easeTravel(progress);
  const bump = Math.sin(e * Math.PI);

  const w = lerp(S.hW, S.aW, e);
  const hgt = lerp(S.hH, S.aH, e);
  const x = lerp(S.hL, S.aL, e) + S.arc * bump;
  const docY = lerp(S.hT, S.aT, e);

  fly.style.width  = w + "px";
  fly.style.height = hgt + "px";
  setX(x);
  setY(docY - sy);
  setR(lerp(-2.2, 2.6, e) + bump * 1.6);
  mask.style.borderRadius = radius(e);
}

/* =====================================================================
   3. MOUSE PARALLAX ON THE PHOTO
===================================================================== */
if(!reduced && window.matchMedia("(pointer:fine)").matches){
  const toX = gsap.quickTo(inner, "x", {duration:.9, ease:"power3.out"});
  const toY = gsap.quickTo(inner, "y", {duration:.9, ease:"power3.out"});
  const toRX = gsap.quickTo(inner, "rotationY", {duration:1.1, ease:"power3.out"});
  const toRY = gsap.quickTo(inner, "rotationX", {duration:1.1, ease:"power3.out"});
  gsap.set(inner, {transformPerspective:900});

  window.addEventListener("mousemove", (ev)=>{
    const nx = (ev.clientX / window.innerWidth  - .5) * 2;
    const ny = (ev.clientY / window.innerHeight - .5) * 2;
    const k = 1 - progress * .75;            // calms down as it docks into About
    toX(nx * 20 * k);
    toY(ny * 16 * k);
    toRX(nx * 4.5 * k);
    toRY(-ny * 4.5 * k);
  });
}

/* =====================================================================
   4. LOADER TIMELINE  →  HERO INTRO
===================================================================== */
gsap.set(".hero-rev", {yPercent:135});
gsap.set(".ab-line", {yPercent:135});
gsap.set("#nav", {autoAlpha:0, y:-14});

function heroIntro(){
  const tl = gsap.timeline({defaults:{ease:"expo.out"}});
  tl.to("#nav", {autoAlpha:1, y:0, duration:1.1}, 0)
    .to(".hero-rev", {yPercent:0, duration:1.25, stagger:.085}, .05)
    .fromTo(fly,
      {autoAlpha:0, scale:.84},
      {autoAlpha:1, scale:1, duration:1.5, ease:"expo.out"}, .18)
    .fromTo(".sparkle",
      {autoAlpha:0, scale:0, rotate:-90},
      {autoAlpha:.9, scale:1, rotate:0, duration:.9, stagger:.09, ease:"back.out(2.4)"}, .75)
    .fromTo("#bgFlower", {autoAlpha:0, rotate:-18, scale:.9}, {autoAlpha:.13, rotate:0, scale:1, duration:2.2, ease:"power3.out"}, 0)
    .fromTo("#scrollCue", {autoAlpha:0}, {autoAlpha:1, duration:.8}, 1.1);

  if(!reduced){
    gsap.to("#cueDot", {y:24, duration:1.5, repeat:-1, ease:"power2.inOut", yoyo:true});
    gsap.to("#bgFlower", {rotation:360, duration:220, repeat:-1, ease:"none"});
  }
}

let loaderStarted = false;
function runLoader(){
  if(loaderStarted) return;
  loaderStarted = true;
  measure(); render();

  if(reduced){
    document.body.classList.remove("is-loading");
    gsap.set("#loader",{display:"none"});
    heroIntro();
    window.dispatchEvent(new Event("site:ready"));
    return;
  }

  gsap.set(loaderPetals, {transformOrigin:"50% 50%", scale:0, opacity:0});
  gsap.set("#markCore", {transformOrigin:"50% 50%", scale:0});
  gsap.set("#markCoreRing", {transformOrigin:"50% 50%", scale:0, opacity:0});
  gsap.set(".lt", {yPercent:140});
  gsap.set("#loaderSub", {autoAlpha:0, y:8});

  const tl = gsap.timeline();

  tl.to("#markCore", {scale:1, duration:.7, ease:"back.out(3)"})
    .to(loaderPetals, {scale:1, opacity:1, duration:.75, stagger:{each:.035, from:"start"}, ease:"back.out(2.2)"}, .12)
    .to("#markCoreRing", {scale:1, opacity:1, duration:.9, ease:"expo.out"}, .3)
    .fromTo("#loaderMark", {rotate:-40}, {rotate:0, duration:1.6, ease:"expo.out"}, 0)
    .to(".lt", {yPercent:0, duration:1.1, stagger:.07, ease:"expo.out"}, .35)
    .to("#loaderSub", {autoAlpha:1, y:0, duration:.7, ease:"power2.out"}, .95)
    .to("#loaderLine", {scaleX:1, duration:1.25, ease:"power2.inOut"}, .6)
    /* exit */
    .to("#loaderMark", {rotate:120, scale:.7, autoAlpha:0, duration:.9, ease:"power3.inOut"}, "+=.25")
    .to(".lt", {yPercent:-140, duration:.85, stagger:.045, ease:"power3.inOut"}, "<")
    .to(["#loaderSub","#loaderLine"], {autoAlpha:0, duration:.5}, "<")
    .call(()=>{
      document.body.classList.remove("is-loading");
      measure(); render();
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("site:ready"));
    })
    .to("#loader", {
      yPercent:-100,
      duration:1.2,
      ease:"expo.inOut",
      onComplete(){ gsap.set("#loader", {display:"none"}); }
    }, "-=.25")
    .add(heroIntro, "-=.85");
}

/* =====================================================================
   5. SCROLL TRIGGERS
===================================================================== */
ScrollTrigger.create({
  start: 0,
  end: "max",
  onUpdate: render,
  onRefresh: ()=>{ measure(); render(); }
});

/* hero text softly releases as you leave home */
gsap.to("#heroText", {
  yPercent: -9, autoAlpha: .18, ease:"none",
  scrollTrigger:{ trigger:"#home", start:"top top", end:"bottom 35%", scrub:.6 }
});
gsap.to("#sparkles", {
  opacity: 0, ease:"none",
  scrollTrigger:{ trigger:"#home", start:"top top", end:"38% top", scrub:.5 }
});

/* about reveals */
gsap.utils.toArray(".ab-rev").forEach((el)=>{
  gsap.from(el, {
    y: 34, autoAlpha: 0, duration: 1.1, ease:"expo.out",
    scrollTrigger:{ trigger: el, start:"top 88%" }
  });
});
gsap.to(".ab-line", {
  yPercent: 0, duration: 1.2, stagger:.1, ease:"expo.out",
  scrollTrigger:{ trigger:"#about", start:"top 70%" }
});

/* nav active state */
["home","about","services","portfolio","contact"].forEach((id)=>{
  ScrollTrigger.create({
    trigger:"#"+id, start:"top 40%", end:"bottom 40%",
    onToggle:(self)=>{
      const link = document.querySelector(`[data-section="${id}"]`);
      if(link) link.classList.toggle("is-active", self.isActive);
    }
  });
});

/* hide traveling photo once About has left */
ScrollTrigger.create({
  trigger:"#about",
  start:"bottom 42%",
  onEnter:()=> gsap.to(fly,{autoAlpha:0, duration:.45, ease:"power2.out", overwrite:"auto"}),
  onLeaveBack:()=> gsap.to(fly,{autoAlpha:1, duration:.45, ease:"power2.out", overwrite:"auto"})
});

/* currently-working-with timeline */
gsap.fromTo("#tlFill", {scaleY:0}, {
  scaleY:1, ease:"none",
  scrollTrigger:{ trigger:"#techTimeline", start:"top 72%", end:"bottom 50%", scrub:.55 }
});

gsap.utils.toArray(".tl-item").forEach((el, i)=>{
  const fromRight = i % 2 === 1;
  const xStart = window.innerWidth < 768 ? 32 : (fromRight ? 50 : -50);
  gsap.from(el, {
    x: xStart, autoAlpha:0, duration:1.05, ease:"expo.out",
    scrollTrigger:{
      trigger: el, start:"top 86%",
      onEnter:()=> el.classList.add("is-on"),
      onEnterBack:()=> el.classList.add("is-on"),
      onLeaveBack:()=> el.classList.remove("is-on")
    }
  });
});

/* generic section reveals */
gsap.utils.toArray(".reveal").forEach((el)=>{
  if(el.classList.contains("svc") || el.classList.contains("proj")) return;
  gsap.from(el, {
    y:36, autoAlpha:0, duration:1.1, ease:"expo.out",
    scrollTrigger:{ trigger:el, start:"top 88%" }
  });
});

gsap.from("#services .svc", {
  y:42, autoAlpha:0, duration:1.1, stagger:.12, ease:"expo.out",
  scrollTrigger:{ trigger:"#services", start:"top 70%" }
});
gsap.from("#portfolio .proj", {
  y:46, autoAlpha:0, duration:1.15, stagger:.14, ease:"expo.out",
  scrollTrigger:{ trigger:"#portfolio", start:"top 68%" }
});

/* section + card sunflower glow */
if(!reduced && window.matchMedia("(pointer:fine)").matches){
  document.querySelectorAll(".has-glow").forEach((sec)=>{
    const blob = sec.querySelector(":scope > .sec-glow");
    if(!blob) return;
    const gx = gsap.quickTo(blob, "x", {duration:1.2, ease:"power3.out"});
    const gy = gsap.quickTo(blob, "y", {duration:1.2, ease:"power3.out"});
    sec.addEventListener("mousemove", (e)=>{
      const r = sec.getBoundingClientRect();
      gx(e.clientX - r.left);
      gy(e.clientY - r.top);
    });
  });
  document.querySelectorAll(".svc").forEach((card)=>{
    const blob = card.querySelector(".svc-glow");
    if(!blob) return;
    const gx = gsap.quickTo(blob, "x", {duration:.55, ease:"power2.out"});
    const gy = gsap.quickTo(blob, "y", {duration:.55, ease:"power2.out"});
    card.addEventListener("mousemove", (e)=>{
      const r = card.getBoundingClientRect();
      gx(e.clientX - r.left);
      gy(e.clientY - r.top);
    });
  });
}

/* mobile menu */
const burger = document.getElementById("burger");
const mobileMenu = document.getElementById("mobileMenu");
let menuOpen = false;
function setMenu(open){
  menuOpen = open;
  burger.classList.toggle("is-open", open);
  mobileMenu.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", open ? "true" : "false");
  document.body.classList.toggle("menu-open", open);
  if(open && !reduced){
    gsap.fromTo("#mobileMenu .m-link",
      {y:22, autoAlpha:0},
      {y:0, autoAlpha:1, duration:.75, stagger:.07, ease:"expo.out"}
    );
  }
}
burger.addEventListener("click", ()=> setMenu(!menuOpen));
document.querySelectorAll("[data-nav]").forEach((a)=>{
  a.addEventListener("click", ()=> setMenu(false));
});
window.addEventListener("keydown", (e)=>{ if(e.key === "Escape") setMenu(false); });
window.addEventListener("resize", ()=>{ if(window.innerWidth >= 768 && menuOpen) setMenu(false); });

/* =====================================================================
   6. FLOATING STARS BACKGROUND
===================================================================== */
const starsLayer = document.getElementById("stars");
const stars = [];
const TWO_PI = Math.PI * 2;
const mouse = { x: -9999, y: -9999 };
let starsMobile = false;

/* weights: mostly sunflower-gold, some lighter tones, a few dark dots */
const STAR_COLORS = [
  { cls:"star--gold",  w:.42 },
  { cls:"star--light", w:.25 },
  { cls:"star--pale",  w:.22 },
  { cls:"star--soft",  w:.11 }
];
function pickStarClass(){
  let r = Math.random(), acc = 0;
  for(let i=0;i<STAR_COLORS.length;i++){
    acc += STAR_COLORS[i].w;
    if(r <= acc) return STAR_COLORS[i].cls;
  }
  return "star--gold";
}

function sizeStarsLayer(){
  if(!starsLayer) return;
  const f = document.querySelector("footer");
  const h = f ? f.getBoundingClientRect().bottom + (window.scrollY||0) : window.innerHeight;
  starsLayer.style.height = h + "px";
}

function seedStars(){
  if(!starsLayer) return;
  starsLayer.innerHTML = "";
  stars.length = 0;

  const vw = window.innerWidth;
  const isMobile = vw < 768;
  starsMobile = isMobile;
  sizeStarsLayer();

  const docH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
  const count = isMobile ? 30 : 80;

  for(let i=0; i<count; i++){
    const s = document.createElement("span");
    const glow = !isMobile && (i % 7 === 0);          // a few bright, large stars
    s.className = "star " + pickStarClass() + (glow ? " star--glow" : "");

    const size = isMobile
      ? (Math.random()*1.9 + 1.3)
      : (Math.random()*2.6 + 1.6) + (glow ? 1.5 : 0);

    s.style.width  = size + "px";
    s.style.height = size + "px";

    const star = {
      el: s,
      x: Math.random() * vw,                          // document X (px)
      y: Math.random() * docH,                        // document Y (px) — spreads across sections
      ampX:  gsap.utils.random(30, 150),
      ampY:  gsap.utils.random(15, 70),
      durX:  gsap.utils.random(11, 26),
      durY:  gsap.utils.random(9, 22),
      phaseX: Math.random() * TWO_PI,
      phaseY: Math.random() * TWO_PI,
      baseO:  gsap.utils.random(.4, .9),              // brighter baseline
      pulseA: gsap.utils.random(.2, .5),
      pulseDur: gsap.utils.random(2.5, 6),
      pulsePhase: Math.random() * TWO_PI,
      attract: (i % 5 === 0),                        // 1 in 5 moves toward the cursor
      born: performance.now(),
      mx: 0, my: 0, tx: 0, ty: 0,
      size
    };

    s.style.left = star.x + "px";
    s.style.top  = star.y + "px";
    s.style.opacity = 0;
    starsLayer.appendChild(s);
    stars.push(star);
  }
}

/* one rAF loop drives drift, twinkle, mouse reaction — no tween conflicts */
function starFrame(){
  if(stars.length === 0) return;
  const now = performance.now();
  const t = now / 1000;
  const scrollY = window.scrollY || window.pageYOffset;
  const scrollX = window.scrollX || window.pageXOffset;
  const interactive = !reduced && !starsMobile && window.matchMedia("(pointer:fine)").matches;

  for(let i=0; i<stars.length; i++){
    const st = stars[i];

    /* slow, independent float */
    const dx = Math.sin(t / st.durX * TWO_PI + st.phaseX) * st.ampX;
    const dy = Math.sin(t / st.durY * TWO_PI + st.phaseY) * st.ampY;

    /* mouse reaction — target offset */
    let tx = 0, ty = 0;
    if(interactive){
      const sx = st.x + dx + st.mx - scrollX;
      const sy = st.y + dy + st.my - scrollY;
      const mdx = sx - mouse.x;
      const mdy = sy - mouse.y;
      const dist = Math.sqrt(mdx*mdx + mdy*mdy);
      const radius = 150 + st.size * 12;
      if(dist < radius && dist > 0.01){
        const force = (1 - dist / radius) * (st.attract ? -30 : 30);
        tx = (mdx / dist) * force;
        ty = (mdy / dist) * force;
      }
    }

    /* ease toward the target — gives a fluid, natural trail */
    st.mx += (tx - st.mx) * 0.09;
    st.my += (ty - st.my) * 0.09;

    /* gentle opacity pulse + a short fade-in after creation */
    const pulse = Math.sin(t / st.pulseDur * TWO_PI + st.pulsePhase) * st.pulseA;
    const fadeIn = Math.min(1, (now - st.born) / 1400);
    const opacity = Math.min(1, Math.max(0.15, st.baseO + pulse)) * fadeIn;

    st.el.style.transform = "translate3d(" + (dx + st.mx).toFixed(2) + "px," + (dy + st.my).toFixed(2) + "px,0)";
    st.el.style.opacity = opacity.toFixed(3);
  }
}

window.addEventListener("mousemove", (e)=>{
  mouse.x = e.clientX;
  mouse.y = e.clientY;
}, { passive:true });

gsap.ticker.add(starFrame);

/* whole layer drifts subtly with the cursor — soft parallax */
if(!reduced && window.matchMedia("(pointer:fine)").matches){
  const layerX = gsap.quickTo(starsLayer, "x", { duration:1.3, ease:"power3.out" });
  const layerY = gsap.quickTo(starsLayer, "y", { duration:1.3, ease:"power3.out" });
  window.addEventListener("mousemove", (e)=>{
    const nx = (e.clientX / window.innerWidth  - .5) * 2;
    const ny = (e.clientY / window.innerHeight - .5) * 2;
    layerX(nx * 20);
    layerY(ny * 14);
  }, { passive:true });
}

seedStars();
let starResizeTimer;
window.addEventListener("resize", ()=>{
  clearTimeout(starResizeTimer);
  starResizeTimer = setTimeout(seedStars, 200);
});
ScrollTrigger.addEventListener("refresh", sizeStarsLayer);

/* =====================================================================
   7. LIFECYCLE
===================================================================== */
let rt;
window.addEventListener("resize", ()=>{
  clearTimeout(rt);
  rt = setTimeout(()=>{ measure(); render(); ScrollTrigger.refresh(); }, 140);
});

if("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0,0);
const img = document.getElementById("heroImg");
const ready = new Promise(res=>{
  if(img.complete) return res();
  img.addEventListener("load", res); img.addEventListener("error", res);
});
const fonts = document.fonts ? document.fonts.ready : Promise.resolve();

Promise.all([ready, fonts]).then(()=>{
  measure(); render();
  ScrollTrigger.refresh();
  setTimeout(runLoader, 60);
});
/* safety net — fires only if fonts/image never resolve */
setTimeout(runLoader, 3200);
