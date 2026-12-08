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

  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){btn.click();btn.focus()}});

  // Botones de muestra (inactivos, con nota al lado)
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-wa]');
    if(!b)return;
    e.preventDefault();
    var n=document.getElementById(b.id==='cta-consulta'?'nota-consulta':'nota-wa');
    n.hidden=false;n.scrollIntoView({block:'nearest'});
  });

  // Pestañas de las cabañas
  var tabs=document.querySelectorAll('[role=tab]');
  tabs.forEach(function(t){t.addEventListener('click',function(){
    tabs.forEach(function(o){var on=o===t;o.setAttribute('aria-selected',on);document.getElementById(o.getAttribute('aria-controls')).hidden=!on});
  })});

  // Vista previa del mensaje de consulta
  var form=document.getElementById('form'),globo=document.getElementById('globo');
  var llegada=document.getElementById('llegada'),salida=document.getElementById('salida');
  function iso(d){d=new Date(d);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
  function dia(v){return new Date(v+'T12:00').toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'}).replace(',','')}
  function armar(){
    if(llegada.value){var s=new Date(llegada.value+'T12:00');s.setDate(s.getDate()+1);salida.min=iso(s);if(salida.value&&salida.value<salida.min)salida.value=''}
    var p=document.getElementById('personas').value;
    globo.textContent='Hola, quería consultar desde el '+(llegada.value?dia(llegada.value):'(llegada)')+' hasta el '+(salida.value?dia(salida.value):'(salida)')+'. Somos '+(p||'(cuántos)')+(p==='1'?' persona':' personas')+'. ¿Qué cabaña está libre y cuánto sale?';
  }
  llegada.min=salida.min=iso(new Date());
  form.addEventListener('input',armar);form.addEventListener('submit',function(e){e.preventDefault()});armar();

  // Botón flotante
  var fl=document.getElementById('flotante'),vistoPortada=true,vistoCierre=false,vistoConsulta=false;
  function act(){fl.classList.toggle('on',!vistoPortada&&!vistoCierre&&!vistoConsulta)}
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){vistoPortada=en[0].isIntersecting;act()}).observe(document.getElementById('cta-portada'));
    new IntersectionObserver(function(en){vistoCierre=en[0].isIntersecting;act()},{threshold:.3}).observe(document.getElementById('contacto'));
    new IntersectionObserver(function(en){vistoConsulta=en[0].isIntersecting;act()},{threshold:.2}).observe(document.getElementById('consulta'));
  }
})();
