const Q=s=>[...document.querySelectorAll(s)],cv=document.querySelector('canvas'),gl=cv.getContext('webgl',{antialias:false}),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
// geometry: one buffer of cylinders = [pos3, normal3, color3, glow, split3]
const V=[],add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),norm=a=>mul(a,1/Math.hypot(...a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function tube(a,b,r,col,glow=0,sp=[0,0,0],n=14){const d=norm(add(b,mul(a,-1))),u=norm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),w=cross(d,u),N=i=>add(mul(u,Math.cos(i/n*6.2832)),mul(w,Math.sin(i/n*6.2832))),P=(e,m)=>add(e,mul(m,r)),v=(p,m)=>V.push(...p,...m,...col,glow,...sp);
 for(let i=0;i<n;i++){const m=N(i),o=N(i+1);v(P(a,m),m);v(P(b,m),m);v(P(b,o),o);v(P(a,m),m);v(P(b,o),o);v(P(a,o),o);for(const[c,s]of[[a,-1],[b,1]]){const e=mul(d,s);v(c,e);v(P(c,m),e);v(P(c,o),e)}}}
const coral=[1,.35,.43],blue=[.18,.55,1],metal=[.13,.18,.32],gold=[.88,.71,.3],at=(x,s,r=2.3)=>[x,Math.cos(x*.42+s)*r,Math.sin(x*.42+s)*r];
for(let s of[0,Math.PI]){for(let x=-34;x<34;x+=.45){tube(at(x,s),at(x+.47,s),.17,metal);tube(at(x,s,2.49),at(x+.47,s,2.49),.035,s?coral:blue,1.3,[0,0,0],6)}}
for(let i=0;i<52;i++){const x=-32.5+i*1.25,c=i*7%5<2?coral:blue;for(const s of[0,Math.PI]){const o=at(x,s),dir=norm([0,o[1],o[2]]),q=t=>add([x,0,0],mul(dir,t)),len=.8+(i*13+s*3)%7/9;
 tube(q(.2),o,.045,metal,0,dir);tube(q(.4),q(.4+len),.17,c,.12,dir);tube(q(.27),q(.4),.25,i%9==4?gold:c,1.1,dir);tube(q(.4+len),q(.52+len),.22,metal,0,dir);tube(add(o,[-.2,0,0]),add(o,[.2,0,0]),.27,metal)}}
const sh=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[35633,v],[35632,'precision mediump float;'+f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}['P','N','C','G','S'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return p};
const scene=sh(`attribute vec3 P,N,C,S;attribute float G;uniform mat4 M;uniform vec3 E;uniform float R,O;varying vec3 n,c,v;varying float g,d;
void main(){vec3 p=P+S*O*exp(-P.x*P.x*.12);float a=cos(R),b=sin(R);mat3 r=mat3(1,0,0,0,a,b,0,-b,a);p=r*p;n=r*N;c=C;g=G;v=E-p;gl_Position=M*vec4(p,1);d=gl_Position.w;}`,
`varying vec3 n,c,v;varying float g,d;uniform float F;void main(){vec3 N=normalize(n),V=normalize(v),B=vec3(.18,.55,1),K=vec3(1,.35,.43),a=normalize(vec3(-.5,.8,.4)),b=normalize(vec3(.7,-.5,.3));
float rim=pow(1.-abs(dot(N,V)),3.);vec3 col=c*(.14+.5*max(dot(N,a),0.))+c*K*.5*max(dot(N,b),0.)+B*pow(max(dot(reflect(-a,N),V),0.),24.)+K*pow(max(dot(reflect(-b,N),V),0.),18.)+mix(B,K,N.y*-.5+.5)*rim*.65+c*g;
col=mix(col,vec3(.04,.055,.1),clamp((d-F-4.)/34.,0.,.92));gl_FragColor=vec4(col,clamp((abs(d-F)-1.2)/(F*.9),0.,1.));}`);
const quad='attribute vec2 P;varying vec2 u;void main(){u=P*.5+.5;gl_Position=vec4(P,0,1);}';
const blur=sh(quad,`varying vec2 u;uniform sampler2D T;uniform vec2 D;void main(){vec4 s=vec4(0);for(int i=-4;i<=4;i++){float f=float(i);s+=texture2D(T,u+D*f)*exp(-f*f/9.);}gl_FragColor=s/5.17;}`);
const post=sh(quad,`varying vec2 u;uniform sampler2D T,U;void main(){vec4 s=texture2D(T,u),b=texture2D(U,u);vec3 c=mix(s.rgb,b.rgb,max(s.a,b.a*.6))+max(b.rgb-.22,0.)*1.5;c*=1.-.55*pow(length(u-.5),2.);gl_FragColor=vec4(c,1);}`);
const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(34962,b);gl.bufferData(34962,new Float32Array(d),35044);return b},mesh=buf(V),tri=buf([-1,-1,3,-1,-1,3]),U=(p,n)=>gl.getUniformLocation(p,n);
let W,H,F;const fbo=(w,h,depth)=>{const t=gl.createTexture();gl.bindTexture(3553,t);gl.texImage2D(3553,0,6408,w,h,0,6408,5121,null);for(const[k,v]of[[10240,9729],[10241,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(36160,f);gl.framebufferTexture2D(36160,36064,3553,t,0);if(depth){const r=gl.createRenderbuffer();gl.bindRenderbuffer(36161,r);gl.renderbufferStorage(36161,33189,w,h);gl.framebufferRenderbuffer(36160,36096,36161,r)}return{f,t,w,h}};
function size(){const d=Math.min(devicePixelRatio,1.5);W=cv.width=innerWidth*d|0;H=cv.height=innerHeight*d|0;F=[fbo(W,H,1),fbo(W>>2,H>>2),fbo(W>>2,H>>2)]}addEventListener('resize',size);size();
// camera shots: eye, target, roll, helix turn, candle split
const K=[[-6,2,19, 1,0,0, -.38,0,0],[3,2,12, 2,0,0, .28,1.3,0],[2.6,1,5.6, -.4,.5,0, -.85,2.5,.55],[-2.4,-.8,5, .3,-.2,0, .75,3.7,1],[12,3,27, 0,0,0, -.3,5,.2],[12,3,30, 0,0,0, -.3,5.6,0]];
function camera(e,t,roll,asp,shift){const z=norm(add(e,mul(t,-1))),x0=norm(cross([0,1,0],z)),y0=cross(z,x0),x=add(mul(x0,Math.cos(roll)),mul(y0,Math.sin(roll))),y=cross(z,x),f=2.2,dot=a=>a[0]*e[0]+a[1]*e[1]+a[2]*e[2],view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x),-dot(y),-dot(z),1],
 pr=[f/Math.max(asp,.8),0,0,0,0,f/Math.max(asp,.8)*asp,0,0,shift,0,-1.002,-1,0,0,-.2,0],M=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)M[c*4+r]=[0,1,2,3].reduce((s,k)=>s+pr[k*4+r]*view[c*4+k],0);return M}
const pass=(prog,dst,tex,extra)=>{gl.bindFramebuffer(36160,dst&&dst.f);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);gl.useProgram(prog);gl.bindBuffer(34962,tri);for(let i=1;i<5;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);gl.activeTexture(33984);gl.bindTexture(3553,tex);extra();gl.drawArrays(4,0,3)};
function render(p,time){const i=Math.min(4,p|0),f=p-i,m=f*f*(3-2*f),k=K[i].map((v,j)=>v+(K[i+1][j]-v)*m),e=k.slice(0,3),t=k.slice(3,6),dist=Math.hypot(...add(e,mul(t,-1))),asp=W/H,side=[0,-1,1,-1,0,0],rtl=document.dir==='rtl'?1:-1,shift=asp>1?(side[i]+(side[i+1]-side[i])*m)*.48*rtl:0;
 gl.bindFramebuffer(36160,F[0].f);gl.viewport(0,0,W,H);gl.clearColor(.04,.055,.1,.6);gl.clear(16640);gl.enable(2929);gl.useProgram(scene);gl.bindBuffer(34962,mesh);[[3,0],[3,3],[3,6],[1,9],[3,10]].forEach(([n,o],a)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,5126,false,52,o*4)});
 gl.uniformMatrix4fv(U(scene,'M'),false,camera(e,t,k[6],asp,shift));gl.uniform3fv(U(scene,'E'),e);gl.uniform1f(U(scene,'R'),k[7]+(still?0:time*.00012));gl.uniform1f(U(scene,'O'),k[8]);gl.uniform1f(U(scene,'F'),dist);gl.drawArrays(4,0,V.length/13);gl.disable(2929);
 pass(blur,F[1],F[0].t,()=>gl.uniform2f(U(blur,'D'),2.2/W*2,0));pass(blur,F[2],F[1].t,()=>gl.uniform2f(U(blur,'D'),0,2.2/H*2));
 pass(post,null,F[0].t,()=>{gl.activeTexture(33985);gl.bindTexture(3553,F[2].t);gl.uniform1i(U(post,'U'),1)})}
// story
const S=Q('.s'),world=document.querySelector('#world'),cloud=document.querySelector('#cloud'),track=document.querySelector('#track'),C=v=>Math.max(0,Math.min(1,v));
for(let i=0;i<46;i++){const b=document.createElement('i'),s=18+i*37%22;b.style.cssText=`width:${s}vmax;height:${s}vmax;left:${i*23%110-15}%;top:${i*41%120-15}%`;cloud.append(b)}
let p=0;function loop(time){const end=track.offsetHeight-innerHeight,goal=C(scrollY/end)*5;p=still?goal:p+(goal-p)*.085;
 if(p<4)render(p,time);
 world.style.opacity=scrollY>end+innerHeight?0:C((p-3.3)*4);const c=C(1-Math.abs(p-3.5)*2.5);cloud.style.opacity=C(c*1.6);cloud.style.transform=`translateY(${(3.55-p)*110}vh) scale(${1+c*.3})`;document.querySelector('#m').style.transform=`translateY(${C(4.6-p)*30}%)`;
 S.forEach((el,i)=>{const d=p-i,o=C(1.8-Math.abs(d)*3.2)*C(1-(scrollY-end)/innerHeight*1.5);el.style.opacity=o;el.style.visibility=o?'visible':'hidden';el.style.transform=`translateY(${-d*90}px)`});requestAnimationFrame(loop)}
requestAnimationFrame(loop);
// replaceable media and prompts
const slots={sky:['sky.jpg / sky.mp4','Cinematic wide night sky over a futuristic financial world, deep navy #0A0E1A, soft blue #2F8CFF and coral #FF5A6E aurora, layered depth, stylized 3D matte painting, empty center, no text, 16:9, 3840x2160. Video: slow forward camera drift, 8s seamless loop.'],
 land:['land.png','Transparent PNG foreground landscape for parallax: stylized 3D low-poly mountains and glowing data ridges, navy and violet with coral rim light, occupies bottom 45% only, no sky, no text, 3840x2160.'],
 pipoSit:['pipo-sit.webp','Use the attached official Pipo character sheet as strict reference. Same fox, same proportions and colors. Sitting, supportive smile, cinematic blue and coral rim light, transparent background, 2048px PNG.'],
 pipoThink:['pipo-think.webp','Use the attached official Pipo character sheet as strict reference. Thoughtful, hand on chin, transparent background, 2048px PNG.'],
 pipoStand:['pipo-stand.webp','Use the attached official Pipo character sheet as strict reference. Confident calm standing pose, transparent background, 2048px PNG.']};
function media(name,url,video){const host=document.querySelector(`[data-slot=${name}]`);if(!host){Q(`[data-img=${name}]`).forEach(i=>i.src=url);return}const el=document.createElement(video?'video':'img');if(video)Object.assign(el,{muted:true,loop:true,autoplay:!still,playsInline:true});el.onerror=()=>el.remove();el.onload=el.onloadeddata=()=>{if(name==='land')document.querySelector('#m').style.display='none'};el.src=url;host.replaceChildren(el)}
media('sky','assets/sky.jpg');media('land','assets/land.png');
const panel=document.querySelector('#panel');for(const[n,[file,prompt]]of Object.entries(slots)){const d=document.createElement('div');d.innerHTML=`<b dir="ltr">assets/${file}</b><input type="file" accept="image/*,video/mp4"><button>کپی پرامپت</button>`;d.querySelector('input').onchange=e=>{const f=e.target.files[0];if(f)media(n,URL.createObjectURL(f),f.type.startsWith('video'))};d.querySelector('button').onclick=e=>navigator.clipboard.writeText(prompt).then(()=>e.target.textContent='کپی شد ✓',()=>window.prompt('',prompt));panel.append(d)}
document.querySelector('#assets').onclick=()=>panel.hidden=!panel.hidden;
document.querySelector('#lang').onclick=()=>{const en=document.dir==='rtl';document.documentElement.lang=en?'en':'fa';document.documentElement.dir=en?'ltr':'rtl';Q('[data-en]').forEach(e=>{e.dataset.fa??=e.textContent;e.textContent=en?e.dataset.en:e.dataset.fa})};
