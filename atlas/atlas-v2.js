/* أطلس موناد — استرجاع نسخة الفيديو (النموذج التجريبي 2026-12-21) حرفياً
   بجماليتها وتكوينها وتفاعلها، بمحرك Three.js.
   الأصل كان Canvas 2D؛ أُعيد بناء المشهد نفسه هنا بـ Three.js بنفس
   المعلمات البصرية حرفياً: البذرة، الألوان، أعداد الجسيمات وأحجامها،
   مواضع المجرات وميلانها، قرص التراكم، السدم، الإسقاط المنظوري نفسه
   (11/(11+z))، الحركة والبحث والبطاقة والقائمة كما هي.
   التكييف الأدنى للموقع فقط: قالب/بنر/فينيل الصفحة، إزاحة الشريط
   والبطاقة فوق الفينيل، وبيانات حية من /api/state إن توفرت.
   فوقها ملاحظات مجد اللاحقة 2026-12-24: درب تبانة وهرمية ومجموعة شمسية
   وكواكب — بلا همس ولا سؤال يوم ولا اقتراحات عائمة، ملغاة نهائياً. */
(function(){
  "use strict";
  var stage = document.getElementById("atlasStage");
  if (!stage || typeof THREE === "undefined") return;
  var canvas = document.getElementById("atlasGL");
  var labelBox = document.getElementById("atlasLabels");

  /* المجرات حول القلب: مواضع وميلان قرص كل مجرة وزاوية اتجاهها — كما الأصل */
  var GALAXIES = {
    majd:    { name:"مجرة مجد",      color:"#FF8A70", accent:"#FF5E8A",
               center:[-2.95, 1.68,-0.20], incl:0.52, pa:-0.35, scale:1, arms:2 },
    monad:   { name:"مجرة موناد",    color:"#B49CFF", accent:"#6FA8FF",
               center:[ 2.95, 1.58,-0.55], incl:0.62, pa: 0.50, scale:1, arms:2 },
    shardat: { name:"مجرة الشاردات", color:"#5ED6B5", accent:"#4FD8E8",
               center:[ 0.00,-2.22, 0.35], incl:0.45, pa: 0.15, scale:1, arms:2 },
    /* درب التبانة: مجرة بعيدة بنفس جسيمات النموذج الملوّنة، أصغر وأبعد،
       بأذرعها الحقيقية الأربعة ومواضع تقريبية موسومة. لا ميم داخلها. */
    milkyway:{ name:"درب التبانة",   color:"#E6CF9E", accent:"#8FB7FF",
               center:[-3.35,-1.72,-2.10], incl:0.58, pa:-0.55, scale:0.60, arms:4,
               distant:true }
  };
  var CORE_GALAXIES = ["majd","monad","shardat"];

  /* البيانات الحقيقية: نسخة قاعدة بيانات الموقع 2026-12-20 وربط الأغاني 2026-12-18
     (تُحدَّث حياً من /api/state عند توفرها، دون تغيير الشكل أو التفاعل) */
  var ARTICLES = [
    { title:"ماذا تفعل 6 سنوات ؟", short:"ماذا تفعل 6 سنوات؟", date:"2026-12-16", author:"مجد", galaxy:"majd",
      slug:"ماذا-تفعل-6-سنوات", topic:"تحول وزمن", song:"كل يوم بقول — كلنا سوا" },
    { title:"مونولوج داخلي وقعدة على شط الفرات بالمريخ", short:"مونولوج الفرات", date:"2026-11-07", author:"مجد", galaxy:"majd",
      slug:"مونولوج-داخلي-وقعدة-على-شط-الفرات-بالمريخ", topic:"فرات ومريخ ووحدة", song:"Nomad — Bedouin Burger" },
    { title:"تعلمت السريانية لأنها لغة سوريا القديمة", short:"تعلمت السريانية", date:"2026-08-09", author:"مجد", galaxy:"majd",
      slug:"تعلمت-السريانية-لأنها-لغة-سوريا-القديمة", topic:"جذور ولغة وسوريا", song:"Virgin — Aly Eissa" },
    { title:"الرسالة الأخيرة من عزيزي ديفو...", short:"الرسالة الأخيرة", date:"2025-04-16", author:"مجد", galaxy:"majd",
      slug:"الرسالة-الأخيرة-من-عزيزي-ديفو", topic:"رسالة ووداع وتعاطف", song:"Ya Man Hawa — Bedouin Burger" },
    { title:"ثُريّا الأفكار", short:"ثُريّا الأفكار", date:"2024-11-07", author:"مجد", galaxy:"majd",
      slug:"ثُريّا-الأفكار", topic:"أفكار وتوثيق", song:"Virgin — Aly Eissa" },
    { title:"هَارِب مِنْ القَدَر", short:"هَارِب مِنْ القَدَر", date:"2024-11-01", author:null, galaxy:"monad",
      slug:"هَارِب-مِنْ-القَدَر", topic:"قدر وهروب", song:"Nomad — Bedouin Burger" },
    { title:"جثة معَ ورودٍ", short:"جثة معَ ورودٍ", date:"2024-11-01", author:null, galaxy:"monad",
      slug:"جثة-معَ-ورودٍ", topic:"موت ورثاء", song:"Virgin — Aly Eissa" },
    { title:"موسيقى الثُّوّار", short:"موسيقى الثُّوّار", date:"2024-11-01", author:null, galaxy:"monad",
      slug:"موسيقى-الثُّوّار", topic:"ثورة وانهيار", song:"كل يوم بقول — كلنا سوا" },
    { title:"إسْرِقْ مِنَ اللهِ قَدَرَك", short:"إسْرِقْ قَدَرَك", date:"2024-10-29", author:null, galaxy:"monad",
      slug:"إسْرِقْ-مِنَ-اللهِ-قَدَرَك", topic:"قدر وتمرد", song:"Nomad — Bedouin Burger" },
    { title:"كُسّمْ الآخر", short:"كُسّمْ الآخر", date:"2024-12-24", author:"وسام علي", galaxy:"shardat",
      slug:"كُسّمْ-الآخر", topic:"رفض وآخر وغضب", song:"Nomad — Bedouin Burger" },
    { title:"تفاصيل", short:"تفاصيل", date:"2024-11-07", author:"الدرويش", galaxy:"shardat",
      slug:"تفاصيل", topic:"تفاصيل وقبول ومدينة", song:"Ya Man Hawa — Bedouin Burger" }
  ];

  var MONTHS = ["كانون الثاني","شباط","آذار","نيسان","أيار","حزيران","تموز","آب","أيلول","تشرين الأول","تشرين الثاني","كانون الأول"];
  function fmtDate(iso){
    var p = String(iso||"").split("-");
    if (p.length < 3) return String(iso||"");
    return parseInt(p[2],10) + " " + MONTHS[parseInt(p[1],10)-1] + " " + p[0];
  }
  function placeArticles(){
    var perGalaxy = {};
    ARTICLES.forEach(function(a, i){
      a.id = i;
      var n = perGalaxy[a.galaxy] = (perGalaxy[a.galaxy] || 0) + 1;
      var count = ARTICLES.filter(function(x){ return x.galaxy === a.galaxy; }).length;
      a.angle = (n-1) / count * Math.PI * 2 + (a.galaxy === "majd" ? 0.5 : a.galaxy === "monad" ? 1.9 : 0.2);
      a.radius = count === 2 ? 0.92 : 0.62 + ((n * 37) % 5) * 0.11;
      a.size = 4.4 + ((i * 29) % 4) * 0.65;
      a.phase = i * 1.37;
    });
  }
  placeArticles();
  function related(id){
    return ARTICLES.filter(function(a){ return a.id !== id && a.song === ARTICLES[id].song; });
  }

  /* ---------- الحالة والكاميرا — كما الأصل ---------- */
  var W = 0, H = 0, DPR = 1, unitPx = 100;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function baseZoom(){ return (W / Math.max(H,1)) < 0.75 ? 0.92 : 1; }
  var HOME_YAW = -0.22, HOME_PITCH = 0.14;
  var yaw = HOME_YAW, pitch = HOME_PITCH, zoom = 1, zoomTarget = 1;
  var focus = [0,0,0], focusTarget = [0,0,0];
  var velYaw = 0, velPitch = 0;
  var selected = -1, hover = -1, filter = "all", query = "";
  /* هرمية العرض: كون ← مجرة ← مقال، وكون ← درب التبانة ← مجموعة ← كوكب */
  var level = "universe", focusedGalaxy = null;
  var galVis = {}, galVisTarget = {};
  Object.keys(GALAXIES).forEach(function(k){ galVis[k] = 1; galVisTarget[k] = 1; });
  var heartVis = 1, heartVisTarget = 1;
  var liveMeta = { comments:0, pendingAthar:0, songs:[] };
  var lastInteract = performance.now();
  var introStart = performance.now(), introDone = reduced;

  /* مولّد ثابت البذرة: الكون نفسه في كل فتح — كما الأصل */
  var seed = 20261221;
  function rnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
  function gauss(){ return (rnd()+rnd()+rnd()-1.5)/1.5; }
  function hexRgb(hex){
    var n = parseInt(hex.slice(1),16);
    return [n>>16, (n>>8)&255, n&255];
  }
  function mixRgb(hex1, hex2, t){
    var a = hexRgb(hex1), b = hexRgb(hex2);
    return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
  }

  /* ---------- محرك Three.js ---------- */
  var renderer = new THREE.WebGLRenderer({ canvas:canvas, antialias:true, alpha:true,
    powerPreference:"high-performance" });
  renderer.setClearColor(0x000000, 0);
  var scene = new THREE.Scene();
  var dummyCam = new THREE.Camera(); /* الإسقاط نفسه محسوب في الشيدر كما الأصل */

  var U = { /* uniforms مشتركة */
    uYaw:{value:yaw}, uPitch:{value:pitch}, uFocus:{value:new THREE.Vector3()},
    uUnit:{value:100}, uW:{value:1}, uH:{value:1}, uZoom:{value:1},
    uTime:{value:0}, uDPR:{value:1},
    uFade:{value:1}, uSolarFade:{value:0}, uSolarMix:{value:0},
    uHeartFade:{value:1}, uPlanetFade:{value:0}
  };
  var PROJ = [
    "uniform float uYaw; uniform float uPitch; uniform vec3 uFocus;",
    "uniform float uUnit; uniform float uW; uniform float uH;",
    "vec3 rotP(vec3 p){",
    "  float cy=cos(uYaw), sy=sin(uYaw), cp=cos(uPitch), sp=sin(uPitch);",
    "  float x=p.x*cy+p.z*sy; float z=-p.x*sy+p.z*cy;",
    "  float y=p.y*cp-z*sp; z=p.y*sp+z*cp;",
    "  return vec3(x,y,z); }",
    "vec4 projectP(vec3 p, out float persp, out float rz){",
    "  vec3 r=rotP(p-uFocus);",
    "  persp=11.0/max(4.5,11.0+r.z); rz=r.z;",
    "  float sx=uW*0.5+r.x*uUnit*persp;",
    "  float sy=uH*0.455-r.y*uUnit*persp;",
    "  return vec4(sx/uW*2.0-1.0, 1.0-sy/uH*2.0, 0.0, 1.0); }"
  ].join("\n");
  var FRAG_POINT = [
    "uniform float uFade; varying vec4 vCol;",
    "void main(){ float a=vCol.a*uFade; if(a<=0.003) discard;",
    "  gl_FragColor=vec4(vCol.rgb/255.0, a); }"
  ].join("\n");

  function pointsMaterial(vertexBody, extraUniforms, blending){
    var uniforms = { uFade:U.uFade };
    Object.keys(U).forEach(function(k){ uniforms[k] = U[k]; });
    if (extraUniforms) Object.keys(extraUniforms).forEach(function(k){ uniforms[k] = extraUniforms[k]; });
    return new THREE.ShaderMaterial({
      uniforms:uniforms, transparent:true, depthWrite:false, depthTest:false,
      blending:blending || THREE.AdditiveBlending,
      vertexShader:PROJ + "\n" + vertexBody, fragmentShader:FRAG_POINT
    });
  }
  function makePoints(geometry, material, order){
    var pts = new THREE.Points(geometry, material);
    pts.frustumCulled = false; pts.renderOrder = order;
    scene.add(pts); return pts;
  }
  function bufferGeo(attrs){
    var g = new THREE.BufferGeometry();
    Object.keys(attrs).forEach(function(name){
      var a = attrs[name];
      g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(a.data), a.size));
    });
    return g;
  }

  /* خلفية: تدرج شعاعي كما الأصل + غسلات لونية + تظليل أطراف */
  var bgMat = new THREE.ShaderMaterial({
    uniforms:{ uW:U.uW, uH:U.uH, uSolarMix:U.uSolarMix },
    depthWrite:false, depthTest:false, transparent:true,
    vertexShader:"varying vec2 vP; void main(){ vP=position.xy; gl_Position=vec4(position.xy,0.0,1.0); }",
    fragmentShader:[
      "uniform float uW; uniform float uH; uniform float uSolarMix; varying vec2 vP;",
      "float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }",
      "float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);",
      "  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }",
      "void main(){",
      "  vec2 px=vec2((vP.x*0.5+0.5)*uW,(0.5-vP.y*0.5)*uH);",
      "  float d=distance(px,vec2(uW*0.5,uH*0.45))/(max(uW,uH)*0.8);",
      "  vec3 c=mix(vec3(7.,10.,24.),vec3(4.,6.,15.),smoothstep(0.0,0.55,d));",
      "  c=mix(c,vec3(1.,2.,10.),smoothstep(0.55,1.0,d));",
      /* خلفية المجموعة كما الريل: كحلي داكن وشريط درب تبانة قطري بني رمادي */
      "  vec2 uv=px/vec2(uW,uH);",
      "  float bandD=abs((uv.x-0.62)*0.82+(uv.y-0.30)*0.57);",
      "  float band=exp(-bandD*bandD*26.0);",
      "  float cloud=noise(uv*vec2(9.0,14.0))*0.55+noise(uv*vec2(23.0,34.0))*0.30+noise(uv*vec2(55.0,80.0))*0.15;",
      "  float lane=exp(-pow(bandD-0.035,2.0)*260.0);",
      "  vec3 solar=vec3(5.,8.,18.);",
      "  solar+=vec3(96.,78.,64.)*band*(0.18+0.82*cloud)*0.34;",
      "  solar+=vec3(70.,62.,72.)*band*cloud*0.20;",
      "  solar*=1.0-lane*0.38*cloud;",
      "  c=mix(c,solar,uSolarMix);",
      "  gl_FragColor=vec4(c/255.0,1.0); }"
    ].join("\n")
  });
  var quadGeo = new THREE.BufferGeometry();
  quadGeo.setAttribute("position", new THREE.BufferAttribute(
    new Float32Array([-1,-1,0, 1,-1,0, -1,1,0, 1,1,0]), 3));
  quadGeo.setIndex([0,1,2, 2,1,3]);
  var bg = new THREE.Mesh(quadGeo, bgMat);
  bg.frustumCulled = false; bg.renderOrder = 0; scene.add(bg);

  /* توهج ناعم: نفس وقفات التدرج في الأصل (0/.90، .25/.42، .6/.14، 1/0) */
  var GLOW_FRAG = [
    "uniform vec3 uColor; uniform float uAlpha; uniform float uFade; varying vec2 vP;",
    "void main(){ float d=length(vP); if(d>=1.0) discard;",
    "  float a=d<0.25?mix(0.90,0.42,d/0.25):d<0.6?mix(0.42,0.14,(d-0.25)/0.35):mix(0.14,0.0,(d-0.6)/0.4);",
    "  gl_FragColor=vec4(uColor/255.0,a*uAlpha*uFade); }"
  ].join("\n");
  var GLOW_VERT = [
    "uniform float uW; uniform float uH; uniform vec2 uCenter; uniform float uRadius;",
    "varying vec2 vP;",
    "void main(){ vP=position.xy;",
    "  vec2 px=uCenter+position.xy*uRadius;",
    "  gl_Position=vec4(px.x/uW*2.0-1.0,1.0-px.y/uH*2.0,0.0,1.0); }"
  ].join("\n");
  function makeGlow(order, fade){
    var mat = new THREE.ShaderMaterial({
      uniforms:{ uW:U.uW, uH:U.uH, uCenter:{value:new THREE.Vector2()},
                 uRadius:{value:1}, uColor:{value:new THREE.Vector3(255,255,255)},
                 uAlpha:{value:0}, uFade:fade || U.uFade },
      transparent:true, depthWrite:false, depthTest:false, side:THREE.DoubleSide,
      blending:THREE.AdditiveBlending, vertexShader:GLOW_VERT, fragmentShader:GLOW_FRAG
    });
    var mesh = new THREE.Mesh(quadGeo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = order; scene.add(mesh);
    return { mesh:mesh, u:mat.uniforms,
      set:function(x,y,r,hex,alpha){
        this.u.uCenter.value.set(x,y); this.u.uRadius.value = Math.max(r,0.001);
        var c = hexRgb(hex); this.u.uColor.value.set(c[0],c[1],c[2]);
        this.u.uAlpha.value = alpha; } };
  }
  var washGlows = [makeGlow(1),makeGlow(1),makeGlow(1),makeGlow(1)];

  /* سدُم غازية عميقة — نفس المواضع والألوان والفصوص في الأصل */
  var nebulae = [
    { p:[-5.6, 3.4,-7.5], color:"#2B5CFF", rad:0.68, alpha:0.26 },
    { p:[ 5.8, 3.0,-8.0], color:"#7B4DFF", rad:0.72, alpha:0.25 },
    { p:[ 0.2,-5.8,-7.0], color:"#12B5A5", rad:0.64, alpha:0.21 },
    { p:[-6.6,-3.4,-8.5], color:"#FF4D8D", rad:0.60, alpha:0.17 },
    { p:[ 6.8,-4.2,-6.5], color:"#2E8FE8", rad:0.58, alpha:0.19 },
    { p:[ 0.0, 5.6,-9.0], color:"#8A5CFF", rad:0.66, alpha:0.17 },
    { p:[-3.2,-0.6,-9.5], color:"#FF7A4D", rad:0.52, alpha:0.13 },
    { p:[ 3.6, 0.4,-9.0], color:"#FF4D8D", rad:0.50, alpha:0.13 }
  ];
  nebulae.forEach(function(n){
    n.lobes = [];
    for (var i = 0; i < 3; i++)
      n.lobes.push({ dx:gauss()*0.34, dy:gauss()*0.30, s:0.55 + rnd()*0.5,
                     a:0.55 + rnd()*0.45, glow:makeGlow(2) });
  });

  /* نجوم الخلفية البعيدة — 2400 كما الأصل */
  (function(){
    var pos=[], col=[], size=[], tw=[];
    for (var d = 0; d < 2400; d++){
      var th = rnd()*Math.PI*2, ph = Math.acos(2*rnd()-1), r = 9 + rnd()*7;
      pos.push(r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph)*0.75, r*Math.sin(ph)*Math.sin(th));
      var temp = rnd();
      var c = temp < 0.3 ? [207,228,255] : temp < 0.75 ? [244,239,233] : [255,227,194];
      col.push(c[0],c[1],c[2],0.72);
      var sz = 0.5 + Math.pow(rnd(),2.4)*2.0;
      size.push(sz); tw.push(rnd());
    }
    var mat = pointsMaterial([
      "attribute vec4 aCol; attribute float aSize; attribute float aTw;",
      "uniform float uTime; uniform float uDPR; uniform float uReduced;",
      "varying vec4 vCol;",
      "void main(){ float persp; float rz;",
      "  gl_Position=projectP(position,persp,rz);",
      "  float twk=uReduced>0.5?0.8:0.6+0.4*sin(uTime*0.0011+aTw*22.0);",
      "  vCol=vec4(aCol.rgb,aCol.a*twk*min(persp,1.0));",
      "  gl_PointSize=clamp(aSize*persp,0.5,2.1)*uDPR; }"
    ].join("\n"), { uReduced:{value:reduced?1:0}, uFade:{value:0.95} });
    makePoints(bufferGeo({ position:{data:pos,size:3}, aCol:{data:col,size:4},
      aSize:{data:size,size:1}, aTw:{data:tw,size:1} }), mat, 3);
    /* صلبان النجوم اللامعة (size>2.35) كما الأصل */
    var cpos=[], ccol=[], cdir=[], clen=[], ctw=[];
    for (var i = 0; i < size.length; i++){
      if (size[i] <= 2.35) continue;
      for (var s = 0; s < 24; s++){
        var t = s/23*2-1;
        cpos.push(pos[i*3],pos[i*3+1],pos[i*3+2]);
        ccol.push(col[i*4],col[i*4+1],col[i*4+2],0.14);
        cdir.push(s<12?1:0, s<12?0:1); clen.push(size[i]*3.0*t); ctw.push(tw[i]);
      }
    }
    if (cpos.length){
      var cmat = pointsMaterial([
        "attribute vec4 aCol; attribute vec2 aDir; attribute float aLen; attribute float aTw;",
        "uniform float uTime; uniform float uDPR; uniform float uReduced;",
        "varying vec4 vCol;",
        "void main(){ float persp; float rz; vec4 clip=projectP(position,persp,rz);",
        "  vec2 px=vec2((clip.x*0.5+0.5)*uW,(0.5-clip.y*0.5)*uH)+aDir*aLen*persp;",
        "  gl_Position=vec4(px.x/uW*2.0-1.0,1.0-px.y/uH*2.0,0.0,1.0);",
        "  float twk=uReduced>0.5?0.8:0.6+0.4*sin(uTime*0.0011+aTw*22.0);",
        "  vCol=vec4(aCol.rgb,aCol.a*twk); gl_PointSize=0.7*uDPR; }"
      ].join("\n"), { uReduced:{value:reduced?1:0}, uFade:{value:0.95} });
      makePoints(bufferGeo({ position:{data:cpos,size:3}, aCol:{data:ccol,size:4},
        aDir:{data:cdir,size:2}, aLen:{data:clen,size:1}, aTw:{data:ctw,size:1} }), cmat, 3);
    }
  })();

  /* هالات المجرات وقلوبها + أذرعها الحلزونية: 3000 جسيم لكل مجرة،
     نفس التوزيع والألوان — ودالة واحدة تُستدعى لأي مجرة مستقبلية */
  var galaxyGlows = {}, armMats = {};
  function buildGalaxy(key){
    if (armMats[key]) return;
    galaxyGlows[key] = [makeGlow(4), makeGlow(4), makeGlow(4)];
    var g = GALAXIES[key];
    var savedSeed = null;
    if (g.distant){ savedSeed = seed; seed = 20261224; } /* لا يغيّر بذرة بقية المشهد */
    var ang=[], rad=[], lift=[], col=[], size=[];
    for (var k = 0; k < 3000; k++){
      var kind = rnd();
      var diffuse = kind < 0.45;
      var t = Math.pow(rnd(), 0.6);
      var arms = g.arms || 2;
      var arm = k % arms;
      var a, rd;
      if (diffuse){ a = rnd()*Math.PI*2; rd = 0.06 + Math.pow(rnd(), 0.55)*1.30; }
      else { a = arm*(Math.PI*2/arms) + t*2.7 + gauss()*(0.38 + t*0.42); rd = 0.08 + Math.pow(t, 0.85)*1.28; }
      var knot = !diffuse && t > 0.3 && rnd() < 0.07;
      var mixT = Math.min(1, rd/1.25);
      var alpha = (diffuse ? 0.16 : 0.30) + Math.floor(rnd()*6)/6*0.50;
      var c = knot ? mixRgb("#FFFFFF", g.accent, 0.55)
                   : mixRgb("#FFF3E0", g.color, Math.round(Math.pow(mixT, 0.8)*10)/10);
      ang.push(a); rad.push(rd);
      lift.push(gauss()*0.075*(1.15-rd*0.55));
      col.push(c[0],c[1],c[2], knot ? 0.85 : alpha);
      size.push(knot ? 1.4 + rnd()*1.2 : 0.45 + rnd()*1.05*(1.1-rd*0.4));
    }
    var mat = pointsMaterial([
      "attribute float aAng; attribute float aRad; attribute float aLift;",
      "attribute vec4 aCol; attribute float aSize;",
      "uniform vec3 uCenter; uniform float uIncl; uniform float uPa;",
      "uniform float uSpin; uniform float uDim; uniform float uZoom; uniform float uDPR;",
      "uniform float uScale; varying vec4 vCol;",
      "void main(){",
      "  float ang=aAng+uSpin;",
      "  float lx=cos(ang)*aRad*uScale, ly=sin(ang)*aRad*uScale;",
      "  float cp=cos(uPa), sp=sin(uPa);",
      "  float x=lx*cp-ly*sp, y=lx*sp+ly*cp;",
      "  float ci=cos(uIncl), si=sin(uIncl);",
      "  vec3 p=vec3(uCenter.x+x, uCenter.y+y*ci-aLift*si, uCenter.z+y*si+aLift*ci);",
      "  float persp; float rz; gl_Position=projectP(p,persp,rz);",
      "  vCol=vec4(aCol.rgb,aCol.a*uDim);",
      "  gl_PointSize=max(0.55,aSize*persp*sqrt(uZoom))*uDPR; }"
    ].join("\n"), { uCenter:{value:new THREE.Vector3()}, uIncl:{value:g.incl},
      uPa:{value:g.pa}, uSpin:{value:0}, uDim:{value:1},
      uScale:{value:g.scale || 1} });
    armMats[key] = mat;
    makePoints(bufferGeo({ position:{data:new Float32Array(ang.length*3),size:3},
      aAng:{data:ang,size:1}, aRad:{data:rad,size:1}, aLift:{data:lift,size:1},
      aCol:{data:col,size:4}, aSize:{data:size,size:1} }), mat, 5);
    if (savedSeed !== null) seed = savedSeed;
  }
  Object.keys(GALAXIES).forEach(buildGalaxy);

  /* قرص التراكم الذهبي: حلقات متصلة + 1500 جسيم — كما الأصل */
  function diskColor(r, alpha){
    var t = Math.max(0, Math.min(1, (r-0.60)/0.84));
    var c;
    if (t < 0.22) c = mixRgb("#FFF6E0","#FFDF9E", t/0.22);
    else if (t < 0.55) c = mixRgb("#FFDF9E","#FF8A2A", (t-0.22)/0.33);
    else c = mixRgb("#FF8A2A","#A83E14", (t-0.55)/0.45);
    return [c[0],c[1],c[2],alpha];
  }
  var DISK_VERT = [
    "attribute float aR; attribute float aAng; attribute vec4 aCol; attribute float aSize;",
    "uniform float uFront; uniform float uDPR; uniform float uZoom;",
    "varying vec4 vCol;",
    "void main(){ float tilt=0.34;",
    "  vec3 p=vec3(cos(aAng)*aR, -sin(aAng)*aR*sin(tilt), sin(aAng)*aR*cos(tilt));",
    "  float persp; float rz; gl_Position=projectP(p,persp,rz);",
    "  float front=rz<0.0?1.0:0.0;",
    "  vCol=vec4(aCol.rgb, front==uFront?aCol.a:0.0);",
    "  gl_PointSize=max(0.7,aSize*persp*sqrt(uZoom))*uDPR; }"
  ].join("\n");
  var ringMats = {};
  (function(){
    var rA=[], angA=[], colA=[], sizeA=[];
    for (var rr = 0.60; rr <= 1.445; rr += 0.045){
      var t = (rr-0.60)/0.84;
      var c = diskColor(rr, (0.5*(1-t) + 0.10) * 0.55 / 3.7);
      for (var ai = 0; ai < 900; ai++){
        rA.push(rr); angA.push(ai/900*Math.PI*2);
        colA.push(c[0],c[1],c[2],c[3]); sizeA.push(2.6); /* ~unitPx*0.052 عند unitPx~50 */
      }
    }
    var geo = bufferGeo({ position:{data:new Float32Array(rA.length*3),size:3},
      aR:{data:rA,size:1}, aAng:{data:angA,size:1}, aCol:{data:colA,size:4},
      aSize:{data:sizeA,size:1} });
    /* حجم نقطة الحلقة يتبع unitPx: يُضبط كل إطار عبر aSize الموحّد */
    [0,1].forEach(function(front){
      var mat = pointsMaterial("uniform float uRingSize; " + DISK_VERT.replace("aSize*persp*sqrt(uZoom)",
        "uRingSize*persp"), { uFront:{value:front}, uRingSize:{value:2.6},
        uFade:U.uHeartFade });
      makePoints(geo, mat, front ? 8 : 6);
      (front ? ringMats.front = mat : ringMats.back = mat);
    });
  })();
  var centerGlows = [makeGlow(6, U.uHeartFade), makeGlow(6, U.uHeartFade)];
  (function(){
    var rA=[], angA=[], colA=[], sizeA=[], twA=[], tA=[];
    for (var dk = 0; dk < 1500; dk++){
      var r = 0.60 + Math.pow(rnd(),1.55)*0.84;
      var ang = rnd()*Math.PI*2;
      var sz = 0.6 + rnd()*1.5, tw = 0.55 + rnd()*0.45;
      for (var s = 0; s < 10; s++){
        rA.push(r); angA.push(ang); tA.push(s/9);
        var c = diskColor(r, 1); colA.push(c[0],c[1],c[2],1);
        sizeA.push(sz); twA.push(tw);
      }
    }
    var geo = bufferGeo({ position:{data:new Float32Array(rA.length*3),size:3},
      aR:{data:rA,size:1}, aAng:{data:angA,size:1}, aCol:{data:colA,size:4},
      aSize:{data:sizeA,size:1}, aTw:{data:twA,size:1}, aT:{data:tA,size:1} });
    var vert = [
      "attribute float aR; attribute float aAng; attribute vec4 aCol;",
      "attribute float aSize; attribute float aTw; attribute float aT;",
      "uniform float uFront; uniform float uDPR; uniform float uZoom;",
      "uniform float uTime; uniform float uReduced;",
      "varying vec4 vCol;",
      "void main(){ float tilt=0.34;",
      "  float speed=uReduced>0.5?0.0:uTime*0.00030*pow(0.62/aR,1.5);",
      "  float ang=aAng+speed+aT*0.20*(0.62/aR);",
      "  vec3 p=vec3(cos(ang)*aR, -sin(ang)*aR*sin(tilt), sin(ang)*aR*cos(tilt));",
      "  float persp; float rz; gl_Position=projectP(p,persp,rz);",
      "  float doppler=0.5+0.5*cos(aAng+speed-0.7);",
      "  float alpha=(0.22+0.78*doppler)*aTw*0.75*persp/2.0;",
      "  float front=rz<0.0?1.0:0.0;",
      "  vCol=vec4(aCol.rgb, front==uFront?alpha:0.0);",
      "  gl_PointSize=max(0.7,aSize*persp*sqrt(uZoom))*uDPR; }"
    ].join("\n");
    [0,1].forEach(function(front){
      var mat = pointsMaterial(vert, { uFront:{value:front},
        uReduced:{value:reduced?1:0}, uFade:U.uHeartFade });
      makePoints(geo, mat, front ? 8 : 6);
    });
  })();

  /* القلب: أفق حدث + حلقة فوتونات + قوسا عدسة + ميم كوفية — رسم الأصل نفسه
     على خامة، توضع بمقياسها نفسه بين نصفي القرص */
  var heart = (function(){
    var S = 640, R = 160, cx = S/2, cy = S/2;
    var c = document.createElement("canvas"); c.width = c.height = S;
    var ctx = c.getContext("2d");
    ctx.globalCompositeOperation = "lighter";
    var lensGrad = ctx.createLinearGradient(cx-R*1.7,cy,cx+R*1.7,cy);
    lensGrad.addColorStop(0,"rgba(255,150,80,0)");
    lensGrad.addColorStop(0.5,"rgba(255,228,196,0.85)");
    lensGrad.addColorStop(1,"rgba(255,150,80,0)");
    ctx.strokeStyle = lensGrad;
    ctx.lineWidth = Math.max(1.6, R*0.10);
    ctx.shadowColor = "rgba(255,160,90,0.8)"; ctx.shadowBlur = R*0.35;
    ctx.beginPath(); ctx.ellipse(cx,cy,R*1.58,R*1.04,-0.14,Math.PI*1.05,Math.PI*1.95); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx,cy,R*1.58,R*1.04,-0.14,Math.PI*0.05,Math.PI*0.95); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = "source-over";
    var sphere = ctx.createRadialGradient(cx-R*0.3,cy-R*0.3,R*0.1,cx,cy,R);
    sphere.addColorStop(0,"#161009"); sphere.addColorStop(0.75,"#050505"); sphere.addColorStop(1,"#000000");
    ctx.fillStyle = sphere;
    ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill();
    ctx.strokeStyle = "rgba(255,232,200,0.98)";
    ctx.lineWidth = Math.max(1.8, R*0.05);
    ctx.shadowColor = "rgba(255,170,100,0.95)"; ctx.shadowBlur = R*0.5;
    ctx.beginPath(); ctx.arc(cx,cy,R*1.05,0,7); ctx.stroke();
    ctx.shadowBlur = 0;
    var u = R*0.42;
    ctx.strokeStyle = "#FF8A70";
    ctx.lineWidth = Math.max(2, R*0.14);
    ctx.lineJoin = "miter"; ctx.lineCap = "square";
    ctx.shadowColor = "rgba(255,138,112,0.85)"; ctx.shadowBlur = R*0.35;
    ctx.beginPath();
    ctx.moveTo(cx - u,     cy + u*0.72);
    ctx.lineTo(cx - u,     cy - u);
    ctx.lineTo(cx + u,     cy - u);
    ctx.lineTo(cx + u,     cy + u*0.3);
    ctx.lineTo(cx - u*0.3, cy + u*0.3);
    ctx.lineTo(cx - u*0.3, cy - u*0.3);
    ctx.lineTo(cx + u*0.35,cy - u*0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + u, cy + u*0.3);
    ctx.lineTo(cx + u, cy + u*1.25);
    ctx.stroke();
    ctx.shadowBlur = 0;
    var tex = new THREE.CanvasTexture(c);
    var mat = new THREE.ShaderMaterial({
      uniforms:{ uW:U.uW, uH:U.uH, uCenter:{value:new THREE.Vector2()},
                 uRadius:{value:1}, uMap:{value:tex}, uFade:U.uHeartFade },
      transparent:true, depthWrite:false, depthTest:false,
      vertexShader:[
        "uniform float uW; uniform float uH; uniform vec2 uCenter; uniform float uRadius;",
        "varying vec2 vUv;",
        "void main(){ vUv=position.xy*0.5+0.5;",
        "  vec2 px=uCenter+vec2(position.x,-position.y)*uRadius;",
        "  gl_Position=vec4(px.x/uW*2.0-1.0,1.0-px.y/uH*2.0,0.0,1.0); }"
      ].join("\n"),
      fragmentShader:"uniform sampler2D uMap; uniform float uFade; varying vec2 vUv;" +
        "void main(){ vec4 c=texture2D(uMap,vUv); gl_FragColor=vec4(c.rgb,c.a*uFade); }"
    });
    var mesh = new THREE.Mesh(quadGeo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 7; scene.add(mesh);
    return { u:mat.uniforms, half:S/2/R }; /* نصف قطر الخامة بوحدات R */
  })();

  /* تظليل خفيف للأطراف كما الأصل */
  var vigMat = new THREE.ShaderMaterial({
    uniforms:{ uW:U.uW, uH:U.uH }, transparent:true, depthWrite:false, depthTest:false,
    vertexShader:"varying vec2 vP; void main(){ vP=position.xy; gl_Position=vec4(position.xy,0.0,1.0); }",
    fragmentShader:[
      "uniform float uW; uniform float uH; varying vec2 vP;",
      "void main(){ vec2 px=vec2((vP.x*0.5+0.5)*uW,(0.5-vP.y*0.5)*uH);",
      "  float d=distance(px,vec2(uW*0.5,uH*0.5));",
      "  float a=smoothstep(min(uW,uH)*0.46,max(uW,uH)*0.76,d)*0.52;",
      "  gl_FragColor=vec4(0.0,0.0,0.0,a); }"
    ].join("\n")
  });
  var vig = new THREE.Mesh(quadGeo, vigMat);
  vig.frustumCulled = false; vig.renderOrder = 9; scene.add(vig);

  /* نجوم النصوص: توهج + قلب أبيض + حلقتا اختيار */
  var articleGlows = [], articleCores = null, coreGeo = null;
  var ringEl = document.createElement("div"); ringEl.className = "atlas-sel-ring";
  var ringEl2 = document.createElement("div"); ringEl2.className = "atlas-sel-ring dim";
  labelBox.appendChild(ringEl); labelBox.appendChild(ringEl2);
  function buildArticleStars(){
    articleGlows.forEach(function(gl){ scene.remove(gl.mesh); });
    articleGlows = ARTICLES.map(function(){ return makeGlow(10); });
    var pos = new Float32Array(ARTICLES.length*3);
    var col = [], size = [];
    ARTICLES.forEach(function(a){ col.push(255,252,248,0.97); size.push(a.size); });
    coreGeo = bufferGeo({ position:{data:pos,size:3}, aCol:{data:col,size:4},
      aSize:{data:size,size:1} });
    if (articleCores) scene.remove(articleCores);
    var mat = pointsMaterial([
      "attribute vec4 aCol; attribute float aSize;",
      "uniform float uDPR; varying vec4 vCol;",
      "void main(){ vCol=aCol;",
      "  gl_Position=vec4(position.x/uW*2.0-1.0,1.0-position.y/uH*2.0,0.0,1.0);",
      "  gl_PointSize=aSize*uDPR; }"
    ].join("\n"), null, THREE.NormalBlending);
    mat.fragmentShader = "varying vec4 vCol;" +
      "void main(){ if(length(gl_PointCoord-vec2(0.5))>0.5) discard;" +
      " gl_FragColor=vec4(vCol.rgb/255.0,vCol.a*uFade); }";
    mat.fragmentShader = "uniform float uFade;" + mat.fragmentShader;
    articleCores = makePoints(coreGeo, mat, 11);
  }

  /* التسميات HTML كما تُرسم في الأصل: أسماء مجرات ومقالات بلا بطاقات */
  var galaxyLabels = {}, articleLabels = [];
  function makeLabel(cls){
    var el = document.createElement("div");
    el.className = "atlas-label " + cls;
    labelBox.appendChild(el);
    return el;
  }
  function buildGalaxyLabel(key){
    if (galaxyLabels[key]) return;
    galaxyLabels[key] = makeLabel("gal");
    galaxyLabels[key].textContent = GALAXIES[key].name;
    galaxyLabels[key].style.color = GALAXIES[key].color;
  }
  Object.keys(GALAXIES).forEach(buildGalaxyLabel);
  function buildArticleLabels(){
    articleLabels.forEach(function(el){ el.remove(); });
    articleLabels = ARTICLES.map(function(a){
      var el = makeLabel("art"); el.textContent = a.short; return el;
    });
  }
  buildArticleStars(); buildArticleLabels();

  /* ---------- الإسقاط على المعالج (للتسميات والاختيار) — صيغ الأصل ---------- */
  function layoutCenter(g){
    if (W / Math.max(H,1) < 0.75){
      if (g.distant) return [g.center[0]*0.82, g.center[1]*1.18, g.center[2]];
      return [g.center[0]*0.84, g.center[1]*1.42, g.center[2]];
    }
    return g.center;
  }
  function rotate(p){
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var x = p[0]*cy + p[2]*sy;
    var z = -p[0]*sy + p[2]*cy;
    var y = p[1]*cp - z*sp;
    z = p[1]*sp + z*cp;
    return [x, y, z];
  }
  function project(p){
    var r = rotate([p[0]-focus[0], p[1]-focus[1], p[2]-focus[2]]);
    unitPx = Math.min(W/(W < 600 ? 8.8 : 9.6), H/7.6) * zoom;
    var persp = 11 / Math.max(4.5, 11 + r[2]);
    return { x: W/2 + r[0]*unitPx*persp, y: H*0.455 - r[1]*unitPx*persp, z: r[2], s: persp };
  }
  function galaxyPoint(g, ang, rad, lift){
    var c = layoutCenter(g);
    var lx = Math.cos(ang)*rad, ly = Math.sin(ang)*rad;
    var cp = Math.cos(g.pa), sp = Math.sin(g.pa);
    var x = lx*cp - ly*sp, y = lx*sp + ly*cp;
    var ci = Math.cos(g.incl), si = Math.sin(g.incl);
    return [ c[0] + x, c[1] + y*ci - lift*si, c[2] + y*si + lift*ci ];
  }
  function starPos(a, time){
    var spin = reduced ? 0 : time*0.000012;
    return galaxyPoint(GALAXIES[a.galaxy], a.angle + spin, a.radius,
                       Math.sin(a.angle*2 + a.phase)*0.05);
  }
  function flyTo(point, z){
    focusTarget = point.slice(); zoomTarget = z;
    introDone = true;
    if (reduced){ focus = point.slice(); zoom = z; }
    lastInteract = performance.now();
  }
  function norm(s){
    return (s||"").replace(/[ً-ٰٟ]/g,"").replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").toLowerCase().trim();
  }
  function matches(a){
    if (filter !== "all" && a.galaxy !== filter) return false;
    if (!query) return true;
    var hay = norm(a.title + " " + (a.author||"") + " " + a.topic + " " + a.song + " " + GALAXIES[a.galaxy].name);
    return hay.indexOf(norm(query)) !== -1;
  }
  function clamp01(v){ return Math.max(0, Math.min(1, v)); }
  function labelAlpha(a){
    /* عناوين المقالات داخل مجرتها فقط — أبداً في الكون */
    if (level !== "galaxy" && level !== "article") return 0;
    if (a.galaxy !== focusedGalaxy) return 0;
    if (selected === a.id) return 1;
    return clamp01((galVis[a.galaxy] - 0.25) / 0.6) * 0.96;
  }


  /* ---------- الهرمية ودرب التبانة من الداخل ---------- */
  var MW_ARMS = [
    { name:"ذراع برشاوس", ang:0*1.571+2.05, rad:1.20 },
    { name:"ذراع الترس–قنطورس", ang:1*1.571+2.05, rad:1.20 },
    { name:"ذراع القوس", ang:2*1.571+2.05, rad:1.20 },
    { name:"ذراع المسطرة", ang:3*1.571+2.05, rad:1.20 },
    { name:"نتوء الجبّار", ang:4.62, rad:0.86 }
  ];
  var SUN_ANG = 4.35, SUN_RAD = 0.72; /* موضع تقريبي موسوم */
  var mwLabels = MW_ARMS.map(function(a){
    var el = makeLabel("mw"); el.textContent = a.name; return el;
  });
  var sagLabel = makeLabel("mw sag");
  sagLabel.textContent = "Sagittarius A* · قلب درب التبانة";
  var sunLabel = makeLabel("mw sun");
  sunLabel.textContent = "أنت هنا · الشمس";
  var sunRing = document.createElement("div");
  sunRing.className = "atlas-sun-ring"; labelBox.appendChild(sunRing);
  var sunMarker = { x:-999, y:-999 };
  var diveHint = document.createElement("button");
  diveHint.type = "button"; diveHint.className = "atlas-dive-hint";
  diveHint.innerHTML = "☀ اغوص إلى المجموعة الشمسية ↓";
  diveHint.hidden = true; stage.appendChild(diveHint);
  diveHint.addEventListener("click", function(){ diveSolar(); });
  var toast = document.createElement("div");
  toast.className = "atlas-toast"; toast.hidden = true; stage.appendChild(toast);
  var toastTimer = 0;
  function showToast(text){
    toast.textContent = text; toast.hidden = false;
    toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toast.classList.remove("on");
      setTimeout(function(){ toast.hidden = true; }, 450);
    }, 3400);
  }
  function haptic(){ try { if (navigator.vibrate) navigator.vibrate(12); } catch(e){} }
  function syncChips(){
    stage.querySelectorAll(".chip").forEach(function(c){
      var v = c.getAttribute("data-galaxy");
      c.setAttribute("aria-pressed",
        (level === "universe" ? v === "all" : v === focusedGalaxy) ? "true" : "false");
    });
  }
  function updateBackBtn(){
    var btn = document.getElementById("solarBack");
    if (!btn) return;
    var txt = level === "galaxy" || level === "milkyway" ? "رجوع إلى الكون ↩"
      : level === "solar" ? "رجوع إلى درب التبانة ↩"
      : level === "planet" ? "رجوع إلى المجموعة ↩" : "";
    btn.hidden = !txt;
    if (txt) btn.textContent = txt;
    diveHint.hidden = level !== "milkyway";
    stage.classList.toggle("solar", level === "solar" || level === "planet");
  }
  function setVis(focused){
    Object.keys(GALAXIES).forEach(function(k){
      galVisTarget[k] = (!focused || k === focused) ? 1 : 0;
    });
    heartVisTarget = focused ? 0 : 1;
  }
  function focusGalaxy(key){
    focusedGalaxy = key;
    level = key === "milkyway" ? "milkyway" : "galaxy";
    selected = -1;
    document.getElementById("card").classList.remove("open");
    setVis(key);
    flyTo(layoutCenter(GALAXIES[key]), key === "milkyway" ? 2.9 : 1.95);
    syncChips(); updateBackBtn(); savePos(); haptic();
    if (key === "milkyway")
      showToast("أذرع بمواضع تقريبية — والشمس موسومة");
  }
  function goUniverse(){
    level = "universe"; focusedGalaxy = null; selected = -1;
    document.getElementById("card").classList.remove("open");
    setVis(null);
    flyTo([0,0,0], baseZoom());
    syncChips(); updateBackBtn(); savePos();
  }
  function goUp(){
    if (level === "article"){ select(-1); }
    else if (level === "galaxy" || level === "milkyway"){ goUniverse(); }
    else if (level === "solar"){ setSolar(false); }
    else if (level === "planet"){ closePlanet(); }
    haptic();
  }
  function drawMilkywayInner(time){
    var g = GALAXIES.milkyway;
    var spin = reduced ? 0 : time*0.000012;
    var alpha = (level === "milkyway" ? 1 : 0) * galVis.milkyway * (1 - solarMix);
    var top = barTop();
    var items = [];
    MW_ARMS.forEach(function(a, i){
      var q = project(galaxyPoint(g, a.ang + spin, a.rad*(g.scale||1), 0));
      items.push({ el:mwLabels[i], x:q.x, y:q.y, fs:11 });
    });
    var c = galaxyScreen.milkyway || project(layoutCenter(g));
    items.push({ el:sagLabel, x:c.x, y:c.y + 40, fs:11.5 });
    var sq = project(galaxyPoint(g, SUN_ANG + spin, SUN_RAD*(g.scale||1), 0));
    sunMarker.x = sq.x; sunMarker.y = sq.y;
    items.push({ el:sunLabel, x:sq.x, y:sq.y - 42, fs:12.5 });
    /* فكّ تراكب صارم بين كل التسميات الداخلية */
    items.forEach(function(it){
      it.el.style.display = alpha > 0.03 ? "block" : "none";
      it.el.style.fontSize = it.fs + "px";
      it.w = it.el.offsetWidth || 80;
      it.lx = Math.max(it.w/2 + 6, Math.min(W - it.w/2 - 6, it.x));
      it.ly = Math.max(120, Math.min(top - 16, it.y));
    });
    for (var iter = 0; iter < 12; iter++)
      for (var m = 0; m < items.length; m++)
        for (var n = m+1; n < items.length; n++){
          var A = items[m], B = items[n];
          var ox = (A.w+B.w)/2 + 14 - Math.abs(A.lx-B.lx);
          var oy = 22 - Math.abs(A.ly-B.ly);
          if (ox > 0 && oy > 0){
            var push = oy/2 + 1;
            if (A.ly <= B.ly){ A.ly -= push; B.ly += push; }
            else { A.ly += push; B.ly -= push; }
            A.ly = Math.max(120, Math.min(top - 16, A.ly));
            B.ly = Math.max(120, Math.min(top - 16, B.ly));
          }
        }
    items.forEach(function(it){
      it.el.style.opacity = 0.92*alpha;
      it.el.style.transform = "translate(-50%,-50%) translate(" + it.lx + "px," + it.ly + "px)";
    });
    var pulse = reduced ? 0 : Math.sin(time*0.004)*3;
    var rr = 17 + pulse;
    sunRing.style.display = alpha > 0.03 ? "block" : "none";
    sunRing.style.opacity = alpha;
    sunRing.style.width = sunRing.style.height = (rr*2) + "px";
    sunRing.style.transform = "translate(" + (sq.x-rr) + "px," + (sq.y-rr) + "px)";
    if (level === "milkyway"){
      diveHint.style.left = Math.max(10, Math.min(W-270, sq.x - 130)) + "px";
      diveHint.style.top = Math.min(top - 58, sq.y + 34) + "px";
    }
  }
  /* ذاكرة الموضع: يعود الزائر حيث ترك الكون */
  function savePos(){
    try { localStorage.setItem("monadAtlasPos", JSON.stringify({
      level:level === "planet" ? "solar" : level, galaxy:focusedGalaxy,
      yaw:yaw, pitch:pitch, zoom:zoomTarget })); } catch(e){}
  }

  var projected = [];
  function barTop(){
    var bar = stage.querySelector(".bar");
    return bar ? bar.getBoundingClientRect().top - stage.getBoundingClientRect().top : H - 104;
  }


  /* ---------- حياة القلب: شرر وشظايا ومذنّب وغبار وولادة وكسوف وذكرى ---------- */
  var touchPoint = null;
  function makeScreenPoints(n, order){
    var pos = new Float32Array(n*3), col = [], size = [];
    for (var i = 0; i < n; i++){ col.push(255,255,255,0); size.push(2); }
    var geo = bufferGeo({ position:{data:pos,size:3}, aCol:{data:col,size:4},
      aSize:{data:size,size:1} });
    var mat = pointsMaterial([
      "attribute vec4 aCol; attribute float aSize;",
      "uniform float uDPR; varying vec4 vCol;",
      "void main(){ vCol=aCol;",
      "  gl_Position=vec4(position.x/uW*2.0-1.0,1.0-position.y/uH*2.0,0.0,1.0);",
      "  gl_PointSize=aSize*uDPR; }"
    ].join("\n"), { uFade:{value:1} }, THREE.NormalBlending);
    mat.fragmentShader = "varying vec4 vCol;" +
      "void main(){ float d=length(gl_PointCoord-vec2(0.5)); if(d>0.5) discard;" +
      " gl_FragColor=vec4(vCol.rgb/255.0,vCol.a*smoothstep(0.5,0.12,d)); }";
    makePoints(geo, mat, order);
    return { geo:geo, n:n,
      set:function(i,x,y,r,g,b,a,sz){
        var p = geo.getAttribute("position"), c = geo.getAttribute("aCol"),
            z = geo.getAttribute("aSize");
        p.setXYZ(i,x,y,0); c.setXYZW(i,r,g,b,a); z.setX(i,sz);
      },
      flush:function(){
        geo.getAttribute("position").needsUpdate = true;
        geo.getAttribute("aCol").needsUpdate = true;
        geo.getAttribute("aSize").needsUpdate = true;
      } };
  }
  var dust = makeScreenPoints(260, 16), dustP = [], dustIdx = 0;
  for (var di = 0; di < 260; di++) dustP.push({ x:-99,y:-99,vx:0,vy:0,life:0 });
  function spawnDust(x, y){
    if (reduced) return;
    for (var i = 0; i < 3; i++){
      var p = dustP[dustIdx++ % 260];
      p.x = x + (Math.random()-0.5)*14; p.y = y + (Math.random()-0.5)*14;
      p.vx = (Math.random()-0.5)*0.5; p.vy = -0.25 - Math.random()*0.5;
      p.life = 1;
    }
  }
  var sparks = makeScreenPoints(90, 15), sparkP = [];
  for (var si = 0; si < 90; si++)
    sparkP.push({ ang:Math.random()*6.28, rad:1.5+Math.random()*1.1, sp:0.4+Math.random()*0.7 });
  var shards = makeScreenPoints(60, 15);
  var comet = makeScreenPoints(70, 15);
  var cometState = { next:performance.now()+14000, t0:0, x0:0,y0:0,x1:0,y1:0 };
  var birth = makeScreenPoints(50, 16), birthAnim = null;
  var eclipseEl = document.createElement("div");
  eclipseEl.className = "atlas-eclipse"; eclipseEl.hidden = true;
  stage.appendChild(eclipseEl);
  var davidEl = document.createElement("div");
  davidEl.className = "atlas-david"; davidEl.hidden = true;
  davidEl.innerHTML = "<span>ديفيد · ١٧ آذار</span>";
  stage.appendChild(davidEl);
  var isDavidDay = (function(){ var d = new Date();
    return d.getMonth() === 2 && d.getDate() === 17; })();
  function drawEffects(time){
    var i, p;
    for (i = 0; i < 260; i++){
      p = dustP[i];
      if (p.life > 0){
        p.life -= 0.016;
        if (touchPoint){ /* جاذبية اللمس */
          var dx = touchPoint.x-p.x, dy = touchPoint.y-p.y;
          var d = Math.hypot(dx,dy) || 1;
          if (d < 170){ p.vx += dx/d*0.035; p.vy += dy/d*0.035; }
        }
        p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96;
      }
      dust.set(i, p.x, p.y, 255, 214, 178, Math.max(0,p.life)*0.55, 2.4);
    }
    dust.flush();
    var nSpark = Math.min(90, liveMeta.comments || 0);
    for (i = 0; i < 90; i++){
      p = sparkP[i];
      if (i >= nSpark || reduced && i >= nSpark){ sparks.set(i,-99,-99,0,0,0,0,1); continue; }
      if (!reduced){ p.ang += 0.006*p.sp; p.rad -= 0.0016*p.sp;
        if (p.rad < 0.62){ p.rad = 1.6+Math.random()*1.0; p.ang = Math.random()*6.28; } }
      var q = project([Math.cos(p.ang)*p.rad,
        -Math.sin(p.ang)*p.rad*Math.sin(0.34), Math.sin(p.ang)*p.rad*Math.cos(0.34)]);
      sparks.set(i, q.x, q.y, 255, 226, 190, 0.75*heartVis*(1-solarMix), 2.6);
    }
    sparks.flush();
    var nShard = Math.min(60, liveMeta.pendingAthar || 0);
    for (i = 0; i < 60; i++){
      if (i >= nShard){ shards.set(i,-99,-99,0,0,0,0,1); continue; }
      var a = i/Math.max(1,nShard)*Math.PI*2 + (reduced ? 0 : time*0.00008);
      var r = 1.78 + Math.sin(i*2.7)*0.07;
      var q2 = project([Math.cos(a)*r, -Math.sin(a)*r*Math.sin(0.34),
                        Math.sin(a)*r*Math.cos(0.34)]);
      shards.set(i, q2.x, q2.y, 255, 138, 112, 0.9*heartVis*(1-solarMix), 3.4);
    }
    shards.flush();
    /* مذنّب عابر */
    if (!reduced && time > cometState.next && !cometState.t0){
      cometState.t0 = time;
      cometState.x0 = -60; cometState.y0 = H*0.16 + Math.random()*H*0.2;
      cometState.x1 = W+60; cometState.y1 = cometState.y0 + H*0.22;
    }
    if (cometState.t0){
      var ct = (time - cometState.t0)/4200;
      if (ct >= 1){ cometState.t0 = 0; cometState.next = time + 26000 + Math.random()*22000; }
      for (i = 0; i < 70; i++){
        var tt = ct - i*0.004;
        if (tt < 0){ comet.set(i,-99,-99,0,0,0,0,1); continue; }
        comet.set(i, cometState.x0+(cometState.x1-cometState.x0)*tt,
          cometState.y0+(cometState.y1-cometState.y0)*tt,
          210, 232, 255, (1-i/70)*0.8*(1-solarMix), i === 0 ? 4.5 : 2.6);
      }
    } else for (i = 0; i < 70; i++) comet.set(i,-99,-99,0,0,0,0,1);
    comet.flush();
    /* ولادة نجمة مقال جديد: من القرص إلى مجرتها، مرة للزائر العائد */
    if (birthAnim){
      var bt = Math.min(1, (performance.now()-birthAnim.t0)/3600);
      var be = bt*bt*(3-2*bt);
      var target = project(starPos(birthAnim.article, time));
      for (i = 0; i < 50; i++){
        var btt = Math.max(0, be - i*0.012);
        var bx = heartCenter.x + (target.x-heartCenter.x)*btt;
        var by = heartCenter.y + (target.y-heartCenter.y)*btt
               - Math.sin(btt*Math.PI)*70;
        birth.set(i, bx, by, 255, 240, 210,
          (i === 0 ? 1 : (1-i/50)*0.6)*(bt < 1 ? 1 : 0), i === 0 ? 6 : 3);
      }
      if (bt >= 1) birthAnim = null;
    } else for (i = 0; i < 50; i++) birth.set(i,-99,-99,0,0,0,0,1);
    birth.flush();
    /* كسوف الميم: ظلّ يعبر القلب كل حين، بهدوء */
    var cyc = (time % 58000) / 58000;
    if (!reduced && level === "universe" && cyc > 0.90){
      var et = (cyc - 0.90)/0.10;
      eclipseEl.hidden = false;
      var er = heartR*1.15;
      eclipseEl.style.width = eclipseEl.style.height = (er*2) + "px";
      eclipseEl.style.transform = "translate(" +
        (heartCenter.x - er + (et-0.5)*heartR*3.4) + "px," +
        (heartCenter.y - er) + "px)";
      eclipseEl.style.opacity = Math.sin(et*Math.PI)*0.92*heartVis;
    } else eclipseEl.hidden = true;
    if (isDavidDay && level === "universe"){
      davidEl.hidden = false;
      var dr = heartR*2.05;
      davidEl.style.width = davidEl.style.height = (dr*2) + "px";
      davidEl.style.transform = "translate(" + (heartCenter.x-dr) + "px," +
        (heartCenter.y-dr) + "px)";
      davidEl.style.opacity = 0.75*heartVis;
    } else davidEl.hidden = true;
  }

  var galaxyScreen = {}, frameK = 0.055, lastFrameT = 0;
  function draw(time){
    Object.keys(GALAXIES).forEach(function(k){
      galVis[k] += (galVisTarget[k] - galVis[k]) * frameK;
    });
    heartVis += (heartVisTarget - heartVis) * frameK;
    U.uHeartFade.value = heartVis * (1 - solarMix);
    U.uYaw.value = yaw; U.uPitch.value = pitch;
    U.uFocus.value.set(focus[0], focus[1], focus[2]);
    unitPx = Math.min(W/(W < 600 ? 8.8 : 9.6), H/7.6) * zoom;
    U.uUnit.value = unitPx; U.uZoom.value = zoom; U.uTime.value = time;

    var wash = Math.max(W,H)*0.72;
    washGlows[0].set(W*0.08, H*0.10, wash, "#2440C8", 0.10);
    washGlows[1].set(W*0.94, H*0.08, wash, "#5E34C8", 0.10);
    washGlows[2].set(W*0.06, H*0.92, wash, "#B82E6E", 0.07);
    washGlows[3].set(W*0.95, H*0.94, wash, "#0E7E8C", 0.09);

    var portrait = W / Math.max(H,1) < 0.75;
    nebulae.forEach(function(n){
      var p = portrait ? [n.p[0]*0.85, n.p[1]*1.22, n.p[2]] : n.p;
      var q = project(p);
      var base = Math.max(W,H)*n.rad*q.s*(portrait ? 0.6 : 1);
      n.lobes.forEach(function(l){
        l.glow.set(q.x + l.dx*base, q.y + l.dy*base, base*l.s, n.color, n.alpha*l.a);
      });
    });

    Object.keys(GALAXIES).forEach(function(key){
      var g = GALAXIES[key], c = project(layoutCenter(g));
      galaxyScreen[key] = c;
      var vis = galVis[key];
      var radPx = 1.36*(g.scale||1)*unitPx*c.s;
      c.radPx = radPx;
      galaxyGlows[key][0].set(c.x, c.y, radPx*1.9, g.color, 0.18*vis);
      galaxyGlows[key][1].set(c.x, c.y, radPx*0.72, "#FFE9C9", 0.30*vis);
      galaxyGlows[key][2].set(c.x, c.y, radPx*0.30, "#FFF7EA", 0.42*vis);
      var lc = layoutCenter(g);
      armMats[key].uniforms.uCenter.value.set(lc[0], lc[1], lc[2]);
      armMats[key].uniforms.uSpin.value = reduced ? 0 : time*0.000012;
      armMats[key].uniforms.uDim.value = vis;
    });

    var center = project([0,0,0]);
    var breathe = reduced ? 1 : 0.86 + 0.14*Math.sin(time*0.00055);
    centerGlows[0].set(center.x, center.y, unitPx*1.85*breathe, "#FF8A4D", 0.30*breathe);
    centerGlows[1].set(center.x, center.y, unitPx*0.95*breathe, "#FFC98A", 0.26*breathe);
    if (ringMats.back) ringMats.back.uniforms.uRingSize.value = Math.max(1, unitPx*0.052);
    if (ringMats.front) ringMats.front.uniforms.uRingSize.value = Math.max(1, unitPx*0.052);

    var edge = project([0.50,0,0]);
    var R = Math.max(14, Math.hypot(edge.x-center.x, edge.y-center.y));
    if (!reduced) R *= 1 + Math.sin(time*0.0018)*0.02;
    heart.u.uCenter.value.set(center.x, center.y);
    heart.u.uRadius.value = R * heart.half;
    heartCenter = center; heartR = R;

    projected = ARTICLES.map(function(a){
      var q = project(starPos(a, time));
      q.id = a.id;
      return q;
    });
    var corePos = coreGeo.getAttribute("position");
    var coreCol = coreGeo.getAttribute("aCol");
    var coreSize = coreGeo.getAttribute("aSize");
    projected.forEach(function(q){
      var a = ARTICLES[q.id], g = GALAXIES[a.galaxy];
      var dim = (matches(a) ? 1 : 0.13) * galVis[a.galaxy];
      var tw = reduced ? 1 : 0.92 + 0.12*Math.sin(time*0.0016 + a.phase*3);
      var r = a.size * q.s * tw * (selected === a.id ? 1.3 : 1);
      var gx = q.x, gy = q.y;
      if (touchPoint && dim > 0.2){
        var tdx = touchPoint.x-q.x, tdy = touchPoint.y-q.y;
        var td = Math.hypot(tdx,tdy);
        if (td > 1 && td < 150){ var pull = (1-td/150)*7; gx += tdx/td*pull; gy += tdy/td*pull; }
      }
      articleGlows[q.id].set(gx, gy, r*4.4, g.color, 0.7*dim);
      corePos.setXYZ(q.id, q.x, q.y, 0);
      coreCol.setW(q.id, 0.97*dim);
      coreSize.setX(q.id, Math.max(1.8, r*0.42)*2);
      q.r = r;
    });
    corePos.needsUpdate = true; coreCol.needsUpdate = true; coreSize.needsUpdate = true;

    /* حلقتا الاختيار كما الأصل */
    if (selected >= 0 && projected[selected]){
      var sq = projected[selected];
      var pulse = reduced ? 0 : Math.sin(time*0.003)*2;
      [[ringEl, sq.r*1.9], [ringEl2, sq.r*2.7 + pulse]].forEach(function(pair){
        var el = pair[0], rr = pair[1];
        el.style.display = "block";
        el.style.width = el.style.height = (rr*2) + "px";
        el.style.transform = "translate(" + (sq.x-rr) + "px," + (sq.y-rr) + "px)";
      });
    } else { ringEl.style.display = "none"; ringEl2.style.display = "none"; }

    drawMilkywayInner(time);
    drawEffects(time);
    drawSolar(time);
    renderer.render(scene, dummyCam);

    /* أسماء المجرات: صغيرة خافتة بلا بطاقات */
    var top = barTop();
    Object.keys(GALAXIES).forEach(function(key){
      var g = GALAXIES[key], c = galaxyScreen[key];
      var fs = Math.max(11.5, 13*c.s);
      var y = Math.min(top - 14, c.y + (0.72 + 0.35*Math.cos(g.incl))*(g.scale||1)*unitPx*c.s + 12);
      var el = galaxyLabels[key];
      var showName = level === "universe" ? galVis[key] : 0;
      el.style.display = showName > 0.02 ? "block" : "none";
      el.style.fontSize = fs + "px";
      el.style.opacity = 0.62*showName*(1-solarMix);
      el.style.transform = "translate(-50%,-50%) translate(" +
        Math.max(56, Math.min(W-56, c.x)) + "px," + y + "px)";
    });

    /* أسماء المقالات عند الاقتراب فقط، مع فك التداخل كما الأصل */
    var labels = [];
    projected.forEach(function(q){
      var a = ARTICLES[q.id];
      var alpha = labelAlpha(a);
      var el = articleLabels[q.id];
      if (alpha <= 0.03){ el.style.display = "none"; return; }
      var fs = Math.max(11, 12*q.s);
      el.style.display = "block"; el.style.fontSize = fs + "px";
      var w = el.offsetWidth;
      var gc = galaxyScreen[a.galaxy];
      var above = q.y <= gc.y;
      labels.push({ el:el, alpha:alpha, w:w,
        lx: Math.max(w/2+6, Math.min(W-w/2-6, q.x)),
        ly: Math.max(16, Math.min(top - 10, q.y + (above?-1:1)*(a.size*q.s+15))) });
    });
    for (var iter = 0; iter < 4; iter++)
      for (var m = 0; m < labels.length; m++)
        for (var n2 = m+1; n2 < labels.length; n2++){
          var L1 = labels[m], L2 = labels[n2];
          var overlapX = (L1.w+L2.w)/2 + 16 - Math.abs(L1.lx-L2.lx);
          var overlapY = 20 - Math.abs(L1.ly-L2.ly);
          if (overlapX > 0 && overlapY > 0){
            var push = overlapY/2 + 1;
            if (L1.ly <= L2.ly){ L1.ly -= push; L2.ly += push; }
            else { L1.ly += push; L2.ly -= push; }
            L1.ly = Math.max(16, Math.min(top - 10, L1.ly));
            L2.ly = Math.max(16, Math.min(top - 10, L2.ly));
          }
        }
    labels.forEach(function(L){
      L.el.style.opacity = 0.95*L.alpha*(1-solarMix);
      L.el.style.transform = "translate(-50%,-50%) translate(" + L.lx + "px," + L.ly + "px)";
    });
  }

  function resize(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setPixelRatio(DPR);
    renderer.setSize(W, H, false);
    U.uW.value = W; U.uH.value = H; U.uDPR.value = DPR;
  }
  window.addEventListener("resize", resize);
  resize();
  zoom = zoomTarget = baseZoom();
  if (!reduced){ yaw = -0.62; pitch = 0.30; zoom = baseZoom() * 0.66; }

  function loop(time){
    time = time || 0;
    var dt = lastFrameT ? Math.min(0.1, (time-lastFrameT)/1000) : 0.016;
    lastFrameT = time;
    frameK = 1 - Math.exp(-dt*2.6); /* حركة زمنية: سلاسة ثابتة بأي معدل إطارات */
    if (!reduced){
      if (!introDone){
        var t = Math.min(1, (performance.now()-introStart)/3400);
        var e = 1 - Math.pow(1-t, 3);
        yaw = -0.62 + (HOME_YAW + 0.62)*e;
        pitch = 0.30 + (HOME_PITCH - 0.30)*e;
        zoom = baseZoom()*(0.66 + 0.34*e);
        if (t >= 1){ introDone = true; zoomTarget = baseZoom(); }
      } else {
        for (var i = 0; i < 3; i++) focus[i] += (focusTarget[i]-focus[i])*frameK;
        zoom += (zoomTarget-zoom)*frameK;
        if (pointers.size === 0){
          yaw += velYaw;
          pitch += velPitch; if (pitch > Math.PI) pitch -= Math.PI*2; if (pitch < -Math.PI) pitch += Math.PI*2;
          velYaw *= 0.94; velPitch *= 0.94;
          if (performance.now() - lastInteract > 4000) yaw += 0.00032;
        }
      }
    }
    draw(time);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- التفاعل — كما الأصل ---------- */
  var pointers = new Map();
  var dragMoved = 0, lastX = 0, lastY = 0, pinchDist = 0;
  var pinchStartDist = 0, pinchExited = false, wheelOut = 0;
  var longTimer = 0, longFired = false;
  var compassEl = document.createElement("button");
  compassEl.type = "button"; compassEl.className = "atlas-return-compass";
  compassEl.hidden = true; stage.appendChild(compassEl);
  compassEl.addEventListener("click", function(){
    compassEl.hidden = true; goUp();
  });
  canvas.addEventListener("pointerdown", function(e){
    try { canvas.setPointerCapture(e.pointerId); } catch(err){}
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
    lastX = e.clientX; lastY = e.clientY; dragMoved = 0;
    introDone = true; longFired = false;
    var rect0 = canvas.getBoundingClientRect();
    touchPoint = { x:e.clientX-rect0.left, y:e.clientY-rect0.top };
    clearTimeout(longTimer);
    if (level !== "universe"){
      var lx = touchPoint.x, ly = touchPoint.y;
      longTimer = setTimeout(function(){
        if (dragMoved > 9 || pointers.size !== 1) return;
        longFired = true; haptic();
        compassEl.textContent = level === "planet" ? "🧭 رجوع إلى المجموعة"
          : level === "solar" ? "🧭 رجوع إلى درب التبانة"
          : level === "article" ? "🧭 رجوع إلى المجرة" : "🧭 رجوع إلى الكون";
        compassEl.style.left = Math.max(10, Math.min(W-190, lx-85)) + "px";
        compassEl.style.top = Math.max(110, ly-64) + "px";
        compassEl.hidden = false;
        setTimeout(function(){ compassEl.hidden = true; }, 4200);
      }, 600);
    }
    if (pointers.size === 2){
      var pts = Array.from(pointers.values());
      pinchDist = Math.hypot(pts[0].x-pts[1].x, pts[0].y-pts[1].y);
      pinchStartDist = pinchDist; pinchExited = false;
      clearTimeout(longTimer);
    }
    lastInteract = performance.now();
  });
  canvas.addEventListener("pointermove", function(e){
    if (!pointers.has(e.pointerId)){
      var rect = canvas.getBoundingClientRect();
      hover = pick(e.clientX-rect.left, e.clientY-rect.top);
      canvas.style.cursor = hover !== -1 ? "pointer" : "grab";
      return;
    }
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
    lastInteract = performance.now();
    var rect1 = canvas.getBoundingClientRect();
    touchPoint = { x:e.clientX-rect1.left, y:e.clientY-rect1.top };
    if (pointers.size === 1 && dragMoved > 4) spawnDust(touchPoint.x, touchPoint.y);
    if (pointers.size === 2){
      var pts = Array.from(pointers.values());
      var d = Math.hypot(pts[0].x-pts[1].x, pts[0].y-pts[1].y);
      if (pinchDist > 0){
        if (level === "planet") pvScale = Math.max(0.6, Math.min(2.6, pvScale * d / pinchDist));
        else if (solarMode) solarScale = Math.max(0.45, Math.min(2.6, solarScale * d / pinchDist));
        else { zoom = clampZoom(zoom * d / pinchDist); zoomTarget = zoom; }
      }
      pinchDist = d; dragMoved += 10;
      /* تصغير قوي يخرج مستوى هرمياً واحداً */
      if (!pinchExited && pinchStartDist > 0 && d/pinchStartDist < 0.48
          && level !== "universe"){
        pinchExited = true; goUp();
      }
      return;
    }
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (level === "planet"){
      pvAnim = null;
      pvRotY += dx * 0.006; pvRotX += dy * 0.006;
      return;
    }
    if (solarMode){
      solarPhase += dx * 0.003;
      solarTilt = Math.max(-0.35, Math.min(0.35, solarTilt + dy * 0.0015));
      planetName.hidden = true;
      return;
    }
    velYaw = dx * 0.005; velPitch = dy * 0.004;
    yaw += velYaw;
    pitch += velPitch; if (pitch > Math.PI) pitch -= Math.PI*2; if (pitch < -Math.PI) pitch += Math.PI*2;
  });
  canvas.addEventListener("pointerleave", function(){ hover = -1; });
  function endPointer(e){
    var wasTap = pointers.size === 1 && dragMoved < 7 && !longFired;
    clearTimeout(longTimer);
    if (pointers.size <= 1) touchPoint = null;
    pointers.delete(e.pointerId);
    savePos();
    lastInteract = performance.now();
    if (wasTap){
      var rect = canvas.getBoundingClientRect();
      var tx = e.clientX-rect.left, ty = e.clientY-rect.top;
      if (level === "planet") return;
      if (solarMode){
        var best = null, bestD = 52;
        PLANETS.forEach(function(pl){
          var d = Math.hypot(pl.quad.x-tx, pl.quad.y-ty);
          if (d < Math.max(bestD, pl.quad.rPx+16) && (!best || d < best.d))
            best = { pl:pl, d:d };
        });
        if (best) openPlanet(best.pl);
        return;
      }
      if (level === "universe"){
        var bestKey = null, bestD = 1e9;
        Object.keys(GALAXIES).forEach(function(key){
          var c = galaxyScreen[key]; if (!c) return;
          var d = Math.hypot(tx-c.x, ty-c.y);
          if (d < Math.max(66, (c.radPx||50)*1.25) && d < bestD){ bestD = d; bestKey = key; }
        });
        if (bestKey){ focusGalaxy(bestKey); return; }
        if (Math.hypot(tx-heartCenter.x, ty-heartCenter.y) < heartR*1.9){
          var nGal = Object.keys(GALAXIES).filter(function(k){ return k !== "milkyway"; }).length;
          showToast(ARTICLES.length + " نصاً · " + nGal + " مجرات · قلبٌ واحد — ودرب التبانة بعيدةً هناك، اضغطها");
          haptic(); return;
        }
        return;
      }
      if (level === "milkyway"){
        if (Math.hypot(tx-sunMarker.x, ty-sunMarker.y) < 68){ diveSolar(); return; }
        return;
      }
      if (level === "galaxy" || level === "article"){
        var hit2 = pick(tx, ty);
        if (hit2 !== -1) select(hit2);
        else if (level === "article") select(-1);
        return;
      }
    }
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", function(e){ pointers.delete(e.pointerId); });
  canvas.addEventListener("wheel", function(e){
    e.preventDefault();
    introDone = true;
    if (level === "planet"){
      pvScale = Math.max(0.6, Math.min(2.6, pvScale * (e.deltaY < 0 ? 1.09 : 0.92)));
      return;
    }
    if (solarMode){
      solarScale = Math.max(0.45, Math.min(2.6, solarScale * (e.deltaY < 0 ? 1.09 : 0.92)));
      return;
    }
    if (e.deltaY > 0 && zoomTarget <= 0.55 && level !== "universe"){
      if (++wheelOut >= 5){ wheelOut = 0; goUp(); return; }
    } else wheelOut = 0;
    zoomTarget = clampZoom(zoomTarget * (e.deltaY < 0 ? 1.09 : 0.92));
    if (reduced) zoom = zoomTarget;
    lastInteract = performance.now();
  }, { passive:false });
  function clampZoom(z){ return Math.max(0.5, Math.min(2.7, z)); }
  function pick(x, y){
    var best = -1, bestD = 52; /* منطقة لمس سخية */
    projected.forEach(function(q){
      if (ARTICLES[q.id].galaxy !== focusedGalaxy) return;
      var d = Math.hypot(q.x-x, q.y-y);
      if (d < bestD){ bestD = d; best = q.id; }
    });
    return best;
  }

  /* ---------- بطاقة المقال — كما الأصل ---------- */
  var card = document.getElementById("card");
  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function select(id){
    if (id === -1){
      selected = -1;
      card.classList.remove("open");
      if (level === "article" && focusedGalaxy){
        level = "galaxy";
        flyTo(layoutCenter(GALAXIES[focusedGalaxy]), 1.95);
      }
      updateBackBtn(); savePos();
      return;
    }
    var a = ARTICLES[id], g = GALAXIES[a.galaxy];
    selected = id; focusedGalaxy = a.galaxy; level = "article";
    setVis(a.galaxy);
    flyTo(starPos(a, performance.now()), W < 600 ? 1.8 : 1.95);
    var authorLine = a.author ? esc(a.author)
      : "نص مختار — المؤلف غير مذكور في بيانات الموقع";
    var excerpt = a.excerpt || a.topic || "";
    card.innerHTML =
      '<p class="crumb">الكون ← ' + esc(g.name) + ' ← المقال</p>' +
      '<span class="gal" style="color:' + g.color + '"><span class="dot" style="background:' + g.color + '"></span>' + esc(g.name) + '</span>' +
      '<h2>' + esc(a.title) + '</h2>' +
      '<p class="meta">' + authorLine + ' · ' + esc(fmtDate(a.date)) + '</p>' +
      (excerpt ? '<p class="excerpt">' + esc(excerpt) + '</p>' : '') +
      '<div class="rows"><div class="row"><span>الأغنية المرتبطة</span>' +
        '<span class="song" dir="auto">' + esc(a.song) + '</span></div></div>' +
      '<div class="actions">' +
        '<button type="button" class="play" id="cardPlay">▶ شغّل أغنيتها</button>' +
        '<a class="read" href="https://majdonad.space/p/' + encodeURIComponent(a.slug) + '" target="_blank" rel="noopener">اقرأ في فضاء موناد ↗</a>' +
        '<button type="button" class="close" id="cardClose">رجوع إلى ' + esc(g.name) + '</button>' +
      '</div>';
    card.classList.add("open");
    document.getElementById("cardClose").addEventListener("click", function(){ select(-1); });
    document.getElementById("cardPlay").addEventListener("click", function(){
      var R = window.MonadRadio;
      if (!R){ showToast("الإذاعة تُحمَّل… جرّب الفينيل أسفل الشاشة"); return; }
      var want = String(a.song || "").split("—")[0].trim().toLowerCase();
      var idx = -1;
      (R.playlist || []).forEach(function(t, i){
        if (idx === -1 && t.title && t.title.toLowerCase().indexOf(want) !== -1) idx = i;
      });
      if (idx !== -1) R.playTrack(idx); else R.toggle();
      showToast("♪ " + a.song);
    });
    syncChips(); updateBackBtn(); savePos(); haptic();
  }

  /* ---------- تصفية وبحث — كما الأصل ---------- */
  var chips = stage.querySelectorAll(".chip");
  function setFilter(value){
    filter = value;
    chips.forEach(function(c){
      c.setAttribute("aria-pressed", c.getAttribute("data-galaxy") === value ? "true" : "false");
    });
  }
  chips.forEach(function(chip){
    chip.addEventListener("click", function(){
      var v = chip.getAttribute("data-galaxy");
      setFilter(v);
      if (v === "all") goUniverse();
      else focusGalaxy(v);
    });
  });
  var input = document.getElementById("q");
  var results = document.getElementById("results");
  input.addEventListener("input", function(){
    query = input.value;
    if (!norm(query)){ results.classList.remove("open"); results.innerHTML = ""; return; }
    var found = ARTICLES.filter(matches);
    results.innerHTML = found.length
      ? found.map(function(a){
          var g = GALAXIES[a.galaxy];
          return '<button type="button" role="option" data-id="' + a.id + '">' +
            '<span class="dot" style="background:' + g.color + '"></span>' + esc(a.title) +
            '<small>' + esc(g.name) + '</small></button>';
        }).join("")
      : '<div class="none">لا نجم بهذا الاسم في هذا الكون الصغير. جرّب كلمة من الموضوع أو الأغنية.</div>';
    results.classList.add("open");
    results.querySelectorAll("[data-id]").forEach(function(btn){
      btn.addEventListener("click", function(){
        select(parseInt(btn.getAttribute("data-id"),10));
        results.classList.remove("open");
      });
    });
  });
  document.addEventListener("click", function(e){
    if (!results.contains(e.target) && e.target !== input) results.classList.remove("open");
  });

  /* ---------- قائمة النجوم — كما الأصل ---------- */
  var listPanel = document.getElementById("listPanel");
  var listBtn = document.getElementById("listBtn");
  var listBody = document.getElementById("listBody");
  function buildList(){
    listBody.innerHTML = Object.keys(GALAXIES).map(function(key){
      var g = GALAXIES[key];
      var items = ARTICLES.filter(function(a){ return a.galaxy === key; }).map(function(a){
        return '<button type="button" class="item" data-id="' + a.id + '">' + esc(a.title) +
               '<small>' + esc(fmtDate(a.date)) + '</small></button>';
      }).join("");
      return '<h3 style="color:' + g.color + '"><span class="dot" style="background:' + g.color + '"></span>' + esc(g.name) + '</h3>' + items;
    }).join("");
    listBody.querySelectorAll("[data-id]").forEach(function(btn){
      btn.addEventListener("click", function(){
        toggleList(false);
        select(parseInt(btn.getAttribute("data-id"),10));
      });
    });
  }
  buildList();
  function toggleList(open){
    listPanel.classList.toggle("open", open);
    listBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  listBtn.addEventListener("click", function(){
    toggleList(!listPanel.classList.contains("open"));
  });
  document.getElementById("listClose").addEventListener("click", function(){ toggleList(false); });
  document.getElementById("resetBtn").addEventListener("click", function(){
    yaw = HOME_YAW; pitch = HOME_PITCH; velYaw = 0; velPitch = 0;
    setFilter("all");
    query = ""; input.value = "";
    results.classList.remove("open"); results.innerHTML = "";
    toggleList(false);
    goUniverse();
    lastInteract = performance.now();
  });


  /* ---------- المجموعة الشمسية (خطوة ثانية، مرجع ريل مجد 2026-12-24) ----------
     شكلها وخلفيتها كما الريل: شمس متوهجة بهالة دافئة واسعة، كواكب واقعية
     مظللة بخط فاصل، خطوط مدارات إهليجية خافتة مائلة، خلفية كحلية داكنة
     بشريط درب تبانة قطري (خلفية فقط، لا مشهد مجرة منفصل).
     الاندماج: مشهد واحد متصل — خلفية المجرة تذوب تدريجياً في خلفية
     المجموعة (uSolarMix)، والقلب يذوب في الشمس بالمكان نفسه، بلا قطع. */
  var solarMode = false, solarMix = 0, solarAnim = null;
  var solarScale = 1, solarPhase = 0, solarTilt = 0;
  var heartCenter = {x:0,y:0}, heartR = 20;
  var PLANETS = [
    { name:"عطارد", file:"mercury", orbit:0.30, r:7,  ang:3.68, speed:0.050, moons:0,
      brief:"أقرب الكواكب إلى الشمس، وسطحه مغطّى بالفوهات." },
    { name:"الزهرة", file:"venus",   orbit:0.46, r:11, ang:2.50, speed:0.036, moons:0,
      brief:"أحرّ الكواكب، غلافه الكثيف يحبس الحرارة." },
    { name:"الأرض", file:"earth",   orbit:0.64, r:13, ang:0.77, speed:0.030, moons:1 },
    { name:"المريخ", file:"mars",   orbit:0.84, r:9,  ang:3.39, speed:0.024, moons:2,
      brief:"الكوكب الأحمر — وعليه هضبة تحمل اسم سوريا." },
    { name:"المشتري", file:"jupiter", orbit:1.14, r:34, ang:2.14, speed:0.013, moons:4,
      brief:"أكبر كواكب المجموعة، وبقعته الحمراء عاصفة عمرها قرون." },
    { name:"زحل", file:"saturn",   orbit:1.46, r:26, ang:4.45, speed:0.010, moons:3,
      brief:"حلقاته جليد وصخر، وأوسع حلقات المجموعة." },
    { name:"أورانوس", file:"uranus", orbit:1.76, r:16, ang:5.30, speed:0.007, moons:2,
      brief:"يدور على جنبه، ومحوره مائل بنحو 98 درجة." },
    { name:"نبتون", file:"neptune", orbit:2.04, r:15, ang:4.52, speed:0.006, moons:1,
      brief:"أبعد الكواكب، ورياحه الأسرع في المجموعة." }
  ];
  var sunGlows = [makeGlow(12, U.uSolarFade), makeGlow(12, U.uSolarFade),
                  makeGlow(12, U.uSolarFade)];
  var texLoader = new THREE.TextureLoader();
  function planetQuad(file, order){
    var tex = texLoader.load("/assets/img/planet-" + file + ".jpg");
    var mat = new THREE.ShaderMaterial({
      uniforms:{ uW:U.uW, uH:U.uH, uCenter:{value:new THREE.Vector2()},
        uRadius:{value:10}, uMap:{value:tex}, uFade:U.uPlanetFade,
        uSunDir:{value:new THREE.Vector2(1,0)}, uRot:{value:0},
        uRotX:{value:0}, uFlat:{value:0}, uAlpha:{value:1},
        uRing:{value:file === "saturn" ? 1 : 0}, uBoost:{value:file === "sun" ? 1 : 0} },
      transparent:true, depthWrite:false, depthTest:false, side:THREE.DoubleSide,
      vertexShader:[
        "uniform float uW; uniform float uH; uniform vec2 uCenter; uniform float uRadius;",
        "varying vec2 vP;",
        "void main(){ vP=position.xy;",
        "  vec2 px=uCenter+vec2(position.x,-position.y)*uRadius;",
        "  gl_Position=vec4(px.x/uW*2.0-1.0,1.0-px.y/uH*2.0,0.0,1.0); }"
      ].join("\n"),
      fragmentShader:[
        "uniform sampler2D uMap; uniform float uFade; uniform vec2 uSunDir;",
        "uniform float uRot; uniform float uRotX; uniform float uFlat;",
        "uniform float uAlpha; uniform float uRing; uniform float uBoost; varying vec2 vP;",
        "void main(){",
        "  vec2 p=vP; float d=length(p);",
        "  if(uRing>0.5){",
        "    float er=length(vec2(p.x,p.y/0.34));",
        "    if(d>0.42 && er>0.62 && er<1.0){",
        "      float band=smoothstep(0.62,0.72,er)*(1.0-smoothstep(0.92,1.0,er));",
        "      float gap=1.0-0.55*exp(-pow(er-0.84,2.0)*900.0);",
        "      gl_FragColor=vec4(vec3(0.82,0.74,0.60),band*gap*0.75*uFade); return; }",
        "    p=p/0.42; d=length(p); if(d>1.0) discard;",
        "  } else if(d>1.0) discard;",
        "  float z=sqrt(max(0.0,1.0-d*d));",
        "  vec3 n=normalize(vec3(p.x,p.y,z));",
        "  float cx=cos(uRotX), sx=sin(uRotX);",
        "  vec3 m=vec3(n.x, n.y*cx+n.z*sx, -n.y*sx+n.z*cx);",
        "  float cy=cos(uRot), sy=sin(uRot);",
        "  m=vec3(m.x*cy-m.z*sy, m.y, m.x*sy+m.z*cy);",
        "  float lon=atan(m.x,m.z)/3.14159*0.5+0.5;",
        "  float lat=asin(clamp(m.y,-1.0,1.0))/3.14159+0.5;",
        "  vec3 col=texture2D(uMap,vec2(fract(lon),lat)).rgb;",
        "  vec3 sd=normalize(vec3(uSunDir.x,uSunDir.y,0.35));",
        "  float light=clamp(dot(n,sd)*1.15+0.12,0.04,1.12);",
        "  light=mix(light,1.0,uFlat);",
        "  float rim=pow(1.0-z,2.4)*0.35*clamp(dot(n,sd)+0.4,0.0,1.0)*(1.0-uFlat);",
        "  vec3 outc=col*light+vec3(0.55,0.65,0.85)*rim;",
        "  if(uBoost>0.5) outc=col*1.45+vec3(0.38,0.30,0.18);",
        "  gl_FragColor=vec4(outc,uFade*uAlpha); }",
      ].join("\n")
    });
    var mesh = new THREE.Mesh(quadGeo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = order; scene.add(mesh);
    return { u:mat.uniforms, x:0, y:0, rPx:10 };
  }
  var sunQuad = planetQuad("sun", 13);
  PLANETS.forEach(function(pl){ pl.quad = planetQuad(pl.file, 14); });
  /* خطوط المدارات الإهليجية الخافتة */
  (function(){
    var pos=[], col=[], orb=[], angA=[];
    PLANETS.forEach(function(pl){
      for (var i = 0; i < 1500; i++){
        pos.push(0,0,0); col.push(235,232,225,Math.min(0.10,0.20*pl.orbit));
        orb.push(pl.orbit); angA.push(i/1500*Math.PI*2);
      }
    });
    var mat = pointsMaterial([
      "attribute vec4 aCol; attribute float aOrbit; attribute float aAng;",
      "uniform vec2 uSun; uniform float uScale; uniform float uTilt; uniform float uDPR;",
      "varying vec4 vCol;",
      "void main(){",
      "  vec2 e=vec2(cos(aAng)*aOrbit, sin(aAng)*aOrbit*0.42)*uScale;",
      "  float ct=cos(uTilt), st=sin(uTilt);",
      "  vec2 px=uSun+vec2(e.x*ct-e.y*st, e.x*st+e.y*ct);",
      "  gl_Position=vec4(px.x/uW*2.0-1.0,1.0-px.y/uH*2.0,0.0,1.0);",
      "  vCol=aCol; gl_PointSize=1.0*uDPR; }"
    ].join("\n"), { uSun:{value:new THREE.Vector2()}, uScale:{value:400},
      uTilt:{value:-0.32}, uFade:U.uSolarFade });
    window.__orbitMat = mat;
    makePoints(bufferGeo({ position:{data:pos,size:3}, aCol:{data:col,size:4},
      aOrbit:{data:orb,size:1}, aAng:{data:angA,size:1} }), mat, 12);
  })();
  var orbitMat = window.__orbitMat; delete window.__orbitMat;


  /* ظلال طويلة بعيداً عن الشمس + أسماء صغيرة + أقمار بلا أسماء */
  function makeShadow(){
    var mat = new THREE.ShaderMaterial({
      uniforms:{ uW:U.uW, uH:U.uH, uCenter:{value:new THREE.Vector2()},
        uDir:{value:new THREE.Vector2(1,0)}, uLen:{value:60},
        uWid:{value:10}, uAlpha:{value:0} },
      transparent:true, depthWrite:false, depthTest:false, side:THREE.DoubleSide,
      vertexShader:[
        "uniform float uW; uniform float uH; uniform vec2 uCenter;",
        "uniform vec2 uDir; uniform float uLen; uniform float uWid; varying vec2 vP;",
        "void main(){ vP=position.xy;",
        "  vec2 perp=vec2(-uDir.y,uDir.x);",
        "  vec2 px=uCenter+uDir*(position.x*0.5+0.5)*uLen+perp*position.y*uWid;",
        "  gl_Position=vec4(px.x/uW*2.0-1.0,1.0-px.y/uH*2.0,0.0,1.0); }"
      ].join("\n"),
      fragmentShader:[
        "uniform float uAlpha; varying vec2 vP;",
        "void main(){ float t=vP.x*0.5+0.5;",
        "  float a=(1.0-t)*(1.0-t)*exp(-vP.y*vP.y*2.6)*uAlpha;",
        "  gl_FragColor=vec4(0.0,0.0,0.02,a); }"
      ].join("\n")
    });
    var mesh = new THREE.Mesh(quadGeo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 13; scene.add(mesh);
    return mat.uniforms;
  }
  PLANETS.forEach(function(pl){
    pl.shadow = makeShadow();
    pl.label = makeLabel("planet"); pl.label.textContent = pl.name;
    pl.moonGlows = [];
    for (var i = 0; i < pl.moons; i++) pl.moonGlows.push(makeGlow(14, U.uPlanetFade));
  });
  var moonQuad = planetQuad("moon", 15);

  /* عرض الكوكب: قلب كامل بأي اتجاه، إضاءة كاملة، بوصلة قطبية */
  var planetView = null, pvRotY = 0, pvRotX = 0, pvScale = 1, pvAnim = null;
  var planetCard = document.createElement("div");
  planetCard.className = "atlas-planet-card"; planetCard.hidden = true;
  stage.appendChild(planetCard);
  var compassBtn = document.createElement("button");
  compassBtn.type = "button"; compassBtn.className = "atlas-compass";
  compassBtn.textContent = "🧭 القطب الشمالي"; compassBtn.hidden = true;
  stage.appendChild(compassBtn);
  var astronaut = document.createElement("div");
  astronaut.className = "atlas-astronaut"; astronaut.hidden = true;
  astronaut.innerHTML = '<svg viewBox="0 0 60 80" width="34" height="46" aria-hidden="true">' +
    '<circle cx="30" cy="18" r="13" fill="#EDEFF2"/><circle cx="30" cy="18" r="9" fill="#2A3550"/>' +
    '<rect x="18" y="30" width="24" height="26" rx="8" fill="#EDEFF2"/>' +
    '<rect x="24" y="36" width="12" height="9" rx="2" fill="#FF8A70"/>' +
    '<path d="M18 36 L6 48 M42 36 L54 30" stroke="#EDEFF2" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M24 56 L20 74 M36 56 L42 72" stroke="#EDEFF2" stroke-width="7" stroke-linecap="round"/></svg>';
  stage.appendChild(astronaut);
  var syriaSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  syriaSvg.setAttribute("class", "atlas-syria-svg");
  syriaSvg.innerHTML = '<polygon points="" fill="rgba(255,138,112,.30)" stroke="#FF8A70" stroke-width="1.6"/>';
  stage.appendChild(syriaSvg);
  var syriaBtn = document.createElement("button");
  syriaBtn.type = "button"; syriaBtn.className = "atlas-syria-btn";
  syriaBtn.hidden = true; stage.appendChild(syriaBtn);
  /* حدود سوريا مبسّطة (خط طول/عرض تقريبي) */
  var SYRIA = [[36.0,36.6],[37.0,36.8],[38.8,37.3],[40.0,37.3],[41.2,37.1],
    [42.4,37.0],[42.0,36.6],[41.0,35.9],[40.4,34.4],[39.0,33.4],[38.8,32.3],
    [37.0,32.0],[36.6,32.6],[36.0,33.4],[35.9,34.6],[36.0,35.9]];
  function lonLatToScreen(lon, lat, cx, cy, R){
    var lonR = (lon/360)*Math.PI*2, latR = lat*Math.PI/180;
    var m = [Math.sin(lonR)*Math.cos(latR), Math.sin(latR), Math.cos(lonR)*Math.cos(latR)];
    var cyv = Math.cos(pvRotY), syv = Math.sin(pvRotY);
    var v = [m[0]*cyv + m[2]*syv, m[1], -m[0]*syv + m[2]*cyv];
    var cxv = Math.cos(pvRotX), sxv = Math.sin(pvRotX);
    var n = [v[0], v[1]*cxv - v[2]*sxv, v[1]*sxv + v[2]*cxv];
    return { x:cx + n[0]*R, y:cy - n[1]*R, z:n[2] };
  }
  function openPlanet(pl){
    planetView = pl; level = "planet";
    pvRotY = pl.file === "earth" ? -0.66 : pl.file === "mars" ? 1.82 : 0.4;
    pvRotX = 0.18; pvScale = 1; pvAnim = null;
    planetName.hidden = true;
    planetCard.innerHTML = "<h3>" + pl.name + "</h3>" +
      (pl.brief ? "<p>" + pl.brief + "</p>" : "") +
      '<p class="hint">اسحب لقلب الكوكب بأي اتجاه · قرّب بإصبعين</p>';
    planetCard.hidden = false;
    compassBtn.hidden = false;
    astronaut.hidden = pl.file !== "earth";
    syriaBtn.hidden = !(pl.file === "earth" || pl.file === "mars");
    syriaBtn.textContent = pl.file === "earth" ? "سوريا — اضغط للتقريب"
      : "هضبة سوريا · حدود تقريبية موثقة — اضغط للتقريب";
    updateBackBtn(); haptic();
  }
  function closePlanet(){
    planetView = null; level = "solar";
    planetCard.hidden = true; compassBtn.hidden = true;
    astronaut.hidden = true; syriaBtn.hidden = true;
    syriaSvg.style.display = "none";
    updateBackBtn();
  }
  compassBtn.addEventListener("click", function(){
    var toPole = Math.abs(pvRotX - Math.PI/2) > 0.2;
    pvAnim = { fromX:pvRotX, toX:toPole ? Math.PI/2 : 0.18,
               fromY:pvRotY, toY:pvRotY, t0:performance.now(), dur:1100 };
    compassBtn.textContent = toPole ? "🧭 عودة من القطب" : "🧭 القطب الشمالي";
    if (toPole) showToast("القطب الشمالي — الكوكب من فوق");
  });
  syriaBtn.addEventListener("click", function(){
    if (!planetView) return;
    var lon = planetView.file === "earth" ? 38.5 : -103.9;
    var lat = planetView.file === "earth" ? 35.0 : -12.3;
    pvAnim = { fromX:pvRotX, toX:lat*Math.PI/180,
               fromY:pvRotY, toY:-lon*Math.PI/180,
               fromS:pvScale, toS:1.9, t0:performance.now(), dur:1300 };
  });

  var solarBack = document.getElementById("solarBack");
  var planetName = document.getElementById("planetName");
  var diveFrom = null;
  function diveSolar(){
    if (level !== "milkyway") return;
    diveFrom = { x:sunMarker.x, y:sunMarker.y };
    setSolar(true);
  }
  function setSolar(on){
    if (solarMode === on && !solarAnim && (on || level === "milkyway")) return;
    solarMode = on;
    solarAnim = { from:solarMix, to:on ? 1 : 0, t0:performance.now(),
                  dur:reduced ? 1 : 4600 };
    planetName.hidden = true;
    if (on){
      level = "solar"; focusedGalaxy = "milkyway";
      selected = -1; card.classList.remove("open");
      setVis("milkyway");
      showToast("المجموعة الشمسية — اضغط كوكباً");
    } else {
      if (level === "planet") closePlanet();
      level = "milkyway"; focusedGalaxy = "milkyway";
      setVis("milkyway");
      flyTo(layoutCenter(GALAXIES.milkyway), 2.9);
    }
    updateBackBtn(); savePos(); haptic();
    lastInteract = performance.now();
  }
  solarBack.addEventListener("click", function(){ goUp(); });

  function drawSolar(time){
    if (solarAnim){
      var t = Math.min(1, (performance.now()-solarAnim.t0)/solarAnim.dur);
      var e = t*t*t*(t*(t*6-15)+10);
      solarMix = solarAnim.from + (solarAnim.to-solarAnim.from)*e;
      if (t >= 1) solarAnim = null;
    }
    if (!solarMode && solarMix < 1 && level === "milkyway")
      diveFrom = { x:sunMarker.x, y:sunMarker.y };
    U.uSolarMix.value = solarMix;
    U.uSolarFade.value = solarMix;
    U.uFade.value = 1 - solarMix;
    /* الكواكب لا تظهر إلا في آخر الغوص — لا قفزة وصول */
    var pf = Math.max(0, Math.min(1, (solarMix - 0.52) / 0.42));
    U.uPlanetFade.value = pf*pf*(3-2*pf);
    if (solarMix <= 0.001 && level !== "planet"){
      PLANETS.forEach(function(pl){ pl.label.style.display = "none"; });
      return;
    }
    if (level === "planet") U.uPlanetFade.value = 1;
    var drift = reduced ? 0 : Math.sin(time*0.00005)*6;
    var targetX = W/2 + drift, targetY = H*0.42;
    var fromX = diveFrom ? diveFrom.x : heartCenter.x;
    var fromY = diveFrom ? diveFrom.y : heartCenter.y;
    var sx = fromX + (targetX-fromX)*solarMix;
    var sy = fromY + (targetY-fromY)*solarMix;
    var scale = W * 0.52 * solarScale * (0.35 + 0.65*solarMix);
    var tilt = -0.32 + solarTilt;
    sunGlows[0].set(sx, sy, W*0.62*solarMix, "#FF8A3D", 0.40);
    sunGlows[1].set(sx, sy, W*0.34*solarMix, "#FFB35C", 0.50);
    sunGlows[2].set(sx, sy, W*0.16*solarMix, "#FFF0D0", 0.75);
    var sunR = Math.max(5, W*0.046) * (0.22 + 0.78*solarMix);
    sunQuad.u.uCenter.value.set(sx, sy);
    sunQuad.u.uRadius.value = sunR;
    sunQuad.u.uFade.value = Math.max(0.25, solarMix);
    sunQuad.u.uAlpha.value = level === "planet" ? 0.25 : 1;
    sunQuad.u.uRot.value = reduced ? 0 : time*0.000002;
    orbitMat.uniforms.uSun.value.set(sx, sy);
    orbitMat.uniforms.uScale.value = scale;
    orbitMat.uniforms.uTilt.value = tilt;
    orbitMat.uniforms.uFade.value = U.uPlanetFade.value * 0.9;
    if (pvAnim){
      var pt = Math.min(1, (performance.now()-pvAnim.t0)/pvAnim.dur);
      var pe = pt*pt*(3-2*pt);
      pvRotX = pvAnim.fromX + (pvAnim.toX-pvAnim.fromX)*pe;
      pvRotY = pvAnim.fromY + (pvAnim.toY-pvAnim.fromY)*pe;
      if (pvAnim.toS) pvScale = pvAnim.fromS + (pvAnim.toS-pvAnim.fromS)*pe;
      if (pt >= 1) pvAnim = null;
    }
    var labels = [];
    PLANETS.forEach(function(pl){
      var ang = pl.ang + solarPhase + (reduced ? 0 : time*0.00001*pl.speed*30);
      var ex = Math.cos(ang)*pl.orbit*scale;
      var ey = Math.sin(ang)*pl.orbit*0.42*scale;
      var ct = Math.cos(tilt), st = Math.sin(tilt);
      var px = sx + ex*ct - ey*st, py = sy + ex*st + ey*ct;
      var depth = 0.82 + 0.30*(Math.sin(ang)*0.5+0.5);
      var rPx = pl.r * (W/390) * depth * solarScale;
      var isView = level === "planet" && planetView === pl;
      if (isView){
        px = W/2; py = H*0.40;
        rPx = Math.min(W, H)*0.30*pvScale;
      }
      pl.quad.x = px; pl.quad.y = py;
      pl.quad.rPx = pl.file === "saturn" && !isView ? rPx*0.42 : rPx;
      pl.quad.u.uCenter.value.set(px, py);
      pl.quad.u.uRadius.value = pl.file === "saturn" && !isView ? rPx/0.42 : rPx;
      var dx = sx-px, dy = -(sy-py);
      var dl = Math.hypot(dx,dy) || 1;
      pl.quad.u.uSunDir.value.set(dx/dl, dy/dl);
      pl.quad.u.uFlat.value = isView ? 1 : 0;
      pl.quad.u.uRotX.value = isView ? pvRotX : 0;
      pl.quad.u.uRot.value = isView ? pvRotY : (reduced ? 0 : time*0.000004);
      pl.quad.u.uAlpha.value = level === "planet" && !isView ? 0.10 : 1;
      /* الظل الطويل بعيداً عن الشمس */
      var shx = (px-sx), shy = (py-sy), shl = Math.hypot(shx,shy) || 1;
      pl.shadow.uCenter.value.set(px, py);
      pl.shadow.uDir.value.set(shx/shl, shy/shl);
      pl.shadow.uLen.value = rPx*6.5;
      pl.shadow.uWid.value = rPx*0.95;
      pl.shadow.uAlpha.value = (level === "planet" ? 0 : 0.78) * U.uPlanetFade.value;
      /* أقمار بجانب الكوكب، بلا أسماء */
      pl.moonGlows.forEach(function(gl, i){
        var ma = ang*3 + i*2.1 + (reduced ? 0 : time*0.0002*(i+1));
        var mr = isView ? rPx*1.45 : rPx*2.1;
        gl.set(px + Math.cos(ma)*mr, py + Math.sin(ma)*mr*0.42,
               Math.max(2.2, rPx*0.16), "#D8DEE8", 0.8);
      });
      if (pl.file === "earth"){
        var ema = ang*3 + (reduced ? 0 : time*0.0002);
        var emr = isView ? rPx*1.5 : rPx*2.2;
        moonQuad.u.uCenter.value.set(px + Math.cos(ema)*emr, py + Math.sin(ema)*emr*0.42);
        moonQuad.u.uRadius.value = Math.max(2.5, rPx*0.27);
        moonQuad.u.uAlpha.value = level === "planet" && !isView ? 0.1 : 1;
      }
      if (level === "solar" && U.uPlanetFade.value > 0.05)
        labels.push({ el:pl.label, x:px, y:py + pl.quad.rPx + 16, w:44 });
      else pl.label.style.display = "none";
      if (isView) drawPlanetOverlay(pl, px, py, rPx);
    });
    /* أسماء الكواكب أصغر بـ25% وبلا تراكب */
    labels.forEach(function(L){
      L.el.style.display = "block";
      L.el.style.fontSize = "9px";
      L.w = L.el.offsetWidth || 44;
      L.lx = Math.max(L.w/2+4, Math.min(W-L.w/2-4, L.x));
      L.ly = Math.max(110, Math.min(H-170, L.y));
    });
    for (var iter = 0; iter < 5; iter++)
      for (var m = 0; m < labels.length; m++)
        for (var n = m+1; n < labels.length; n++){
          var A = labels[m], B = labels[n];
          var ox = (A.w+B.w)/2 + 10 - Math.abs(A.lx-B.lx);
          var oy = 16 - Math.abs(A.ly-B.ly);
          if (ox > 0 && oy > 0){
            var push = oy/2 + 1;
            if (A.ly <= B.ly){ A.ly -= push; B.ly += push; }
            else { A.ly += push; B.ly -= push; }
          }
        }
    labels.forEach(function(L){
      L.el.style.opacity = 0.88*U.uPlanetFade.value;
      L.el.style.transform = "translate(-50%,-50%) translate(" + L.lx + "px," + L.ly + "px)";
    });
  }
  function drawPlanetOverlay(pl, cx, cy, R){
    astronaut.style.left = (cx + R*0.92) + "px";
    astronaut.style.top = (cy - R*0.55) + "px";
    var pts = null, labelLonLat = null;
    if (pl.file === "earth"){ pts = SYRIA; labelLonLat = [38.5, 35.0]; }
    else if (pl.file === "mars"){
      pts = [];
      for (var i = 0; i < 28; i++){
        var a = i/28*Math.PI*2;
        pts.push([-103.9 + Math.cos(a)*7.5, -12.3 + Math.sin(a)*5.2]);
      }
      labelLonLat = [-103.9, -12.3];
    }
    if (!pts){ syriaSvg.style.display = "none"; return; }
    var proj = pts.map(function(p){ return lonLatToScreen(p[0], p[1], cx, cy, R); });
    var visible = proj.filter(function(p){ return p.z > 0.12; }).length;
    if (visible < pts.length*0.55){ syriaSvg.style.display = "none"; }
    else {
      syriaSvg.style.display = "block";
      syriaSvg.setAttribute("viewBox", "0 0 " + W + " " + H);
      syriaSvg.querySelector("polygon").setAttribute("points",
        proj.map(function(p){ return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" "));
    }
    var lp = lonLatToScreen(labelLonLat[0], labelLonLat[1], cx, cy, R);
    syriaBtn.style.left = Math.max(10, Math.min(W-230, lp.x - 105)) + "px";
    syriaBtn.style.top = Math.max(112, Math.min(H-230, cy + R + 16)) + "px";
    syriaBtn.style.opacity = lp.z > 0 ? 1 : 0.35;
  }

  /* ---------- بيانات حية: مصدر البيانات فقط، لا الشكل ولا التفاعل ---------- */
  var GALAXY_BY_NAME = { "مجرة مجد":"majd", "مجرة موناد":"monad",
    "مجرة الشاردات":"shardat", "درب التبانة":"milkyway" };
  var FUTURE_PALETTE = [
    { color:"#FFB35C", accent:"#FF5E8A" }, { color:"#7FE0C3", accent:"#6FA8FF" },
    { color:"#F2A7C3", accent:"#B49CFF" }, { color:"#9ED1FF", accent:"#5ED6B5" }
  ];
  var futureCount = 0;
  function ensureGalaxy(name){
    if (!name) return "shardat";
    if (GALAXY_BY_NAME[name]) return GALAXY_BY_NAME[name];
    /* مجرة مستقبلية من بيانات الموقع: تنضاف وحدها، والتباعد ينمو مع العدد */
    futureCount++;
    var key = "future" + futureCount;
    var pal = FUTURE_PALETTE[(futureCount-1) % FUTURE_PALETTE.length];
    var ang = futureCount * 2.39996; /* زاوية ذهبية: توزيع متباعد */
    var rad = 3.55 + futureCount*0.42;
    GALAXIES[key] = { name:name, color:pal.color, accent:pal.accent,
      center:[Math.cos(ang)*rad, Math.sin(ang)*rad*0.72, -0.6-futureCount*0.25],
      incl:0.5, pa:ang*0.3, scale:1, arms:2 };
    GALAXY_BY_NAME[name] = key;
    galVis[key] = level === "universe" ? 1 : 0;
    galVisTarget[key] = galVis[key];
    buildGalaxy(key); buildGalaxyLabel(key);
    var chip = document.createElement("button");
    chip.className = "chip"; chip.setAttribute("data-galaxy", key);
    chip.setAttribute("aria-pressed", "false");
    chip.innerHTML = '<span class="dot" style="background:' + pal.color + '"></span>' +
      name.replace(/^مجرة\s+/, "");
    chip.addEventListener("click", function(){ setFilter(key); focusGalaxy(key); });
    var bar = stage.querySelector(".bar");
    bar.insertBefore(chip, document.getElementById("listBtn"));
    chips = stage.querySelectorAll(".chip");
    return key;
  }
  function ingestLive(st){
    if (!st) return;
    liveMeta.comments = Array.isArray(st.comments) ? st.comments.length : 0;
    liveMeta.pendingAthar = st.pendingAthar || 0;
    liveMeta.songs = Array.isArray(st.songs) ? st.songs : [];
    if (!Array.isArray(st.articles)) return;
    var live = st.articles.filter(function(a){
      return a && a.slug && a.title && a.slug !== "syria" && a.title !== "قصتنا";
    });
    if (!live.length) return; /* بوابة الإطلاق: بيانات مصغّرة — تبقى بيانات الأصل */
    if (Array.isArray(st.galaxies))
      st.galaxies.forEach(function(name){ ensureGalaxy(name); });
    var seenBefore = null;
    try { seenBefore = JSON.parse(localStorage.getItem("monadAtlasSeen") || "null"); }
    catch(e){}
    var liveSlugs = {};
    live.forEach(function(a){ liveSlugs[a.slug] = a; });
    ARTICLES = ARTICLES.filter(function(a){ return !!liveSlugs[a.slug]; });
    var newborn = null;
    live.forEach(function(a){
      var key = ensureGalaxy(a.galaxy);
      var art = ARTICLES.filter(function(x){ return x.slug === a.slug; })[0];
      if (art){
        art.title = a.title;
        if (a.date) art.date = String(a.date).slice(0,10);
        art.galaxy = key;
        if (a.song) art.song = a.song;
        if (a.desc) art.topic = a.desc;
        if (a.excerpt) art.excerpt = a.excerpt;
        if (a.author) art.author = a.author;
      } else {
        art = { title:a.title,
          short:a.title.length > 24 ? a.title.slice(0,23) + "…" : a.title,
          date:String(a.date || "2024-01-01").slice(0,10),
          author:a.author || null, galaxy:key, slug:a.slug,
          topic:a.desc || "نص من فضاء موناد", excerpt:a.excerpt || "",
          song:a.song || "Nomad — Bedouin Burger" };
        ARTICLES.push(art);
        if (seenBefore && seenBefore.length && seenBefore.indexOf(a.slug) === -1)
          newborn = art;
      }
    });
    try { localStorage.setItem("monadAtlasSeen",
      JSON.stringify(live.map(function(a){ return a.slug; }))); } catch(e){}
    selected = -1; card.classList.remove("open");
    if (level === "article") level = focusedGalaxy ? "galaxy" : "universe";
    placeArticles(); buildArticleStars(); buildArticleLabels(); buildList();
    updateBackBtn();
    if (newborn && !reduced)
      setTimeout(function(){
        birthAnim = { article:newborn, t0:performance.now() };
        showToast("نجمة جديدة وُلدت: " + newborn.short);
      }, 1600);
  }
  if (window.fetch && /^https?:$/.test(location.protocol)){
    fetch("/api/state", { credentials:"same-origin" })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(ingestLive).catch(function(){});
  }
  /* استعادة موضع الزائر العائد */
  (function restorePos(){
    var pos = null;
    try { pos = JSON.parse(localStorage.getItem("monadAtlasPos") || "null"); }
    catch(e){}
    updateBackBtn();
    if (!pos || !pos.level || pos.level === "universe") return;
    if (typeof pos.yaw === "number") yaw = pos.yaw;
    if (typeof pos.pitch === "number") pitch = pos.pitch;
    introDone = true;
    if (pos.level === "galaxy" && GALAXIES[pos.galaxy]) focusGalaxy(pos.galaxy);
    else if (pos.level === "milkyway") focusGalaxy("milkyway");
    else if (pos.level === "solar"){
      focusGalaxy("milkyway");
      solarMode = true; solarMix = 1; level = "solar";
      diveFrom = null; updateBackBtn();
    }
  })();

  /* خطافات فحص محلي فقط */
  window.__atlasGo = {
    galaxy:function(key){
      var chip = stage.querySelector('[data-galaxy="' + key + '"]');
      if (chip) chip.click();
    },
    select:function(id){ select(id); },
    solar:function(on){
      if (on === false){ setSolar(false); return; }
      focusGalaxy("milkyway");
      setTimeout(function(){ diveSolar(); }, 60);
    },
    planet:function(file){
      var pl = PLANETS.filter(function(p){ return p.file === file; })[0];
      if (pl) openPlanet(pl);
    },
    up:function(){ goUp(); }
  };
  window.__atlasState = function(){
    return { articles:ARTICLES.length, selected:selected, filter:filter,
             yaw:yaw, pitch:pitch, zoom:zoom, three:THREE.REVISION,
             solar:solarMode, solarMix:solarMix, level:level,
             focused:focusedGalaxy, sunMarker:sunMarker,
             galaxyScreen:galaxyScreen, projected:projected };
  };
})();
