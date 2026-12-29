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
  function cerrarMenu(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.textContent='Menú';onScroll()}
  nav.addEventListener('click',function(e){if(e.target.tagName==='A')cerrarMenu()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){cerrarMenu();btn.focus()}});

  // Botones de muestra (inactivos, con nota)
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-wa]')){
      e.preventDefault();document.getElementById('nota-wa').hidden=false;
      document.getElementById('contacto').scrollIntoView();
    }
  });

  // Índice de servicios con panel
  var tabs=[].slice.call(document.querySelectorAll('.indice [role=tab]'));
  function elegir(t){
    tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on});
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){elegir(t)});
    t.addEventListener('keydown',function(e){
      var d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;
      if(d){e.preventDefault();var n=tabs[(i+d+tabs.length)%tabs.length];elegir(n);n.focus()}
    });
  });

  // Botón flotante
  var fl=document.getElementById('flotante'),vistoPortada=true,vistoCierre=false;
  function act(){fl.classList.toggle('on',!vistoPortada&&!vistoCierre)}
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){vistoPortada=en[0].isIntersecting;act()}).observe(document.getElementById('cta-portada'));
    new IntersectionObserver(function(en){vistoCierre=en[0].isIntersecting;act()},{threshold:.3}).observe(document.getElementById('contacto'));
  }
})();
