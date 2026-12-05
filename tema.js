// Apariencia de la app: tema predeterminado y selector de temas.
// Script clásico (no módulo) cargado en <head> para aplicar el tema antes de dibujar y evitar parpadeos.
// Solo cambia colores y formas: no toca cálculos ni datos.
(function () {
  var K = 'temaApp';
  var TEMAS = [
    { id: 'auto', nombre: 'Automático', desc: 'Claro de día y oscuro de noche, según el teléfono', ic: 'lleno', forma: 'lista', muestra: ['#f2f2f7', '#000', '#0a68e8'] },
    { id: 'apple', nombre: 'Claro', desc: 'Gris claro con listas agrupadas', ic: 'lleno', forma: 'lista', muestra: ['#f2f2f7', '#fff', '#0a68e8'] },
    { id: 'noche', nombre: 'Oscuro', desc: 'Negro profundo, ahorra batería', ic: 'lleno', forma: 'lista', oscuro: true, muestra: ['#000', '#1c1c1e', '#3d8cff'] },
    { id: 'material', nombre: 'Material verde', desc: 'Tonos suaves y botones redondos', ic: 'tinte', forma: 'tarjetas', muestra: ['#f3f7f2', '#fff', '#2b6a3f'] },
    { id: 'obra', nombre: 'Obra', desc: 'Grafito y amarillo, para usar al sol', ic: 'linea', forma: 'tarjetas', oscuro: true, muestra: ['#16181b', '#22262b', '#ffc400'] },
    { id: 'mono', nombre: 'Monocromo', desc: 'Blanco, negro y líneas finas', ic: 'solo', forma: 'lista', muestra: ['#fff', '#fff', '#111'] },
    { id: 'tecnico', nombre: 'Azul técnico', desc: 'El más parecido al diseño anterior', ic: 'tinte', forma: 'tarjetas', muestra: ['#eef2f6', '#0f2f4f', '#0f4c81'] },
    { id: 'cristal', nombre: 'Cristal', desc: 'Degradado violeta y azul', ic: 'lleno', forma: 'tarjetas', oscuro: true, muestra: ['#5b3cc4', '#1f7ad6', '#8fd3ff'] },
    { id: 'suave', nombre: 'Relieve suave', desc: 'Superficies con sombras blandas', ic: 'lleno', forma: 'tarjetas', muestra: ['#e9edf2', '#e9edf2', '#4a6cf7'] },
    { id: 'terminal', nombre: 'Terminal', desc: 'Oscuro con cian, cifras de instrumento', ic: 'tinte', forma: 'tarjetas', oscuro: true, muestra: ['#0b0f12', '#11181d', '#2ee6c5'] },
    { id: 'papel', nombre: 'Papel', desc: 'Tono cálido y títulos con serifa', ic: 'tinte', forma: 'lista', muestra: ['#f6f1e8', '#fffdf8', '#b4532a'] },
  ];
  var PREDETERMINADO = 'auto';
  var BARRA = { apple: '#f2f2f7', noche: '#000000', material: '#f3f7f2', obra: '#ffc400', mono: '#ffffff', tecnico: '#0f2f4f', cristal: '#1b1640', suave: '#e9edf2', terminal: '#0b0f12', papel: '#f6f1e8' };
  var oscuroSistema = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function leer() { try { return localStorage.getItem(K) || PREDETERMINADO; } catch (e) { return PREDETERMINADO; } }
  function buscar(id) { for (var i = 0; i < TEMAS.length; i++) if (TEMAS[i].id === id) return TEMAS[i]; return null; }

  function aplicar(id) {
    var elegido = buscar(id) || buscar(PREDETERMINADO);
    var real = elegido.id === 'auto' ? buscar(oscuroSistema && oscuroSistema.matches ? 'noche' : 'apple') : elegido;
    var h = document.documentElement;
    h.setAttribute('data-tema', real.id);
    h.setAttribute('data-ic', real.ic);
    h.setAttribute('data-forma', real.forma);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', BARRA[real.id]);
  }

  function guardar(id) { try { localStorage.setItem(K, id); } catch (e) { /* sin almacenamiento */ } aplicar(id); }

  aplicar(leer());
  if (oscuroSistema) {
    var cambio = function () { if (leer() === 'auto') aplicar('auto'); };
    if (oscuroSistema.addEventListener) oscuroSistema.addEventListener('change', cambio); else if (oscuroSistema.addListener) oscuroSistema.addListener(cambio);
  }

  var ICONO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/></svg>';

  function abrir() {
    if (document.getElementById('tema-hoja')) return;
    var actual = leer();
    var fondo = document.createElement('div');
    fondo.id = 'tema-hoja';
    fondo.innerHTML = '<div class="th-panel" role="dialog" aria-modal="true" aria-labelledby="th-t">'
      + '<div class="th-cab"><b id="th-t">Apariencia</b><button type="button" class="th-listo">Listo</button></div>'
      + '<div class="th-lista">' + TEMAS.map(function (t) {
        return '<button type="button" class="th-op' + (t.id === actual ? ' on' : '') + '" data-tema-id="' + t.id + '">'
          + '<span class="th-m">' + t.muestra.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>'
          + '<span class="th-tx"><b>' + t.nombre + (t.id === PREDETERMINADO ? ' <small>(predeterminado)</small>' : '') + '</b><small>' + t.desc + '</small></span>'
          + '<span class="th-ok" aria-hidden="true"></span></button>';
      }).join('') + '</div></div>';
    document.body.appendChild(fondo);
    var cerrar = function () { fondo.remove(); };
    fondo.addEventListener('click', function (e) {
      if (e.target === fondo || e.target.closest('.th-listo')) return cerrar();
      var op = e.target.closest('[data-tema-id]');
      if (!op) return;
      guardar(op.getAttribute('data-tema-id'));
      var ops = fondo.querySelectorAll('.th-op');
      for (var i = 0; i < ops.length; i++) ops[i].classList.toggle('on', ops[i] === op);
    });
  }

  function boton() {
    var hist = document.getElementById('hist');
    if (!hist || document.getElementById('tema-btn')) return;
    var b = document.createElement('button');
    b.id = 'tema-btn';
    b.type = 'button';
    b.setAttribute('aria-label', 'Apariencia');
    b.title = 'Apariencia';
    b.innerHTML = ICONO;
    b.addEventListener('click', abrir);
    hist.parentNode.insertBefore(b, hist);
  }
  // El selector de temas se abre desde Ajustes (⚙ arriba); ya no hay un botón propio en la barra.
  void boton;

  window.temaApp = { TEMAS: TEMAS, aplicar: aplicar, guardar: guardar, abrir: abrir };
})();
