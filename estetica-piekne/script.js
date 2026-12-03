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


  // Índice de tratamientos
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
  function elegir(t){
    tabs.forEach(function(x){var s=x===t;x.setAttribute('aria-selected',s);x.tabIndex=s?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!s});
  }
  tabs.forEach(function(t,i){
    t.tabIndex=i?-1:0;
    t.addEventListener('click',function(){elegir(t)});
    t.addEventListener('keydown',function(e){
      var d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;
      if(d){e.preventDefault();var n=tabs[(i+d+tabs.length)%tabs.length];elegir(n);n.focus()}
    });
  });
})();
