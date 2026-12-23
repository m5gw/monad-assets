/* أطلس موناد — إعادة رسم من الصفر 2026-12-24 بأمر مجد «ارجع ارسمهم من الصفر»
   على مرجعين وحدهما:
   1) ريل Rasas Atlas (rasasco): ثقب أسود مركزي بقرص تراكم ناري برتقالي/أحمر
      وحلقة فوتون رفيعة ساطعة، سدم زرقاء/بنفسجية/وردية/مائية بالزوايا،
      مجرات حلزونية ملوّنة حول القلب، بحث ورقائق أسفل.
   2) ريل مقارنة المجموعة الشمسية (mihad.builds) — النصف السفلي الذي اختاره
      مجد سابقاً: شمس ضخمة مقصوصة عند الحافة اليسرى بهالة ذهبية، قرص غبار
      دافئ يذوب يميناً، كواكب واقعية مصطفة بخط واحد مائل، ظلال طويلة بعيداً
      عن الشمس، يمين كحلي داكن بنجوم خفيفة.
   محرك Three.js واحد، جسيمات مجمعة وشيدر خفيف، دقة بكسل متكيفة،
   بلا معالجة لاحقة. الاندماج بين الخلفیتين تدرج واحد متناسب (solarMix). */
(function(){
  "use strict";
  var stage = document.getElementById("atlasStage");
  if (!stage || typeof THREE === "undefined") return;
  var canvas = document.getElementById("atlasGL");
  var labelBox = document.getElementById("atlasLabels");
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- البيانات الحقيقية (تُحدَّث حياً من /api/state) ---------- */
  var GALAXIES = {
    majd:    { name:"مجرة مجد",      color:"#FF8A70", accent:"#FF5E8A", center:[-2.55, 1.95,-0.2], incl:0.55, pa:-0.35, scale:1.05, arms:2 },
    monad:   { name:"مجرة موناد",    color:"#B49CFF", accent:"#6FA8FF", center:[ 2.55, 1.80,-0.5], incl:0.62, pa: 0.50, scale:1.0,  arms:2 },
    shardat: { name:"مجرة الشاردات", color:"#5ED6B5", accent:"#4FD8E8", center:[ 0.55,-2.45, 0.3], incl:0.48, pa: 0.15, scale:1.05, arms:2 },
    milkyway:{ name:"درب التبانة",   color:"#E6CF9E", accent:"#8FB7FF", center:[-2.75,-1.95,-1.6], incl:0.58, pa:-0.55, scale:0.62, arms:4, distant:true }
  };
  var ARTICLES = [
    { title:"ماذا تفعل 6 سنوات ؟", short:"ماذا تفعل 6 سنوات؟", date:"2026-12-16", author:"مجد", galaxy:"majd", slug:"ماذا-تفعل-6-سنوات", topic:"تحول وزمن", song:"كل يوم بقول — كلنا سوا" },
    { title:"مونولوج داخلي وقعدة على شط الفرات بالمريخ", short:"مونولوج الفرات", date:"2026-11-07", author:"مجد", galaxy:"majd", slug:"مونولوج-داخلي-وقعدة-على-شط-الفرات-بالمريخ", topic:"فرات ومريخ ووحدة", song:"Nomad — Bedouin Burger" },
    { title:"تعلمت السريانية لأنها لغة سوريا القديمة", short:"تعلمت السريانية", date:"2026-08-09", author:"مجد", galaxy:"majd", slug:"تعلمت-السريانية-لأنها-لغة-سوريا-القديمة", topic:"جذور ولغة وسوريا", song:"Virgin — Aly Eissa" },
    { title:"الرسالة الأخيرة من عزيزي ديفو...", short:"الرسالة الأخيرة", date:"2025-04-16", author:"مجد", galaxy:"majd", slug:"الرسالة-الأخيرة-من-عزيزي-ديفو", topic:"رسالة ووداع وتعاطف", song:"Ya Man Hawa — Bedouin Burger" },
    { title:"ثُريّا الأفكار", short:"ثُريّا الأفكار", date:"2024-11-07", author:"مجد", galaxy:"majd", slug:"ثُريّا-الأفكار", topic:"أفكار وتوثيق", song:"Virgin — Aly Eissa" },
    { title:"هَارِب مِنْ القَدَر", short:"هَارِب مِنْ القَدَر", date:"2024-11-01", author:null, galaxy:"monad", slug:"هَارِب-مِنْ-القَدَر", topic:"قدر وهروب", song:"Nomad — Bedouin Burger" },
    { title:"جثة معَ ورودٍ", short:"جثة معَ ورودٍ", date:"2024-11-01", author:null, galaxy:"monad", slug:"جثة-معَ-ورودٍ", topic:"موت ورثاء", song:"Virgin — Aly Eissa" },
    { title:"موسيقى الثُّوّار", short:"موسيقى الثُّوّار", date:"2024-11-01", author:null, galaxy:"monad", slug:"موسيقى-الثُّوّار", topic:"ثورة وانهيار", song:"كل يوم بقول — كلنا سوا" },
    { title:"إسْرِقْ مِنَ اللهِ قَدَرَك", short:"إسْرِقْ قَدَرَك", date:"2024-10-29", author:null, galaxy:"monad", slug:"إسْرِقْ-مِنَ-اللهِ-قَدَرَك", topic:"قدر وتمرد", song:"Nomad — Bedouin Burger" },
    { title:"كُسّمْ الآخر", short:"كُسّمْ الآخر", date:"2024-12-24", author:"وسام علي", galaxy:"shardat", slug:"كُسّمْ-الآخر", topic:"رفض وآخر وغضب", song:"Nomad — Bedouin Burger" },
    { title:"تفاصيل", short:"تفاصيل", date:"2024-11-07", author:"الدرويش", galaxy:"shardat", slug:"تفاصيل", topic:"تفاصيل وقبول ومدينة", song:"Ya Man Hawa — Bedouin Burger" }
  ];
  var MONTHS = ["كانون الثاني","شباط","آذار","نيسان","أيار","حزيران","تموز","آب","أيلول","تشرين الأول","تشرين الثاني","كانون الأول"];
  function fmtDate(d){ var p=String(d||"").split("-"); if(p.length<3) return d||"";
    return parseInt(p[2],10)+" "+MONTHS[parseInt(p[1],10)-1]+" "+p[0]; }
  function esc(s){ return String(s).replace(/[&<>\"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  /* بذرة ثابتة: نفس التكوين كل زيارة */
  var seed = 20261224;
  function rnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
  function gauss(){ return (rnd()+rnd()+rnd()-1.5)/1.5; }

  /* ---------- المحرك ---------- */
  var renderer = new THREE.WebGLRenderer({ canvas:canvas, antialias:true, alpha:false, powerPreference:"high-performance" });
  var DPR = Math.min(window.devicePixelRatio||1, 2);
  renderer.setPixelRatio(DPR);
  var scene = new THREE.Scene();
  var BG_GAL = new THREE.Color("#04050F"), BG_SOL = new THREE.Color("#070812");
  scene.background = BG_GAL.clone();
  var camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  camera.position.set(0, 0, 13.5);
  var W = 0, H = 0;
  function resize(){
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W/H; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener("resize", resize);

  var universe = new THREE.Group(); scene.add(universe);
  var solar = new THREE.Group(); solar.visible = false; scene.add(solar);
  var bgStars; /* نجوم خلفية مشتركة تبقى طوال الاندماج */

  /* شيدر نقاط واحد خفيف لكل الجسيمات */
  function pointsMaterial(opacity){
    return new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
      uniforms:{ uOpacity:{value:opacity}, uScale:{value:1} },
      vertexShader:
        "attribute float aSize; attribute vec3 aColor; varying vec3 vC;" +
        "uniform float uScale;" +
        "void main(){ vC=aColor; vec4 mv=modelViewMatrix*vec4(position,1.0);" +
        "gl_PointSize=aSize*uScale*(46.0/-mv.z); gl_Position=projectionMatrix*mv; }",
      fragmentShader:
        "varying vec3 vC; uniform float uOpacity;" +
        "void main(){ vec2 d=gl_PointCoord-0.5; float r=length(d)*2.0;" +
        "float a=smoothstep(1.0,0.15,r); a*=a;" +
        "gl_FragColor=vec4(vC, a*uOpacity); }"
    });
  }
  function makePoints(pos, col, size, opacity){
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute("aColor", new THREE.Float32BufferAttribute(col,3));
    g.setAttribute("aSize", new THREE.Float32BufferAttribute(size,1));
    var p = new THREE.Points(g, pointsMaterial(opacity));
    p.frustumCulled = false;
    return p;
  }
  /* توهج دائري ناعم (سدم/هالات) من كانفس واحد */
  function glowTexture(){
    var c = document.createElement("canvas"); c.width = c.height = 256;
    var x = c.getContext("2d");
    for (var i=0;i<26;i++){
      var a = rnd()*Math.PI*2, r = rnd()*70, rad = 34+rnd()*72;
      var gx = 128+Math.cos(a)*r, gy = 128+Math.sin(a)*r;
      var gr = x.createRadialGradient(gx,gy,0,gx,gy,rad);
      gr.addColorStop(0,"rgba(255,255,255,0.16)");
      gr.addColorStop(1,"rgba(255,255,255,0)");
      x.fillStyle = gr; x.fillRect(0,0,256,256);
    }
    x.globalCompositeOperation = "destination-in";
    var mask = x.createRadialGradient(128,128,40,128,128,128);
    mask.addColorStop(0,"rgba(0,0,0,1)"); mask.addColorStop(1,"rgba(0,0,0,0)");
    x.fillStyle = mask; x.fillRect(0,0,256,256);
    return new THREE.CanvasTexture(c);
  }
  var GLOW = glowTexture();
  function glowSprite(color, sx, sy, opacity){
    var m = new THREE.SpriteMaterial({ map:GLOW, color:color, transparent:true,
      opacity:opacity, depthWrite:false, blending:THREE.AdditiveBlending });
    var s = new THREE.Sprite(m); s.scale.set(sx, sy, 1);
    s.userData.baseOpacity = opacity;
    return s;
  }

  /* ---------- خلفية: نجوم + سدم المرجع الأول ---------- */
  (function buildBackground(){
    var pos=[], col=[], siz=[];
    var tints = [[1,1,1],[0.75,0.82,1],[1,0.9,0.78],[0.8,0.95,1]];
    for (var i=0;i<1500;i++){
      pos.push((rnd()-0.5)*34, (rnd()-0.5)*22, -6-rnd()*10);
      var t = tints[(rnd()*tints.length)|0], b = 0.25+rnd()*0.75;
      col.push(t[0]*b, t[1]*b, t[2]*b);
      siz.push(0.6+rnd()*1.5);
    }
    bgStars = makePoints(pos,col,siz,0.85);
    scene.add(bgStars);
  })();
  var nebulae = [];
  function addNebula(color,x,y,sx,sy,op){
    var s = glowSprite(color,sx,sy,op); s.position.set(x,y,-5.5);
    universe.add(s); nebulae.push(s); return s;
  }
  /* زوايا المرجع: أزرق/بنفسجي أعلى اليمين، أزرق أسفل اليسار، وردي/أحمر حول القلب */
  addNebula("#3B4FD8",  5.6, 3.6, 11, 6.5, 0.38);
  addNebula("#7A3FD1",  4.2, 2.6,  8, 5,   0.30);
  addNebula("#1E5FD6", -5.4,-3.8, 10, 6,   0.36);
  addNebula("#0E7C86", -3.6,-2.8,  7, 4.5, 0.24);
  addNebula("#8E1E3C", -4.6, 3.4,  8, 5,   0.26);
  addNebula("#C22E4A",  0.4, 0.6,  9, 6,   0.22);

  /* ---------- القلب: ثقب أسود ناري + ميم الكوفي الرسمي ---------- */
  var core = new THREE.Group(); core.position.set(0, 0.15, 0); universe.add(core);
  var coreMats = [];
  (function buildCore(){
    /* سحابة نارية دوّارة حول الثقب كما إطار المرجع */
    var fire = glowSprite("#E83A12", 5.6, 4.0, 0.40); fire.position.z = -0.7; core.add(fire);
    var fire2 = glowSprite("#FF7A1E", 3.8, 2.7, 0.36); fire2.position.z = -0.5; core.add(fire2);
    coreMats.push(fire.material, fire2.material);
    /* قرص تراكم: جسيمات برتقالية/بيضاء ساخنة بميلان */
    var pos=[], col=[], siz=[];
    var hot = new THREE.Color("#FFD9A0"), mid = new THREE.Color("#FF8A2A"),
        edge = new THREE.Color("#C22E12"), tmp = new THREE.Color();
    for (var i=0;i<2400;i++){
      var r = 0.55 + Math.pow(rnd(),1.6)*1.05;
      var a = rnd()*Math.PI*2;
      pos.push(Math.cos(a)*r, Math.sin(a)*r*0.72 + gauss()*0.06, Math.sin(a)*r*0.34);
      var t = (r-0.55)/1.05;
      tmp.copy(hot).lerp(mid, Math.min(1,t*1.8)).lerp(edge, Math.max(0,t-0.45)*1.4);
      var dop = 0.75 + 0.45*Math.cos(a); /* جهة أفتح كما المرجع */
      col.push(tmp.r*dop, tmp.g*dop, tmp.b*dop);
      siz.push(1.1+rnd()*2.2);
    }
    var disc = makePoints(pos,col,siz,0.68);
    disc.rotation.z = -0.06; core.add(disc); coreMats.push(disc.material);
    core.userData.disc = disc;
    /* حلقة فوتون رفيعة ساطعة */
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.60, 0.022, 8, 90),
      new THREE.MeshBasicMaterial({ color:"#FFE9C4", transparent:true, opacity:0.95 }));
    ring.scale.y = 0.92; core.add(ring); coreMats.push(ring.material);
    var ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.05, 8, 90),
      new THREE.MeshBasicMaterial({ color:"#FF6A1E", transparent:true, opacity:0.35,
        blending:THREE.AdditiveBlending, depthWrite:false }));
    ring2.scale.y = 0.92; core.add(ring2); coreMats.push(ring2.material);
    /* الثقب نفسه أسود صِرف */
    var hole = new THREE.Mesh(new THREE.CircleGeometry(0.585, 48),
      new THREE.MeshBasicMaterial({ color:"#000000", transparent:true }));
    hole.position.z = 0.02; core.add(hole); coreMats.push(hole.material);
    /* ميم الكوفي الرسمي بمساره الحرفي من شعار الموقع، مرجاني داخل الثقب */
    var c = document.createElement("canvas"); c.width = c.height = 512;
    var x = c.getContext("2d"); x.scale(512/1080, 512/1080);
    x.strokeStyle = "#FF8A70"; x.lineWidth = 56.1; x.lineJoin = "round";
    x.beginPath();
    x.moveTo(870,210); x.lineTo(210,210); x.lineTo(210,870);
    x.lineTo(721.5,870); x.lineTo(721.5,391.5); x.lineTo(391.5,391.5);
    x.lineTo(391.5,688.5); x.lineTo(556.5,688.5); x.stroke();
    x.fillStyle = "#FF8A70"; x.beginPath();
    x.arc(556.5,540,52.8,0,Math.PI*2); x.fill();
    var meem = new THREE.Sprite(new THREE.SpriteMaterial({
      map:new THREE.CanvasTexture(c), transparent:true, depthWrite:false }));
    meem.scale.set(0.72,0.72,1); meem.position.z = 0.05;
    core.add(meem); coreMats.push(meem.material);
  })();

  /* ---------- المجرات: أذرع حلزونية جسيمية ملوّنة ---------- */
  var galGroups = {}, galMats = {}, galVis = {}, galVisT = {};
  function buildGalaxy(key){
    var g = GALAXIES[key];
    var group = new THREE.Group();
    group.position.set(g.center[0], g.center[1], g.center[2]);
    group.rotation.set(g.incl, 0, g.pa);
    group.scale.setScalar(g.scale);
    var N = g.distant ? 3400 : 3000;
    var pos=[], col=[], siz=[];
    var cMain = new THREE.Color(g.color), cAcc = new THREE.Color(g.accent),
        cWhite = new THREE.Color("#FFFFFF"), tmp = new THREE.Color();
    for (var i=0;i<N;i++){
      var arm = i % g.arms;
      var r = Math.pow(rnd(), 0.62) * 1.45;
      var spin = r * 1.95;
      var a = arm/g.arms*Math.PI*2 + spin + gauss()*(0.34 + r*0.34);
      if (rnd() < 0.42) a = rnd()*Math.PI*2; /* ملء قرصي بين الأذرع */
      var spread = gauss() * (0.07 + r*0.16);
      pos.push(Math.cos(a)*r + spread, Math.sin(a)*r + gauss()*0.05,
               gauss()*(0.05 + r*0.06));
      tmp.copy(cWhite).lerp(cMain, Math.min(1, 0.18+r*0.78));
      if (rnd() < 0.30) tmp.lerp(cAcc, 0.55);
      var b = 0.24 + rnd()*0.50;
      col.push(tmp.r*b, tmp.g*b, tmp.b*b);
      siz.push(0.45 + rnd()*1.15 + (r<0.25 ? 0.5 : 0));
    }
    /* قلب المجرة المتوهج */
    var pts = makePoints(pos,col,siz,0.55);
    group.add(pts);
    var halo = glowSprite(g.color, 3.2, 2.2, 0.16); halo.position.z = -0.25;
    group.add(halo);
    var heart = glowSprite("#FFFFFF", 1.0, 0.75, 0.34);
    group.add(heart);
    universe.add(group);
    galGroups[key] = group;
    galMats[key] = [pts.material, halo.material, heart.material];
    galVis[key] = 1; galVisT[key] = 1;
    group.userData.spin = pts;
    return group;
  }
  Object.keys(GALAXIES).forEach(buildGalaxy);

  /* نجوم المقالات: نقاط أسطع على أذرع مجرتها + هالة */
  var artSprites = [];
  function articleLocalPos(a, idxInGal, countInGal){
    var g = GALAXIES[a.galaxy];
    var arm = idxInGal % g.arms;
    var r = 0.48 + (countInGal>1 ? idxInGal/(countInGal-1) : 0.5) * 0.82;
    var ang = arm/g.arms*Math.PI*2 + r*1.95 + (idxInGal*0.7 % 0.5 - 0.25);
    return new THREE.Vector3(Math.cos(ang)*r, Math.sin(ang)*r, 0.10);
  }
  function buildArticleStars(){
    artSprites.forEach(function(s){ if (s.parent) s.parent.remove(s); });
    artSprites = [];
    var perGal = {};
    ARTICLES.forEach(function(a){ perGal[a.galaxy] = (perGal[a.galaxy]||0)+1; });
    var seen = {};
    ARTICLES.forEach(function(a, id){
      var idx = seen[a.galaxy] = (seen[a.galaxy]||0);
      seen[a.galaxy]++;
      a._local = articleLocalPos(a, idx, perGal[a.galaxy]);
      var s = glowSprite(GALAXIES[a.galaxy].color, 0.34, 0.34, 0.95);
      s.position.copy(a._local);
      galGroups[a.galaxy].add(s);
      artSprites[id] = s;
    });
  }
  buildArticleStars();

  /* علامات درب التبانة: أذرع مسماة تقريبية + الشمس + Sagittarius A* */
  var MW_ARMS = [
    { name:"ذراع برشاوس",        r:1.18, a:0.6 },
    { name:"ذراع الترس–قنطورس",  r:0.95, a:2.4 },
    { name:"ذراع القوس",          r:0.78, a:4.1 },
    { name:"ذراع المسطرة",        r:1.28, a:5.3 },
    { name:"نتوء الجبّار",        r:0.55, a:3.3 }
  ];
  var SUN_LOCAL = new THREE.Vector3(Math.cos(3.3+0.55*1.95)*0.88,
                                    Math.sin(3.3+0.55*1.95)*0.88, 0.12);
  var sunMarkerSprite = glowSprite("#FFE3B3", 0.30, 0.30, 1);
  sunMarkerSprite.position.copy(SUN_LOCAL);
  galGroups.milkyway.add(sunMarkerSprite);

  /* ---------- المجموعة الشمسية: النصف السفلي من المرجع الثاني ---------- */
  var PLANETS = [
    { file:"mercury", name:"عطارد",   x:-2.55, y:0.42, r:0.085 },
    { file:"venus",   name:"الزهرة",  x:-2.05, y:0.30, r:0.135 },
    { file:"earth",   name:"الأرض",   x:-1.45, y:0.02, r:0.145 },
    { file:"mars",    name:"المريخ",  x:-1.55, y:0.52, r:0.115 },
    { file:"jupiter", name:"المشتري", x: 0.35, y:0.28, r:0.44 },
    { file:"saturn",  name:"زحل",     x: 1.95, y:0.34, r:0.37, ring:true },
    { file:"uranus",  name:"أورانوس", x: 3.25, y:0.30, r:0.20 },
    { file:"neptune", name:"نبتون",   x: 4.25, y:0.32, r:0.19 }
  ];
  var solarMats = [], planetMeshes = [], sunMesh = null;
  (function buildSolar(){
    var texLoader = new THREE.TextureLoader();
    /* قرص غبار ذهبي دافئ يذوب يميناً — خلفية المرجع */
    var dc = document.createElement("canvas"); dc.width = 1024; dc.height = 512;
    var dx = dc.getContext("2d");
    var grad = dx.createRadialGradient(90,256,10, 90,256,900);
    grad.addColorStop(0,"rgba(255,214,150,0.95)");
    grad.addColorStop(0.25,"rgba(232,170,95,0.55)");
    grad.addColorStop(0.55,"rgba(150,105,65,0.26)");
    grad.addColorStop(1,"rgba(60,45,40,0)");
    dx.fillStyle = grad; dx.fillRect(0,0,1024,512);
    /* دوّامات غبار خفيفة */
    for (var i=0;i<240;i++){
      var gx = rnd()*1024, gy = 256 + gauss()*150;
      var gr2 = dx.createRadialGradient(gx,gy,0,gx,gy,30+rnd()*90);
      var warm = rnd()<0.7;
      gr2.addColorStop(0, warm?"rgba(255,200,130,0.10)":"rgba(20,16,24,0.14)");
      gr2.addColorStop(1,"rgba(0,0,0,0)");
      dx.fillStyle = gr2; dx.fillRect(0,0,1024,512);
    }
    dx.globalCompositeOperation = "destination-in";
    var vmask = dx.createLinearGradient(0,0,0,512);
    vmask.addColorStop(0,"rgba(0,0,0,0)"); vmask.addColorStop(0.28,"rgba(0,0,0,1)");
    vmask.addColorStop(0.72,"rgba(0,0,0,1)"); vmask.addColorStop(1,"rgba(0,0,0,0)");
    dx.fillStyle = vmask; dx.fillRect(0,0,1024,512);
    var dustTex = new THREE.CanvasTexture(dc);
    var dust = new THREE.Mesh(new THREE.PlaneGeometry(17, 11),
      new THREE.MeshBasicMaterial({ map:dustTex, transparent:true, opacity:0,
        depthWrite:false, blending:THREE.AdditiveBlending }));
    dust.position.set(0.4, 0.1, -2.6); dust.rotation.z = -0.045;
    solar.add(dust); solarMats.push({ m:dust.material, base:0.78 });
    /* جسيمات غبار مدارية خفيفة */
    var pos=[], col=[], siz=[];
    for (var j=0;j<1300;j++){
      var px = -5 + rnd()*11, py = 0.25 + gauss()*1.5 - (px+5)*0.02;
      pos.push(px, py, -1.2 + gauss()*0.8);
      var warm2 = Math.max(0, 1-(px+5)/11);
      col.push(0.55+warm2*0.45, 0.42+warm2*0.32, 0.30+warm2*0.18);
      siz.push(0.5+rnd()*1.3);
    }
    var dustPts = makePoints(pos,col,siz,0);
    solar.add(dustPts); solarMats.push({ m:dustPts.material, base:0.5, uniform:true });
    /* الشمس: ضخمة مقصوصة عند الحافة اليسرى */
    var sunTex = texLoader.load("/assets/img/planet-sun.jpg");
    sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1.55, 40, 28),
      new THREE.MeshBasicMaterial({ map:sunTex, transparent:true, opacity:0 }));
    sunMesh.position.set(-5.15, 0.55, 0);
    solar.add(sunMesh); solarMats.push({ m:sunMesh.material, base:1 });
    [[7.5,5.2,"#FFB347",0.75,-0.4],[4.6,3.4,"#FFD98A",0.85,-0.4],[3.4,2.6,"#FFF3D0",0.55,0.7]]
    .forEach(function(h){
      var s = glowSprite(h[2], h[0], h[1], 0);
      s.position.set(-5.0, 0.55, h[4]); solar.add(s);
      solarMats.push({ m:s.material, base:h[3] });
    });
    /* إضاءة من جهة الشمس: نصف مضاء ونصف ظل كما المرجع */
    var sunLight = new THREE.PointLight("#FFE2B0", 2.6, 40);
    sunLight.position.set(-5.0, 0.7, 2.2); solar.add(sunLight);
    solar.add(new THREE.AmbientLight("#334", 0.55));
    /* ظلال طويلة ناعمة بعيداً عن الشمس */
    var shC = document.createElement("canvas"); shC.width=256; shC.height=64;
    var shX = shC.getContext("2d");
    var shG = shX.createLinearGradient(0,0,256,0);
    shG.addColorStop(0,"rgba(0,0,0,0.85)"); shG.addColorStop(1,"rgba(0,0,0,0)");
    shX.fillStyle = shG;
    shX.beginPath(); shX.ellipse(128,32,128,26,0,0,Math.PI*2); shX.fill();
    var shTex = new THREE.CanvasTexture(shC);
    PLANETS.forEach(function(p){
      var tex = texLoader.load("/assets/img/planet-" + p.file + ".jpg");
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(p.r, 36, 26),
        new THREE.MeshLambertMaterial({ map:tex, transparent:true, opacity:0 }));
      mesh.position.set(p.x, p.y, 0);
      solar.add(mesh); solarMats.push({ m:mesh.material, base:1 });
      p.mesh = mesh; planetMeshes.push(mesh);
      if (p.ring){
        var ring = new THREE.Mesh(new THREE.RingGeometry(p.r*1.35, p.r*2.25, 64),
          new THREE.MeshBasicMaterial({ color:"#D8C49A", transparent:true, opacity:0,
            side:THREE.DoubleSide, depthWrite:false }));
        ring.rotation.x = -1.18; ring.rotation.z = 0.10;
        ring.position.copy(mesh.position);
        solar.add(ring); solarMats.push({ m:ring.material, base:0.50 });
        p.ringMesh = ring;
      }
      var shadow = new THREE.Mesh(new THREE.PlaneGeometry(p.r*9, p.r*1.15),
        new THREE.MeshBasicMaterial({ map:shTex, transparent:true, opacity:0,
          depthWrite:false }));
      shadow.position.set(p.x + p.r*4.6, p.y - p.r*0.55, -0.35);
      shadow.rotation.z = -0.10;
      solar.add(shadow); solarMats.push({ m:shadow.material, base:0.72 });
    });
  })();

  /* ---------- التسميات HTML ---------- */
  function makeLabel(cls, text, color){
    var el = document.createElement("div");
    el.className = "atlas-label " + cls;
    el.textContent = text;
    if (color) el.style.color = color;
    labelBox.appendChild(el);
    return el;
  }
  var galLabels = {}, artLabels = [], mwLabels = [], planetLabels = [];
  Object.keys(GALAXIES).forEach(function(k){
    galLabels[k] = makeLabel("gal", GALAXIES[k].name, GALAXIES[k].color);
  });
  function buildArticleLabels(){
    artLabels.forEach(function(el){ el.remove(); });
    artLabels = ARTICLES.map(function(a){
      return makeLabel("art", a.short, "#F4EFE9");
    });
  }
  buildArticleLabels();
  MW_ARMS.forEach(function(arm){
    mwLabels.push({ el:makeLabel("mw", arm.name), arm:arm });
  });
  var sunLabel = makeLabel("mw sun", "أنت هنا · الشمس");
  var sagLabel = makeLabel("mw sag", "Sagittarius A*");
  var mwNote = makeLabel("mw", "مواضع الأذرع والشمس تقريبية");
  PLANETS.forEach(function(p){
    planetLabels.push({ el:makeLabel("planet", p.name), p:p });
  });
  var sunRing = document.createElement("div");
  sunRing.className = "atlas-sun-ring"; labelBox.appendChild(sunRing);

  /* زر الغوص الظاهر + زر الرجوع الهرمي + تنبيه */
  var diveBtn = document.createElement("button");
  diveBtn.type = "button"; diveBtn.className = "atlas-dive-hint";
  diveBtn.textContent = "اغوص إلى المجموعة الشمسية ☀";
  diveBtn.style.display = "none";
  diveBtn.style.left = "50%"; diveBtn.style.transform = "translateX(-50%)";
  diveBtn.style.bottom = "calc(238px + env(safe-area-inset-bottom,0px))";
  stage.appendChild(diveBtn);
  var backBtn = document.getElementById("solarBack");
  backBtn.style.top = "172px";
  var toast = document.createElement("div");
  toast.className = "atlas-toast"; stage.appendChild(toast);
  var toastTimer = 0;
  function showToast(msg){
    toast.textContent = msg; toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove("on"); }, 3200);
  }
  function haptic(){ if (navigator.vibrate) try{ navigator.vibrate(12); }catch(e){} }

  /* ---------- الحالة والحركة ---------- */
  var level = "universe"; /* universe | galaxy | article | milkyway | solar */
  var focused = null, selected = -1, filter = "all";
  var yaw = 0, pitch = 0.06, yawT = 0, pitchT = 0.06;
  var view = { x:0, y:0, s:1 }, viewT = { x:0, y:0, s:1 };
  var solarMix = 0, solarMixT = 0, solarZoom = 1, solarZoomT = 1;
  var introT = reduced ? 1 : 0;
  var lastInteract = performance.now();
  var galaxyScreen = {}, projected = [], sunMarker = { x:0, y:0 }, planetScreen = [];

  function setVis(focusKey){
    Object.keys(GALAXIES).forEach(function(k){
      galVisT[k] = (!focusKey || k === focusKey) ? 1 : 0;
    });
  }
  function flyTo(x, y, s){ viewT.x = x; viewT.y = y; viewT.s = s; }
  function syncChips(){
    stage.querySelectorAll(".chip").forEach(function(c){
      c.setAttribute("aria-pressed",
        c.getAttribute("data-galaxy") === filter ? "true" : "false");
    });
  }
  function updateBackBtn(){
    if (level === "universe"){ backBtn.hidden = true; return; }
    backBtn.hidden = false;
    backBtn.textContent =
      level === "solar" ? "رجوع إلى درب التبانة ↩" :
      level === "article" ? "رجوع إلى " + GALAXIES[focused].name + " ↩" :
      "رجوع إلى الكون ↩";
  }
  function savePos(){
    try{ localStorage.setItem("monadAtlasPos", JSON.stringify(
      { level:level, galaxy:focused, yaw:yawT, pitch:pitchT })); }catch(e){}
  }
  function goUniverse(){
    level = "universe"; focused = null; selected = -1; filter = "all";
    solarMixT = 0; setVis(null); flyTo(0, 0, 1);
    card.classList.remove("open"); stage.classList.remove("solar");
    diveBtn.style.display = "none";
    syncChips(); updateBackBtn(); savePos();
  }
  function focusGalaxy(key){
    focused = key; selected = -1; filter = key;
    level = key === "milkyway" ? "milkyway" : "galaxy";
    solarMixT = 0; stage.classList.remove("solar");
    setVis(key);
    var c = GALAXIES[key].center;
    flyTo(-c[0], -c[1], key === "milkyway" ? 4.3 : 2.15);
    card.classList.remove("open");
    diveBtn.style.display = key === "milkyway" ? "block" : "none";
    syncChips(); updateBackBtn(); savePos(); haptic();
  }
  function diveSolar(){
    if (level !== "milkyway") focusGalaxy("milkyway");
    level = "solar"; solarMixT = 1; solarZoomT = 1;
    stage.classList.add("solar");
    diveBtn.style.display = "none";
    card.classList.remove("open");
    updateBackBtn(); savePos(); haptic();
  }
  function goUp(){
    if (level === "solar"){ focusGalaxy("milkyway"); return; }
    if (level === "article"){ select(-1); return; }
    if (level === "galaxy" || level === "milkyway") goUniverse();
  }
  backBtn.addEventListener("click", goUp);
  diveBtn.addEventListener("click", diveSolar);

  /* ---------- بطاقة المقال الزجاجية ---------- */
  var card = document.getElementById("card");
  function select(id){
    if (id === -1){
      selected = -1; card.classList.remove("open");
      if (level === "article" && focused){
        level = focused === "milkyway" ? "milkyway" : "galaxy";
        var c = GALAXIES[focused].center;
        flyTo(-c[0], -c[1], 2.15);
      }
      updateBackBtn(); savePos(); return;
    }
    var a = ARTICLES[id], g = GALAXIES[a.galaxy];
    if (focused !== a.galaxy) focusGalaxy(a.galaxy);
    selected = id; level = "article";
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
      if (idx !== -1 && R.playTrack) R.playTrack(idx); else if (R.toggle) R.toggle();
      showToast("♪ " + a.song);
    });
    updateBackBtn(); savePos(); haptic();
  }

  /* ---------- بحث ورقائق وقائمة ---------- */
  function norm(s){
    return String(s||"").replace(/[ً-ٰٟ]/g,"").replace(/\s+/g," ").trim().toLowerCase();
  }
  function matches(a){
    var q = norm(input.value); if (!q) return false;
    return norm(a.title+" "+a.short+" "+a.topic+" "+a.song+" "+(a.author||"")).indexOf(q) !== -1;
  }
  stage.querySelectorAll(".chip").forEach(function(chip){
    chip.addEventListener("click", function(){
      var v = chip.getAttribute("data-galaxy");
      if (v === "all") goUniverse(); else focusGalaxy(v);
    });
  });
  var input = document.getElementById("q");
  var results = document.getElementById("results");
  input.addEventListener("input", function(){
    if (!norm(input.value)){ results.classList.remove("open"); results.innerHTML=""; return; }
    var found = ARTICLES.map(function(a,i){ return {a:a,i:i}; })
      .filter(function(o){ return matches(o.a); });
    results.innerHTML = found.length
      ? found.map(function(o){
          var g = GALAXIES[o.a.galaxy];
          return '<button type="button" role="option" data-id="' + o.i + '">' +
            '<span class="dot" style="background:' + g.color + '"></span>' + esc(o.a.title) +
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
  var listPanel = document.getElementById("listPanel");
  function buildList(){
    var html = "";
    Object.keys(GALAXIES).forEach(function(k){
      var arts = ARTICLES.map(function(a,i){ return {a:a,i:i}; })
        .filter(function(o){ return o.a.galaxy === k; });
      if (!arts.length) return;
      html += '<h3><span class="dot" style="background:' + GALAXIES[k].color + '"></span>' +
        esc(GALAXIES[k].name) + '</h3>' + arts.map(function(o){
          return '<button type="button" class="item" data-id="' + o.i + '">' +
            esc(o.a.title) + '<small>' + esc(fmtDate(o.a.date)) + '</small></button>';
        }).join("");
    });
    document.getElementById("listBody").innerHTML = html;
    listPanel.querySelectorAll("[data-id]").forEach(function(btn){
      btn.addEventListener("click", function(){
        listPanel.classList.remove("open");
        select(parseInt(btn.getAttribute("data-id"),10));
      });
    });
  }
  buildList();
  document.getElementById("listBtn").addEventListener("click", function(){
    listPanel.classList.toggle("open");
  });
  document.getElementById("listClose").addEventListener("click", function(){
    listPanel.classList.remove("open");
  });
  document.getElementById("resetBtn").addEventListener("click", goUniverse);

  /* ---------- اللمس: سحب للتدوير، قرص للتقريب، نقر للاختيار ---------- */
  var pointers = new Map(), dragDist = 0, pinchD = 0, downAt = 0;
  canvas.addEventListener("pointerdown", function(e){
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
    dragDist = 0; downAt = performance.now();
    lastInteract = performance.now();
  });
  canvas.addEventListener("pointermove", function(e){
    if (!pointers.has(e.pointerId)) return;
    var prev = pointers.get(e.pointerId);
    var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
    lastInteract = performance.now();
    if (pointers.size === 2){
      var pts = Array.from(pointers.values());
      var d = Math.hypot(pts[0].x-pts[1].x, pts[0].y-pts[1].y);
      if (pinchD > 0){
        var f = d / pinchD;
        if (level === "solar") solarZoomT = Math.max(0.7, Math.min(2.2, solarZoomT*f));
        else viewT.s = Math.max(0.55, Math.min(3.4, viewT.s*f));
      }
      pinchD = d; dragDist += 10; return;
    }
    dragDist += Math.abs(dx) + Math.abs(dy);
    if (level === "solar"){
      solar.rotation.y = Math.max(-0.35, Math.min(0.35, solar.rotation.y + dx*0.0016));
      solar.rotation.x = Math.max(-0.22, Math.min(0.22, solar.rotation.x + dy*0.0012));
    } else {
      yawT += dx * 0.005;
      pitchT = Math.max(-0.85, Math.min(0.85, pitchT + dy*0.004));
    }
  });
  function endPointer(e){
    var wasTap = pointers.size === 1 && dragDist < 9 &&
                 performance.now() - downAt < 450;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchD = 0;
    if (!wasTap) return;
    var rect = canvas.getBoundingClientRect();
    tap(e.clientX - rect.left, e.clientY - rect.top);
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", function(e){
    pointers.delete(e.pointerId); pinchD = 0;
  });
  var wheelOut = 0;
  canvas.addEventListener("wheel", function(e){
    e.preventDefault(); lastInteract = performance.now();
    var f = e.deltaY < 0 ? 1.09 : 0.92;
    if (level === "solar"){ solarZoomT = Math.max(0.7, Math.min(2.2, solarZoomT*f)); return; }
    if (e.deltaY > 0 && viewT.s <= 0.62 && level !== "universe"){
      if (++wheelOut >= 5){ wheelOut = 0; goUp(); return; }
    } else wheelOut = 0;
    viewT.s = Math.max(0.55, Math.min(3.4, viewT.s*f));
  }, { passive:false });

  function tap(x, y){
    if (level === "solar"){
      var best = null, bd = 56;
      planetScreen.forEach(function(q){
        var d = Math.hypot(q.x-x, q.y-y);
        if (d < bd){ bd = d; best = q.p; }
      });
      if (best){
        document.getElementById("planetName").hidden = false;
        document.getElementById("planetName").textContent = best.name;
        showToast(best.name); haptic();
      }
      return;
    }
    if (level === "milkyway"){
      if (Math.hypot(sunMarker.x-x, sunMarker.y-y) < 60){ diveSolar(); return; }
      return;
    }
    if (level === "galaxy" || level === "article"){
      var bid = -1, bdist = 52; /* منطقة لمس سخية */
      projected.forEach(function(q){
        if (ARTICLES[q.id].galaxy !== focused) return;
        var d = Math.hypot(q.x-x, q.y-y);
        if (d < bdist){ bdist = d; bid = q.id; }
      });
      if (bid !== -1) select(bid);
      return;
    }
    /* الكون: ضغط مجرة يفتحها أولاً ولو وقع على نجمة */
    var gk = null, gd = 1e9;
    Object.keys(galaxyScreen).forEach(function(k){
      var q = galaxyScreen[k];
      var d = Math.hypot(q.x-x, q.y-y);
      if (d < Math.max(64, q.radPx) && d < gd){ gd = d; gk = k; }
    });
    if (gk){ focusGalaxy(gk); return; }
    var coreQ = galaxyScreen._core;
    if (coreQ && Math.hypot(coreQ.x-x, coreQ.y-y) < 70){
      var galCount = Object.keys(GALAXIES).filter(function(k){ return k!=="milkyway"; }).length;
      showToast(ARTICLES.length + " نصاً في " + galCount + " مجرات حول قلب موناد، ودرب التبانة بعيدةً هناك");
      haptic();
    }
  }

  /* ---------- بيانات حية من /api/state ---------- */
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
    futureCount++;
    var key = "future" + futureCount;
    var pal = FUTURE_PALETTE[(futureCount-1) % FUTURE_PALETTE.length];
    var ang = futureCount * 2.39996, rad = 3.7 + futureCount*0.45;
    GALAXIES[key] = { name:name, color:pal.color, accent:pal.accent,
      center:[Math.cos(ang)*rad, Math.sin(ang)*rad*0.72, -0.7-futureCount*0.25],
      incl:0.52, pa:ang*0.3, scale:1, arms:2 };
    GALAXY_BY_NAME[name] = key;
    buildGalaxy(key);
    galLabels[key] = makeLabel("gal", name, pal.color);
    var chip = document.createElement("button");
    chip.className = "chip"; chip.setAttribute("data-galaxy", key);
    chip.setAttribute("aria-pressed", "false");
    chip.innerHTML = '<span class="dot" style="background:' + pal.color + '"></span>' +
      esc(name.replace(/^مجرة\s+/, ""));
    chip.addEventListener("click", function(){ focusGalaxy(key); });
    var bar = stage.querySelector(".bar");
    bar.insertBefore(chip, document.getElementById("listBtn"));
    return key;
  }
  function ingestLive(st){
    if (!st || !Array.isArray(st.articles)) return;
    var live = st.articles.filter(function(a){
      return a && a.slug && a.title && a.slug !== "syria" && a.title !== "قصتنا";
    });
    if (!live.length) return; /* بوابة الإطلاق: بيانات مصغّرة، تبقى الحقيقية المحلية */
    if (Array.isArray(st.galaxies)) st.galaxies.forEach(ensureGalaxy);
    var bySlug = {};
    live.forEach(function(a){ bySlug[a.slug] = a; });
    ARTICLES = ARTICLES.filter(function(a){ return !!bySlug[a.slug]; });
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
        ARTICLES.push({ title:a.title,
          short:a.title.length > 24 ? a.title.slice(0,23) + "…" : a.title,
          date:String(a.date || "2024-01-01").slice(0,10),
          author:a.author || null, galaxy:key, slug:a.slug,
          topic:a.desc || "نص من فضاء موناد", excerpt:a.excerpt || "",
          song:a.song || "Nomad — Bedouin Burger" });
      }
    });
    selected = -1; card.classList.remove("open");
    buildArticleStars(); buildArticleLabels(); buildList();
  }
  if (window.fetch && /^https?:$/.test(location.protocol)){
    fetch("/api/state", { credentials:"same-origin" })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(ingestLive).catch(function(){});
  }

  /* ---------- الإسقاط والتسميات ---------- */
  var _v = new THREE.Vector3();
  function project(obj, local){
    _v.copy(local || new THREE.Vector3());
    obj.localToWorld(_v);
    _v.project(camera);
    return { x:(_v.x*0.5+0.5)*W, y:(-_v.y*0.5+0.5)*H, behind:_v.z > 1 };
  }
  function placeLabel(el, x, y, opacity){
    if (opacity <= 0.02){ el.style.display = "none"; return; }
    el.style.display = "block";
    el.style.opacity = opacity;
    el.style.transform = "translate(-50%,-50%) translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
  }
  function updateLabels(t){
    var uni = 1 - solarMix;
    Object.keys(GALAXIES).forEach(function(k){
      var q = project(galGroups[k]);
      var radPx = 1.5 * GALAXIES[k].scale * view.s * (W<H?Math.max(0.56,(W/H)*1.42):1) * (H/13.5);
      galaxyScreen[k] = { x:q.x, y:q.y, radPx:radPx };
      var show = level === "universe" && !q.behind;
      placeLabel(galLabels[k], q.x, q.y + radPx*0.62,
                 show ? uni * galVis[k] * 0.95 : 0);
    });
    var cq = project(core);
    galaxyScreen._core = { x:cq.x, y:cq.y };
    projected = ARTICLES.map(function(a, id){
      var q = project(galGroups[a.galaxy], a._local);
      var show = (level === "galaxy" || level === "article") &&
                 focused === a.galaxy && !q.behind;
      placeLabel(artLabels[id], q.x, q.y - 20,
                 show ? uni * (selected === id ? 1 : 0.88) : 0);
      return { id:id, x:q.x, y:q.y };
    });
    var inMW = level === "milkyway";
    mwLabels.forEach(function(o){
      var local = new THREE.Vector3(
        Math.cos(o.arm.a + o.arm.r*1.95)*o.arm.r,
        Math.sin(o.arm.a + o.arm.r*1.95)*o.arm.r, 0.1);
      var q = project(galGroups.milkyway, local);
      placeLabel(o.el, q.x, q.y - 14, inMW && !q.behind ? uni*0.85 : 0);
    });
    var sq = project(galGroups.milkyway, SUN_LOCAL);
    sunMarker = { x:sq.x, y:sq.y };
    placeLabel(sunLabel, sq.x, sq.y - 26, inMW ? uni : 0);
    var sagQ = project(galGroups.milkyway, new THREE.Vector3(0,0,0.1));
    placeLabel(sagLabel, sagQ.x, sagQ.y + 24, inMW ? uni*0.9 : 0);
    placeLabel(mwNote, W/2, 226, inMW ? uni*0.75 : 0);
    if (inMW && uni > 0.05){
      var pulse = 30 + Math.sin(t*0.004)*5;
      sunRing.style.display = "block";
      sunRing.style.width = sunRing.style.height = pulse + "px";
      sunRing.style.opacity = uni;
      sunRing.style.transform = "translate(-50%,-50%) translate(" +
        sq.x.toFixed(1) + "px," + sq.y.toFixed(1) + "px)";
    } else sunRing.style.display = "none";
    planetScreen = PLANETS.map(function(p, i){
      var q = project(solar, p.mesh.position);
      var stagger = [30,78,34,-34,0,0,0,36][i] || 0;
      placeLabel(planetLabels[i].el,
                 Math.max(36, Math.min(W-36, q.x)),
                 q.y + p.r*(H/13.5)*2.2 + 16 + stagger,
                 solarMix > 0.75 && !q.behind ? (solarMix-0.75)*4*0.9 : 0);
      return { p:p, x:q.x, y:q.y };
    });
  }

  /* ---------- الحلقة: حركة زمنية لا إطارية، دقة متكيفة ---------- */
  var lastT = performance.now(), fpsAcc = 0, fpsN = 0, fpsCheck = performance.now();
  function ease(cur, target, dt, rate){
    return cur + (target - cur) * (1 - Math.exp(-dt*rate));
  }
  function frame(now){
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - lastT)/1000); lastT = now;
    var t = now;
    /* تكيف الدقة إن هبطت الإطارات */
    fpsAcc += dt; fpsN++;
    if (now - fpsCheck > 2500){
      var avg = fpsAcc / Math.max(1, fpsN);
      if (avg > 0.028 && DPR > 1){
        DPR = Math.max(1, DPR - 0.5);
        renderer.setPixelRatio(DPR); resize();
      }
      fpsAcc = 0; fpsN = 0; fpsCheck = now;
    }
    if (introT < 1) introT = Math.min(1, introT + dt/2.6);
    var introEase = 1 - Math.pow(1-introT, 3);
    /* انجراف خامل خفيف */
    if (!reduced && now - lastInteract > 6000 && level === "universe")
      yawT += dt * 0.014;
    yaw = ease(yaw, yawT, dt, 5); pitch = ease(pitch, pitchT, dt, 5);
    view.x = ease(view.x, viewT.x, dt, 2.6);
    view.y = ease(view.y, viewT.y, dt, 2.6);
    view.s = ease(view.s, viewT.s, dt, 2.6);
    solarMix = ease(solarMix, solarMixT, dt, 1.15);
    if (Math.abs(solarMix - solarMixT) < 0.001) solarMix = solarMixT;
    solarZoom = ease(solarZoom, solarZoomT, dt, 4);

    var uni = 1 - solarMix;
    universe.visible = uni > 0.01;
    solar.visible = solarMix > 0.01; /* الكواكب لا تظهر بمرحلة المجرة */
    scene.background.copy(BG_GAL).lerp(BG_SOL, solarMix);
    bgStars.material.uniforms.uOpacity.value = 0.42 + uni*0.28;

    universe.rotation.y = yaw; universe.rotation.x = pitch;
    var fit = W < H ? Math.max(0.56, (W/H)*1.42) : 1;
    var s = view.s * fit * (0.72 + 0.28*introEase) * (1 + solarMix*1.6);
    universe.scale.setScalar(s);
    universe.position.set(view.x*s, view.y*s - 0.1, 0);
    Object.keys(GALAXIES).forEach(function(k){
      galVis[k] = ease(galVis[k], galVisT[k], dt, 3.2);
      var o = galVis[k] * uni;
      galGroups[k].visible = o > 0.01;
      galMats[k][0].uniforms.uOpacity.value = 0.55*o;
      galMats[k][1].opacity = 0.16*o;
      galMats[k][2].opacity = 0.34*o;
      if (!reduced) galGroups[k].userData.spin.rotation.z +=
        dt * (GALAXIES[k].distant ? 0.008 : 0.014);
    });
    artSprites.forEach(function(sp, id){
      if (!sp) return;
      var a = ARTICLES[id];
      sp.material.opacity = 0.95 * galVis[a.galaxy] * uni *
        ((level === "galaxy" || level === "article") && focused === a.galaxy ? 1 : 0.75);
    });
    sunMarkerSprite.material.opacity = galVis.milkyway * uni;
    var coreO = uni * (level === "universe" ? 1 : 0.0);
    core.visible = coreO > 0.01;
    coreMats.forEach(function(m, i){
      if (m.uniforms) m.uniforms.uOpacity.value = 0.68*coreO;
      else if (i === 0) m.opacity = 0.40*coreO;
      else if (i === 1) m.opacity = 0.36*coreO;
      else if (i === 3) m.opacity = 0.95*coreO;
      else if (i === 4) m.opacity = 0.35*coreO;
      else m.opacity = coreO;
    });
    if (!reduced && core.userData.disc)
      core.userData.disc.rotation.z -= dt*0.05;
    nebulae.forEach(function(n){
      n.material.opacity = n.userData.baseOpacity * uni;
    });

    /* المجموعة: تظهر متناسبة مع الغوص، الشمس تولد من علامتها بصرياً بالتدرج */
    solar.scale.setScalar(solarZoom * (W < H ? 0.64 : 1) * (0.82 + 0.18*solarMix));
    solar.position.y = -0.15; solar.position.x = W < H ? 0.18 : 0;
    solarMats.forEach(function(o){
      var v = o.base * solarMix;
      if (o.uniform) o.m.uniforms.uOpacity.value = v;
      else o.m.opacity = v;
    });
    if (!reduced){
      planetMeshes.forEach(function(m, i){ m.rotation.y += dt*(0.05+i*0.012); });
      if (sunMesh) sunMesh.rotation.y += dt*0.008;
    }
    renderer.render(scene, camera);
    updateLabels(t);
  }
  updateBackBtn(); syncChips();
  requestAnimationFrame(frame);

  /* خطافات فحص محلي فقط */
  window.__atlasGo = {
    galaxy:function(k){ focusGalaxy(k); },
    select:function(id){ select(id); },
    solar:function(on){ if (on === false) goUp(); else diveSolar(); },
    up:function(){ goUp(); },
    universe:function(){ goUniverse(); }
  };
  window.__atlasState = function(){
    return { articles:ARTICLES.length, selected:selected, level:level,
      focused:focused, solarMix:solarMix, yaw:yaw, pitch:pitch,
      three:THREE.REVISION, galaxyScreen:galaxyScreen,
      projected:projected, sunMarker:sunMarker, planetScreen:planetScreen };
  };
})();
