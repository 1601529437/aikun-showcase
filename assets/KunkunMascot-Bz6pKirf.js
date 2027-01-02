import{r as o,j as r}from"./vendor-react-5TPL3RWa.js";import{u as rt,a as Lt,e as Bt,b as Dt,p as de,f as $e,c as fe,d as Mt}from"./index-D--Ca0Lp.js";import{r as Ct}from"./warranty-DTKaKjsb.js";import{u as Nt,b as It}from"./vendor-router-BmMDJaZH.js";const Ve={idle:"renders/kunkun-3d-idle.png",wink:"renders/kunkun-3d-wink.png",bow:"renders/kunkun-3d-bow.png",warn:"renders/kunkun-3d-warn.png",yawn:"renders/kunkun-3d-yawn.png"},Ut=["idle","wink","bow","warn","yawn"],jt=`
  precision highp float;

  attribute vec2 a_uv;

  uniform float u_time;
  uniform vec2 u_look;     // smoothed cursor target (-1..1)
  uniform float u_drag;    // 0..1 picked up & dragged
  uniform float u_velX;    // horizontal drag velocity (-1..1)
  uniform float u_hop;     // 0..1 jump bounce progress
  uniform float u_bow;     // 0..1 polite forward bow weight
  uniform float u_yawn;    // 0..1 sleepy nod weight
  uniform float u_warn;    // 0..1 earnest warn tilt weight

  varying vec2 v_uv;
  varying vec3 v_norm;
  varying float v_depth;

  mat2 rot2(float a) {
    float s = sin(a), c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    v_uv = a_uv;

    // Centered plane coords in [-1, 1], +Y up
    vec2 p = vec2((a_uv.x - 0.5) * 2.0, (0.5 - a_uv.y) * 2.0);

    // Sculpted 3D depth map matching the aligned 512x512 studio figurine silhouette:
    // Head center approx (0.0, +0.34), radius ~0.46; Torso center (0.0, -0.34), width ~0.34
    vec2 headDelta = vec2(p.x / 0.48, (p.y - 0.34) / 0.46);
    float headR2 = dot(headDelta, headDelta);
    float zHead = sqrt(max(0.0, 1.0 - headR2)) * 0.34;

    vec2 bodyDelta = vec2(p.x / 0.40, (p.y + 0.34) / 0.56);
    float bodyR2 = dot(bodyDelta, bodyDelta);
    float zBody = sqrt(max(0.0, 1.0 - bodyR2)) * 0.20;

    float z = max(zHead, zBody);
    v_depth = z;

    // Approximate surface normal for live studio rim light & subtle specular sweep
    vec3 nHead = normalize(vec3(headDelta * 0.72, max(0.25, sqrt(max(0.0, 1.0 - headR2)))));
    vec3 nBody = normalize(vec3(bodyDelta * 0.62, max(0.30, sqrt(max(0.0, 1.0 - bodyR2)))));
    v_norm = normalize(mix(nBody, nHead, smoothstep(-0.08, 0.14, p.y)));

    // Articulated skeletal region weights
    float headW = smoothstep(-0.08, 0.16, p.y);
    float bodyW = smoothstep(-0.82, -0.10, p.y);
    float legW  = smoothstep(-0.28, -0.84, p.y);
    float armW  = smoothstep(0.26, 0.56, abs(p.x)) * (1.0 - headW) * (1.0 - legW);

    vec3 pos = vec3(p, z);

    // 1. Subtle natural breathing (chest expands gently, head lifts slightly)
    float breath = sin(u_time * 2.35) * (1.0 - u_drag * 0.5);
    pos.x *= 1.0 + breath * 0.012 * bodyW * (1.0 - headW * 0.6);
    pos.y += breath * 0.013 * (0.4 + 0.6 * headW);

    // 2. Articulated head 3D turn & tilt toward mouse cursor (around neck pivot y = -0.02)
    vec3 neck = vec3(0.0, -0.02, 0.04);
    vec3 hp = pos - neck;
    float headYaw = clamp(u_look.x, -1.0, 1.0) * 0.34 * (1.0 - u_bow * 0.45) - u_velX * 0.16;
    float headPitch = clamp(u_look.y, -1.0, 1.0) * 0.22 * (1.0 - u_bow * 0.5)
                    + u_bow * 0.24
                    + u_yawn * (0.12 + sin(u_time * 1.55) * 0.07);
    float headRoll = clamp(u_look.x, -1.0, 1.0) * -0.085
                   + sin(u_time * 1.55) * 0.032 * (1.0 - u_drag)
                   + u_warn * 0.035
                   + u_yawn * sin(u_time * 0.95) * 0.075;

    hp.xz *= rot2(headYaw * headW);
    hp.yz *= rot2(headPitch * headW);
    hp.xy *= rot2(headRoll * headW);
    pos = neck + hp;

    // 3. Subtle arm sway & playful lift when dragging or jumping
    float hopArc = sin(u_hop * 3.14159265);
    pos.y += armW * (sin(u_time * 2.6 + sign(p.x)) * 0.016 + (u_drag * 0.055 + hopArc * 0.045));

    // 4. Dangling leg swing when picked up & dragged!
    if (u_drag > 0.005) {
      float kickPhase = sin(u_time * 12.5 + sign(p.x) * 1.55);
      pos.x += legW * u_drag * (kickPhase * 0.052 - u_velX * 0.095);
      pos.y += legW * u_drag * abs(kickPhase) * 0.028;
    }

    // 5. Whole-body hip/foot pivot: polite bow, drag pendulum swing, idle weight shift
    vec3 pivot = mix(vec3(0.0, -0.82, 0.0), vec3(0.0, 0.42, 0.0), u_drag);
    vec3 q = pos - pivot;
    float bodyRoll = -u_velX * 0.28 * (0.4 + 0.6 * u_drag)
                   + sin(u_time * 1.3) * 0.018 * (1.0 - u_drag)
                   + u_yawn * sin(u_time * 0.95) * 0.03;
    float bodyYaw = clamp(u_look.x, -1.0, 1.0) * 0.14;
    float bodyPitch = u_bow * 0.22 + clamp(u_look.y, -1.0, 1.0) * 0.08 - u_drag * 0.07;

    q.xz *= rot2(bodyYaw);
    q.yz *= rot2(bodyPitch);
    q.xy *= rot2(bodyRoll);
    pos = pivot + q;

    // 6. Elastic squash-and-stretch on jump / poke / landing
    float sq = sin(u_hop * 3.14159265 * 2.0) * 0.055 * (1.0 - u_hop * 0.45);
    pos.y = (pos.y + 0.84) * (1.0 + sq) - 0.84 + hopArc * 0.13 + u_drag * 0.05;
    pos.x *= 1.0 - sq * 0.55;

    // Perspective projection (telephoto boutique lens for natural 3D depth without distortion)
    float camZ = 4.2;
    float persp = camZ / (camZ - pos.z);
    // Keep slight padding inside canvas so jumps & swings never clip edges
    vec2 screen = pos.xy * persp * 0.86;
    screen.y -= 0.03;

    gl_Position = vec4(screen, 0.0, 1.0);
  }
`,Xt=`
  precision highp float;

  uniform sampler2D u_texA;
  uniform sampler2D u_texB;
  uniform float u_mix;      // 0 = texA, 1 = texB
  uniform vec2 u_look;
  uniform float u_time;
  uniform float u_sparkle;  // 0..1 golden star shimmer intensity (idle/wink)

  varying vec2 v_uv;
  varying vec3 v_norm;
  varying float v_depth;

  void main() {
    vec4 colA = texture2D(u_texA, v_uv);
    vec4 colB = texture2D(u_texB, v_uv);

    // Smooth premultiplied-safe crossfade between studio poses
    vec4 c = mix(colA, colB, u_mix);
    float alpha = c.a;

    // Soft floating golden 4-point sparkle near pointing hand / crystal pyramid
    vec3 sparkleCol = vec3(0.0);
    float sparkleAlpha = 0.0;
    if (u_sparkle > 0.02) {
      vec2 spCenter = vec2(0.76, 0.41 + sin(u_time * 3.1) * 0.018);
      vec2 d = (v_uv - spCenter) * vec2(1.0, 1.15);
      float ang = u_time * 0.85;
      float ca = cos(ang), sa = sin(ang);
      vec2 dr = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca);
      float starCore = exp(-length(d) * 26.0);
      float rayX = exp(-abs(dr.y) * 95.0) * exp(-abs(dr.x) * 14.0);
      float rayY = exp(-abs(dr.x) * 95.0) * exp(-abs(dr.y) * 14.0);
      float twinkle = 0.65 + 0.35 * sin(u_time * 4.4);
      float glow = clamp((starCore * 0.9 + (rayX + rayY) * 0.85) * twinkle * u_sparkle, 0.0, 1.0);
      sparkleCol = vec3(1.0, 0.86, 0.42) * glow;
      sparkleAlpha = glow * 0.88;
    }

    if (alpha < 0.02 && sparkleAlpha < 0.02) discard;

    // Subtle live cursor-reactive studio lighting sheen so the figurine feels truly 3D-lit
    vec3 n = normalize(v_norm);
    vec3 lightDir = normalize(vec3(u_look.x * 0.65 + 0.22, -u_look.y * 0.55 + 0.42, 0.95));
    float spec = pow(max(dot(n, normalize(lightDir + vec3(0.0, 0.0, 1.0))), 0.0), 18.0);
    float rim = pow(1.0 - max(n.z, 0.0), 2.4);

    // c.rgb is already premultiplied by alpha via UNPACK_PREMULTIPLY_ALPHA_WEBGL = 1
    vec3 outRgb = c.rgb;
    outRgb += vec3(1.0, 0.96, 0.88) * spec * 0.065 * v_depth * 3.0 * alpha;
    outRgb += vec3(1.0, 0.94, 0.86) * rim * 0.045 * alpha;
    outRgb += sparkleCol * (1.0 - alpha * 0.25);
    float outAlpha = clamp(alpha + sparkleAlpha * (1.0 - alpha), 0.0, 1.0);
    gl_FragColor = vec4(outRgb, outAlpha);
  }
`;function Ot(t,a){const h=[],v=[];for(let E=0;E<=a;E++){const b=E/a;for(let A=0;A<=t;A++){const z=A/t;h.push(z,b)}}const L=t+1;for(let E=0;E<a;E++)for(let b=0;b<t;b++){const A=E*L+b,z=A+1,f=A+L,O=f+1;v.push(A,f,z,z,f,O)}return{uvs:new Float32Array(h),indices:new Uint16Array(v)}}function Ke(t,a,h){const v=t.createShader(a);return v?(t.shaderSource(v,h),t.compileShader(v),t.getShaderParameter(v,t.COMPILE_STATUS)?v:(t.deleteShader(v),null)):null}function Je(t){const a=t.createTexture();return a?(t.bindTexture(t.TEXTURE_2D,a),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),a):null}function Wt({pose:t,dragging:a,dragVelX:h,jumpSeq:v,baseUrl:L,fallbackAlt:E}){const b=o.useRef(null),{tier:A}=rt(),[z,f]=o.useState(!1),O=o.useRef({pose:t,dragging:a,dragVelX:h,tier:A});O.current={pose:t,dragging:a,dragVelX:h,tier:A};const C=o.useRef({active:!1,progress:0}),N=o.useRef(v);return v!==N.current&&(N.current=v,C.current={active:!0,progress:0}),o.useEffect(()=>{const d=b.current;if(!d)return;const e=d.getContext("webgl",{alpha:!0,antialias:!0,premultipliedAlpha:!0,powerPreference:"low-power"});if(!e){f(!0);return}const g=Ke(e,e.VERTEX_SHADER,jt),B=Ke(e,e.FRAGMENT_SHADER,Xt);if(!g||!B){g&&e.deleteShader(g),B&&e.deleteShader(B),f(!0);return}const u=e.createProgram();if(!u){e.deleteShader(g),e.deleteShader(B),f(!0);return}if(e.attachShader(u,g),e.attachShader(u,B),e.linkProgram(u),!e.getProgramParameter(u,e.LINK_STATUS)){e.deleteProgram(u),e.deleteShader(g),e.deleteShader(B),f(!0);return}const ne=Ot(32,36),pe=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,pe),e.bufferData(e.ARRAY_BUFFER,ne.uvs,e.STATIC_DRAW);const ue=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,ue),e.bufferData(e.ELEMENT_ARRAY_BUFFER,ne.indices,e.STATIC_DRAW),e.useProgram(u);const he=e.getAttribLocation(u,"a_uv");e.enableVertexAttribArray(he),e.vertexAttribPointer(he,2,e.FLOAT,!1,0,0);const we=e.getUniformLocation(u,"u_texA"),Le=e.getUniformLocation(u,"u_texB"),_e=e.getUniformLocation(u,"u_mix"),S=e.getUniformLocation(u,"u_time"),T=e.getUniformLocation(u,"u_look"),Be=e.getUniformLocation(u,"u_drag"),P=e.getUniformLocation(u,"u_velX"),ge=e.getUniformLocation(u,"u_hop"),I=e.getUniformLocation(u,"u_bow"),De=e.getUniformLocation(u,"u_yawn"),Y=e.getUniformLocation(u,"u_warn"),Me=e.getUniformLocation(u,"u_sparkle"),oe=new Map,re=Je(e);let ce=!1;for(const c of Ut){const m=Je(e);m&&oe.set(c,m);const p=new Image;p.decoding="async",p.onload=()=>{ce||!m||(e.bindTexture(e.TEXTURE_2D,m),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,p),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE))},p.src=`${L}${Ve[c]}`}const ve=()=>{const c=d.getBoundingClientRect(),m=Math.max(48,Math.round(c.width||132)),p=Math.max(48,Math.round(c.height||142)),l=Math.min(window.devicePixelRatio||1,2),$=Math.round(m*l),M=Math.round(p*l);(d.width!==$||d.height!==M)&&(d.width=$,d.height=M,e.viewport(0,0,$,M))};ve();const W=typeof ResizeObserver<"u"?new ResizeObserver(ve):null;W==null||W.observe(d);const G={x:0,y:0},U={x:0,y:0},be=c=>{if(c.pointerType!=="mouse"&&!O.current.dragging)return;const m=d.getBoundingClientRect(),p=m.left+m.width*.5,l=m.top+m.height*.36;G.x=Math.max(-1,Math.min(1,(c.clientX-p)/360)),G.y=Math.max(-1,Math.min(1,(c.clientY-l)/320))},Q=()=>{G.x=0,G.y=0};window.addEventListener("pointermove",be,{passive:!0}),document.addEventListener("mouseleave",Q);let F=O.current.pose,Z=O.current.pose,D=1,_=0,j=0,X=0,y=0,R=0,ae=0,q=0,x=performance.now(),ee=0;e.clearColor(0,0,0,0),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);const te=c=>{ee=window.requestAnimationFrame(te);const m=Math.min(.05,Math.max(.001,(c-x)/1e3));if(x=c,document.hidden)return;const p=O.current,l=p.tier===2;l||(q+=m),p.pose!==Z&&(F=D>.5?Z:F,Z=p.pose,D=l?1:0),D<1&&(D=l?1:Math.min(1,D+m/.24));const $=l?1:1-Math.exp(-m*8);U.x+=(G.x-U.x)*$,U.y+=(G.y-U.y)*$,_+=((p.dragging?1:0)-_)*(1-Math.exp(-m*11));const M=p.dragging?Math.max(-1,Math.min(1,p.dragVelX)):0;j+=(M-j)*(1-Math.exp(-m*10));const H=l?1:1-Math.exp(-m*7.5);X+=((p.pose==="bow"?1:0)-X)*H,y+=((p.pose==="yawn"?1:0)-y)*H,R+=((p.pose==="warn"?1:0)-R)*H,ae+=((p.pose==="wink"&&!p.dragging?1:0)-ae)*H;let le=0;C.current.active&&!l&&(C.current.progress+=m/.48,C.current.progress>=1?(C.current.active=!1,C.current.progress=0):le=C.current.progress),e.clear(e.COLOR_BUFFER_BIT);const se=oe.get(F)||re,xe=oe.get(Z)||re;e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,se),e.uniform1i(we,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,xe),e.uniform1i(Le,1);const Ee=D*D*(3-2*D);e.uniform1f(_e,Ee),e.uniform1f(S,q),e.uniform2f(T,U.x,U.y),e.uniform1f(Be,_),e.uniform1f(P,j),e.uniform1f(ge,le),e.uniform1f(I,X),e.uniform1f(De,y),e.uniform1f(Y,R),e.uniform1f(Me,ae),e.drawElements(e.TRIANGLES,ne.indices.length,e.UNSIGNED_SHORT,0)};return ee=window.requestAnimationFrame(te),()=>{ce=!0,window.cancelAnimationFrame(ee),W==null||W.disconnect(),window.removeEventListener("pointermove",be),document.removeEventListener("mouseleave",Q),oe.forEach(c=>e.deleteTexture(c)),re&&e.deleteTexture(re),e.deleteBuffer(pe),e.deleteBuffer(ue),e.deleteProgram(u),e.deleteShader(g),e.deleteShader(B)}},[L]),z?r.jsx("img",{src:`${L}${Ve[t]}`,alt:E,style:{width:"100%",height:"100%",objectFit:"contain",pointerEvents:"none",userSelect:"none"},draggable:!1}):r.jsx("canvas",{ref:b,"aria-hidden":"true",style:{width:"100%",height:"100%",display:"block",pointerEvents:"none",userSelect:"none"}})}const Ft="_root_1i11n_3",Ht="_avatarShell_1i11n_32",zt="_avatarBtn_1i11n_36",Yt="_stage3d_1i11n_40",Gt="_frame_1i11n_45",qt="_bubble_1i11n_55",$t="_bubbleDot_1i11n_136",Vt="_bubbleText_1i11n_161",Kt="_bubbleClose_1i11n_166",Jt="_floorShadow_1i11n_210",Qt="_imgStack_1i11n_281",Zt="_stateImg_1i11n_293",en="_frameSheen_1i11n_314",tn="_collapseBtn_1i11n_355",nn="_menu_1i11n_417",on="_menuHead_1i11n_452",rn="_menuHeadTop_1i11n_460",an="_menuStatus_1i11n_468",sn="_statusDot_1i11n_479",un="_menuTip_1i11n_503",cn="_expandBtn_1i11n_512",ln="_menuActions_1i11n_540",dn="_menuItem_1i11n_545",fn="_menuItemPrimary_1i11n_589",mn="_menuArrow_1i11n_602",pn="_countBadge_1i11n_611",hn="_pokeBtn_1i11n_628",wn="_pokeDot_1i11n_665",_n="_headBtns_1i11n_714",gn="_resetBtn_1i11n_721",s={root:Ft,avatarShell:Ht,avatarBtn:zt,stage3d:Yt,frame:Gt,bubble:qt,bubbleDot:$t,bubbleText:Vt,bubbleClose:Kt,floorShadow:Jt,imgStack:Qt,stateImg:Zt,frameSheen:en,collapseBtn:tn,menu:nn,menuHead:on,menuHeadTop:rn,menuStatus:an,statusDot:sn,menuTip:un,expandBtn:cn,menuActions:ln,menuItem:dn,menuItemPrimary:fn,menuArrow:mn,countBadge:pn,pokeBtn:hn,pokeDot:wn,headBtns:_n,resetBtn:gn},me="/aikun-showcase/".replace(/\/?$/,"/"),vn=["wink","bow","warn","yawn"],bn={wink:`${me}renders/kunkun-wink.jpg`,bow:`${me}renders/kunkun-bow.jpg`,warn:`${me}renders/kunkun-warn.jpg`,yawn:`${me}renders/kunkun-yawn.jpg`},Qe={wink:"小坤眨眼安利",bow:"小坤鞠躬致谢",warn:"小坤举牌提醒看清质保",yawn:"小坤发呆打哈欠"},Ze={warn:"操心掌柜",bow:"致谢掌柜",yawn:"犯困掌柜",wink:"当班掌柜"},Se=["随便逛逛，有拿不准的尽管戳我。","先看清规格和质保，再下手更踏实。","挑花眼了就喊我，我帮你理一理。","买对不买贵，合适自己的才最值。","下单前多看一眼，售后少操一份心。","不着急，慢慢挑，我就在这儿守着。"],xn="这款按规格短保或高单价，看清条款再拍哦",En="质保和选购条款都在这页，慢慢看清再拍更安心哦",Tn="已放进随身袋啦，随时点我一键核价",yn="慢慢挑不着急，拿不准戳我就行",Rn="随身袋还空着，先去挑两件合眼的吧",et="aikun:mascot-bow",at="aikun_mascot_collapsed_v1",Ie="aikun_mascot_pos_v1",tt="kunkun-mascot-menu",kn=6,Pe=12,nt=72;function st(){return typeof window>"u"?{w:1280,h:800}:{w:window.innerWidth,h:window.innerHeight}}function Ue(t){return t?{w:46,h:46}:typeof window<"u"&&window.innerWidth<=640?{w:96,h:102}:{w:136,h:144}}function je(t,a,h,v){const L=st(),E=Math.max(Pe,L.w-h-Pe),b=Math.max(nt,L.h-v-Pe);return{x:Math.round(Math.min(Math.max(Pe,t),E)),y:Math.round(Math.min(Math.max(nt,a),b))}}function An(){try{if(typeof window>"u")return null;const t=window.localStorage.getItem(Ie);if(!t)return null;const a=JSON.parse(t);if(typeof(a==null?void 0:a.x)!="number"||typeof(a==null?void 0:a.y)!="number"||!Number.isFinite(a.x)||!Number.isFinite(a.y))return null;const h=Ue(it());return je(a.x,a.y,h.w,h.h)}catch{return null}}function Ne(t){try{t?window.localStorage.setItem(Ie,JSON.stringify(t)):window.localStorage.removeItem(Ie)}catch{}}const ot=4500,Sn=5e3,Pn=3e4,Ln=350,Bn=480,Dn=["/admin","/login","/checkout"],Mn=["/doc","/aboutgemini","/gpt","/gemini-pro","/chatgpt-plus","/ai-compare","/gemini-vs-chatgpt","/chatgpt-plus-vs-pro","/gemini-pro-vs-ultra","/chatgpt-daichong","/codex-credits-guide"];function Xe(t,a){return t===a||t.startsWith(`${a}/`)}function Cn(t){return Dn.some(a=>Xe(t,a))}function Nn(t){return Mn.some(a=>Xe(t,a))}function it(){try{if(typeof window>"u")return!1;const t=window.localStorage.getItem(at);return t==="1"||t==="true"}catch{return!1}}function In(t){try{window.localStorage.setItem(at,t?"1":"0")}catch{}}function Wn(){const{pathname:t}=Nt(),a=It(),{count:h,open:v,setOpen:L}=Lt(),{isOpen:E,product:b}=Bt(),{toast:A}=Dt(),{tier:z}=rt(),f=Cn(t)||v,O=h>0&&!v,C=Xe(t,"/catalog"),N=z===2,[d,e]=o.useState(it),[g,B]=o.useState(An),[u,ne]=o.useState(!1),[pe,ue]=o.useState(0),[he,we]=o.useState(0),[Le,_e]=o.useState(!1),[S,T]=o.useState(!1),[Be,P]=o.useState(!1),[ge,I]=o.useState(!1),[De,Y]=o.useState(!1),[Me,oe]=o.useState(0),[re,ce]=o.useState(!1),[ve,W]=o.useState(null),[G,U]=o.useState(!1),[be,Q]=o.useState(!1),F=o.useRef(null),Z=o.useRef(null),D=o.useRef(null),_=o.useRef(null),j=o.useRef(null),X=o.useRef(null),y=o.useRef(null),R=o.useRef(null),ae=o.useRef(h),q=o.useRef(!1),x=o.useRef(null),ee=o.useRef(0),te=o.useRef(!1),c=o.useRef(null),m=o.useMemo(()=>{if(!E||!b)return!1;const n=Ct(b),i=n.defaultWarranty.days;return!n.uniform||i!==null&&i<=7||Number(b.price)>=300},[E,b]),p=Nn(t),l=m||p?"warn":re?"bow":G?"yawn":"wink",$=Se[Me%Se.length]??Se[0],M=l==="warn"?m?xn:En:l==="bow"?ve||Tn:l==="yawn"?yn:$,H=o.useCallback(()=>{f||d||(P(!0),_.current!==null&&window.clearTimeout(_.current),_.current=window.setTimeout(()=>{_.current=null,P(!1)},ot))},[d,f]),le=o.useCallback(()=>{N||(we(n=>n+1),R.current!==null&&(window.cancelAnimationFrame(R.current),R.current=null),y.current!==null&&(window.clearTimeout(y.current),y.current=null),Q(!1),R.current=window.requestAnimationFrame(()=>{R.current=null,Q(!0),y.current=window.setTimeout(()=>{y.current=null,Q(!1)},Bn)}))},[N]),se=o.useCallback(n=>{const i=typeof n=="string"?n.trim():"";ce(!0),W(i||null),j.current!==null&&window.clearTimeout(j.current),j.current=window.setTimeout(()=>{j.current=null,ce(!1),W(null)},Sn)},[]);o.useEffect(()=>{if(f||d){_.current!==null&&(window.clearTimeout(_.current),_.current=null),P(!1);return}return P(!0),_.current!==null&&window.clearTimeout(_.current),_.current=window.setTimeout(()=>{_.current=null,P(!1)},ot),()=>{_.current!==null&&(window.clearTimeout(_.current),_.current=null)}},[d,f,l,M]),o.useEffect(()=>{const n=ae.current;ae.current=h,h>n&&(se(),H())},[h,H,se]),o.useEffect(()=>{const n=i=>{const w=i.detail;let k;if(typeof w=="string")k=w;else if(w&&typeof w=="object"&&"message"in w){const V=w.message;typeof V=="string"&&(k=V)}se(k),H()};return window.addEventListener(et,n),()=>window.removeEventListener(et,n)},[H,se]),o.useEffect(()=>{if(f){x.current!==null&&(window.clearTimeout(x.current),x.current=null),q.current=!1,U(!1);return}ee.current=Date.now();const n=()=>{x.current!==null&&window.clearTimeout(x.current),x.current=window.setTimeout(()=>{x.current=null,q.current=!0,U(!0)},Pn)},i=()=>{const w=Date.now();!q.current&&w-ee.current<Ln||(ee.current=w,q.current&&(q.current=!1,U(!1)),n())};return n(),window.addEventListener("pointerdown",i,{passive:!0}),window.addEventListener("keydown",i,{passive:!0}),window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("mousemove",i,{passive:!0}),()=>{window.removeEventListener("pointerdown",i),window.removeEventListener("keydown",i),window.removeEventListener("scroll",i),window.removeEventListener("mousemove",i),x.current!==null&&(window.clearTimeout(x.current),x.current=null)}},[f]),o.useEffect(()=>{T(!1),I(!1),Y(!1)},[t]),o.useEffect(()=>{f&&(T(!1),P(!1),I(!1),Y(!1))},[f]),o.useEffect(()=>{if(!S||f)return;const n=w=>{const k=F.current;k&&w.target instanceof Node&&k.contains(w.target)||(T(!1),de())},i=w=>{var k;w.key==="Escape"&&(T(!1),de(),(k=Z.current)==null||k.focus({preventScroll:!0}))};return document.addEventListener("pointerdown",n),document.addEventListener("keydown",i),()=>{document.removeEventListener("pointerdown",n),document.removeEventListener("keydown",i)}},[f,S]),o.useEffect(()=>{if(!S||f)return;const n=window.requestAnimationFrame(()=>{var i;(i=D.current)==null||i.focus({preventScroll:!0})});return()=>window.cancelAnimationFrame(n)},[f,S]),o.useEffect(()=>{N&&(R.current!==null&&(window.cancelAnimationFrame(R.current),R.current=null),y.current!==null&&(window.clearTimeout(y.current),y.current=null),Q(!1))},[N]),o.useEffect(()=>{if(!g)return;const n=()=>{var V,Te;const i=Ue(d),w=((V=F.current)==null?void 0:V.offsetWidth)||i.w,k=((Te=F.current)==null?void 0:Te.offsetHeight)||i.h;B(K=>{if(!K)return null;const ie=je(K.x,K.y,w,k);return ie.x===K.x&&ie.y===K.y?K:(Ne(ie),ie)})};return n(),window.addEventListener("resize",n,{passive:!0}),()=>window.removeEventListener("resize",n)},[d,!!g]),o.useEffect(()=>()=>{var n;_.current!==null&&window.clearTimeout(_.current),j.current!==null&&window.clearTimeout(j.current),X.current!==null&&window.clearTimeout(X.current),y.current!==null&&window.clearTimeout(y.current),R.current!==null&&window.cancelAnimationFrame(R.current),x.current!==null&&window.clearTimeout(x.current),(n=c.current)==null||n.call(c),c.current=null},[]);const xe=o.useCallback(n=>{e(n),In(n),T(!1),P(!1),I(!1),Y(!1)},[]),Ee=o.useCallback(()=>{C?window.scrollTo({top:0,behavior:N?"auto":"smooth"}):a("/catalog")},[N,C,a]),ut=n=>{n.pointerType!=="mouse"||De||I(!0)},ct=n=>{n.pointerType==="mouse"&&(I(!1),Y(!1))},lt=n=>{n.stopPropagation(),P(!1),I(!1),Y(!0),de()},dt=n=>{n.stopPropagation(),de(),xe(!0)},ft=n=>{n.stopPropagation(),fe(1.04),xe(!1)},mt=n=>{n.stopPropagation(),fe(1.02),B(null),Ne(null),T(!1)},pt=n=>{var Ye;if(n.pointerType==="mouse"&&n.button!==0)return;const i=F.current;if(!i)return;(Ye=c.current)==null||Ye.call(c);const w=i.getBoundingClientRect(),k=n.pointerId,V=n.clientX,Te=n.clientY,K=w.left,ie=w.top,Oe=Ue(d),kt=w.width||Oe.w,At=w.height||Oe.h;let ye=!1,Re=null,We=V,Fe=performance.now();const He=J=>{if(J.pointerId!==k)return;const Ae=J.clientX-V,Ge=J.clientY-Te;if(!ye&&Math.hypot(Ae,Ge)<kn)return;ye||(ye=!0,ne(!0),T(!1),P(!1),I(!1)),J.preventDefault();const qe=performance.now(),St=Math.max(8,qe-Fe),Pt=(J.clientX-We)/St*18;We=J.clientX,Fe=qe,ue(Math.max(-1,Math.min(1,Pt/14))),Re=je(K+Ae,ie+Ge,kt,At),B(Re)},ze=()=>{window.removeEventListener("pointermove",He),window.removeEventListener("pointerup",ke),window.removeEventListener("pointercancel",ke),c.current=null},ke=J=>{J.pointerId===k&&(ze(),ye&&(ne(!1),ue(0),we(Ae=>Ae+1),te.current=!0,window.setTimeout(()=>{te.current=!1},0),Re&&Ne(Re),fe(.92)))};window.addEventListener("pointermove",He,{passive:!1}),window.addEventListener("pointerup",ke),window.addEventListener("pointercancel",ke),c.current=ze},ht=()=>{if(te.current){te.current=!1;return}if(P(!1),I(!1),Y(!1),S){T(!1),de();return}T(!0),$e(),le()},wt=()=>{T(!1),fe(1.06),Ee()},_t=()=>{T(!1),fe(.98),a("/doc")},gt=()=>{if(T(!1),h>0){Mt(),L(!0);return}A(Rn,"info"),Ee()},vt=o.useCallback((n=2600)=>{_e(!0),X.current!==null&&window.clearTimeout(X.current),X.current=window.setTimeout(()=>{X.current=null,_e(!1)},n)},[]),bt=()=>{$e(),le(),vt(3200),oe(n=>(n+1)%Se.length)};if(f)return null;const xt=l==="warn"?"warn":l==="bow"?"bow":l==="yawn"?"yawn":ge||S||Le?"wink":"idle",Ce=!u&&!S&&(ge||Be&&!d),{w:Et}=st(),Tt=g&&g.x+44<Et/2?"left":"right",yt=g&&g.y<320?"bottom":"top",Rt=g?{left:`${g.x}px`,top:`${g.y}px`,right:"auto",bottom:"auto"}:void 0;return r.jsxs("div",{ref:F,className:s.root,style:Rt,"data-state":l,"data-raised":O&&!g?"true":"false","data-collapsed":d?"true":"false","data-dragging":u?"true":"false","data-align-x":Tt,"data-align-y":yt,"data-calm":N?"true":"false",onPointerEnter:ut,onPointerLeave:ct,children:[r.jsxs("button",{type:"button",className:s.bubble,"data-visible":Ce?"true":"false","aria-hidden":!Ce,tabIndex:Ce?0:-1,"aria-label":`${M}，点击收起提示`,onClick:lt,children:[r.jsx("span",{className:s.bubbleDot,"aria-hidden":"true"}),r.jsx("span",{className:s.bubbleText,children:M}),r.jsx("span",{className:s.bubbleClose,"aria-hidden":"true",children:"×"})]}),r.jsxs("div",{className:s.avatarShell,"data-jumping":be?"true":"false",children:[!d&&r.jsx("button",{type:"button",className:s.collapseBtn,onClick:dt,"aria-label":"收起小坤挂件",title:"收起小坤",children:"×"}),r.jsx("button",{ref:Z,type:"button",className:s.avatarBtn,onPointerDown:pt,onClick:ht,"aria-label":`小坤掌柜，${Ze[l]}，按住可拖动位置，点击${S?"收起快捷菜单":"打开快捷菜单"}`,"aria-haspopup":"dialog","aria-expanded":S,"aria-controls":tt,title:d?`${M}（按住可拖动）`:"按住可自由拖动，轻点打开菜单",children:d?r.jsxs("span",{className:s.frame,children:[r.jsx("span",{className:s.imgStack,children:vn.map(n=>{const i=n===l;return r.jsx("img",{src:bn[n],alt:i?Qe[n]:"","aria-hidden":!i,className:s.stateImg,"data-active":i?"true":"false",draggable:!1},n)})}),r.jsx("span",{className:s.frameSheen,"aria-hidden":"true"})]}):r.jsxs("span",{className:s.stage3d,children:[r.jsx(Wt,{pose:xt,dragging:u,dragVelX:pe,jumpSeq:he,baseUrl:me,fallbackAlt:Qe[l]}),r.jsx("span",{className:s.floorShadow,"aria-hidden":"true"})]})})]}),S&&r.jsxs("div",{id:tt,className:s.menu,role:"dialog","aria-label":"小坤快捷菜单",children:[r.jsxs("div",{className:s.menuHead,children:[r.jsxs("div",{className:s.menuHeadTop,children:[r.jsxs("span",{className:s.menuStatus,children:[r.jsx("span",{className:s.statusDot,"aria-hidden":"true"}),"小坤 · ",Ze[l]]}),r.jsxs("div",{className:s.headBtns,children:[g&&r.jsx("button",{type:"button",className:s.resetBtn,onClick:mt,children:"归位"}),d&&r.jsx("button",{type:"button",className:s.expandBtn,onClick:ft,children:"展开小坤"})]})]}),r.jsx("p",{className:s.menuTip,children:M})]}),r.jsxs("div",{className:s.menuActions,children:[r.jsxs("button",{ref:D,type:"button",className:`${s.menuItem} ${s.menuItemPrimary}`,onClick:wt,children:[r.jsx("span",{children:"去挑精选货盘"}),r.jsx("span",{className:s.menuArrow,"aria-hidden":"true",children:"›"})]}),r.jsxs("button",{type:"button",className:s.menuItem,onClick:_t,children:[r.jsx("span",{children:"查看质保说明"}),r.jsx("span",{className:s.menuArrow,"aria-hidden":"true",children:"›"})]}),r.jsxs("button",{type:"button",className:s.menuItem,onClick:gt,children:[r.jsx("span",{children:"打开随身袋清单"}),h>0?r.jsxs("span",{className:`num ${s.countBadge}`,children:[h," 件"]}):r.jsx("span",{className:s.menuArrow,"aria-hidden":"true",children:"›"})]})]}),r.jsxs("button",{type:"button",className:s.pokeBtn,onClick:bt,children:[r.jsx("span",{className:s.pokeDot,"aria-hidden":"true"}),"戳我换句唠嗑"]})]})]})}export{Wn as KunkunMascot,Wn as default};
