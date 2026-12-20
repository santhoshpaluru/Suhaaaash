(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay');
  const playBtn = document.getElementById('playBtn');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const statusText = document.getElementById('statusText');
  const title = document.getElementById('overlayTitle');
  const eyebrow = document.getElementById('overlayEyebrow');
  const copy = document.getElementById('overlayCopy');
  const flapAudio = document.getElementById('flapAudio');
  const overAudio = document.getElementById('overAudio');
  const soundToggle = document.getElementById('soundToggle');
  const W = canvas.width, H = canvas.height;
  const imagePaths = ['/assets/obstacle-1.webp','/assets/obstacle-2.webp','/assets/obstacle-3.webp','/assets/obstacle-4.webp','/assets/obstacle-5.webp'];
  const images = imagePaths.map(src => { const im = new Image(); im.src = src; return im; });
  const birdImage = new Image(); birdImage.src = '/assets/player-face.webp';
  let best = Number(localStorage.getItem('flappyMassBest') || 0);
  bestEl.textContent = best;
  let state = 'ready', score = 0, pipes = [], lastTime = 0, spawnTimer = 0, muted = false;
  let bird = {x:105,y:330,vy:0,r:22,rotation:0};
  const gravity = 0.34, flapPower = -6.1, pipeSpeed = 2.55, gap = 174, pipeWidth = 76;
  let bgOffset = 0;

  function play(audio, restart=false){ if(muted) return; try { if(restart) audio.currentTime=0; audio.volume=.75; const p=audio.play(); if(p && p.catch) p.catch(()=>{}); } catch(e){} }
  soundToggle.addEventListener('click',()=>{muted=!muted;soundToggle.innerHTML=muted?'♫ <span>OFF</span>':'♫ <span>ON</span>';});
  function reset(){ score=0; scoreEl.textContent='0'; pipes=[]; spawnTimer=0; bird={x:105,y:330,vy:0,r:22,rotation:0}; bgOffset=0; }
  function start(){ reset(); state='playing'; statusText.textContent='FLY, HERO!'; overlay.classList.add('hidden'); play(flapAudio,true); }
  function gameOver(){ if(state!=='playing')return; state='over'; statusText.textContent='FLIGHT OVER'; if(score>best){best=score;localStorage.setItem('flappyMassBest',best);bestEl.textContent=best;} title.innerHTML='GAME<br><span>OVER!</span>'; eyebrow.textContent='THE SKY CAN WAIT'; copy.textContent=`You scored ${score}. One more try, hero?`; playBtn.innerHTML='RESTART <span>↻</span>'; overlay.classList.remove('hidden'); play(overAudio,true); }
  function flap(){ if(state==='ready'||state==='over'){start();return;} if(state==='playing'){bird.vy=flapPower;play(flapAudio,true);} }
  playBtn.addEventListener('click',e=>{e.stopPropagation();start();});
  canvas.addEventListener('pointerdown',e=>{e.preventDefault();flap();});
  overlay.addEventListener('pointerdown',e=>{if(e.target===overlay)flap();});
  window.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat)flap();}});

  function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
  function drawBackground(dt){
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#6d9eaa');sky.addColorStop(.58,'#c7c6a1');sky.addColorStop(1,'#f0c17a');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    // soft sun and drifting cloud banks
    ctx.fillStyle='#fff0c855';ctx.beginPath();ctx.arc(325,125,53,0,Math.PI*2);ctx.fill();
    bgOffset=(bgOffset+.22*dt)%W;
    for(let i=0;i<5;i++){let x=((i*112-bgOffset*.55+W*2)%(W+130))-65;let y=105+(i%3)*92;ctx.fillStyle='#fff9e8'+ '55';ctx.beginPath();ctx.ellipse(x,y,44,13,0,0,Math.PI*2);ctx.ellipse(x+23,y-7,27,17,0,0,Math.PI*2);ctx.fill();}
    // distant hill silhouettes
    ctx.fillStyle='#55766b';ctx.beginPath();ctx.moveTo(0,480);for(let x=0;x<=W;x+=35)ctx.lineTo(x,445+Math.sin((x+bgOffset)*.012)*22);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    ctx.fillStyle='#315d51';ctx.fillRect(0,570,W,130);
    ctx.fillStyle='#d8b36d';ctx.fillRect(0,570,W,5);
    for(let i=0;i<9;i++){let x=((i*67-bgOffset+W*2)%(W+70))-30;ctx.fillStyle='#24483f';ctx.beginPath();ctx.moveTo(x,568);ctx.lineTo(x+18,515-(i%3)*10);ctx.lineTo(x+38,568);ctx.fill();}
  }
  function drawBird(){
    ctx.save();ctx.translate(bird.x,bird.y);ctx.rotate(bird.rotation);
    ctx.shadowColor='#18202b99';ctx.shadowBlur=9;ctx.shadowOffsetY=4;
    ctx.fillStyle='#f6c85d';ctx.beginPath();ctx.ellipse(0,0,25,25,0,0,Math.PI*2);ctx.fill();ctx.shadowColor='transparent';
    ctx.save();ctx.beginPath();ctx.arc(0,0,22,0,Math.PI*2);ctx.clip();
    if(birdImage.complete&&birdImage.naturalWidth){let s=Math.max(44/birdImage.width,44/birdImage.height);let iw=birdImage.width*s,ih=birdImage.height*s;ctx.drawImage(birdImage,-iw/2,-ih/2,iw,ih);}else{ctx.fillStyle='#9c4b36';ctx.fillRect(-22,-22,44,44);}
    ctx.restore();ctx.strokeStyle='#fff0ba';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,23,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#f5a52f';ctx.beginPath();ctx.moveTo(18,-1);ctx.lineTo(34,5);ctx.lineTo(18,10);ctx.fill();ctx.restore();
  }
  function drawPipe(p){
    const im=images[p.imageIndex];
    const drawPanel=(x,y,w,h,flip)=>{
      ctx.save();roundedRect(x,y,w,h,9);ctx.clip();
      const cap=ctx.createLinearGradient(x,0,x+w,0);cap.addColorStop(0,'#6b261f');cap.addColorStop(.25,'#d8a64d');cap.addColorStop(.5,'#8b3427');cap.addColorStop(.8,'#e5bd69');cap.addColorStop(1,'#51221e');ctx.fillStyle=cap;ctx.fillRect(x,y,w,h);
      if(im.complete&&im.naturalWidth){let scale=Math.max(w/im.width,h/im.height);let iw=im.width*scale,ih=im.height*scale;ctx.globalAlpha=.94;if(flip){ctx.translate(0,y*2+h);ctx.scale(1,-1);}ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}
      ctx.globalAlpha=1;ctx.fillStyle='#241a1b55';ctx.fillRect(x,y,w,h);
      const edge=ctx.createLinearGradient(x,0,x+w,0);edge.addColorStop(0,'#3c1a19aa');edge.addColorStop(.16,'#f7d77a');edge.addColorStop(.25,'#6d3025');edge.addColorStop(.82,'#f6d27a');edge.addColorStop(1,'#381918');ctx.fillStyle=edge;ctx.fillRect(x,y,7,h);ctx.fillRect(x+w-7,y,7,h);
      ctx.restore();ctx.strokeStyle='#f4d080';ctx.lineWidth=3;roundedRect(x,y,w,h,9);ctx.stroke();
    };
    drawPanel(p.x,0,pipeWidth,p.top,false);drawPanel(p.x,p.bottom,pipeWidth,H-p.bottom,true);
    // ornate gold rims facing the gap
    ctx.fillStyle='#f1c768';ctx.strokeStyle='#6d3324';ctx.lineWidth=3;
    ctx.fillRect(p.x-5,p.top-13,pipeWidth+10,13);ctx.strokeRect(p.x-5,p.top-13,pipeWidth+10,13);
    ctx.fillRect(p.x-5,p.bottom,pipeWidth+10,13);ctx.strokeRect(p.x-5,p.bottom,pipeWidth+10,13);
  }
  function spawn(){let top=105+Math.random()*(H-gap-270);pipes.push({x:W+10,top,bottom:top+gap,imageIndex:Math.floor(Math.random()*images.length),scored:false});}
  function update(dt){if(state!=='playing')return;bird.vy+=gravity*dt;bird.y+=bird.vy*dt;bird.rotation=Math.max(-.42,Math.min(.9,bird.vy*.075));spawnTimer+=dt;if(spawnTimer>95){spawn();spawnTimer=0;}for(const p of pipes){p.x-=pipeSpeed*dt;if(!p.scored&&p.x+pipeWidth<bird.x){p.scored=true;score++;scoreEl.textContent=score;}const bx=bird.x,by=bird.y,br=bird.r-4;if(bx+br>p.x&&bx-br<p.x+pipeWidth&&(by-br<p.top||by+br>p.bottom)){gameOver();}}
    pipes=pipes.filter(p=>p.x+pipeWidth>-10);if(bird.y-bird.r<0||bird.y+bird.r>H-8)gameOver();}
  function draw(dt){drawBackground(dt);for(const p of pipes)drawPipe(p);drawBird();}
  function loop(t){const dt=Math.min((t-lastTime)/16.67||1,2.5);lastTime=t;update(dt);draw(dt);requestAnimationFrame(loop);}requestAnimationFrame(loop);
  // initial title state
  title.innerHTML='TAKE<br><span>FLIGHT!</span>';playBtn.innerHTML="LET'S FLY <span>➜</span>";
})();
