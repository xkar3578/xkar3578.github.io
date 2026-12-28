// A swept, bevelled ribbon. All positions use the same local coordinates as the S mark.
;(() => {
  'use strict'
  const canvas = document.querySelector('.sculpture')
  const stage = document.querySelector('.hero')
  if (!canvas || !stage) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const {sin,cos,PI,hypot} = Math

  function ribbon() {
    // The first three cubic segments run from the top terminal to the centre.
    // Rotate them through 180 degrees to complete the other half of the S.
    const curves = [
      [[.73,.705],[.47,.705],[.08,.705],[-.175,.705]],
      [[-.175,.705],[-.61,.705],[-.78,.517],[-.78,.345]],
      [[-.78,.345],[-.78,.115],[-.55,.045],[0,0]]
    ]
    function point(t) {
      const flip=t>3?-1:1, u=flip===1?t:6-t
      const i=Math.min(2,Math.floor(u)),v=u-i,w=1-v
      return [0,1].map(j=>{
        const [a,b,c,d]=curves[i].map(p=>p[j])
        return flip*(w*w*w*a+3*w*w*v*b+3*w*v*v*c+v*v*v*d)
      })
    }
    // Rounded cross-section with separate polished faces and enamel sidewalls.
    const profile = []
    for(let q=0;q<4;q++){
      const sx=q===0||q===3?1:-1, sz=q<2?1:-1
      for(let j=0;j<=5;j++){
        const a=(q+j/5)*PI/2
        profile.push([sx*.142+.043*cos(a),sz*.116+.043*sin(a),Math.abs(cos(a))])
      }
      for(let j=1;j<9;j++){
        let k=1-j/4
        if(q%2===0)profile.push([sx*.142*k,sz*(.159+.015*(1-k*k)),0])
        else profile.push([sx*(.185+.004*(1-k*k)),sz*.116*k,1])
      }
    }
    const steps=108,cols=profile.length,rows=[]
    for(let i=0;i<=steps;i++){
      const t=i*6/steps
      const [x,y]=point(t)
      const [ax,ay]=point(Math.max(t-.001,0)),[bx,by]=point(Math.min(t+.001,6))
      const len=hypot(bx-ax,by-ay)
      const nx=(by-ay)/len,ny=(ax-bx)/len
      const twist=.39*cos(t*PI/3)+.22*sin(t*PI)
      const cut=Math.pow(Math.abs(1-t/3),13)
      const z0=.095*cos(t*PI*.67)
      rows.push(profile.map(([r,d,side])=>{
        const offset=(cos(twist)*r-sin(twist)*d)
        let py=y+ny*offset
        const px=x+nx*offset+.125*py+.695*cut*r
        const pz=z0+sin(twist)*r+cos(twist)*d
        return [px,py,pz,side,t/6,r]
      }))
    }
    function normal(a,b,c,d){
      let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
      let X=d[0]-c[0],Y=d[1]-c[1],Z=d[2]-c[2]
      const n=[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
      const length=hypot(...n)||1
      return n.map(v=>v/length)
    }
    const vertices=[],indices=[]
    function push(p,n){vertices.push(...p.slice(0,3),...n,...p.slice(3))}
    for(let i=0;i<=steps;i++)for(let j=0;j<cols;j++){
      const j1=(j+1)%cols,k=i*cols
      const n=normal(rows[Math.max(0,i-1)][j],rows[Math.min(steps,i+1)][j],rows[i][(j+cols-1)%cols],rows[i][j1])
      push(rows[i][j],n)
      if(i!==steps)indices.push(k+j,k+cols+j,k+j1,k+j1,k+cols+j,k+cols+j1)
    }
    for(const row of [rows[0],rows[steps]]){
      const start=vertices.length/9
      const n=normal(row[0],row[cols/2],row[cols/4],row[3*cols/4])
      for(const p of row) push([...p.slice(0,3),.95,p[4],p[5]],n)
      for(let j=1;j<cols-1;j++)indices.push(start,start+j,start+j+1)
    }
    return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
  }

  const vertexSource=`
    attribute vec3 position,normal,material;
    varying vec3 world,norm,paint;
    uniform vec3 angle;
    void main(){
      vec3 s=sin(angle), c=cos(angle);
      mat3 turn=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)
               *mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)
               *mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
      world=turn*position;
      norm=turn*normal;
      paint=material;
      float w=1.0-world.z*.205;
      gl_Position=vec4(world.xy*.824,-world.z*.36,w);
    }`
  const fragmentSource=`
    precision highp float;
    varying vec3 world,norm,paint;
    uniform float time,day;
    float strip(float x,float width,float feather){
      return 1.0-smoothstep(width,width+feather,abs(x));
    }
    void main(){
      vec3 n=normalize(norm);
      vec3 v=normalize(vec3(0.,0.,4.88)-world);
      if(dot(n,v)<0.)n=-n;
      vec3 r=reflect(-v,n);
      float fresnel=pow(1.-clamp(dot(n,v),0.,1.),3.);
      vec3 p=world;
      float u=dot(r,vec3(.78,.47,-.12))+.65*p.x+.26*p.y+.045*sin(time);
      float h=r.y+.17*r.x-.09*p.x;
      float key=strip(u+.2,.038,.28);
      float rim=strip(u-.69,.02,.19);
      float edge=strip(h+.27,.009,.045);
      float streak=strip(h-.66,.022,.14);
      vec3 low=vec3(0.0544,0.1186,0.1235)+day*.12;
      vec3 high=mix(vec3(.66),vec3(1.0000,0.7725,0.5451),.28)+day*.08;
      vec3 steel=mix(low,high,.54+.43*sin(u*6.4-1.6));
      steel*=.54+.44*smoothstep(-.21,.66,h);
      steel+=vec3(.72,.73,.77)*streak+vec3(.92,.93,.96)*edge;
      steel+=vec3(.92,.91,.93)*key+vec3(0.9300,0.7185,0.5069)*rim;
      steel+=vec3(0.8706,0.4078,0.2196)*strip(h+.62,.015,.18);
      steel+=vec3(0.8600,0.6644,0.4688)*strip(u+1.03,.01,.14);
      steel+=vec3(0.8500,0.6567,0.4633)*fresnel;
      steel+=vec3(.94,.98,1.)*strip(u+.29,.009,.055);
      float gloss=strip(u-.17,.035,.26)+strip(u+.72,.014,.13);
      vec3 enamel=mix(vec3(0.3132,0.1372,0.0776),vec3(0.8706,0.4078,0.2196),.47+.5*cos(p.x*5.+r.y*3.));
      enamel+=vec3(0.8706,0.4078,0.2196)*(.65*key+.32*gloss+.5*rim);
      enamel+=vec3(1.0000,0.7725,0.5451)*(.54*edge+.25*streak)+fresnel*vec3(0.8600,0.6644,0.4688);
      float side=smoothstep(.56,.79,paint.x);
      vec3 color=mix(steel,enamel,side);
      color+=vec3(1.0000,0.7725,0.5451)*strip(paint.x-.59,.017,.06)*.77;
      color+=vec3(.86,.91,1.)*strip(paint.x-.21,.012,.05)*.25;
      float glint=strip(p.x+.29*p.y-mod(time*.68,5.)+2.5,.007,.08);
      // Roll off only the brightest studio reflections and preserve the metal grain.
      color+=glint*vec3(.36,.4,.46);
      vec3 hot=max(vec3(0.),color-.55);
      color=min(color,vec3(.55))+.47*hot/(hot+.46);
      float grain=fract(sin(dot(p.xy,vec2(431.27,101.4)))*27629.);
      color+=(grain-.5)*.042*(1.-side);
      color+=strip(u+.155,.004,.053)*vec3(.175,.16,.16);
      color+=side*vec3(0.1001,0.0469,0.0253);
      gl_FragColor=vec4(color,1.);
    }`
  let gl, draw
  function prepare(){
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})
    if(!gl)return
    const program=gl.createProgram()
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const mesh=ribbon()
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW)
    for(const [i,name] of ['position','normal','material'].entries()){
      const id=gl.getAttribLocation(program,name)
      gl.vertexAttribPointer(id,3,gl.FLOAT,false,36,12*i)
      gl.enableVertexAttribArray(id)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW)
    gl.enable(gl.DEPTH_TEST)
    const angle=gl.getUniformLocation(program,'angle')
    const time=gl.getUniformLocation(program,'time')
    const day=gl.getUniformLocation(program,'day')
    draw=(pitch,yaw,roll,t)=>{
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform3f(angle,pitch,yaw,roll)
      gl.uniform1f(time,t)
      gl.uniform1f(day,document.documentElement.dataset.mode==='light'?1:.15)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0)
    }
  }

  const seal=canvas.parentElement
  const space=seal.parentElement
  const fallback=seal.querySelector('img')
  const spin=stage.querySelector('.spin-seal')
  const target=document.querySelector('header .brand img')
  const narrow=matchMedia('(max-width:740px)')
  const clamp=n=>Math.min(1,Math.max(0,n))
  const smooth=n=>{const u=clamp(n);return u*u*(3-2*u)}
  const mix=(a,b,p)=>a+(b-a)*p
  let tx=0,ty=0,x=0,y=0,frame=0,started=0,last=0,turn=0,geometry
  let dirty=true,prepared=false

  // The artwork is independent of the trigger. Its transform never changes
  // the layout, scroll extent or pointer target of the greeting.
  function measure(){
    const rect=space.getBoundingClientRect(), dest=target.getBoundingClientRect()
    const size=rect.width
    const startX=rect.left+size/2, startY=rect.top+scrollY+size/2
    const endY=dest.top+dest.height/2
    const end=stage.offsetHeight-endY*2
    seal.style.width=size+'px'
    geometry={size,startX,startY,endX:dest.left+dest.width/2,endY,end,final:dest.width*1.14}
    dirty=false
  }
  function render(now){
    frame=0
    if(document.hidden||reduce.matches)return
    if(dirty)measure()
    const {size,startX,startY,endX,endY,end,final}=geometry
    const p=clamp(scrollY/end)
    const visible=p<1
    if(seal.hidden===visible)seal.hidden=!visible
    const dock=smooth((p-.89)/.065)
    target.style.opacity=1-smooth((p-.83)/.055)+smooth((p-.95)/.05)
    if(!visible){turn=0;return}
    if(!prepared){
      prepared=true
      try{prepare()}catch{draw=null}
    }
    const dt=Math.min(60,now-last)
    last=now
    if(!started)started=now
    const intro=1-clamp((now-started)/1050)
    const settle=1-Math.exp(-dt/112)
    x+=(tx-x)*settle
    y+=(ty-y)*settle
    if(now-turn>=1390)turn=0
    const spinAngle=turn?2*PI*smooth((now-turn)/1390):0
    // Stay on the clear side of the text until the last line has scrolled by.
    const from=narrow.matches ? .24 : .56
    const across=smooth((p-from)/(.935-from))
    const shrink=smooth(p/.96)
    const scale=mix(size,final,shrink)/size
    const cx=mix(startX,endX,across)
    const cy=mix(mix(startY,endY,p)+(narrow.matches?-34:64)*sin(PI*p),endY,dock)
    seal.style.transform=`translate3d(${cx-size/2}px,${cy-size/2}px,0) scale(${scale})`
    seal.style.opacity=1-smooth((p-.95)/.05)
    if(spin.inert!==(p>.12))spin.inert=p>.12
    const pitch=.1+y*.38*(1-shrink)+.19*sin(p*PI)
    const yaw=(-.24+x*.62)*(1-shrink)-intro**3*.98+2*PI*shrink+spinAngle
    const roll=.088*(1-shrink)-x*.045-.13*sin(PI*p)
    if(draw){
      draw(pitch,yaw,roll,1.4+x+p*5+spinAngle*.75-intro*1.6)
      canvas.hidden=false
      fallback.hidden=true
    }else{
      canvas.hidden=true
      fallback.hidden=false
      fallback.style.transform=`perspective(800px) rotateX(${pitch}rad) rotateY(${yaw}rad)`
    }
    if(intro>0||turn||Math.abs(x-tx)+Math.abs(y-ty)>.0008)request()
  }
  function request(){
    if(!frame&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(render)
  }
  function resize(){dirty=true;request()}
  function update(){
    spin.hidden=reduce.matches
    if(reduce.matches){
      spin.inert=false
      cancelAnimationFrame(frame)
      frame=turn=x=y=tx=ty=0
      space.append(seal)
      seal.hidden=false
      seal.classList.remove('flying')
      seal.removeAttribute('style')
      fallback.hidden=false
      fallback.removeAttribute('style')
      canvas.hidden=true
      target.style.removeProperty('opacity')
    }else{
      document.body.append(seal)
      seal.classList.add('flying')
      dirty=true
      render(performance.now())
    }
  }
  stage.addEventListener('pointermove',e=>{
    if(reduce.matches||!geometry||e.pointerType==='touch')return
    const {size,startX,startY}=geometry
    tx=clamp((e.clientX-startX)/size+.5)*2-1
    ty=clamp((e.clientY+scrollY-startY)/size+.5)*2-1
    request()
  },{passive:true})
  stage.addEventListener('pointerleave',()=>{tx=ty=0;request()})
  spin.addEventListener('click',()=>{
    if(turn)return
    turn=performance.now()
    request()
  })
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    draw=null
    request()
  })
  canvas.addEventListener('webglcontextrestored',()=>{prepared=false;request()})
  reduce.addEventListener('change',update)
  addEventListener('scroll',request,{passive:true})
  addEventListener('resize',resize)
  addEventListener('pageshow',resize)
  document.addEventListener('visibilitychange',request)
  document.fonts.ready.then(resize)
  if(window.ResizeObserver){
    const resizeWatch=new ResizeObserver(resize)
    for(const el of [stage,space,target])resizeWatch.observe(el)
  }
  new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']})
  update()
})()
