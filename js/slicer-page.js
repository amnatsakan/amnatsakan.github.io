/* Slicer page: offset slider-crank diagram and exploded-view hotspots */
(function(){
  var NS='http://www.w3.org/2000/svg';
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
  /* inches. L from the transfer arm drawing; R and E scaled off the assembly drawing */
  var R=0.63,L=2.825,E=1.7,S=92;            /* S px per inch */
  var svg=document.getElementById('mech-svg');
  if(svg){
    var OX=95,OY=90;                        /* crank center in px */
    svg.setAttribute('viewBox','0 0 520 330');
    function sx(t){return R*Math.cos(t)+Math.sqrt(L*L-Math.pow(E-R*Math.sin(t),2));}
    var mn=1e9,mx=-1e9,tmn=0,tmx=0;
    for(var i=0;i<720;i++){var t=i/720*2*Math.PI,x=sx(t);if(x<mn){mn=x;tmn=t}if(x>mx){mx=x;tmx=t}}
    var stroke=mx-mn,Y=OY+E*S;
    function P(x){return OX+x*S;}
    el('rect',{class:'slot',x:P(mn)-12,y:Y-12,width:stroke*S+24,height:24,rx:12},svg);
    el('circle',{class:'wheel',cx:OX,cy:OY,r:0.92*S},svg);
    el('circle',{class:'sweep',cx:OX,cy:OY,r:R*S},svg);
    /* blade ghosts at the ends of the stroke */
    function bladeD(x){var bx=P(x)+14,top=Y-3.0*S+150,bot=Y-28;return 'M'+bx+' '+top+'H'+(bx+70)+'L'+(bx+96)+' '+((top+bot)/2)+'L'+(bx+70)+' '+bot+'H'+bx+'Z';}
    el('path',{class:'ghost',d:bladeD(mx)},svg);
    var holder=el('rect',{class:'holder',y:Y-3.0*S+140,width:18,height:3.0*S-140+14,rx:4},svg);
    var blade=el('path',{class:'blade'},svg);
    var arm=el('line',{class:'arm'},svg),armc=el('line',{class:'armc'},svg);
    el('circle',{class:'axle',cx:OX,cy:OY,r:7},svg);
    var sl=el('circle',{class:'pin',r:11},svg);
    var g=el('g',{class:'crank',tabindex:0,role:'slider','aria-label':'Flywheel angle','aria-valuemin':0,'aria-valuemax':360},svg);
    var halo=el('circle',{class:'halo',r:20},g),dot=el('circle',{class:'dot',r:9},g);
    /* stroke dimension */
    var dy=Y+34;
    el('line',{class:'dim',x1:P(mn),y1:dy,x2:P(mx),y2:dy},svg);
    el('line',{class:'dim',x1:P(mn),y1:dy-6,x2:P(mn),y2:dy+6},svg);el('line',{class:'dim',x1:P(mx),y1:dy-6,x2:P(mx),y2:dy+6},svg);
    var dt=el('text',{class:'dimt',x:P((mn+mx)/2),y:dy+18},svg);dt.textContent='stroke '+stroke.toFixed(2)+' in';
    var t1=el('text',{class:'lab',x:OX-0.92*S,y:OY+0.92*S+18},svg);t1.textContent='flywheel';
    var t2=el('text',{class:'lab',x:P(mx)+30,y:Y+4},svg);t2.textContent='guide slot';
    var t3=el('text',{class:'lab'},svg);t3.textContent='transfer arm';
    var t4=el('text',{class:'lab',x:P(mx)+118,y:Y-3.0*S+150+ (Y-28-(Y-3.0*S+150))/2+4},svg);t4.textContent='blade';

    /* chart */
    var ch=document.getElementById('mech-chart'),mk=null,CW=260,CH=90;
    if(ch){ch.setAttribute('viewBox','0 0 '+CW+' '+(CH+18));
      el('line',{class:'ax',x1:0,y1:CH,x2:CW,y2:CH},ch);el('line',{class:'ax',x1:0,y1:0,x2:0,y2:CH},ch);
      var d='';for(var j=0;j<=180;j++){var a=j/180*2*Math.PI;d+=(j?'L':'M')+(j/180*CW).toFixed(1)+' '+(CH-6-(sx(a)-mn)/stroke*(CH-12)).toFixed(1);}
      el('path',{class:'cv',d:d},ch);mk=el('circle',{class:'mk',r:5},ch);
      var a1=el('text',{x:0,y:CH+13},ch);a1.textContent='0°';var a2=el('text',{x:CW,y:CH+13,'text-anchor':'end'},ch);a2.textContent='360° of flywheel';}
    var rp=document.getElementById('mech-pos'),ra=document.getElementById('mech-ang');
    var th=0.6,playing=true,drag=false,last=0;
    function draw(){
      var cx=OX+R*S*Math.cos(th),cy=OY+R*S*Math.sin(th),x=sx(th),px=P(x);
      g.setAttribute('transform','translate('+cx+' '+cy+')');
      [arm,armc].forEach(function(l){l.setAttribute('x1',cx);l.setAttribute('y1',cy);l.setAttribute('x2',px);l.setAttribute('y2',Y);});
      sl.setAttribute('cx',px);sl.setAttribute('cy',Y);holder.setAttribute('x',px-9);blade.setAttribute('d',bladeD(x));
      t3.setAttribute('x',(cx+px)/2+12);t3.setAttribute('y',(cy+Y)/2-10);
      var deg=((th*180/Math.PI)%360+360)%360;
      if(mk){mk.setAttribute('cx',deg/360*CW);mk.setAttribute('cy',CH-6-(x-mn)/stroke*(CH-12));}
      if(rp)rp.textContent=(x-mn).toFixed(2)+' in';if(ra)ra.textContent=Math.round(deg)+'°';
      g.setAttribute('aria-valuenow',Math.round(deg));
    }
    function pt(ev){var r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;return [(ev.clientX-r.left)/r.width*vb.width,(ev.clientY-r.top)/r.height*vb.height];}
    g.addEventListener('pointerdown',function(ev){drag=true;setPlay(false);g.setPointerCapture(ev.pointerId);ev.preventDefault();});
    g.addEventListener('pointermove',function(ev){if(!drag)return;var p=pt(ev);th=Math.atan2(p[1]-OY,p[0]-OX);draw();});
    g.addEventListener('pointerup',function(){drag=false;});g.addEventListener('pointercancel',function(){drag=false;});
    g.addEventListener('keydown',function(ev){if(ev.key==='ArrowRight'||ev.key==='ArrowUp'){th+=0.1;}else if(ev.key==='ArrowLeft'||ev.key==='ArrowDown'){th-=0.1;}else return;setPlay(false);draw();ev.preventDefault();});
    var btn=document.getElementById('mech-play');
    function setPlay(v){playing=v;if(btn)btn.textContent=v?'Pause':'Play';if(v){last=0;requestAnimationFrame(tick);}}
    if(btn)btn.addEventListener('click',function(){setPlay(!playing);});
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,vis=true;
    if('IntersectionObserver' in window)new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis&&playing){last=0;requestAnimationFrame(tick);}}).observe(svg);
    function tick(ts){if(!playing||!vis)return;if(last)th+=(ts-last)/1000*1.6;last=ts;draw();requestAnimationFrame(tick);}
    var se=document.getElementById('mech-stroke');if(se)se.textContent=stroke.toFixed(2)+' in';
    draw();if(reduce)setPlay(false);else setPlay(true);
  }
  /* exploded view */
  var fig=document.getElementById('xpl-fig'),list=document.getElementById('xpl-list');
  if(fig&&list){
    function on(n,v){fig.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',v&&b.dataset.n===n);});list.querySelectorAll('li').forEach(function(l){l.classList.toggle('on',v&&l.dataset.n===n);});}
    [fig,list].forEach(function(root){
      root.addEventListener('pointerover',function(e){var t=e.target.closest('[data-n]');if(t)on(t.dataset.n,true);});
      root.addEventListener('focusin',function(e){var t=e.target.closest('[data-n]');if(t)on(t.dataset.n,true);});
      root.addEventListener('click',function(e){var t=e.target.closest('[data-n]');if(t)on(t.dataset.n,true);});
    });
  }
})();
