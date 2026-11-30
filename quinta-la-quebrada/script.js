(function(){
  var top=document.getElementById('top');
  function onScroll(){top.classList.toggle('scrolled',window.scrollY>10)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  // Menú celular
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
  btn.addEventListener('click',function(){
    var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o);btn.textContent=o?'Cerrar':'Menú';
    if(o)top.classList.add('scrolled');else onScroll();
  });
  nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.textContent='Menú'}});

  // Botones de muestra (inactivos, con nota)
  document.addEventListener('click',function(e){
    var w=e.target.closest('[data-wa]');
    if(w){
      e.preventDefault();var n=document.getElementById('nota-wa');n.hidden=false;
      document.getElementById('contacto').scrollIntoView();
    }
  });

  // Botón flotante: aparece al salir el botón de la portada, se esconde en el cierre
  var fl=document.getElementById('flotante'),vistoPortada=true,vistoCierre=false;
  function act(){fl.classList.toggle('on',!vistoPortada&&!vistoCierre)}
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){vistoPortada=en[0].isIntersecting;act()}).observe(document.getElementById('cta-portada'));
    new IntersectionObserver(function(en){vistoCierre=en[0].isIntersecting;act()},{threshold:.3}).observe(document.getElementById('contacto'));
  }

  // Índice con panel (pestañas)
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
  function abrir(t){
    tabs.forEach(function(x){
      var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;
      document.getElementById(x.getAttribute('aria-controls')).hidden=!on;
    });
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){abrir(t)});
    t.addEventListener('keydown',function(e){
      var n=null;
      if(e.key==='ArrowRight'||e.key==='ArrowDown')n=tabs[(i+1)%tabs.length];
      if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=tabs[(i-1+tabs.length)%tabs.length];
      if(n){e.preventDefault();abrir(n);n.focus()}
    });
  });

  // Ampliar fotos al tocarlas
  var lb=document.createElement('div');lb.className='lb';lb.hidden=true;
  lb.innerHTML='<button class="lb-x" aria-label="Cerrar">Cerrar</button><img alt="">';
  document.body.appendChild(lb);
  var lbi=lb.querySelector('img');
  document.querySelectorAll('.galeria img').forEach(function(im){
    im.addEventListener('click',function(){lbi.src=im.src;lbi.alt=im.alt;lb.hidden=false});
  });
  lb.addEventListener('click',function(){lb.hidden=true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.hidden=true});
})();
