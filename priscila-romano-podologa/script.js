(function(){
  var $=function(id){return document.getElementById(id)};
  var top=$('top');
  function onScroll(){top.classList.toggle('scrolled',window.scrollY>10)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  // Menú celular
  var btn=document.querySelector('.menu-btn'),nav=$('nav');
  function cerrarMenu(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.textContent='Menú'}
  btn.addEventListener('click',function(){
    var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o);btn.textContent=o?'Cerrar':'Menú';
  });
  nav.addEventListener('click',function(e){if(e.target.tagName==='A')cerrarMenu()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){cerrarMenu();btn.focus()}});

  // Motivos (los nombres son los de su perfil de WhatsApp)
  var MOTIVOS=[
    ['Uña encarnada','Onicocriptosis','El borde de la uña se clava en la piel. Duele con el calzado y se puede inflamar. Cuanto antes la vea una podóloga, mejor.'],
    ['Hongos en las uñas','Onicomicosis','La uña cambia de color, se engrosa o se quiebra. Primero se revisa qué tiene y después se define cómo seguir.'],
    ['Pie diabético','Control y cuidado','Con diabetes, una lastimadura chica puede tardar en cicatrizar. Por eso conviene controlar los pies aunque no duelan.'],
    ['Talones agrietados','Piel seca y gruesa','La piel del talón se endurece y se abre. Puede molestar al apoyar el pie, sobre todo descalzo o con sandalias.'],
    ['Pie de atleta','Hongos en la piel','Pica, arde o se descama, casi siempre entre los dedos. Conviene revisarlo antes de que se extienda.'],
    ['Pediatría','Pies de los más chicos','Uñas, piel o alguna molestia al caminar. Los pies de los chicos también se revisan, y en casa están más tranquilos.']
  ];
  var lista=$('lista'),iMot=0;
  MOTIVOS.forEach(function(m,i){
    var b=document.createElement('button');b.type='button';b.textContent=m[0];
    b.addEventListener('click',function(){verMotivo(i)});lista.appendChild(b);
  });
  function verMotivo(i){
    iMot=i;
    [].forEach.call(lista.children,function(b,j){b.setAttribute('aria-pressed',j===i)});
    $('p-titulo').textContent=MOTIVOS[i][0];$('p-tecnico').textContent=MOTIVOS[i][1];$('p-texto').textContent=MOTIVOS[i][2];
  }
  verMotivo(0);

  // Turnero de muestra: no guarda ni envía nada
  var el={motivo:null,dia:null,hora:null};
  var DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  var MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var FERIADOS=['2027-0-1','2027-1-8','2027-1-9','2027-2-24','2027-2-26'];

  function radio(grupo,valor,html,off){
    var l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span');
    r.type='radio';r.name=grupo;r.value=valor;r.disabled=!!off;s.innerHTML=html;
    l.appendChild(r);l.appendChild(s);return l;
  }
  MOTIVOS.forEach(function(m){$('op-motivo').appendChild(radio('motivo',m[0],m[0]))});

  var d=new Date(),n=0;d.setHours(12,0,0,0);
  while(n<5){
    d.setDate(d.getDate()+1);
    var clave=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();
    if(d.getDay()===0||d.getDay()===6||FERIADOS.indexOf(clave)>-1)continue;
    var largo=DIAS[d.getDay()]+' '+d.getDate()+' de '+MESES[d.getMonth()];
    $('op-dia').appendChild(radio('dia',largo,'<small>'+DIAS[d.getDay()].slice(0,3)+'</small> '+d.getDate()+'/'+(d.getMonth()+1)));
    n++;
  }
  function horas(semilla){
    var c=$('op-hora');c.innerHTML='';
    for(var h=9;h<20;h++){
      var ocupado=(h*3+semilla*5)%7<2;
      c.appendChild(radio('hora',h+':00 h',h+':00'+(ocupado?'<em class="oculto"> ocupado</em>':''),ocupado));
    }
  }
  horas(1);

  function resumen(){
    ['motivo','dia','hora'].forEach(function(k){
      $('r-'+k).textContent=el[k]||'Sin elegir';$('r-'+k).classList.toggle('ok',!!el[k]);
    });
  }
  function reabrir(){$('turnero').classList.remove('listo');$('r-titulo').textContent='Tu turno';$('confirmar').hidden=false;$('aviso').textContent=''}
  $('turnero').addEventListener('change',function(e){
    var k=e.target.name;el[k]=e.target.value;
    if(k==='dia'){
      el.hora=null;
      horas([].indexOf.call($('op-dia').children,e.target.parentNode)+1);
    }
    reabrir();resumen();
  });
  $('turnero').addEventListener('submit',function(e){
    e.preventDefault();
    var falta=!el.motivo?'el motivo':!el.dia?'el día':!el.hora?'la hora':'';
    if(falta){$('aviso').textContent='Te falta elegir '+falta+'.';return}
    $('turnero').classList.add('listo');$('r-titulo').textContent='Turno confirmado';$('confirmar').hidden=true;
    $('aviso').textContent='Muestra: en la web real la persona deja su nombre y dirección, recibe la confirmación y el turno queda anotado solo en tu agenda.';
  });
  $('p-turno').addEventListener('click',function(){
    var r=$('op-motivo').children[iMot].firstChild;r.checked=true;el.motivo=r.value;reabrir();resumen();
  });

  // Botón de WhatsApp de muestra
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-wa]')){e.preventDefault();$('nota-wa').hidden=false}
  });

  // Botón flotante: escondido en la portada, el motivo (ya tiene su botón), el turnero y el cierre
  var fl=$('flotante'),vistos={};
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){
      en.forEach(function(x){vistos[x.target.id]=x.isIntersecting});
      var on=!vistos['cta-portada']&&!vistos.turnero&&!vistos.contacto&&!vistos.duda&&!vistos['p-turno'];
      fl.classList.toggle('on',on);
      document.documentElement.classList.toggle('sin-globo',!!(vistos.duda||vistos.turnero||vistos.contacto));
      // El botón del asistente se achica para convivir con el de turno y no tapar el cierre
      $('asis-fab').classList.toggle('compacto',on||!!vistos['p-turno']||!!vistos.contacto||!!vistos.turnero||!!vistos.duda);
    });
    ['cta-portada','p-turno','turnero','duda','contacto'].forEach(function(id){io.observe($(id))});
  }
})();
