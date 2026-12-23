/* أطلس موناد — إعادة بناء كاملة بمشهد Three.js واحد (2026-12-23)
   مشهد واحد من أول إطار لآخره: لا طبقة Canvas تحته، لا نجوم ثابتة،
   لا خطوط طولية. السلاسة أولاً: جسيمات مجمعة خفيفة، دقة بكسل متكيفة،
   رسم عند الحاجة وسقف 30 إطاراً عند الدوران الخامل. */
(function(){
"use strict";
var stage=document.getElementById("atlasStage");
if(!stage||typeof THREE==="undefined")return;
var canvas=document.getElementById("atlasGL");
var labelBox=document.getElementById("atlasLabels");
var hud=document.getElementById("atlasHud");
var hudDist=hud.querySelector(".hud-dist"),hudPhase=hud.querySelector(".hud-phase");
var backBtn=document.getElementById("atlasBack");
var card=document.getElementById("atlasCard");
var planetCard=document.getElementById("atlasPlanetCard");
var compassBtn=document.getElementById("atlasCompass");
var viewBtn=document.getElementById("atlasView");
var whisperEl=document.getElementById("atlasWhisper");
var questionEl=document.getElementById("atlasDailyQ");

var GALAXIES={
    majd:    { name:"مجرة مجد",      color:"#FF8A70", accent:"#FF5E8A", label:"#FFB59F",
               center:[-4.35, 2.45,-0.20], incl:0.36, pa:-0.35 },
    monad:   { name:"مجرة موناد",    color:"#B49CFF", accent:"#6FA8FF", label:"#D6C6FF",
               center:[ 4.35, 2.35,-0.55], incl:0.44, pa: 0.50 },
    shardat: { name:"مجرة الشاردات", color:"#5ED6B5", accent:"#4FD8E8", label:"#97ECD2",
               center:[ 0.00,-3.35, 0.35], incl:0.32, pa: 0.15 }
  };
var ARTICLES=[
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
var EXCERPTS={"ماذا-تفعل-6-سنوات": "ست سنوات فقط، وكلمة \"فقط\" قد تُظهر مآلة حجم السنوات حين تكون أقل من عمر الحزن نفسه... ست سنواتٍ مرّتْ منذ أن قررتُ مغادرة عالم…", "مونولوج-داخلي-وقعدة-على-شط-الفرات-بالمريخ": "دائماً أجلس وأتأمل الأشياء، الأشياء البسيطة وحدها. أجلس وأتأملها ثم تصعقني. قبل نصف ساعة تقريباً كنت أشاهد الأخبار على تلفزيون…", "تعلمت-السريانية-لأنها-لغة-سوريا-القديمة": "صباح الخير.. ب 2022 دخلت دورة اونلاين لاتعلم اللغة السريانية، من مبدأ انها لغة سوريا القديمة، وهي لهجة آرامية طلعت من الرها شرق…", "الرسالة-الأخيرة-من-عزيزي-ديفو": "عزيزي وحبيبي ديڤو لقد قرأت رسالتك الأخيرة عدة مرات، إستمعتها عدةٍ أخرى، شعرت بشعورك وأدرك منظورك للحياة جيداً، لطالما رأيت شيئاً…", "كُسّمْ-الآخر": "لو كانوا آلهة ملائكة بوجوه باردة شيطانين بقرون غير مكتملة بشرا بقيافة السكاكين حيوانات ضمن قطيع مشغول بملء معدة الراعي لو كانوا اي…", "ثُريّا-الأفكار": "*قبل البداية ، آمل أن تقوم بتشغيل الأغنية أثناء قراءة النص ^^* مقدمة : أنا لست كاتباً ، ولا أحاول أن أكون كذلك ولست «مُبدعاً» بما…", "تفاصيل": "شغّل الغنيّة قبل تقرأ ^^ ضوّي غير مبهر، فلجأت للكتابة بالنهاية كلنا محتاجين قبول، حوّلي المدينة ع غابة. بصيبك بالكآبة إذا بعيّن..…", "هَارِب-مِنْ-القَدَر": "غَفَا القَدَرُ لِلَحَظَاتٍ وغَيَّرَ مَصِيرَهُ لِسَنَوَاتٍ. مُسْتَقْبَلُهُ بَاتَ حَاضِرَهُ، وَلَكِنْ مَاضِيهِ لَا يَزَالُ…", "جثة-معَ-ورودٍ": "جالَ الموتُ في الأرجاءِ وأخذِ ما كتبَ لهُ منْ الأسماءِ في زيارةٍ أبديةٍ للسماءِ لجانبِ الربِ لحقيقةِ الخلقِ الحفلةِ الأخيرةِ في…", "موسيقى-الثُّوّار": "قِلاعُ رَبِّنا تَنهار لا نَسمَع إِلّا موسيقى الثُّوّار إنْهِيارٌ بِلا دَمار لا أَلَمَ لِلْجُرُوحِ وَلا آثار ضاعَتِ الجِنانُ…", "إسْرِقْ-مِنَ-اللهِ-قَدَرَك": "لا تَفَاوُضَ في الأَقدار وَلا تَدْعُ السَّماءَ طَلَبًا لِلأَمْطار إسْرِقْ مِنَ اللهِ قَدَرَك لِتُبْقِيَ في الزمانِ أَثَرَك لا…"};
var SONG_YT={"ماذا-تفعل-6-سنوات": "Xl1sFfeYTFg", "مونولوج-داخلي-وقعدة-على-شط-الفرات-بالمريخ": "A-Gpzeo0IbE", "تعلمت-السريانية-لأنها-لغة-سوريا-القديمة": "eRn7aluRPoE", "الرسالة-الأخيرة-من-عزيزي-ديفو": "0af1ZgdEzbM", "كُسّمْ-الآخر": "A-Gpzeo0IbE", "ثُريّا-الأفكار": "eRn7aluRPoE", "تفاصيل": "0af1ZgdEzbM", "هَارِب-مِنْ-القَدَر": "A-Gpzeo0IbE", "جثة-معَ-ورودٍ": "eRn7aluRPoE", "موسيقى-الثُّوّار": "Xl1sFfeYTFg", "إسْرِقْ-مِنَ-اللهِ-قَدَرَك": "A-Gpzeo0IbE"};
var DAILY_QUESTIONS=[
    { q:"ماذا تفعل ست سنواتٍ بكاتبٍ؟", slug:"ماذا-تفعل-6-سنوات", title:"ماذا تفعل 6 سنوات؟" },
    { q:"لكن ماذا لو تأخرنا بضعة ملايين أو مليارات من السنين؟",
      slug:"مونولوج-داخلي-وقعدة-على-شط-الفرات-بالمريخ",
      title:"مونولوج داخلي وقعدة على شط الفرات بالمريخ" },
    { q:"ما نحن؟", slug:"ثُريّا-الأفكار", title:"ثُريّا الأفكار" },
    { q:"لماذا لا تتوقف خيول بوسيدون عن ركلي؟",
      slug:"الرسالة-الأخيرة-من-عزيزي-ديفو", title:"الرسالة الأخيرة من عزيزي ديفو" },
    { q:"أي نظريات كانت ستنشأ حينها؟",
      slug:"مونولوج-داخلي-وقعدة-على-شط-الفرات-بالمريخ",
      title:"مونولوج داخلي وقعدة على شط الفرات بالمريخ" },
    { q:"ما حياتنا؟", slug:"ثُريّا-الأفكار", title:"ثُريّا الأفكار" },
    { q:"هل تغيّرتُ؟", slug:"ماذا-تفعل-6-سنوات", title:"ماذا تفعل 6 سنوات؟" }
  ];
var MONTHS=["كانون الثاني","شباط","آذار","نيسان","أيار","حزيران","تموز","آب","أيلول","تشرين الأول","تشرين الثاني","كانون الأول"];
function fmtDate(iso){var p=iso.split("-");return parseInt(p[2],10)+" "+MONTHS[parseInt(p[1],10)-1]+" "+p[0];}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
var seed=7;function rnd(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
function gauss(){return(rnd()+rnd()+rnd()-1.5)/1.5;}

/* ---------- المحرك ---------- */
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,powerPreference:"high-performance"});
var DPR=Math.min(window.devicePixelRatio||1,1.75);
renderer.setPixelRatio(DPR);
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;
if("outputEncoding" in renderer)renderer.outputEncoding=THREE.sRGBEncoding;
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x02030a);
var camera=new THREE.PerspectiveCamera(58,1,0.1,3000);
camera.position.set(0,19,66);
var target=new THREE.Vector3(0,0,0);
scene.add(new THREE.AmbientLight(0xffffff,0.16));

function resize(){
  var w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;
  var sc=(h*DPR)/(2*Math.tan(camera.fov*Math.PI/360));
  pointMats.forEach(function(m){m.uniforms.uScale.value=sc;});
}
addEventListener("resize",resize);

/* خامة نقطة دائرية ناعمة */
function dotTexture(){
  var c=document.createElement("canvas");c.width=c.height=64;
  var x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(0.35,"rgba(255,255,255,.85)");
  g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
}
var DOT=dotTexture();
function pointsMaterial(size,opacity){
  return new THREE.PointsMaterial({size:size,map:DOT,transparent:true,opacity:opacity==null?0.95:opacity,
    vertexColors:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
}
/* ---------- نقاط بشيدر واحد: حجم/سطوع/وميض لكل نجمة، توهج بالرسم لا معالجة لاحقة ---------- */
var pointMats=[];
function shaderPointsMaterial(dust){
  var m=new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0},uScale:{value:800},uDof:{value:0},uFocus:{value:60}},
    transparent:true,depthWrite:false,
    blending:dust?THREE.NormalBlending:THREE.AdditiveBlending,
    vertexShader:[
      "attribute float aSize;attribute float aAlpha;attribute float aPhase;",
      "varying vec3 vColor;varying float vAlpha;",
      "uniform float uTime;uniform float uScale;uniform float uDof;uniform float uFocus;",
      "void main(){vColor=color;",
      " float tw=0.84+0.16*sin(uTime*(0.5+fract(aPhase)*1.6)+aPhase*23.0);",
      " vAlpha=aAlpha*tw;",
      " vec4 mv=modelViewMatrix*vec4(position,1.0);",
      " float blur=uDof*clamp(abs(-mv.z-uFocus)/max(20.0,uFocus),0.0,1.6);",
      " vAlpha*=1.0-blur*0.45;",
      " gl_PointSize=clamp(aSize*(1.0+blur*1.8)*uScale/max(1.0,-mv.z),0.7,90.0);",
      " gl_Position=projectionMatrix*mv;}"
    ].join("\n"),
    fragmentShader:[
      "varying vec3 vColor;varying float vAlpha;",
      "void main(){float d=length(gl_PointCoord-vec2(0.5))*2.0;",
      " if(d>1.0)discard;",
      dust?" float a=pow(max(0.0,1.0-d),1.6)*vAlpha;"
          :" float core=smoothstep(1.0,0.0,d);float a=(core*core*0.95+pow(max(0.0,1.0-d),2.4)*0.4)*vAlpha;",
      " if(a<0.004)discard;",
      " gl_FragColor=vec4(vColor,a);}"
    ].join("\n"),
    vertexColors:true
  });
  pointMats.push(m);
  return m;
}
function makePoints(n,fill,dust,order){
  var pos=new Float32Array(n*3),col=new Float32Array(n*3),
      size=new Float32Array(n),alpha=new Float32Array(n),phase=new Float32Array(n);
  var c=new THREE.Color();
  for(var i=0;i<n;i++){
    var r=fill(i,c);
    pos[i*3]=r[0];pos[i*3+1]=r[1];pos[i*3+2]=r[2];
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
    size[i]=r[3];alpha[i]=r[4];phase[i]=rnd()*10;
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("color",new THREE.BufferAttribute(col,3));
  geo.setAttribute("aSize",new THREE.BufferAttribute(size,1));
  geo.setAttribute("aAlpha",new THREE.BufferAttribute(alpha,1));
  geo.setAttribute("aPhase",new THREE.BufferAttribute(phase,1));
  var pts=new THREE.Points(geo,shaderPointsMaterial(dust));
  pts.renderOrder=order||1;pts.frustumCulled=false;
  return pts;
}

/* سماء عميقة: تدرج وسدم بعيدة داخل المشهد تتحرك ببارالاكسها، لا سواد مسطح */
var skyDome=new THREE.Mesh(new THREE.SphereGeometry(1500,24,16),
  new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    vertexShader:"varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:[
      "varying vec3 vDir;",
      "void main(){float h=vDir.y*0.5+0.5;",
      " vec3 deep=vec3(0.004,0.006,0.020);",
      " vec3 mid=vec3(0.016,0.030,0.075);",
      " vec3 violet=vec3(0.045,0.020,0.075);",
      " vec3 c=mix(deep,mid,pow(h,1.6));",
      " float neb=pow(max(0.0,sin(vDir.x*3.1+vDir.y*5.3)*sin(vDir.z*2.7-vDir.y*4.1)),3.0);",
      " c+=violet*neb*0.55;",
      " float neb2=pow(max(0.0,sin(vDir.z*4.3+1.7)*sin(vDir.x*2.2-vDir.y*3.6)),4.0);",
      " c+=vec3(0.010,0.045,0.055)*neb2*0.5;",
      " gl_FragColor=vec4(c,1.0);}"
    ].join("\n")}));
skyDome.renderOrder=-10;skyDome.frustumCulled=false;scene.add(skyDome);
/* سدم خافتة ملونة في حجم العالم على طول الكون ومسار الغوص */
(function nebulae(){
  var cols=[0x2a4a8f,0x4a2a7f,0x175f6b,0x8f4a3a,0x2a6b8f,0x5f2a6b];
  for(var i=0;i<18;i++){
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,
      color:cols[i%cols.length],transparent:true,opacity:0.022+rnd()*0.03,
      depthWrite:false,blending:THREE.AdditiveBlending}));
    if(i<9)sp.position.set(gauss()*150,gauss()*90,gauss()*130-30);
    else sp.position.set(gauss()*130,gauss()*80,30-rnd()*720);
    var sc=70+rnd()*120;sp.scale.set(sc,sc*0.62,1);sp.renderOrder=-5;
    scene.add(sp);
  }
})();

/* مجرة سينمائية بمولّد واحد لكل المجرات ودرب التبانة:
   قلب دافئ، أذرع رئيسية وفرعية، ممرات غبار داكنة، مناطق تشكّل نجوم، هالة */
function galaxyPoints(count,radius,colCore,colArm,colEdge,arms){
  var grp=new THREE.Group();
  var cCore=new THREE.Color(colCore),cArm=new THREE.Color(colArm),
      cEdge=new THREE.Color(colEdge),tmp=new THREE.Color(),
      young=new THREE.Color("#BFD4FF"),pink=new THREE.Color("#FF8FB4"),
      warm=new THREE.Color("#FFD9A8");
  function armPos(t,scatter,angleOff){
    var arm=Math.floor(rnd()*arms)/arms*Math.PI*2;
    var spur=rnd()<0.32?0.30+t*0.55:0; /* ذراع فرعية تنشق عن الرئيسية */
    var ang=arm+spur+t*3.5+(angleOff||0)+gauss()*scatter;
    var r=Math.max(0.02,t)*radius;
    return [Math.cos(ang)*r,gauss()*radius*0.045*(1-t*0.5),Math.sin(ang)*r,ang];
  }
  /* توهج تحتاني ناعم يرسم جسم الأذرع */
  grp.add(makePoints(Math.round(count*0.14),function(i,c){
    var t=Math.pow(rnd(),0.6),p=armPos(t,0.34);
    c.copy(cArm).lerp(cEdge,t*0.8);
    return [p[0],p[1]*1.6,p[2],radius*(0.10+rnd()*0.14),0.032*(1-t*0.6)];
  },false,0));
  /* القلب الدافئ المتدرج */
  grp.add(makePoints(Math.round(count*0.17),function(i,c){
    var r=Math.abs(gauss())*radius*0.17,a=rnd()*Math.PI*2;
    c.copy(warm).lerp(cCore,rnd()*0.7);
    var b=0.45+rnd()*0.45;c.multiplyScalar(b);
    return [Math.cos(a)*r,gauss()*radius*0.055,Math.sin(a)*r,
      radius*(0.010+rnd()*0.016),0.32+rnd()*0.4];
  },false,1));
  /* نجوم القرص والأذرع بتفاوت حجم وسطوع ولون */
  grp.add(makePoints(Math.round(count*0.58),function(i,c){
    var t=Math.pow(rnd(),0.58),p=armPos(t,0.16+0.22*t);
    c.copy(cCore).lerp(cArm,Math.min(1,t*1.7)).lerp(cEdge,Math.max(0,t-0.5)*1.5);
    if(rnd()<0.16)c.lerp(young,0.45); /* نجوم فتية زرقاء بالأذرع */
    if(rnd()<0.08)c.lerp(warm,0.6);
    var giant=rnd()<0.02,b=(giant?1.15:0.34)+rnd()*0.5;
    c.multiplyScalar(b);
    return [p[0],p[1],p[2],
      radius*(giant?0.028+rnd()*0.024:0.008+rnd()*0.013),
      (0.26+rnd()*0.5)*Math.pow(1-t,0.45)];
  },false,1));
  /* مناطق تشكّل النجوم الوردية والزرقاء على الأذرع */
  grp.add(makePoints(Math.round(count*0.04),function(i,c){
    var t=0.22+rnd()*0.74,p=armPos(t,0.07);
    c.copy(rnd()<0.45?pink:young).multiplyScalar(0.55+rnd()*0.4);
    return [p[0],p[1],p[2],radius*(0.024+rnd()*0.04),0.16+rnd()*0.2];
  },false,2));
  /* ممرات الغبار الداكنة على الحافة الداخلية للأذرع */
  grp.add(makePoints(Math.round(count*0.15),function(i,c){
    var t=0.12+Math.pow(rnd(),0.8)*0.85,p=armPos(t,0.05,-0.20);
    c.setRGB(0.015,0.010,0.008);
    return [p[0],p[1]+radius*0.012,p[2],radius*(0.035+rnd()*0.06),0.30*(1-t*0.45)];
  },true,3));
  /* هالة خافتة كروية */
  grp.add(makePoints(Math.round(count*0.05),function(i,c){
    var r=radius*(0.35+rnd()*0.85),a=rnd()*Math.PI*2,y=gauss()*0.75;
    c.copy(cArm).lerp(warm,0.4);
    return [Math.cos(a)*r,y*r*0.55,Math.sin(a)*r,
      radius*(0.012+rnd()*0.02),0.10+rnd()*0.16];
  },false,0));
  return grp;
}

/* نجوم الكون: كثافة مدروسة وتفاوت لون وحجم ووميض،
   موزعة في حجم المشهد وعلى طول مسار الغوص فتتحرك كلها ببارالاكس عمقها */
(function starfield(){
  var palette=["#DCE8FF","#FFF3E0","#BFD4FF","#FFE0C2","#F4EFE9","#FFC9B0"];
  var pts=makePoints(2400,function(i,c){
    var x,y,z;
    if(rnd()<0.55){x=gauss()*95;y=gauss()*62;z=45-rnd()*780;}
    else{x=gauss()*115;y=gauss()*72;z=gauss()*85-12;}
    c.set(palette[Math.floor(rnd()*palette.length)]);
    var bright=rnd()<0.05;
    c.multiplyScalar(bright?1.35:0.55+rnd()*0.7);
    return [x,y,z,bright?0.55+rnd()*0.5:0.16+rnd()*0.34,0.3+rnd()*0.7];
  },false,0);
  scene.add(pts);
})();

/* ---------- قلب الكون: الثقب الأسود وميم الكوفي ---------- */
var centerGroup=new THREE.Group();scene.add(centerGroup);
var hole=new THREE.Mesh(new THREE.SphereGeometry(1.55,32,24),
  new THREE.MeshBasicMaterial({color:0x000000}));
centerGroup.add(hole);
var accretion=new THREE.Mesh(new THREE.RingGeometry(1.8,3.4,64),
  new THREE.MeshBasicMaterial({color:0xff9a6a,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}));
accretion.rotation.x=Math.PI/2.25;centerGroup.add(accretion);
var accretion2=new THREE.Mesh(new THREE.RingGeometry(3.4,4.6,64),
  new THREE.MeshBasicMaterial({color:0xffc98a,transparent:true,opacity:0.16,side:THREE.DoubleSide,depthWrite:false}));
accretion2.rotation.x=Math.PI/2.25;centerGroup.add(accretion2);
var centerGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:0xffb27a,
  transparent:true,opacity:0.34,depthWrite:false,blending:THREE.AdditiveBlending}));
centerGlow.scale.set(11,11,1);centerGlow.renderOrder=0;centerGroup.add(centerGlow);
var photonRing=new THREE.Mesh(new THREE.TorusGeometry(1.72,0.045,10,72),
  new THREE.MeshBasicMaterial({color:0xffd9a8,transparent:true,opacity:0.85,depthWrite:false}));
photonRing.rotation.x=Math.PI/2.25;centerGroup.add(photonRing);
function meemTexture(){
  /* مسار الشعار الرسمي نفسه من ترويسة الموقع (1080، خط 56.1) لا شبيهه */
  var c=document.createElement("canvas");c.width=c.height=1080;
  var x=c.getContext("2d");
  x.strokeStyle="#FF8A70";x.lineWidth=56.1;x.lineJoin="round";x.lineCap="butt";
  x.shadowColor="rgba(255,138,112,.85)";x.shadowBlur=34;
  x.stroke(new Path2D("M 870 210 L 210 210 L 210 870 L 721.5 870 L 721.5 391.5 L 391.5 391.5 L 391.5 688.5 L 556.5 688.5"));
  x.fillStyle="#FF8A70";x.beginPath();x.arc(556.5,540,52.8,0,7);x.fill();
  return new THREE.CanvasTexture(c);
}
var meem=new THREE.Sprite(new THREE.SpriteMaterial({map:meemTexture(),transparent:true,depthWrite:false,depthTest:true}));
meem.scale.set(2.9,2.9,1);meem.renderOrder=5;centerGroup.add(meem);
/* شرر اللوحة يبتلعه القرص */
var sparkN=140,sparkPos=new Float32Array(sparkN*3),sparkCol=new Float32Array(sparkN*3);
for(var si=0;si<sparkN;si++){
  var sa=rnd()*Math.PI*2,sr=4.5+rnd()*5;
  sparkPos[si*3]=Math.cos(sa)*sr;sparkPos[si*3+1]=gauss()*0.7;sparkPos[si*3+2]=Math.sin(sa)*sr;
  sparkCol[si*3]=1;sparkCol[si*3+1]=0.62;sparkCol[si*3+2]=0.42;
}
var sparkGeo=new THREE.BufferGeometry();
sparkGeo.setAttribute("position",new THREE.BufferAttribute(sparkPos,3));
sparkGeo.setAttribute("color",new THREE.BufferAttribute(sparkCol,3));
var sparks=new THREE.Points(sparkGeo,pointsMaterial(0.22,0.85));
centerGroup.add(sparks);

/* ---------- المجرات ومقالاتها ---------- */
var galaxyGroups={},articleStars=[],pickables=[];
var GAL_POS={majd:[-11.5,7,-1],monad:[11.5,6.5,-2],shardat:[-2,-10,1]};
Object.keys(GALAXIES).forEach(function(key){
  var g=GALAXIES[key],grp=new THREE.Group();
  grp.position.fromArray(GAL_POS[key]);
  grp.rotation.set(g.incl*0.9,g.pa,g.incl*0.4);
  grp.add(galaxyPoints(2400,6.2,"#FFF3E0",g.color,g.accent,2));
  var core=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:new THREE.Color(g.color),
    transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending}));
  core.scale.set(2.2,2.2,1);grp.add(core);
  var disc=new THREE.Mesh(new THREE.CircleGeometry(6.4,24),
    new THREE.MeshBasicMaterial({visible:false}));
  disc.userData={type:"galaxy",key:key};grp.add(disc);pickables.push(disc);
  scene.add(grp);galaxyGroups[key]=grp;
});
var perGalaxy={};
ARTICLES.forEach(function(a,i){
  var n=perGalaxy[a.galaxy]=(perGalaxy[a.galaxy]||0)+1;
  var count=ARTICLES.filter(function(x){return x.galaxy===a.galaxy;}).length;
  var ang=(n-1)/count*Math.PI*2+(a.galaxy==="majd"?0.5:a.galaxy==="monad"?1.9:0.2);
  var rad=3.4+((n*37)%3)*0.9;
  var star=new THREE.Mesh(new THREE.SphereGeometry(0.17,12,10),
    new THREE.MeshBasicMaterial({color:new THREE.Color(GALAXIES[a.galaxy].label)}));
  star.position.set(Math.cos(ang)*rad,0.25,Math.sin(ang)*rad);
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,
    color:new THREE.Color(GALAXIES[a.galaxy].color),transparent:true,opacity:0.55,
    depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.scale.set(0.72,0.72,1);star.add(glow);
  star.userData={type:"article",article:a};
  galaxyGroups[a.galaxy].add(star);articleStars.push(star);pickables.push(star);
  a._star=star;
});

/* ---------- درب التبانة: نفس أسلوب بقية المجرات ---------- */
var MW_POS=new THREE.Vector3(26,-22,-85);
var mwGroup=new THREE.Group();mwGroup.position.copy(MW_POS);
mwGroup.rotation.set(0.62,0.4,0.18);
mwGroup.add(galaxyPoints(6500,17,"#FFF3E0","#AFC4F2","#6FA8FF",3));
var mwCore=new THREE.Mesh(new THREE.SphereGeometry(1.15,24,18),
  new THREE.MeshBasicMaterial({color:0x05060c}));
mwGroup.add(mwCore);
var mwGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:0xffe2b0,
  transparent:true,opacity:0.45,depthWrite:false,blending:THREE.AdditiveBlending}));
mwGlow.scale.set(7,7,1);mwGroup.add(mwGlow);
/* علامة الشمس على ذراع الجبار */
var sunMarkerPos=new THREE.Vector3(-9.5,0.4,6.5);
var sunMarker=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:0xffd98a,
  transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending}));
sunMarker.scale.set(2.2,2.2,1);sunMarker.position.copy(sunMarkerPos);mwGroup.add(sunMarker);
var mwDisc=new THREE.Mesh(new THREE.CircleGeometry(17.5,24),
  new THREE.MeshBasicMaterial({visible:false}));
mwDisc.userData={type:"milkyway"};mwGroup.add(mwDisc);pickables.push(mwDisc);
scene.add(mwGroup);
var sunMarkerWorld=new THREE.Vector3();
mwGroup.updateMatrixWorld(true);
sunMarkerWorld.copy(sunMarkerPos).applyMatrix4(mwGroup.matrixWorld);

/* ---------- المجموعة الشمسية ---------- */
var SOLAR=new THREE.Vector3(0,0,-640);
var PLANETS=[
 {name:"عطارد",file:"mercury",r:1.5,orbit:16,ang:0.5,type:"كوكب صخري",dist:"57.9 مليون كم",year:"88 يوماً",day:"59 يوماً",fact:"أقرب الكواكب إلى الشمس وأسرعها دوراناً حولها."},
 {name:"الزهرة",file:"venus",r:2.3,orbit:24,ang:0.28,type:"كوكب صخري",dist:"108.2 مليون كم",year:"225 يوماً",day:"243 يوماً (عكسي)",fact:"أشدّ الكواكب حرارة، ويدور حول نفسه بالاتجاه المعاكس."},
 {name:"الأرض",file:"earth",r:2.4,orbit:33,ang:0.05,type:"كوكب صخري",dist:"149.6 مليون كم",year:"365.25 يوماً",day:"23.9 ساعة",fact:"البيت الوحيد المعروف للحياة، والماء السائل يغطي أغلب سطحه."},
 {name:"المريخ",file:"mars",r:1.9,orbit:43,ang:-0.18,type:"كوكب صخري",dist:"227.9 مليون كم",year:"687 يوماً",day:"24.6 ساعة",fact:"على سطحه هضبة سوريا، منطقة بركانية قديمة قرب خط استوائه."},
 {name:"المشتري",file:"jupiter",r:5.2,orbit:60,ang:0.16,type:"عملاق غازي",dist:"778.5 مليون كم",year:"11.9 سنة",day:"9.9 ساعة",fact:"أكبر الكواكب، وبقعته الحمراء عاصفة أكبر من الأرض."},
 {name:"زحل",file:"saturn",r:4.5,orbit:80,ang:-0.05,type:"عملاق غازي",dist:"1.43 مليار كم",year:"29.4 سنة",day:"10.7 ساعة",fact:"حلقاته من جليد وصخر، وفجوة كاسيني تشقّها."},
 {name:"أورانوس",file:"uranus",r:3.2,orbit:100,ang:0.24,type:"عملاق جليدي",dist:"2.87 مليار كم",year:"84 سنة",day:"17.2 ساعة",fact:"يدور مائلاً على جنبه تقريباً بزاوية 98 درجة."},
 {name:"نبتون",file:"neptune",r:3.1,orbit:120,ang:-0.14,type:"عملاق جليدي",dist:"4.50 مليار كم",year:"164.8 سنة",day:"16.1 ساعة",fact:"أبعد الكواكب، ورياحه الأسرع في المجموعة الشمسية."}
];
var texLoader=new THREE.TextureLoader();
var texCache={},texWanted=[],texturesLoaded=false;
function planetTexture(file){
  if(texCache[file])return texCache[file];
  var t=new THREE.Texture();t.encoding=THREE.sRGBEncoding;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  texCache[file]={tex:t,file:file};texWanted.push(texCache[file]);
  if(texturesLoaded)loadOneTexture(texCache[file]);
  return texCache[file];
}
function loadOneTexture(entry){
  if(entry.loading||entry.done)return;entry.loading=true;
  texLoader.load("/assets/img/planet-"+entry.file+".jpg",function(t){
    entry.tex.image=t.image;entry.tex.needsUpdate=true;entry.done=true;dirty=true;
  });
}
/* تحميل كسول: خامات الكواكب عند الاقتراب من درب التبانة فقط */
function loadPlanetTextures(){
  if(texturesLoaded)return;texturesLoaded=true;
  texWanted.forEach(loadOneTexture);
  var ring=texCache["saturn-ring"];
}
var solarGroup=new THREE.Group();solarGroup.position.copy(SOLAR);scene.add(solarGroup);
var sunLight=new THREE.PointLight(0xffe6bb,1.7,0,0);solarGroup.add(sunLight);
var sunUniforms={uTime:{value:0},uMap:{value:planetTexture("sun").tex}};
var sunMesh=new THREE.Mesh(new THREE.SphereGeometry(7,48,32),
  new THREE.ShaderMaterial({uniforms:sunUniforms,
    vertexShader:"varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
    fragmentShader:[
      "uniform float uTime;uniform sampler2D uMap;varying vec2 vUv;varying vec3 vN;varying vec3 vV;",
      "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
      "float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);",
      " return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}",
      "void main(){vec3 base=texture2D(uMap,vUv).rgb;",
      " float gran=noise(vUv*vec2(220.0,110.0)+vec2(uTime*0.05,uTime*0.03));",
      " float gran2=noise(vUv*vec2(60.0,30.0)-vec2(uTime*0.02,0.0));",
      " float limb=pow(max(dot(normalize(vN),normalize(vV)),0.0),0.55);",
      " vec3 c=base*(0.82+gran*0.36+gran2*0.22)*(0.45+0.75*limb);",
      " c+=vec3(1.0,0.45,0.15)*pow(1.0-limb,2.4)*0.28;",
      " gl_FragColor=vec4(c,1.0);}"].join("\n")}));
sunMesh.userData={type:"planet",planet:{name:"الشمس",file:"sun",type:"نجم",dist:"—",year:"230 مليون سنة حول المجرة",day:"نحو 27 يوماً",fact:"يحمل 99.86% من كتلة المجموعة الشمسية."}};
solarGroup.add(sunMesh);pickables.push(sunMesh);
var sunGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:0xffc98a,
  transparent:true,opacity:0.85,depthWrite:false,blending:THREE.AdditiveBlending}));
sunGlow.scale.set(34,34,1);solarGroup.add(sunGlow);

function shadowTexture(){
  var c=document.createElement("canvas");c.width=256;c.height=64;
  var x=c.getContext("2d"),g=x.createLinearGradient(0,0,256,0);
  g.addColorStop(0,"rgba(0,0,0,.55)");g.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=g;x.fillRect(0,0,256,64);
  var v=x.createLinearGradient(0,0,0,64);
  v.addColorStop(0,"rgba(0,0,0,1)");v.addColorStop(0.5,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,1)");
  x.globalCompositeOperation="destination-out";x.fillStyle=v;x.fillRect(0,0,256,64);
  return new THREE.CanvasTexture(c);
}
var SHADOW=shadowTexture();
function cloudTexture(){
  var c=document.createElement("canvas");c.width=512;c.height=256;
  var x=c.getContext("2d");x.clearRect(0,0,512,256);
  for(var i=0;i<260;i++){
    var cx=rnd()*512,cy=30+rnd()*196,w=24+rnd()*90,h=5+rnd()*13;
    var g=x.createRadialGradient(cx,cy,0,cx,cy,w);
    g.addColorStop(0,"rgba(255,255,255,"+(0.16+rnd()*0.3)+")");
    g.addColorStop(1,"rgba(255,255,255,0)");
    x.fillStyle=g;x.save();x.translate(cx,cy);x.scale(1,h/w);x.translate(-cx,-cy);
    x.beginPath();x.arc(cx,cy,w,0,7);x.fill();x.restore();
  }
  var t=new THREE.CanvasTexture(c);return t;
}
var CLOUDS=null;
function planetMesh(p,radius){
  var entry=planetTexture(p.file);
  var rocky=["mercury","venus","earth","mars","moon"].indexOf(p.file)>=0;
  var mat=new THREE.MeshStandardMaterial({map:entry.tex,
    bumpMap:rocky?entry.tex:null,bumpScale:rocky?radius*0.012:0,
    roughness:1,metalness:0});
  var m=new THREE.Mesh(new THREE.SphereGeometry(radius,48,32),mat);
  if(p.file==="earth"){
    if(!CLOUDS)CLOUDS=cloudTexture();
    var clouds=new THREE.Mesh(new THREE.SphereGeometry(radius*1.018,40,28),
      new THREE.MeshStandardMaterial({map:CLOUDS,transparent:true,opacity:0.85,
        depthWrite:false,roughness:1}));
    clouds.userData.clouds=true;m.add(clouds);m.userData.clouds=clouds;
  }
  if(p.file==="saturn"){
    var ring=new THREE.Mesh(new THREE.RingGeometry(radius*1.35,radius*2.25,72),
      new THREE.MeshBasicMaterial({map:texLoader.load("/assets/img/planet-saturn-ring.png"),
        transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:0.9}));
    ring.rotation.x=Math.PI/2.35;m.add(ring);
    /* حلقات بجسيمات جليدية فوق النسيج */
    var ringPts=makePoints(1100,function(i,c){
      var rr=radius*(1.38+Math.pow(rnd(),0.8)*0.85),a=rnd()*Math.PI*2;
      if(rr>radius*1.92&&rr<radius*2.0)rr+=radius*0.1; /* فجوة كاسيني */
      c.set(rnd()<0.3?"#FFF3E0":"#D8C9AE").multiplyScalar(0.5+rnd()*0.6);
      return [Math.cos(a)*rr,gauss()*radius*0.012,Math.sin(a)*rr,
        radius*(0.008+rnd()*0.014),0.35+rnd()*0.5];
    },false,2);
    ringPts.rotation.x=Math.PI/2.35;m.add(ringPts);
  }
  if(p.file==="earth"||p.file==="venus"){
    var atm=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,
      color:p.file==="earth"?0x6fb7ff:0xffd9a0,transparent:true,opacity:0.35,
      depthWrite:false,blending:THREE.AdditiveBlending}));
    atm.scale.set(radius*2.7,radius*2.7,1);m.add(atm);
  }
  return m;
}
var planetMeshes=[],orbitLines=[];
PLANETS.forEach(function(p){
  /* مدار إهليجي ظاهر */
  var pts=[];
  for(var i=0;i<=90;i++){var a=i/90*Math.PI*2;
    pts.push(new THREE.Vector3(Math.cos(a)*p.orbit,0,Math.sin(a)*p.orbit*0.82));}
  var orbit=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({color:0xffc98a,transparent:true,opacity:0.34}));
  solarGroup.add(orbit);orbitLines.push(orbit);p._orbit=orbit;
  var m=planetMesh(p,p.r);
  m.position.set(Math.cos(p.ang)*p.orbit,0,Math.sin(p.ang)*p.orbit*0.82);
  m.userData={type:"planet",planet:p};
  solarGroup.add(m);pickables.push(m);planetMeshes.push(m);p._mesh=m;
  /* ظل طويل بعيداً عن الشمس */
  var sh=new THREE.Mesh(new THREE.PlaneGeometry(p.r*11,p.r*1.7),
    new THREE.MeshBasicMaterial({map:SHADOW,transparent:true,depthWrite:false}));
  var dir=m.position.clone().normalize();
  sh.position.copy(m.position).add(dir.clone().multiplyScalar(p.r*5.2));
  sh.position.y=-p.r*0.55;
  sh.rotation.x=-Math.PI/2;sh.rotation.z=-Math.atan2(dir.z,dir.x);
  solarGroup.add(sh);
});
var planetThreadGeo=new THREE.BufferGeometry().setFromPoints(
  [new THREE.Vector3(),new THREE.Vector3()]);
var planetThread=new THREE.Line(planetThreadGeo,
  new THREE.LineBasicMaterial({color:0xffd98a,transparent:true,opacity:0.0}));
solarGroup.add(planetThread);
/* القمر بجنب الأرض، بلا اسم حوله */
var earthP=PLANETS[2];
var moonMesh=planetMesh({file:"moon"},0.75);
moonMesh.position.copy(earthP._mesh.position).add(new THREE.Vector3(3.4,1.1,1.2));
moonMesh.userData={type:"planet",planet:{name:"القمر",file:"moon",type:"قمر الأرض",dist:"384,400 كم عن الأرض",year:"27.3 يوماً حول الأرض",day:"27.3 يوماً",fact:"يبتعد عن الأرض نحو 3.8 سم كل سنة."}};
solarGroup.add(moonMesh);pickables.push(moonMesh);
/* أقمار بجنب كواكبها نقاطاً صغيرة، بلا أسماء أقمار */
[["mars",2],["jupiter",4],["saturn",3],["uranus",2],["neptune",1]].forEach(function(cfg){
  var p=PLANETS.filter(function(x){return x.file===cfg[0];})[0];
  for(var mi=0;mi<cfg[1];mi++){
    var mm=new THREE.Mesh(new THREE.SphereGeometry(0.32+mi*0.08,10,8),
      new THREE.MeshStandardMaterial({color:0xcfd4de,roughness:1}));
    var ma=mi*2.1+cfg[0].length;
    mm.position.copy(p._mesh.position).add(new THREE.Vector3(
      Math.cos(ma)*(p.r+1.6+mi*0.9),0.7+mi*0.5,Math.sin(ma)*(p.r+1.6+mi*0.9)));
    solarGroup.add(mm);
  }
});
/* رائد صغير ضائع بجنب الأرض */
function astronautTexture(){
  var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d");
  x.fillStyle="#EDEDF2";x.strokeStyle="#B9BDC9";x.lineWidth=3;
  x.beginPath();x.arc(64,42,20,0,7);x.fill();x.stroke();
  x.fillStyle="#2A3550";x.beginPath();x.arc(64,42,13,0,7);x.fill();
  x.fillStyle="#EDEDF2";
  x.fillRect(46,62,36,38);x.strokeRect(46,62,36,38);
  x.fillRect(30,66,14,30);x.fillRect(84,60,14,30);
  x.fillRect(48,100,13,24);x.fillRect(68,100,13,24);
  x.fillStyle="#FF8A70";x.fillRect(54,72,20,8);
  return new THREE.CanvasTexture(c);
}
var astronaut=new THREE.Sprite(new THREE.SpriteMaterial({map:astronautTexture(),transparent:true,depthWrite:false}));
astronaut.scale.set(2.6,2.6,1);
astronaut.position.copy(earthP._mesh.position).add(new THREE.Vector3(-4.6,2.6,-1));
solarGroup.add(astronaut);
/* سحابة أورت حول المجموعة: نقاط يعبرها الغوص */
(function oort(){
  var N=1600,pos=new Float32Array(N*3),col=new Float32Array(N*3);
  for(var i=0;i<N;i++){
    var th=rnd()*Math.PI*2,ph=Math.acos(2*rnd()-1),r=190+rnd()*130;
    pos[i*3]=r*Math.sin(ph)*Math.cos(th);
    pos[i*3+1]=r*Math.cos(ph)*0.55;
    pos[i*3+2]=r*Math.sin(ph)*Math.sin(th);
    col[i*3]=0.75;col[i*3+1]=0.85;col[i*3+2]=1;
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("color",new THREE.BufferAttribute(col,3));
  solarGroup.add(new THREE.Points(geo,pointsMaterial(1.1,0.75)));
})();

/* كواكب العبور: نفس الكواكب ظاهرة فعلياً على مسار الغوص */
var flyby=[];
["neptune","uranus","saturn","jupiter","earth"].forEach(function(file,i){
  var p=PLANETS.filter(function(x){return x.file===file;})[0];
  var m=planetMesh(p,p.r*3.4);
  var side=i%2?1:-1;
  m.position.set(side*(6+i),2.5-i*1.3,-300-i*58);
  m.visible=false;scene.add(m);
  flyby.push({mesh:m,planet:p,z:m.position.z});
});

/* ---------- مسرح الكوكب الكبير ---------- */
var PLANET_STAGE=new THREE.Vector3(0,-420,-640);
var planetGroup=new THREE.Group();planetGroup.position.copy(PLANET_STAGE);scene.add(planetGroup);
planetGroup.add(new THREE.AmbientLight(0xffffff,1.5));
var stageLight=new THREE.DirectionalLight(0xffffff,0.55);
stageLight.position.set(30,18,60);planetGroup.add(stageLight);
var stageSphere=null,stagePlanet=null,syriaLine=null,planumLine=null;
var SYRIA_LL=[[36.6,42.4],[37.3,40.0],[36.8,36.6],[35.9,35.9],[34.6,36.0],[33.3,35.9],
  [32.1,36.6],[32.0,38.8],[33.4,41.0],[34.4,42.0],[36.6,42.4]];
function latLon(lat,lon,R){
  var phi=(90-lat)*Math.PI/180,th=(lon+180)*Math.PI/180;
  return new THREE.Vector3(-R*Math.sin(phi)*Math.cos(th),R*Math.cos(phi),R*Math.sin(phi)*Math.sin(th));
}
function openPlanetStage(p){
  if(stageSphere){planetGroup.remove(stageSphere);stageSphere=null;}
  if(syriaLine){planetGroup.remove(syriaLine);syriaLine=null;}
  if(planumLine){planetGroup.remove(planumLine);planumLine=null;}
  stagePlanet=p;
  stageSphere=planetMesh(p,13);
  var stageTex=texLoader.load("/assets/img/planet-"+p.file+".jpg");
  /* مضيء بالكامل: لا جانب ليلي/نهاري في تصفح الكوكب */
  stageSphere.material=new THREE.MeshStandardMaterial({
    map:stageTex,emissive:0xffffff,emissiveMap:stageTex,emissiveIntensity:0.62,roughness:1});
  if(p.file==="earth")stageSphere.quaternion.setFromEuler(new THREE.Euler(0.32,-2.35,0));
  if(p.file==="mars")stageSphere.quaternion.setFromEuler(new THREE.Euler(0.2,2.6,0));
  planetGroup.add(stageSphere);
  if(p.file==="earth"){
    var pts=SYRIA_LL.map(function(ll){return latLon(ll[0],ll[1],13.12);});
    syriaLine=new THREE.Group();
    syriaLine.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({color:0xff8a70})));
    var sFill=new THREE.Mesh(new THREE.CircleGeometry(2.05,28),
      new THREE.MeshBasicMaterial({color:0xff8a70,transparent:true,opacity:0.28,depthWrite:false}));
    sFill.position.copy(latLon(35,38,13.14));
    sFill.lookAt(latLon(35,38,40));
    syriaLine.add(sFill);
    planetGroup.add(syriaLine);
  }
  if(p.file==="mars"){
    var pts2=[];
    for(var i=0;i<=60;i++){var a=i/60*Math.PI*2;
      pts2.push(latLon(-12.3+Math.sin(a)*4.5,256.1+Math.cos(a)*6.35,13.12));}
    planumLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts2),
      new THREE.LineBasicMaterial({color:0xffd98a}));
    planetGroup.add(planumLine);
  }
  planetCard.querySelector("h3").textContent=p.name;
  document.getElementById("atlasPlanetType").textContent=p.type;
  document.getElementById("atlasPlanetDist").textContent=p.dist;
  document.getElementById("atlasPlanetYear").textContent=p.year;
  document.getElementById("atlasPlanetDay").textContent=p.day;
  document.getElementById("atlasPlanetFact").textContent=p.fact;
  planetCard.hidden=false;compassBtn.hidden=false;
}

/* ---------- التسميات: HTML فوق المشهد، بلا تراكب ---------- */
var labels=[];
function makeLabel(text,cls){
  var el=document.createElement("div");el.className="atlas-label "+(cls||"");
  el.textContent=text;labelBox.appendChild(el);
  var L={el:el,pos:new THREE.Vector3(),visible:false,prio:1,dy:0};
  labels.push(L);return L;
}
var galaxyLabels={},articleLabels={};
Object.keys(GALAXIES).forEach(function(k){
  galaxyLabels[k]=makeLabel(GALAXIES[k].name,"gal");
  galaxyLabels[k].el.style.color=GALAXIES[k].label;galaxyLabels[k].prio=3;
});
ARTICLES.forEach(function(a,i){
  articleLabels[i]=makeLabel(a.short,"art");articleLabels[i].prio=2;
});
var mwLabel=makeLabel("درب التبانة","gal");mwLabel.prio=3;
var sunMarkLabel=makeLabel("أنت هنا · الشمس","mark");sunMarkLabel.prio=4;
var centerLabel=makeLabel("الثقب المركزي","mark");centerLabel.prio=1;
var planetLabels=PLANETS.map(function(p){
  var L=makeLabel(p.name,"planet");L.prio=2;return L;
});
var sunLabel=makeLabel("الشمس","planet");sunLabel.prio=2;
var flybyLabel=makeLabel("","flyby");flybyLabel.prio=5;
var syriaLabel=makeLabel("سوريا","syria");syriaLabel.prio=6;
syriaLabel.el.style.pointerEvents="auto";syriaLabel.el.style.cursor="pointer";
var planumLabel=makeLabel("هضبة سوريا","syria");planumLabel.prio=6;
var armLabels=["ذراع الجبار · موضع تقريبي","ذراع القوس · موضع تقريبي","ذراع فرساوس · موضع تقريبي"].map(function(t){
  var L=makeLabel(t,"arm");L.prio=1;return L;
});
var v3=new THREE.Vector3();
function projectLabels(){
  var w=stage.clientWidth,h=stage.clientHeight,placed=[];
  var sorted=labels.filter(function(L){return L.visible;})
    .sort(function(a,b){return b.prio-a.prio;});
  labels.forEach(function(L){if(!L.visible)L.el.style.display="none";});
  sorted.forEach(function(L){
    v3.copy(L.pos).project(camera);
    if(v3.z>1||v3.z<-1){L.el.style.display="none";return;}
    var x=(v3.x*0.5+0.5)*w,y=(-v3.y*0.5+0.5)*h+(L.dy||0);
    if(x<8||x>w-8||y<104||y>h-118){L.el.style.display="none";return;} /* عوائق البنر والفينيل */
    var bw=L.el.offsetWidth||70,bh=20;
    var rect={x:x-bw/2,y:y-bh/2,w:bw,h:bh};
    for(var i=0;i<placed.length;i++){
      var q=placed[i];
      if(rect.x<q.x+q.w&&rect.x+rect.w>q.x&&rect.y<q.y+q.h&&rect.y+rect.h>q.y){
        L.el.style.display="none";return;
      }
    }
    placed.push(rect);
    L.el.style.display="block";
    L.el.style.transform="translate("+(x-bw/2)+"px,"+(y-bh/2)+"px)";
  });
}

/* ---------- الحالة والتنقل ---------- */
var mode="universe",currentGalaxy=null,currentArticle=null;
var camAnim=null,dirty=true,lastInteract=Date.now();
var camTween=null;
function flyTo(pos,tgt,dur,done){
  dur=dur||1600;
  if(window.gsap){
    if(camTween)camTween.kill();
    camAnim=null;
    var p0=camera.position.clone(),g0=target.clone(),o={k:0};
    camTween=gsap.to(o,{k:1,duration:dur/1000,ease:"power3.inOut",
      onUpdate:function(){
        camera.position.lerpVectors(p0,pos,o.k);
        target.lerpVectors(g0,tgt,o.k);dirty=true;
      },
      onComplete:function(){camTween=null;if(done)done();}});
  }else{
    camAnim={t0:performance.now(),dur:dur,
      p0:camera.position.clone(),p1:pos.clone(),
      g0:target.clone(),g1:tgt.clone(),done:done||null};
  }
  dirty=true;
}
function ease(t){return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
function setBack(text,show){backBtn.textContent=text;backBtn.classList.toggle("on",!!show);}
function hideCard(){card.classList.remove("open");currentArticle=null;}
function savePos(){
  try{
    if(mode==="universe")localStorage.removeItem("monadAtlasPos");
    else localStorage.setItem("monadAtlasPos",JSON.stringify({
      mode:mode,galaxy:currentGalaxy,
      slug:currentArticle?currentArticle.slug:null,
      planet:stagePlanet?stagePlanet.file:null,ts:Date.now()}));
  }catch(e){}
}
function goUniverse(){
  mode="universe";currentGalaxy=null;hideCard();
  planetCard.hidden=true;compassBtn.hidden=true;viewBtn.hidden=true;
  questionEl.hidden=true;hud.classList.remove("on");
  setBack("",false);
  flyTo(new THREE.Vector3(0,19,66),new THREE.Vector3(0,0,0),1700);
  savePos();
}
function goGalaxy(key){
  mode="galaxy";currentGalaxy=key;hideCard();questionEl.hidden=true;
  var c=galaxyGroups[key].position;
  setBack("رجوع إلى الكون ↩",true);
  flyTo(c.clone().add(new THREE.Vector3(0,9,23)),c.clone(),1600);
  if(navigator.vibrate)navigator.vibrate(12);
  savePos();
}
function openArticle(a){
  mode="article";currentArticle=a;
  var g=GALAXIES[a.galaxy];
  var wp=new THREE.Vector3();a._star.getWorldPosition(wp);
  flyTo(wp.clone().add(new THREE.Vector3(0,2.6,8.5)),wp,1300);
  setBack("رجوع إلى "+g.name+" ↩",true);
  card.innerHTML=
    '<p class="atlas-crumbs"><span>الكون</span><span>←</span>'+
    '<span style="color:'+g.label+'">'+esc(g.name)+'</span><span>←</span>'+
    '<span>'+esc(a.short)+'</span></p>'+
    '<h2>'+esc(a.title)+'</h2>'+
    '<p class="atlas-meta">'+(a.author?esc(a.author)+" · ":"")+esc(fmtDate(a.date))+'</p>'+
    (EXCERPTS[a.slug]?'<p class="atlas-excerpt">'+esc(EXCERPTS[a.slug])+'</p>':"")+
    '<div class="atlas-rows"><div class="atlas-row"><span>الموضوع</span><span>'+esc(a.topic)+'</span></div>'+
    '</div>'+
    '<div class="atlas-songrow"><button type="button" class="atlas-play" id="atlasPlay" aria-label="تشغيل الأغنية المرتبطة">▶</button>'+
    '<span class="atlas-song">'+esc(a.song)+'</span></div>'+
    '<div class="atlas-actions"><a class="atlas-read" href="https://majdonad.space/p/'+
    encodeURIComponent(a.slug)+'" target="_blank" rel="noopener">اقرأ في فضاء موناد ↗</a></div>';
  card.classList.add("open");
  var playBtn=document.getElementById("atlasPlay");
  if(playBtn)playBtn.addEventListener("click",function(){
    var old=document.getElementById("atlasSongFrame");
    if(old){old.remove();playBtn.textContent="▶";return;}
    var yt=SONG_YT[a.slug];if(!yt)return;
    var f=document.createElement("iframe");
    f.id="atlasSongFrame";f.width="1";f.height="1";f.style.position="absolute";f.style.opacity="0";
    f.allow="autoplay";f.src="https://www.youtube-nocookie.com/embed/"+yt+"?autoplay=1&rel=0";
    card.appendChild(f);playBtn.textContent="❚❚";
  });
  savePos();
}
function goMilkyWay(){
  loadPlanetTextures();
  mode="milkyway";hideCard();questionEl.hidden=true;
  setBack("رجوع إلى الكون ↩",true);
  flyTo(MW_POS.clone().add(new THREE.Vector3(6,20,44)),MW_POS.clone(),1900);
  if(navigator.vibrate)navigator.vibrate(12);
}
/* الغوص: رحلة كاميرا واحدة متصلة من درب التبانة إلى المجموعة */
var dive=null;
function startDive(){
  loadPlanetTextures();
  mode="dive";hideCard();questionEl.hidden=true;
  setBack("رجوع إلى درب التبانة ↩",true);
  hud.classList.add("on");
  var p0=camera.position.clone();
  var nearSun=sunMarkerWorld.clone().add(new THREE.Vector3(3,2.5,9));
  var path=new THREE.CatmullRomCurve3([
    p0,
    MW_POS.clone().add(new THREE.Vector3(-4,13,30)),
    nearSun,
    new THREE.Vector3(6,7,-150),
    new THREE.Vector3(-8,5,-255),
    new THREE.Vector3(9,4,-380),
    new THREE.Vector3(-7,6,-500),
    SOLAR.clone().add(new THREE.Vector3(26,62,205))
  ]);
  dive={t0:performance.now(),dur:15000,path:path,
    look0:target.clone()};
  dirty=true;
}
function solarDefaultCam(){
  return {pos:SOLAR.clone().add(new THREE.Vector3(26,62,205)),
          tgt:SOLAR.clone().add(new THREE.Vector3(34,0,0))};
}
function goSolar(){
  mode="solar";hud.classList.remove("on");
  flyby.forEach(function(f){f.mesh.visible=false;});
  setBack("رجوع إلى درب التبانة ↩",true);
  viewBtn.hidden=false;
  var d=solarDefaultCam();flyTo(d.pos,d.tgt,1200);
}
function goPlanet(p){
  mode="planet";openPlanetStage(p);
  setBack("رجوع إلى المجموعة ↩",true);viewBtn.hidden=true;
  flyTo(PLANET_STAGE.clone().add(new THREE.Vector3(0,4,54)),PLANET_STAGE.clone(),1500);
  if(navigator.vibrate)navigator.vibrate(10);
  savePos();
}
backBtn.addEventListener("click",function(){
  if(mode==="article")goGalaxy(currentGalaxy);
  else if(mode==="galaxy"||mode==="milkyway")goUniverse();
  else if(mode==="dive"){dive=null;camera.fov=58;camera.updateProjectionMatrix();pointMats.forEach(function(m){m.uniforms.uDof.value=0;});hud.classList.remove("on");goMilkyWay();}
  else if(mode==="solar")goMilkyWay();
  else if(mode==="planet"){planetCard.hidden=true;compassBtn.hidden=true;goSolar();}
});
viewBtn.addEventListener("click",function(){
  if(mode!=="solar")return;var d=solarDefaultCam();flyTo(d.pos,d.tgt,1100);
});
compassBtn.addEventListener("click",function(){
  if(stageSphere)stageSphere.userData.resetQ=true;
});
syriaLabel.el.addEventListener("click",function(){
  if(stagePlanet&&stagePlanet.file==="earth"&&stageSphere){
    stageSphere.userData.faceSyria=true;
    flyTo(PLANET_STAGE.clone().add(new THREE.Vector3(0,2,34)),PLANET_STAGE.clone(),1100);
  }
});
/* سؤال اليوم عند ضغط المركز */
function questionFor(){
  var days=Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/864e5);
  return DAILY_QUESTIONS[((days%DAILY_QUESTIONS.length)+DAILY_QUESTIONS.length)%DAILY_QUESTIONS.length];
}
function showQuestion(){
  var q=questionFor();
  document.getElementById("atlasDailyQText").textContent=q.q;
  document.getElementById("atlasDailyQSrc").textContent="من «"+q.title+"» · اضغط لتقرأ";
  document.getElementById("atlasStatsLine").textContent=liveStats?
    liveStats.articles+" نجمة · "+liveStats.galaxies+" مجرات · "+liveStats.songs+" أغانٍ في هذا الكون":
    ARTICLES.length+" نجمة · "+Object.keys(GALAXIES).length+" مجرات · 6 أغاني في هذا الكون";
  questionEl.hidden=false;questionEl.dataset.slug=q.slug;
}
questionEl.addEventListener("click",function(){
  var a=ARTICLES.filter(function(x){return x.slug===questionEl.dataset.slug;})[0];
  questionEl.hidden=true;
  if(a){currentGalaxy=a.galaxy;openArticle(a);}
});

/* ---------- اللمس: تدوير وتصغير ونقر ---------- */
var gravityHold=0;var pointers={},dragMoved=0,lastPinch=0,vel={x:0,y:0},downAt=0,downPos=null,pinchUsed=false;
canvas.addEventListener("pointerdown",function(e){
  canvas.setPointerCapture(e.pointerId);
  pointers[e.pointerId]={x:e.clientX,y:e.clientY};
  dragMoved=0;downAt=Date.now();downPos={x:e.clientX,y:e.clientY};
  vel={x:0,y:0};lastInteract=Date.now();
  if(Object.keys(pointers).length===1)pinchUsed=false;
  gravityHold=Date.now();
});
canvas.addEventListener("pointermove",function(e){
  var p=pointers[e.pointerId];if(!p)return;
  var dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;p.y=e.clientY;
  dragMoved+=Math.abs(dx)+Math.abs(dy);lastInteract=Date.now();
  var ids=Object.keys(pointers);
  if(ids.length===2){
    pinchUsed=true;dragMoved=99;
    var a=pointers[ids[0]],b=pointers[ids[1]];
    var d=Math.hypot(a.x-b.x,a.y-b.y);
    if(lastPinch)zoomBy(lastPinch/d);
    lastPinch=d;return;
  }
  if(mode==="planet"&&stageSphere){
    var q=new THREE.Quaternion()
      .setFromEuler(new THREE.Euler(dy*0.008,dx*0.008,0));
    stageSphere.quaternion.premultiply(q);
    if(syriaLine)syriaLine.quaternion.copy(stageSphere.quaternion);
    if(planumLine)planumLine.quaternion.copy(stageSphere.quaternion);
    vel={x:dx,y:dy};dirty=true;return;
  }
  orbit(dx,dy);vel={x:dx,y:dy};
  if(dragMoved>14)spawnDust(e.clientX,e.clientY);
});
function endPointer(e){
  var wasTap=downPos&&!pinchUsed&&dragMoved<7&&Date.now()-downAt<450;
  var longPress=downPos&&dragMoved<7&&Date.now()-downAt>=650;
  delete pointers[e.pointerId];lastPinch=0;
  if(wasTap)handleTap(e.clientX,e.clientY);
  else if(longPress&&mode!=="universe")goUniverse();
}
canvas.addEventListener("pointerup",endPointer);
canvas.addEventListener("pointercancel",function(e){delete pointers[e.pointerId];lastPinch=0;});
canvas.addEventListener("wheel",function(e){
  e.preventDefault();zoomBy(e.deltaY>0?1.09:0.92);lastInteract=Date.now();
},{passive:false});
function orbit(dx,dy){
  if(camAnim||camTween||dive)return;
  var off=camera.position.clone().sub(target);
  var sph=new THREE.Spherical().setFromVector3(off);
  sph.theta-=dx*0.005;
  sph.phi-=dy*0.005; /* دوران 360 أفقي وعمودي بلا حدود */
  camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(sph));
  dirty=true;
}
function zoomBy(f){
  if(camAnim||dive)return;
  var off=camera.position.clone().sub(target);
  var len=Math.max(6,Math.min(420,off.length()*f));
  /* تصغير قوي يخرج مستوى واحداً: عتبة قريبة من مسافة كل وضع */
  var exitAt={article:15,galaxy:40,milkyway:78,planet:86,solar:330}[mode]||419;
  if(f>1.02&&len>=exitAt&&!zoomBy.lock){
    zoomBy.lock=true;setTimeout(function(){zoomBy.lock=false;},900);
    if(mode==="article"){goGalaxy(currentGalaxy);return;}
    if(mode==="galaxy"||mode==="milkyway"){goUniverse();return;}
    if(mode==="planet"){planetCard.hidden=true;compassBtn.hidden=true;goSolar();return;}
    if(mode==="solar"){goMilkyWay();return;}
  }
  camera.position.copy(target).add(off.normalize().multiplyScalar(len));
  dirty=true;
}
var ray=new THREE.Raycaster();
function handleTap(x,y){
  if(dive){ /* لمسة أثناء الغوص تتخطى لنهايته */
    dive=null;hud.classList.remove("on");goSolar();return;
  }
  var r=canvas.getBoundingClientRect();
  var mouse=new THREE.Vector2(((x-r.left)/r.width)*2-1,-((y-r.top)/r.height)*2+1);
  ray.setFromCamera(mouse,camera);
  /* المركز أولاً في الكون */
  if(mode==="universe"){
    var ch=ray.intersectObject(hole);
    var cp=new THREE.Vector3(0,0,0).project(camera);
    var cpx=(cp.x*0.5+0.5)*r.width+r.left,cpy=(-cp.y*0.5+0.5)*r.height+r.top;
    if(ch.length||Math.hypot(x-cpx,y-cpy)<58){showQuestion();return;}
  }
  var hits=ray.intersectObjects(pickables.filter(function(o){
    var u=o.userData;
    if(u.type==="galaxy")return mode==="universe";
    if(u.type==="article")return mode==="galaxy"&&u.article.galaxy===currentGalaxy;
    if(u.type==="milkyway")return mode==="universe"||mode==="milkyway";
    if(u.type==="planet")return mode==="solar";
    return false;
  }));
  if(!hits.length){
    if(mode==="milkyway"){startDive();}
    else if(mode==="solar"){zoomBy(0.7);} /* نقر المجموعة = تكبير لا تصغير */
    return;
  }
  var u=hits[0].object.userData;
  if(u.type==="galaxy")goGalaxy(u.key);
  else if(u.type==="article")openArticle(u.article);
  else if(u.type==="milkyway"){
    if(mode==="universe")goMilkyWay();else startDive();
  }
  else if(u.type==="planet")goPlanet(u.planet);
}


/* ---------- مركز حي وبيانات حية ---------- */
var liveStats=null,seenCommentIds=null,prevPending=null,pendingShards=0;
var wallBursts=[],swallowBursts=[],births=[];
var shardGroup=new THREE.Group();centerGroup.add(shardGroup);
var memorialRing=new THREE.Mesh(new THREE.RingGeometry(5.4,5.75,72),
  new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false}));
memorialRing.rotation.x=Math.PI/2.25;
memorialRing.visible=(function(){var d=new Date();return d.getMonth()===2&&d.getDate()===17;})();
centerGroup.add(memorialRing);
function rebuildShards(){
  while(shardGroup.children.length)shardGroup.remove(shardGroup.children[0]);
  var n=Math.min(24,pendingShards);
  for(var i=0;i<n;i++){
    var s=new THREE.Mesh(new THREE.OctahedronGeometry(0.22),
      new THREE.MeshBasicMaterial({color:0xffd6aa,transparent:true,opacity:0.9}));
    var a=i/Math.max(1,n)*Math.PI*2;
    s.position.set(Math.cos(a)*6.4,Math.sin(a*3)*0.5,Math.sin(a)*6.4);
    shardGroup.add(s);
  }
}
var GALAXY_PALETTE=[
  {color:"#FFC65C",accent:"#FF8A4D",label:"#FFDF9E"},
  {color:"#7AD1FF",accent:"#4D7DFF",label:"#B8E6FF"},
  {color:"#FF9AD5",accent:"#C65CFF",label:"#FFC4E6"},
  {color:"#A8E063",accent:"#3FA46A",label:"#CFF0A8"},
  {color:"#FF7A6B",accent:"#B83A5C",label:"#FFB3A6"}];
function addLiveGalaxy(name,rank,total){
  var key="galaxy"+rank;
  if(galaxyGroups[key])return key;
  var pal=GALAXY_PALETTE[rank%GALAXY_PALETTE.length];
  GALAXIES[key]={name:name,color:pal.color,accent:pal.accent,label:pal.label};
  var grp=new THREE.Group();
  var ang=rank*2.4,rad=15+rank*3.2; /* تباعد ينمو مع العدد */
  grp.position.set(Math.cos(ang)*rad,Math.sin(ang)*rad*0.62,-2-rank);
  grp.rotation.set(0.4,rank*0.35,0.15);
  grp.add(galaxyPoints(2000,5.6,"#FFF3E0",pal.color,pal.accent,2));
  var disc=new THREE.Mesh(new THREE.CircleGeometry(5.8,24),
    new THREE.MeshBasicMaterial({visible:false}));
  disc.userData={type:"galaxy",key:key};grp.add(disc);pickables.push(disc);
  scene.add(grp);galaxyGroups[key]=grp;
  galaxyLabels[key]=makeLabel(name,"gal");
  galaxyLabels[key].el.style.color=pal.label;galaxyLabels[key].prio=3;
  return key;
}
function addLiveArticle(a,key){
  if(ARTICLES.some(function(x){return x.slug===a.slug;}))return;
  var art={title:a.title,short:a.title.length>24?a.title.slice(0,23)+"…":a.title,
    date:(a.date||"2024-01-01").slice(0,10),author:a.author||null,galaxy:key,
    slug:a.slug,topic:a.desc||"نص من فضاء موناد",song:a.song||"Nomad — Bedouin Burger"};
  if(a.excerpt&&!EXCERPTS[a.slug])EXCERPTS[a.slug]=String(a.excerpt).slice(0,132);
  ARTICLES.push(art);
  var count=ARTICLES.filter(function(x){return x.galaxy===key;}).length;
  var ang=count*2.39996,rad=3.2+(count%3)*0.9;
  var star=new THREE.Mesh(new THREE.SphereGeometry(0.17,12,10),
    new THREE.MeshBasicMaterial({color:new THREE.Color(GALAXIES[key].label)}));
  star.position.set(Math.cos(ang)*rad,0.25,Math.sin(ang)*rad);
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,
    color:new THREE.Color(GALAXIES[key].color),transparent:true,opacity:0.9,
    depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.scale.set(1.15,1.15,1);star.add(glow);
  star.userData={type:"article",article:art};
  galaxyGroups[key].add(star);articleStars.push(star);pickables.push(star);
  art._star=star;
  var L=makeLabel(art.short,"art");L.prio=2;
  articleLabels[ARTICLES.length-1]=L;
  births.push({star:star,t0:performance.now()+600});
}
function ingestLive(st){
  if(!st)return;
  var live=(st.articles||[]).filter(function(a){
    return a&&a.slug&&a.title&&a.slug!=="syria"&&a.title!=="قصتنا";});
  if(live.length){
    var names=[];
    (st.galaxies||[]).forEach(function(n){if(n&&names.indexOf(n)<0)names.push(n);});
    live.forEach(function(a){var gn=a.galaxy||"مجرة الشاردات";
      if(names.indexOf(gn)<0)names.push(gn);});
    var counts={};live.forEach(function(a){var gn=a.galaxy||"مجرة الشاردات";
      counts[gn]=(counts[gn]||0)+1;});
    var ranked=names.slice().sort(function(x,y){
      return (counts[y]||0)-(counts[x]||0)||names.indexOf(x)-names.indexOf(y);});
    var keyByName={"مجرة مجد":"majd","مجرة موناد":"monad","مجرة الشاردات":"shardat"};
    ranked.forEach(function(name,rank){
      if(!keyByName[name])keyByName[name]=addLiveGalaxy(name,rank,ranked.length);
    });
    /* ولادة نجمة: الجديد منذ آخر زيارة يولد مرة للزائر العائد */
    var seen=null;
    try{seen=JSON.parse(localStorage.getItem("monadAtlasSeen")||"null");}catch(e){}
    live.forEach(function(a){
      var isNew=!ARTICLES.some(function(x){return x.slug===a.slug;});
      addLiveArticle(a,keyByName[a.galaxy||"مجرة الشاردات"]);
      if(!isNew&&seen&&Array.isArray(seen.slugs)&&seen.slugs.indexOf(a.slug)<0){
        var art=ARTICLES.filter(function(x){return x.slug===a.slug;})[0];
        if(art&&art._star)births.push({star:art._star,t0:performance.now()+900});
      }
    });
    try{localStorage.setItem("monadAtlasSeen",JSON.stringify({
      slugs:live.map(function(a){return a.slug;}),ts:new Date().toISOString()}));}catch(e){}
    liveStats={articles:live.length,galaxies:ranked.length,
      songs:(st.songs||[]).length};
  }
  var ids=(st.comments||[]).map(function(c){return c.id;});
  if(seenCommentIds===null){
    seenCommentIds={};ids.forEach(function(id){seenCommentIds[id]=1;});
  }else{
    ids.forEach(function(id){
      if(!seenCommentIds[id]){seenCommentIds[id]=1;
        wallBursts.push({t0:performance.now(),ang:Math.random()*Math.PI*2});}
    });
  }
  if(typeof st.pendingAthar==="number"){
    if(prevPending!==null&&st.pendingAthar<prevPending)
      swallowBursts.push({t0:performance.now()});
    prevPending=st.pendingAthar;pendingShards=st.pendingAthar;rebuildShards();
  }
}
if(window.fetch&&/^https?:$/.test(location.protocol)){
  var fetchLive=function(){
    fetch("/api/state",{credentials:"same-origin"})
      .then(function(r){return r.ok?r.json():null;})
      .then(ingestLive).catch(function(){});
  };
  fetchLive();setInterval(fetchLive,45000);
}
/* مذنّب عابر نادر + غبار إصبع */
var comet=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:0xcfe6ff,
  transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
comet.scale.set(1.6,1.6,1);scene.add(comet);
var cometState={next:performance.now()+45000,t0:0};
var dustPool=[];
for(var di=0;di<90;di++){
  var ds=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:0xffd9a0,
    transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
  ds.scale.set(0.5,0.5,1);ds.visible=false;scene.add(ds);
  dustPool.push({s:ds,t0:0});
}
var dustIdx=0;
function spawnDust(clientX,clientY){
  var r=canvas.getBoundingClientRect();
  var nd=new THREE.Vector3(((clientX-r.left)/r.width)*2-1,
    -((clientY-r.top)/r.height)*2+1,0.5).unproject(camera);
  var dir=nd.sub(camera.position).normalize();
  var d=dustPool[dustIdx++%dustPool.length];
  d.s.position.copy(camera.position).add(dir.multiplyScalar(26));
  d.s.visible=true;d.t0=performance.now();
}
/* خيط ضوئي الأرض↔ميم في تركيز درب التبانة */
var threadGeo=new THREE.BufferGeometry().setFromPoints(
  [new THREE.Vector3(0,0,0),sunMarkerWorld.clone()]);
var lightThread=new THREE.Line(threadGeo,
  new THREE.LineBasicMaterial({color:0xffd98a,transparent:true,opacity:0.4}));
lightThread.visible=false;scene.add(lightThread);
var sagLabel=makeLabel("Sagittarius A* · الثقب المركزي","mark");sagLabel.prio=3;

/* همس المركز: سطر من نصوص مجد */
var whisperLines=ARTICLES.filter(function(a){return a.author==="مجد"&&EXCERPTS[a.slug];})
  .map(function(a){
    var t=EXCERPTS[a.slug].replace(/…$/,"").trim();
    var cut=t.split(/[.!؟،]/)[0].trim();
    return cut.length>14?cut.slice(0,64):t.slice(0,64);
  }).filter(function(t){return t.length>14;});
var whisperIdx=0;
function rotateWhisper(){
  if(!whisperLines.length)return;
  whisperEl.textContent="«"+whisperLines[whisperIdx%whisperLines.length]+"»";
  whisperIdx++;
}
rotateWhisper();setInterval(rotateWhisper,26000);

/* عدسة وتدرج لوني بهوية موناد: فينييت مرجاني/مائي خفيف فوق المشهد */
var gradeEl=document.createElement("div");
gradeEl.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:4;"+
  "background:radial-gradient(ellipse at 50% 42%,transparent 52%,rgba(2,3,10,.42) 100%),"+
  "linear-gradient(160deg,rgba(255,138,112,.05),transparent 42%,rgba(52,125,118,.06));"+
  "mix-blend-mode:screen";
stage.appendChild(gradeEl);
/* صوت فضاء اختياري Web Audio بلا ملفات، لا يبدأ إلا بلمسة الزائر */
var audioCtx=null,audioGain=null,audioOn=false;
var audioBtn=document.createElement("button");
audioBtn.type="button";audioBtn.textContent="🔇";
audioBtn.setAttribute("aria-label","تشغيل صوت الفضاء");
audioBtn.style.cssText="position:absolute;bottom:118px;left:14px;z-index:8;"+
  "width:44px;height:44px;border-radius:50%;background:rgba(10,12,22,.82);"+
  "border:1px solid rgba(244,239,233,.25);font-size:18px;cursor:pointer;color:#F4EFE9";
stage.appendChild(audioBtn);
audioBtn.addEventListener("click",function(){
  if(!audioCtx){
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    audioCtx=new AC();
    audioGain=audioCtx.createGain();audioGain.gain.value=0;
    var filt=audioCtx.createBiquadFilter();filt.type="lowpass";filt.frequency.value=420;
    audioGain.connect(filt);filt.connect(audioCtx.destination);
    [55,82.5,110.3].forEach(function(f,i){
      var o=audioCtx.createOscillator();o.type=i?"sine":"triangle";o.frequency.value=f;
      var g=audioCtx.createGain();g.gain.value=i?0.16:0.3;
      var lfo=audioCtx.createOscillator();lfo.frequency.value=0.05+i*0.037;
      var lg=audioCtx.createGain();lg.gain.value=0.08;
      lfo.connect(lg);lg.connect(g.gain);
      o.connect(g);g.connect(audioGain);o.start();lfo.start();
    });
    var nb=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate);
    var ch=nb.getChannelData(0),last=0;
    for(var i=0;i<ch.length;i++){var w=Math.random()*2-1;last=(last+0.02*w)/1.02;ch[i]=last*3.2;}
    var ns=audioCtx.createBufferSource();ns.buffer=nb;ns.loop=true;
    var ng=audioCtx.createGain();ng.gain.value=0.5;
    ns.connect(ng);ng.connect(audioGain);ns.start();
  }
  audioOn=!audioOn;
  if(audioCtx.state==="suspended")audioCtx.resume();
  audioGain.gain.linearRampToValueAtTime(audioOn?0.055:0,audioCtx.currentTime+1.2);
  audioBtn.textContent=audioOn?"🔊":"🔇";
  audioBtn.setAttribute("aria-label",audioOn?"كتم صوت الفضاء":"تشغيل صوت الفضاء");
});

/* ---------- حلقة الرسم: سلاسة أولاً ---------- */
var fpsEMA=60,lastFrame=performance.now(),frameCount=0,fpsT0=performance.now(),centerFade=1;
window.__atlasFps=function(){return Math.round(fpsEMA);};
function animate(now){
  requestAnimationFrame(animate);
  if(document.hidden)return;
  var dt=now-lastFrame;
  if(dt<1000/32&&!camAnim&&!dive)return; /* سقف ~30 عند الخمول */
  lastFrame=now;
  frameCount++;
  if(now-fpsT0>2000){
    fpsEMA=frameCount*1000/(now-fpsT0);frameCount=0;fpsT0=now;
    if(fpsEMA<24&&DPR>1){DPR=Math.max(1,DPR-0.25);renderer.setPixelRatio(DPR);resize();}
    else if(fpsEMA>55&&DPR<Math.min(window.devicePixelRatio||1,1.75)){
      DPR=Math.min(Math.min(window.devicePixelRatio||1,1.75),DPR+0.25);
      renderer.setPixelRatio(DPR);resize();}
  }
  var t=now*0.001;
  pointMats.forEach(function(m){m.uniforms.uTime.value=t;});
  skyDome.position.copy(camera.position);
  /* دوران خامل بطيء جداً للمجرات والقرص */
  Object.keys(galaxyGroups).forEach(function(k){galaxyGroups[k].rotation.y+=0.00035;});
  mwGroup.rotation.y+=0.00022;
  accretion.rotation.z+=0.0016;accretion2.rotation.z-=0.001;
  /* قرص متنفس + كسوف ميم دوري + تلاشي الثقب عند دخول مجرة */
  var breathe=1+Math.sin(t*0.9)*0.06;
  accretion.scale.set(breathe,breathe,1);
  accretion.material.opacity=0.46+Math.sin(t*0.9)*0.09;
  var eclipse=Math.max(0,Math.sin(t*0.121)-0.965)/0.035;
  meem.material.opacity=1-eclipse*0.75;
  var centerTarget=(mode==="universe")?1:0;
  centerFade+=(centerTarget-centerFade)*0.045;
  centerGroup.visible=centerFade>0.02;
  hole.material.transparent=true;hole.material.opacity=centerFade;
  accretion.material.opacity*=centerFade;accretion2.material.opacity=0.16*centerFade;
  sparks.material.opacity=0.85*centerFade;centerGlow.material.opacity=0.34*centerFade;photonRing.material.opacity=0.85*centerFade;
  shardGroup.rotation.y+=0.0022;
  shardGroup.children.forEach(function(s,i){s.rotation.y+=0.02;s.position.y=Math.sin(t*1.4+i)*0.5;});
  /* شرر تعليق جديد ينجذب للقرص ويذوب + ابتلاع شظية أثر */
  wallBursts=wallBursts.filter(function(b){
    var k=(now-b.t0)/1700;if(k>=1)return false;
    sparks.rotation.y-=0.01*(1-k);return true;});
  swallowBursts=swallowBursts.filter(function(b){
    var k=(now-b.t0)/1400;if(k>=1)return false;
    accretion.scale.setScalar(breathe*(1+Math.sin(k*Math.PI)*0.12));return true;});
  births=births.filter(function(b){
    var k=(now-b.t0)/2600;if(k<0)return true;if(k>=1){b.star.scale.setScalar(1);return false;}
    b.star.scale.setScalar(0.2+Math.sin(Math.min(1,k)*Math.PI)*1.6);return true;});
  /* مذنّب عابر */
  if(now>cometState.next&&mode==="universe"){cometState.t0=now;cometState.next=now+50000+Math.random()*30000;}
  if(cometState.t0){
    var ck=(now-cometState.t0)/4200;
    if(ck>=1){cometState.t0=0;comet.material.opacity=0;}
    else{
      comet.position.set(-34+ck*68,17-ck*13,-24);
      comet.material.opacity=Math.sin(ck*Math.PI)*0.9;
    }
  }
  dustPool.forEach(function(d){
    if(!d.s.visible)return;
    var dk2=(now-d.t0)/900;
    if(dk2>=1){d.s.visible=false;d.s.material.opacity=0;return;}
    d.s.material.opacity=(1-dk2)*0.75;
  });
  /* انجراف خامل للكاميرا بعد سكون */
  if(mode==="universe"&&!camAnim&&!Object.keys(pointers).length&&now-lastInteract>9000)
    orbit(Math.sin(t*0.24)*0.14,Math.cos(t*0.19)*0.08);
  lightThread.visible=(mode==="milkyway");
  sagLabel.visible=(mode==="milkyway");
  sagLabel.pos.copy(MW_POS);sagLabel.dy=34;
  sparks.rotation.y-=(gravityHold&&Date.now()-gravityHold>500&&Object.keys(pointers).length)?0.012:0.0012; /* جاذبية لمس */
  planetMeshes.forEach(function(m,i){m.rotation.y+=0.0012+i*0.00012;
    if(m.userData.clouds)m.userData.clouds.rotation.y+=0.00045;});
  flyby.forEach(function(f){if(f.mesh.userData.clouds)f.mesh.userData.clouds.rotation.y+=0.0006;});
  sunUniforms.uTime.value=t;
  sunGlow.scale.setScalar(34+Math.sin(t*1.7)*1.6+Math.sin(t*4.3)*0.7);
  sunGlow.material.opacity=0.78+Math.sin(t*2.3)*0.08;
  sunMesh.rotation.y+=0.0006;
  astronaut.position.y=earthP._mesh.position.y+2.6+Math.sin(t*0.8)*0.35;
  if(stageSphere&&mode==="planet"){
    if(stageSphere.userData.resetQ){
      stageSphere.quaternion.slerp(new THREE.Quaternion(),0.12);
      if(stageSphere.quaternion.angleTo(new THREE.Quaternion())<0.01)
        stageSphere.userData.resetQ=false;
    }else if(stageSphere.userData.faceSyria){
      var targetQ=new THREE.Quaternion().setFromEuler(
        new THREE.Euler(-0.55,-2.35,0));
      stageSphere.quaternion.slerp(targetQ,0.08);
      if(stageSphere.quaternion.angleTo(targetQ)<0.02)
        stageSphere.userData.faceSyria=false;
    }else if(!Object.keys(pointers).length&&Date.now()-lastInteract>6000){
      stageSphere.rotation.y+=0.0011;
    }
    if(syriaLine)syriaLine.quaternion.copy(stageSphere.quaternion);
    if(planumLine)planumLine.quaternion.copy(stageSphere.quaternion);
  }
  /* قصور التدوير */
  if(!Object.keys(pointers).length&&(Math.abs(vel.x)>0.4||Math.abs(vel.y)>0.4)){
    if(mode==="planet"&&stageSphere){
      var q=new THREE.Quaternion().setFromEuler(new THREE.Euler(vel.y*0.008,vel.x*0.008,0));
      stageSphere.quaternion.premultiply(q);
    }else orbit(vel.x,vel.y);
    vel.x*=0.92;vel.y*=0.92;
  }
  if(camAnim){
    var k=Math.min(1,(now-camAnim.t0)/camAnim.dur),e=ease(k);
    camera.position.lerpVectors(camAnim.p0,camAnim.p1,e);
    target.lerpVectors(camAnim.g0,camAnim.g1,e);
    if(k>=1){var d=camAnim.done;camAnim=null;if(d)d();}
  }
  if(dive){
    var dk=Math.min(1,(now-dive.t0)/dive.dur);
    /* تشوه أطراف وعمق ميداني عند ذروة الغوص بلا خطوط طولية */
    var peak=Math.sin(Math.min(1,dk*1.15)*Math.PI);
    camera.fov=58+peak*13;camera.updateProjectionMatrix();
    pointMats.forEach(function(m){
      m.uniforms.uDof.value=peak*0.85;
      m.uniforms.uFocus.value=Math.max(18,camera.position.distanceTo(target));
    });
    gradeEl.style.opacity=String(0.75+peak*0.45);
    sunMarker.scale.setScalar(2.2+dk*7);
    sunMarker.material.opacity=dk<0.3?1:Math.max(0,1-(dk-0.3)/0.25);
    var de=dk<0.5?2*dk*dk:1-Math.pow(-2*dk+2,2)/2;
    var pos=dive.path.getPoint(de);
    var ahead=dive.path.getPoint(Math.min(1,de+0.035));
    camera.position.copy(pos);
    target.lerpVectors(dive.look0,ahead,Math.min(1,dk*3));
    if(dk>0.3)target.copy(ahead);
    var nearF=null,nearD=1e9;
    flyby.forEach(function(f){var dz=Math.abs(camera.position.z-f.z);
      if(dz<nearD){nearD=dz;nearF=f;}});
    if(nearF&&nearD<85)target.lerp(nearF.mesh.position,0.55);
    /* كواكب العبور تظهر فعلياً عند الاقتراب منها */
    var active=null;
    flyby.forEach(function(f){
      var dz=Math.abs(camera.position.z-f.z);
      f.mesh.visible=dz<135;
      f.mesh.rotation.y+=0.004;
      if(dz<70)active=f;
    });
    if(active&&dive.lastFlyby!==active.planet.file){
      dive.lastFlyby=active.planet.file;
      if(navigator.vibrate)navigator.vibrate(8);
    }
    if(active){
      flybyLabel.visible=true;
      flybyLabel.el.textContent=active.planet.name+" · "+active.planet.dist;
      flybyLabel.pos.copy(active.mesh.position);flybyLabel.dy=-64;
    }else flybyLabel.visible=false;
    /* عدّاد المسافة */
    var phase,dist;
    if(dk<0.22){phase="مغادرة ذراع الجبار";
      dist=Math.round(26000*(1-dk/0.22)+900)+" سنة ضوئية";}
    else if(dk<0.42){phase="عبور سحابة أورت";
      dist=Math.round(60000*(1-(dk-0.22)/0.2)+4000).toLocaleString("en")+" وحدة فلكية";}
    else if(dk<0.86){phase="الكواكب الخارجية";
      dist=(30*(1-(dk-0.42)/0.44)+1).toFixed(1)+" وحدة فلكية";}
    else{phase="الوصول إلى المجموعة الشمسية";dist="1 وحدة فلكية";}
    hudDist.textContent="المسافة إلى الشمس: "+dist;
    if(hudPhase.textContent!==phase)hudPhase.textContent=phase;
    if(dk>=1){dive=null;camera.fov=58;camera.updateProjectionMatrix();
      pointMats.forEach(function(m){m.uniforms.uDof.value=0;});
      gradeEl.style.opacity="1";goSolar();}
  }
  camera.lookAt(target);
  /* التسميات حسب الوضع */
  Object.keys(galaxyLabels).forEach(function(k){
    var L=galaxyLabels[k];
    L.visible=(mode==="universe");
    L.pos.copy(galaxyGroups[k].position);L.dy=-54;
  });
  ARTICLES.forEach(function(a,i){
    var L=articleLabels[i];
    L.visible=((mode==="galaxy"||mode==="article")&&a.galaxy===currentGalaxy);
    a._star.getWorldPosition(L.pos);L.dy=-24;
  });
  mwLabel.visible=(mode==="universe");
  mwLabel.pos.copy(MW_POS);mwLabel.dy=-64;
  sunMarkLabel.visible=(mode==="milkyway");
  sunMarkLabel.pos.copy(sunMarkerWorld);sunMarkLabel.dy=-30;
  centerLabel.visible=false; /* لا اسم عائم للمركز */
  centerLabel.pos.set(0,-4.6,0);centerLabel.dy=0;
  armLabels.forEach(function(L,i){
    L.visible=(mode==="milkyway");
    var a=[2.4,4.2,0.6][i]+mwGroup.rotation.y;
    L.pos.set(MW_POS.x+Math.cos(a)*13,MW_POS.y+3,MW_POS.z+Math.sin(a)*13);
    L.dy=0;
  });
  planetLabels.forEach(function(L,i){
    L.visible=(mode==="solar");
    L.pos.copy(SOLAR).add(PLANETS[i]._mesh.position);
    L.dy=(i%2?-1:1)*(PLANETS[i].r*4+16);
  });
  sunLabel.visible=(mode==="solar");
  sunLabel.pos.copy(SOLAR);sunLabel.dy=-52;
  if(mode!=="dive")flybyLabel.visible=false;
  syriaLabel.visible=(mode==="planet"&&stagePlanet&&stagePlanet.file==="earth");
  if(syriaLabel.visible){
    var sp=latLon(35,38,13.4).applyQuaternion(stageSphere.quaternion);
    syriaLabel.visible=sp.clone().normalize().dot(
      camera.position.clone().sub(PLANET_STAGE).normalize())>0.25;
    syriaLabel.pos.copy(PLANET_STAGE).add(sp);syriaLabel.dy=-18;
  }
  planumLabel.visible=(mode==="planet"&&stagePlanet&&stagePlanet.file==="mars");
  if(planumLabel.visible){
    var pp=latLon(-12.3,256.1,13.4).applyQuaternion(stageSphere.quaternion);
    planumLabel.visible=pp.clone().normalize().dot(
      camera.position.clone().sub(PLANET_STAGE).normalize())>0.25;
    planumLabel.pos.copy(PLANET_STAGE).add(pp);planumLabel.dy=-18;
  }
  whisperEl.style.display=(mode==="universe"&&questionEl.hidden&&(now%26000)<9000)?"block":"none";
  solarGroup.visible=(mode==="solar"||(mode==="dive"&&dive&&performance.now()-dive.t0>dive.dur*0.8));
  if(mode==="solar"){
    var nearP=null,nearPD=1e9;
    PLANETS.forEach(function(pl){
      var wp=pl._mesh.position.clone().add(SOLAR);
      var d=camera.position.distanceTo(wp);
      if(pl._orbit)pl._orbit.material.opacity=0.22+0.5*Math.max(0,1-d/190);
      if(d<nearPD){nearPD=d;nearP=pl;}
    });
    if(nearP){
      var tp=planetThreadGeo.attributes.position;
      tp.setXYZ(0,0,0,0);
      tp.setXYZ(1,nearP._mesh.position.x,nearP._mesh.position.y,nearP._mesh.position.z);
      tp.needsUpdate=true;
      planetThread.material.opacity=0.34*Math.max(0,1-nearPD/220);
    }
  }else planetThread.material.opacity=0;
  planetGroup.visible=(mode==="planet");
  mwGroup.visible=(mode!=="solar"&&mode!=="planet");
  /* centerGroup يديره تلاشي centerFade أعلاه */
  Object.keys(galaxyGroups).forEach(function(k){
    galaxyGroups[k].visible=(mode==="universe"||((mode==="galaxy"||mode==="article")&&k===currentGalaxy));
  });
  renderer.render(scene,camera);
  projectLabels();
}
resize();
requestAnimationFrame(animate);
/* ذاكرة موضع: استعادة آخر موضع حتى 30 يوماً */
try{
  var savedPos=JSON.parse(localStorage.getItem("monadAtlasPos")||"null");
  if(savedPos&&Date.now()-savedPos.ts<30*864e5){
    if(savedPos.mode==="galaxy"&&galaxyGroups[savedPos.galaxy])goGalaxy(savedPos.galaxy);
    else if(savedPos.mode==="article"){
      var ra=ARTICLES.filter(function(x){return x.slug===savedPos.slug;})[0];
      if(ra){currentGalaxy=ra.galaxy;openArticle(ra);}
    }
    else if(savedPos.mode==="milkyway")goMilkyWay();
    else if(savedPos.mode==="solar")goSolar();
    else if(savedPos.mode==="planet"){
      var rp=PLANETS.filter(function(x){return x.file===savedPos.planet;})[0];
      if(rp)goPlanet(rp);
    }
  }
}catch(e){}
addEventListener("keydown",function(e){
  if(e.key==="Escape")backBtn.click();
});
window.__atlasMode=function(){return mode;};
window.__atlasGo={universe:goUniverse,galaxy:goGalaxy,milkyway:goMilkyWay,
  dive:startDive,solar:goSolar,planet:goPlanet,article:openArticle};
})();
