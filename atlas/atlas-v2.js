/* أطلس موناد — استرجاع نسخة الفيديو (النموذج التجريبي 2026-12-21) حرفياً
   بجماليتها وتكوينها وتفاعلها، بمحرك Three.js.
   الأصل كان Canvas 2D؛ أُعيد بناء المشهد نفسه هنا بـ Three.js بنفس
   المعلمات البصرية حرفياً: البذرة، الألوان، أعداد الجسيمات وأحجامها،
   مواضع المجرات وميلانها، قرص التراكم، السدم، الإسقاط المنظوري نفسه
   (11/(11+z))، الحركة والبحث والبطاقة والقائمة كما هي.
   التكييف الأدنى للموقع فقط: قالب/بنر/فينيل الصفحة، إزاحة الشريط
   والبطاقة فوق الفينيل، وبيانات حية من /api/state إن توفرت.
   لا درب تبانة، لا مجموعة شمسية، لا همس، لا سؤال يوم، لا اقتراحات. */
(function(){
  "use strict";
  var stage = document.getElementById("atlasStage");
  if (!stage || typeof THREE === "undefined") return;
  var canvas = document.getElementById("atlasGL");
  var labelBox = document.getElementById("atlasLabels");

  /* المجرات حول القلب: مواضع وميلان قرص كل مجرة وزاوية اتجاهها — كما الأصل */
  var GALAXIES = {
    majd:    { name:"مجرة مجد",      color:"#FF8A70", accent:"#FF5E8A",
               center:[-2.95, 1.68,-0.20], incl:0.52, pa:-0.35 },
    monad:   { name:"مجرة موناد",    color:"#B49CFF", accent:"#6FA8FF",
               center:[ 2.95, 1.58,-0.55], incl:0.62, pa: 0.50 },
    shardat: { name:"مجرة الشاردات", color:"#5ED6B5", accent:"#4FD8E8",
               center:[ 0.00,-2.22, 0.35], incl:0.45, pa: 0.15 }
  };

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
    uFade:{value:1}, uSolarFade:{value:0}, uSolarMix:{value:0}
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

  /* هالات المجرات وقلوبها */
  var galaxyGlows = {};
  Object.keys(GALAXIES).forEach(function(key){
    galaxyGlows[key] = [makeGlow(4), makeGlow(4), makeGlow(4)];
  });

  /* أذرع المجرات الحلزونية — 3000 جسيم لكل مجرة، نفس التوزيع والألوان */
  var armMats = {};
  Object.keys(GALAXIES).forEach(function(key){
    var g = GALAXIES[key];
    var ang=[], rad=[], lift=[], col=[], size=[];
    for (var k = 0; k < 3000; k++){
      var kind = rnd();
      var diffuse = kind < 0.45;
      var t = Math.pow(rnd(), 0.6);
      var arm = k % 2;
      var a, rd;
      if (diffuse){ a = rnd()*Math.PI*2; rd = 0.06 + Math.pow(rnd(), 0.55)*1.30; }
      else { a = arm*Math.PI + t*2.7 + gauss()*(0.38 + t*0.42); rd = 0.08 + Math.pow(t, 0.85)*1.28; }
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
      "varying vec4 vCol;",
      "void main(){",
      "  float ang=aAng+uSpin;",
      "  float lx=cos(ang)*aRad, ly=sin(ang)*aRad;",
      "  float cp=cos(uPa), sp=sin(uPa);",
      "  float x=lx*cp-ly*sp, y=lx*sp+ly*cp;",
      "  float ci=cos(uIncl), si=sin(uIncl);",
      "  vec3 p=vec3(uCenter.x+x, uCenter.y+y*ci-aLift*si, uCenter.z+y*si+aLift*ci);",
      "  float persp; float rz; gl_Position=projectP(p,persp,rz);",
      "  vCol=vec4(aCol.rgb,aCol.a*uDim);",
      "  gl_PointSize=max(0.55,aSize*persp*sqrt(uZoom))*uDPR; }"
    ].join("\n"), { uCenter:{value:new THREE.Vector3()}, uIncl:{value:g.incl},
      uPa:{value:g.pa}, uSpin:{value:0}, uDim:{value:1} });
    armMats[key] = mat;
    makePoints(bufferGeo({ position:{data:new Float32Array(ang.length*3),size:3},
      aAng:{data:ang,size:1}, aRad:{data:rad,size:1}, aLift:{data:lift,size:1},
      aCol:{data:col,size:4}, aSize:{data:size,size:1} }), mat, 5);
  });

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
        "uRingSize*persp"), { uFront:{value:front}, uRingSize:{value:2.6} });
      makePoints(geo, mat, front ? 8 : 6);
      (front ? ringMats.front = mat : ringMats.back = mat);
    });
  })();
  var centerGlows = [makeGlow(6), makeGlow(6)];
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
        uReduced:{value:reduced?1:0} });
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
                 uRadius:{value:1}, uMap:{value:tex}, uFade:U.uFade },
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
  Object.keys(GALAXIES).forEach(function(key){
    galaxyLabels[key] = makeLabel("gal");
    galaxyLabels[key].textContent = GALAXIES[key].name;
    galaxyLabels[key].style.color = GALAXIES[key].color;
  });
  function buildArticleLabels(){
    articleLabels.forEach(function(el){ el.remove(); });
    articleLabels = ARTICLES.map(function(a){
      var el = makeLabel("art"); el.textContent = a.short; return el;
    });
  }
  buildArticleStars(); buildArticleLabels();

  /* ---------- الإسقاط على المعالج (للتسميات والاختيار) — صيغ الأصل ---------- */
  function layoutCenter(g){
    if (W / Math.max(H,1) < 0.75)
      return [g.center[0]*0.84, g.center[1]*1.42, g.center[2]];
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
    if (selected === a.id || hover === a.id) return 1;
    if (query && matches(a)) return 0.92;
    var c = layoutCenter(GALAXIES[a.galaxy]);
    var near = Math.hypot(focus[0]-c[0], focus[1]-c[1], focus[2]-c[2]) < 1.8;
    if ((filter === a.galaxy || near) && zoom > 1.14)
      return clamp01((zoom-1.14)/0.30) * 0.96;
    if (zoom > 1.95) return clamp01((zoom-1.95)/0.4) * 0.85;
    return 0;
  }

  var projected = [];
  function barTop(){
    var bar = stage.querySelector(".bar");
    return bar ? bar.getBoundingClientRect().top - stage.getBoundingClientRect().top : H - 104;
  }

  function draw(time){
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

    var galaxyScreen = {};
    Object.keys(GALAXIES).forEach(function(key){
      var g = GALAXIES[key], c = project(layoutCenter(g));
      galaxyScreen[key] = c;
      var dim = (filter !== "all" && filter !== key) ? 0.22 : 1;
      var radPx = 1.36*unitPx*c.s;
      galaxyGlows[key][0].set(c.x, c.y, radPx*1.9, g.color, 0.18*dim);
      galaxyGlows[key][1].set(c.x, c.y, radPx*0.72, "#FFE9C9", 0.30*dim);
      galaxyGlows[key][2].set(c.x, c.y, radPx*0.30, "#FFF7EA", 0.42*dim);
      var lc = layoutCenter(g);
      armMats[key].uniforms.uCenter.value.set(lc[0], lc[1], lc[2]);
      armMats[key].uniforms.uSpin.value = reduced ? 0 : time*0.000012;
      armMats[key].uniforms.uDim.value = (filter !== "all" && filter !== key) ? 0.16 : 1;
    });

    var center = project([0,0,0]);
    centerGlows[0].set(center.x, center.y, unitPx*1.85, "#FF8A4D", 0.30);
    centerGlows[1].set(center.x, center.y, unitPx*0.95, "#FFC98A", 0.26);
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
      var dim = matches(a) ? 1 : 0.13;
      var tw = reduced ? 1 : 0.92 + 0.12*Math.sin(time*0.0016 + a.phase*3);
      var r = a.size * q.s * tw * (selected === a.id ? 1.3 : 1);
      articleGlows[q.id].set(q.x, q.y, r*4.4, g.color, 0.7*dim);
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

    drawSolar(time);
    renderer.render(scene, dummyCam);

    /* أسماء المجرات: صغيرة خافتة بلا بطاقات */
    var top = barTop();
    Object.keys(GALAXIES).forEach(function(key){
      var g = GALAXIES[key], c = galaxyScreen[key];
      var dim = (filter !== "all" && filter !== key) ? 0.22 : 1;
      var fs = Math.max(11.5, 13*c.s);
      var y = Math.min(top - 14, c.y + (0.72 + 0.35*Math.cos(g.incl))*unitPx*c.s + 12);
      var el = galaxyLabels[key];
      el.style.display = "block";
      el.style.fontSize = fs + "px";
      el.style.opacity = 0.52*dim*(1-solarMix);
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
    if (!reduced){
      if (!introDone){
        var t = Math.min(1, (performance.now()-introStart)/3400);
        var e = 1 - Math.pow(1-t, 3);
        yaw = -0.62 + (HOME_YAW + 0.62)*e;
        pitch = 0.30 + (HOME_PITCH - 0.30)*e;
        zoom = baseZoom()*(0.66 + 0.34*e);
        if (t >= 1){ introDone = true; zoomTarget = baseZoom(); }
      } else {
        for (var i = 0; i < 3; i++) focus[i] += (focusTarget[i]-focus[i])*0.045;
        zoom += (zoomTarget-zoom)*0.05;
        if (pointers.size === 0){
          yaw += velYaw;
          pitch = Math.max(-1.15, Math.min(1.15, pitch + velPitch));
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
  canvas.addEventListener("pointerdown", function(e){
    try { canvas.setPointerCapture(e.pointerId); } catch(err){}
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
    lastX = e.clientX; lastY = e.clientY; dragMoved = 0;
    introDone = true;
    if (pointers.size === 2){
      var pts = Array.from(pointers.values());
      pinchDist = Math.hypot(pts[0].x-pts[1].x, pts[0].y-pts[1].y);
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
    if (pointers.size === 2){
      var pts = Array.from(pointers.values());
      var d = Math.hypot(pts[0].x-pts[1].x, pts[0].y-pts[1].y);
      if (pinchDist > 0){
        if (solarMode) solarScale = Math.max(0.55, Math.min(2.2, solarScale * d / pinchDist));
        else { zoom = clampZoom(zoom * d / pinchDist); zoomTarget = zoom; }
      }
      pinchDist = d; dragMoved += 10;
      return;
    }
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (solarMode){
      solarPhase += dx * 0.003;
      solarTilt = Math.max(-0.35, Math.min(0.35, solarTilt + dy * 0.0015));
      planetName.hidden = true;
      return;
    }
    velYaw = dx * 0.005; velPitch = dy * 0.004;
    yaw += velYaw;
    pitch = Math.max(-1.15, Math.min(1.15, pitch + velPitch));
  });
  canvas.addEventListener("pointerleave", function(){ hover = -1; });
  function endPointer(e){
    var wasTap = pointers.size === 1 && dragMoved < 7;
    pointers.delete(e.pointerId);
    lastInteract = performance.now();
    if (wasTap){
      var rect = canvas.getBoundingClientRect();
      var tx = e.clientX-rect.left, ty = e.clientY-rect.top;
      if (solarMode){
        var best = null, bestD = 44;
        PLANETS.forEach(function(pl){
          var d = Math.hypot(pl.quad.x-tx, pl.quad.y-ty);
          if (d < Math.max(bestD, pl.quad.rPx+14) && (!best || d < best.d))
            best = { pl:pl, d:d };
        });
        if (best){
          planetName.textContent = best.pl.name;
          planetName.style.left = best.pl.quad.x + "px";
          planetName.style.top = (best.pl.quad.y-best.pl.quad.rPx) + "px";
          planetName.hidden = false;
        } else planetName.hidden = true;
        return;
      }
      var hit = pick(tx, ty);
      if (hit === -1 && Math.hypot(tx-heartCenter.x, ty-heartCenter.y) < heartR*1.7){
        setSolar(true); return;
      }
      select(hit);
    }
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", function(e){ pointers.delete(e.pointerId); });
  canvas.addEventListener("wheel", function(e){
    e.preventDefault();
    introDone = true;
    if (solarMode){
      solarScale = Math.max(0.55, Math.min(2.2, solarScale * (e.deltaY < 0 ? 1.09 : 0.92)));
      return;
    }
    zoomTarget = clampZoom(zoomTarget * (e.deltaY < 0 ? 1.09 : 0.92));
    if (reduced) zoom = zoomTarget;
    lastInteract = performance.now();
  }, { passive:false });
  function clampZoom(z){ return Math.max(0.5, Math.min(2.7, z)); }
  function pick(x, y){
    var best = -1, bestD = 36;
    projected.forEach(function(q){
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
    selected = id;
    if (id === -1){
      card.classList.remove("open");
      flyTo([0,0,0], filter === "all" ? baseZoom() : zoomTarget);
      return;
    }
    flyTo(starPos(ARTICLES[id], performance.now()), W < 600 ? 1.55 : 1.7);
    var a = ARTICLES[id], g = GALAXIES[a.galaxy];
    var rel = related(id);
    var authorLine = a.author ? esc(a.author)
      : "نص مختار — المؤلف غير مذكور في بيانات الموقع";
    card.innerHTML =
      '<span class="gal" style="color:' + g.color + '"><span class="dot" style="background:' + g.color + '"></span>' + esc(g.name) + '</span>' +
      '<h2>' + esc(a.title) + '</h2>' +
      '<p class="meta">' + authorLine + ' · ' + esc(fmtDate(a.date)) + '</p>' +
      '<div class="rows">' +
        '<div class="row"><span>الموضوع</span><span>' + esc(a.topic) + '</span></div>' +
        '<div class="row"><span>الأغنية المرتبطة</span><span class="song" dir="auto">' + esc(a.song) + '</span></div>' +
      '</div>' +
      (rel.length ?
        '<div class="related"><span class="lbl">تجمعها الأغنية نفسها مع:</span>' +
        rel.map(function(r){
          return '<button type="button" data-rel="' + r.id + '">' + esc(r.short) + '</button>';
        }).join("") + '</div>' : '') +
      '<div class="actions">' +
        '<a class="read" href="https://majdonad.space/p/' + encodeURIComponent(a.slug) + '" target="_blank" rel="noopener">اقرأ في فضاء موناد ↗</a>' +
        '<button type="button" class="close" id="cardClose">إغلاق</button>' +
      '</div>';
    card.classList.add("open");
    document.getElementById("cardClose").addEventListener("click", function(){ select(-1); });
    card.querySelectorAll("[data-rel]").forEach(function(btn){
      btn.addEventListener("click", function(){ select(parseInt(btn.getAttribute("data-rel"),10)); });
    });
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
      setFilter(chip.getAttribute("data-galaxy"));
      selected = -1; card.classList.remove("open");
      if (filter === "all") flyTo([0,0,0], baseZoom());
      else flyTo(layoutCenter(GALAXIES[filter]), 1.48);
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
    select(-1);
    flyTo([0,0,0], baseZoom());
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
    { name:"عطارد", file:"mercury", orbit:0.17, r:7,  ang:3.68, speed:0.050 },
    { name:"الزهرة", file:"venus",   orbit:0.25, r:11, ang:2.50, speed:0.036 },
    { name:"الأرض", file:"earth",   orbit:0.35, r:13, ang:0.77, speed:0.030 },
    { name:"المريخ", file:"mars",   orbit:0.46, r:9,  ang:3.39, speed:0.024 },
    { name:"المشتري", file:"jupiter", orbit:0.66, r:34, ang:2.14, speed:0.013 },
    { name:"زحل", file:"saturn",   orbit:0.88, r:26, ang:4.45, speed:0.010 },
    { name:"أورانوس", file:"uranus", orbit:1.08, r:16, ang:5.30, speed:0.007 },
    { name:"نبتون", file:"neptune", orbit:1.28, r:15, ang:4.52, speed:0.006 }
  ];
  var sunGlows = [makeGlow(12, U.uSolarFade), makeGlow(12, U.uSolarFade),
                  makeGlow(12, U.uSolarFade)];
  var texLoader = new THREE.TextureLoader();
  function planetQuad(file, order){
    var tex = texLoader.load("/assets/img/planet-" + file + ".jpg");
    var mat = new THREE.ShaderMaterial({
      uniforms:{ uW:U.uW, uH:U.uH, uCenter:{value:new THREE.Vector2()},
        uRadius:{value:10}, uMap:{value:tex}, uFade:U.uSolarFade,
        uSunDir:{value:new THREE.Vector2(1,0)}, uRot:{value:0},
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
        "uniform float uRot; uniform float uRing; uniform float uBoost; varying vec2 vP;",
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
        "  float lon=atan(p.x,z)/3.14159*0.5+0.5+uRot;",
        "  float lat=asin(clamp(p.y,-1.0,1.0))/3.14159+0.5;",
        "  vec3 col=texture2D(uMap,vec2(fract(lon),lat)).rgb;",
        "  vec3 n=normalize(vec3(p.x,p.y,z));",
        "  vec3 sd=normalize(vec3(uSunDir.x,uSunDir.y,0.35));",
        "  float light=clamp(dot(n,sd)*1.15+0.12,0.04,1.12);",
        "  float rim=pow(1.0-z,2.4)*0.35*clamp(dot(n,sd)+0.4,0.0,1.0);",
        "  vec3 outc=col*light+vec3(0.55,0.65,0.85)*rim;",
        "  if(uBoost>0.5) outc=col*1.45+vec3(0.38,0.30,0.18);",
        "  gl_FragColor=vec4(outc,uFade); }"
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

  var solarBack = document.getElementById("solarBack");
  var planetName = document.getElementById("planetName");
  function setSolar(on){
    if (solarMode === on && !solarAnim) return;
    solarMode = on;
    solarAnim = { from:solarMix, to:on ? 1 : 0, t0:performance.now(),
                  dur:reduced ? 1 : 3200 };
    stage.classList.toggle("solar", on);
    solarBack.hidden = !on;
    planetName.hidden = true;
    if (on){ selected = -1; card.classList.remove("open"); }
    lastInteract = performance.now();
  }
  solarBack.addEventListener("click", function(){ setSolar(false); });

  function drawSolar(time){
    if (solarAnim){
      var t = Math.min(1, (performance.now()-solarAnim.t0)/solarAnim.dur);
      var e = t*t*(3-2*t);
      solarMix = solarAnim.from + (solarAnim.to-solarAnim.from)*e;
      if (t >= 1) solarAnim = null;
    }
    U.uSolarMix.value = solarMix;
    U.uSolarFade.value = solarMix;
    U.uFade.value = 1 - solarMix;
    if (solarMix <= 0.001) return;
    var drift = reduced ? 0 : Math.sin(time*0.00005)*6;
    var targetX = W/2 + drift, targetY = H*0.42;
    /* الشمس تولد من قلب المجرة نفسه ثم تستقر بمركزها */
    var sx = heartCenter.x + (targetX-heartCenter.x)*solarMix;
    var sy = heartCenter.y + (targetY-heartCenter.y)*solarMix;
    var scale = W * 0.88 * solarScale;
    var tilt = -0.32 + solarTilt;
    sunGlows[0].set(sx, sy, W*0.62, "#FF8A3D", 0.40);
    sunGlows[1].set(sx, sy, W*0.34, "#FFB35C", 0.50);
    sunGlows[2].set(sx, sy, W*0.16, "#FFF0D0", 0.75);
    var sunR = Math.max(14, W*0.046) * (0.4+0.6*solarMix);
    sunQuad.u.uCenter.value.set(sx, sy);
    sunQuad.u.uRadius.value = sunR;
    sunQuad.u.uSunDir.value.set(0,0);
    sunQuad.u.uRot.value = reduced ? 0 : time*0.000002;
    orbitMat.uniforms.uSun.value.set(sx, sy);
    orbitMat.uniforms.uScale.value = scale;
    orbitMat.uniforms.uTilt.value = tilt;
    PLANETS.forEach(function(pl){
      var ang = pl.ang + solarPhase + (reduced ? 0 : time*0.00001*pl.speed*30);
      var ex = Math.cos(ang)*pl.orbit*scale;
      var ey = Math.sin(ang)*pl.orbit*0.42*scale;
      var ct = Math.cos(tilt), st = Math.sin(tilt);
      var px = sx + ex*ct - ey*st, py = sy + ex*st + ey*ct;
      var depth = 0.82 + 0.30*(Math.sin(ang)*0.5+0.5);
      var rPx = pl.r * (W/390) * depth * solarScale;
      pl.quad.x = px; pl.quad.y = py; pl.quad.rPx = pl.file === "saturn" ? rPx*0.42 : rPx;
      pl.quad.u.uCenter.value.set(px, py);
      pl.quad.u.uRadius.value = pl.file === "saturn" ? rPx/0.42 : rPx;
      var dx = sx-px, dy = -(sy-py);
      var dl = Math.hypot(dx,dy) || 1;
      pl.quad.u.uSunDir.value.set(dx/dl, dy/dl);
      pl.quad.u.uRot.value = reduced ? 0 : time*0.000004;
    });
  }

  /* ---------- بيانات حية: مصدر البيانات فقط، لا الشكل ولا التفاعل ---------- */
  var GALAXY_BY_NAME = { "مجرة مجد":"majd", "مجرة موناد":"monad", "مجرة الشاردات":"shardat" };
  function ingestLive(st){
    if (!st || !Array.isArray(st.articles)) return;
    var live = st.articles.filter(function(a){
      return a && a.slug && a.title && a.slug !== "syria" && a.title !== "قصتنا";
    });
    if (!live.length) return; /* بوابة الإطلاق: بيانات مصغّرة بلا نصوص — تبقى بيانات الأصل */
    var liveSlugs = {};
    live.forEach(function(a){ liveSlugs[a.slug] = a; });
    ARTICLES = ARTICLES.filter(function(a){ return !!liveSlugs[a.slug]; });
    live.forEach(function(a){
      var key = GALAXY_BY_NAME[a.galaxy] || "shardat";
      var art = ARTICLES.filter(function(x){ return x.slug === a.slug; })[0];
      if (art){
        art.title = a.title;
        if (a.date) art.date = String(a.date).slice(0,10);
        art.galaxy = key;
        if (a.song) art.song = a.song;
        if (a.desc) art.topic = a.desc;
      } else {
        ARTICLES.push({ title:a.title,
          short:a.title.length > 24 ? a.title.slice(0,23) + "…" : a.title,
          date:String(a.date || "2024-01-01").slice(0,10),
          author:a.author || null, galaxy:key, slug:a.slug,
          topic:a.desc || "نص من فضاء موناد", song:a.song || "Nomad — Bedouin Burger" });
      }
    });
    selected = -1; card.classList.remove("open");
    placeArticles(); buildArticleStars(); buildArticleLabels(); buildList();
  }
  if (window.fetch && /^https?:$/.test(location.protocol)){
    fetch("/api/state", { credentials:"same-origin" })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(ingestLive).catch(function(){});
  }

  /* خطافات فحص محلي فقط */
  window.__atlasGo = {
    galaxy:function(key){
      var chip = stage.querySelector('[data-galaxy="' + key + '"]');
      if (chip) chip.click();
    },
    select:function(id){ select(id); },
    solar:function(on){ setSolar(on !== false); }
  };
  window.__atlasState = function(){
    return { articles:ARTICLES.length, selected:selected, filter:filter,
             yaw:yaw, pitch:pitch, zoom:zoom, three:THREE.REVISION,
             solar:solarMode, solarMix:solarMix };
  };
})();
