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

  // Índice de temas con panel
  var tabs=[].slice.call(document.querySelectorAll('.lista [role=tab]'));
  tabs.forEach(function(t){t.addEventListener('click',function(){
    tabs.forEach(function(o){var on=o===t;o.setAttribute('aria-selected',on);document.getElementById(o.getAttribute('aria-controls')).hidden=!on});
  })});

  // Botones de muestra (inactivos, con nota)
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-wa]')){
      e.preventDefault();document.getElementById('nota-wa').hidden=false;
      document.getElementById('contacto').scrollIntoView();
    }
  });

  // Botón flotante
  var fl=document.getElementById('flotante'),vistoPortada=true,vistoCierre=false;
  function act(){fl.classList.toggle('on',!vistoPortada&&!vistoCierre)}
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){vistoPortada=en[0].isIntersecting;act()}).observe(document.getElementById('cta-portada'));
    new IntersectionObserver(function(en){vistoCierre=en[0].isIntersecting;act()},{threshold:.3}).observe(document.getElementById('contacto'));
  }
})();
