function artwork({shape,line,dot},year){
  const values=serie.map(([,v])=>v);
  // Interpolação linear das 60 observações nos dois eixos.
  function sample(x,z){
    const i=Math.min(10,Math.floor(x)),j=Math.min(3,Math.floor(z)),u=x-i,v=z-j;
    const row=k=>values[k*12+i]*(1-u)+values[k*12+i+1]*u;
    return row(j)*(1-v)+row(j+1)*v;
  }
  const pt=(x,z)=>[(x-5.5)*.86,sample(x,z)*1.5-.2,(z-2)*1.48];
  for(let j=0;j<24;j++)for(let i=0;i<44;i++){
    const x=i/4,z=j/6,quad=[pt(x,z),pt(x+.25,z),pt(x+.25,z+1/6),pt(x,z+1/6)];
    const h=sample(x,z),slope=sample(x+.25,z)-h;
    const light=Math.min(66,Math.max(16,31+12*h+22*slope));
    shape(quad,"hsl("+Math.round(168-h*17)+" 37% "+light+"%)","rgba(145,225,187,.22)",.55);
  }
  // Camadas nas bordas do relevo histórico.
  for(const z of [0,4])for(let i=0;i<44;i++){
    const a=pt(i/4,z),b=pt((i+1)/4,z);
    shape([a,b,[b[0],-1.7,b[2]],[a[0],-1.7,a[2]]],"#284b44","#365f53",.5);
    for(let k=1;k<5;k++) {
      const t=k/5;
      line([[a[0],a[1]*(1-t)-1.7*t,a[2]],[b[0],b[1]*(1-t)-1.7*t,b[2]]],"rgba(172,200,146,.34)",.65);
    }
  }
  for(let j=0;j<5;j++){
    const ridge=Array.from({length:45},(_,i)=>pt(i/4,j));
    line(ridge,j===Number(year)-2020?"#e1ffb5":"#69a99d",j===Number(year)-2020?3:1);
    if(j===Number(year)-2020) for(let i=0;i<12;i++)dot(pt(i,j),.055,"#edffd1");
  }
}
// Projeção ortográfica de geometria 3D. As faces são ordenadas pela profundidade.
const view = (() => {
  const canvas=document.querySelector("#scene"), ctx=canvas.getContext("2d");
  let angle=-0.82, target=-0.53, drag=null, frame=0, state=null;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const pitch=.48;
  function draw(){
    frame=0;
    if(!state || !ctx) return;
    angle+=motion.matches?target-angle:(target-angle)*.18;
    const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const scale=Math.min(width/13.8,height/8.1);
    const project=([x,y,z])=>{
      const horizontal=x*Math.cos(angle)-z*Math.sin(angle);
      const depth=x*Math.sin(angle)+z*Math.cos(angle);
      return [width*.5+horizontal*scale,height*.56+(depth*Math.sin(pitch)-y*Math.cos(pitch))*scale,depth*Math.cos(pitch)+y*Math.sin(pitch)];
    };
    const shapes=[];
    function shape(points,fill,stroke,lineWidth=1,closed=true) {
      const vertices=points.map(project);
      shapes.push({depth:vertices.reduce((a,v)=>a+v[2],0)/vertices.length,paint(){
        ctx.beginPath();vertices.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        if(closed)ctx.closePath(); if(fill){ctx.fillStyle=fill;ctx.fill()}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke()}
      }});
    }
    const line=(points,color,lw=1)=>shape(points,null,color,lw,false);
    function dot(point,r,color){
      const [x,y,d]=project(point);shapes.push({depth:d+.01,paint(){
        ctx.beginPath();ctx.arc(x,y,r*scale,0,Math.PI*2);ctx.fillStyle=color;
        ctx.shadowColor=color;ctx.shadowBlur=10;ctx.fill();ctx.shadowBlur=0;
      }});
    }
    function box(x,y,z,w,h,l,palette){
      const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+l],d=[x,y,z+l],up=v=>[v[0],v[1]+h,v[2]];
      [[a,b],[b,c],[c,d],[d,a]].forEach(([i,j],k)=>shape([i,j,up(j),up(i)],palette[k%2],palette[3],.6));
      shape([up(a),up(b),up(c),up(d)],palette[2],palette[3],.8);
    }
    artwork({shape,line,dot,box},state);
    shapes.sort((a,b)=>a.depth-b.depth).forEach(s=>s.paint());
    if(Math.abs(target-angle)>.001) schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  canvas.onpointerdown=e=>{drag=[e.clientX,target];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(drag){target=drag[1]+(e.clientX-drag[0])*.009;schedule()}};
  canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
  document.querySelector("#rotate").onclick=()=>{target+=Math.PI/6;schedule()};
  new ResizeObserver(schedule).observe(canvas);
  return data=>{state=data;schedule()};
})();
