// Paint the landscape once per resize or weather change. Animate only precipitation.
const landscape = (() => {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let code, day, frame;

  function paint() {
    if (code == null || !canvas.clientWidth) return;
    cancelAnimationFrame(frame);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.scale(scale, scale);
    let seed = 127;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const wet = code >= 51;
    const snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
    const cloudy = code >= 3;
    const x = w * .76, y = h * .32;
    function circle(a,b,r,color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(a,b,r,0,Math.PI*2);
      ctx.fill();
    }
    const sky = ctx.createLinearGradient(0,0,0,h*.65);
    sky.addColorStop(0,!day ? '#102046' : cloudy ? '#558399' : '#45b8cb');
    sky.addColorStop(.68,!day ? '#496295' : cloudy ? '#adcccf' : '#ffdda0');
    sky.addColorStop(1,!day ? '#db99a4' : cloudy ? '#e8e6d7' : '#ffa574');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,w,h);
    if (!day) for(let i=0;i<105;i++) circle(rand()*w,rand()*h*.44,rand(),'#ffffffb0');
    if (!cloudy) {
      ctx.shadowColor = day ? '#ffdb83' : '#e7efff';
      ctx.shadowBlur = 40;
      circle(x,y,Math.min(w*.09,h*.117),day ? '#fffad1' : '#f5f8ff');
      ctx.shadowBlur = 0;
    }
    for(let i=0;i<(cloudy ? 65 : 14);i++) {
      ctx.fillStyle = day ? '#ffffff38' : '#ffffff0e';
      ctx.beginPath();
      ctx.ellipse(rand()*w,rand()*h*.41,w*(.04+rand()*.16),rand()*(cloudy?14:4),-.04,0,Math.PI*2);
      ctx.fill();
    }
    // Jagged ridges recede towards the valley and the reflected light.
    const colors = day ? ['#739ca4','#427f89','#226671','#104a56','#08363f']
                       : ['#515e87','#344875','#20375a','#122b48','#0a1f36'];
    for (let layer=0;layer<5;layer++) {
      if(layer===3) {
        ctx.fillStyle = day ? '#80c0be' : '#546c90';
        ctx.fillRect(0,h*.69,w,h*.31);
        for(let i=0;i<550;i++) {
          const a=rand()*w;
          ctx.fillStyle = Math.abs(a-x)<rand()*w*.12 ? '#ffedbbaa' : '#ffffff3d';
          ctx.fillRect(a,h*(.69+rand()*.31),rand()*23,rand()*2);
        }
      }
      const ridge = [];
      let noise=0;
      for(let a=0;a<=w+2;a+=2) {
        const t=a/w;
        noise=noise*.86+(rand()-.5)*4;
        const valley = .49+layer*.118 - Math.abs(t-.73)*(.49+layer*.09);
        const b=h*(valley+.041*Math.sin(t*19+layer*4)+.014*Math.cos(t*41-layer))+noise;
        ridge.push([a,b]);
      }
      ctx.fillStyle = colors[layer];
      ctx.beginPath();
      ctx.moveTo(0,h);
      ridge.forEach(([a,b])=>ctx.lineTo(a,b));
      ctx.lineTo(w,h);
      ctx.fill();
      if(layer<2) continue;
      for(const [a,b] of ridge) {
        if(layer===4 && rand()<.77) continue;
        const size= (layer===4 ? 24+100*Math.min(1,Math.abs(a/w-.74)*5) : layer===3 ? 32 : 9)*(.12+rand()*.88);
        ctx.fillRect(a,b-size,size*.018,size+4);
        for(let j=0;j<8;j++) {
          const top=b-size+j*size*.094;
          const radius=size*(.046+j*.015);
          ctx.beginPath();
          ctx.moveTo(a,top);
          ctx.lineTo(a-radius,top+size*.25);
          ctx.lineTo(a,top+size*.21);
          ctx.lineTo(a+radius,top+size*.25);
          ctx.fill();
        }
      }
    }
    if(!wet && day) {
      ctx.strokeStyle='#214c59';
      ctx.lineWidth=1.6;
      for(const [a,b,s] of [[.58,.23,8],[.63,.18,5],[.64,.27,6]]) {
        ctx.beginPath();
        ctx.moveTo(a*w-s,b*h);
        ctx.quadraticCurveTo(a*w-2,b*h,a*w,b*h+4);
        ctx.quadraticCurveTo(a*w+2,b*h,a*w+s,b*h-2);
        ctx.stroke();
      }
    }
    if(!wet) return;
    const still=document.createElement('canvas');
    still.width=canvas.width;
    still.height=canvas.height;
    still.getContext('2d').drawImage(canvas,0,0);
    const drops=Array.from({length:125},()=>[rand()*w,rand()*h,rand()+.5]);
    function animate(time) {
      ctx.drawImage(still,0,0,w,h);
      for(const [a,b,s] of drops) {
        const top=(b+time*s*(snow ? .03 : .32))%h;
        if(snow) circle(a,top,s,'#ffffffaa');
        else {
          ctx.strokeStyle='#ffffff52';
          ctx.beginPath();
          ctx.moveTo(a,top);
          ctx.lineTo(a-3,top+10*s);
          ctx.stroke();
        }
      }
      if(!motion.matches) frame=requestAnimationFrame(animate);
    }
    animate(0);
  }
  new ResizeObserver(paint).observe(canvas);
  motion.addEventListener('change',paint);
  return (weatherCode,isDay)=>{code=weatherCode;day=isDay;paint()};
})();
