// Crea el "Generador de códigos de prueba": un único archivo HTML que funciona sin internet
// (se abre con doble clic). Incluye la librería de firma y la MISMA lógica de licencia-core.js,
// para que los códigos coincidan siempre con lo que valida la app.
// NO incluye la clave privada: el autor la pega en la página la primera vez.
//
// Uso: node tools/crear-generador.mjs [ruta-de-salida.html]
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const salida = path.resolve(process.argv[2] || path.join(raiz, 'generador-codigos-prueba.html'));

const nacl = fs.readFileSync(path.join(raiz, 'vendor', 'nacl.min.js'), 'utf8');
// Quitamos "export" para usar la lógica como script normal dentro del HTML.
const core = fs.readFileSync(path.join(raiz, 'licencia-core.js'), 'utf8').replace(/^export\s+/gm, '');

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Generador de códigos de prueba</title>
<style>
  :root{--c:#0f3d5e}
  body{font-family:system-ui,-apple-system,sans-serif;margin:0;background:#eef3f7;color:#1b2b36}
  header{background:var(--c);color:#fff;padding:16px 20px}
  header h1{margin:0;font-size:20px}
  main{max-width:640px;margin:0 auto;padding:18px}
  .card{background:#fff;border-radius:12px;padding:16px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
  label{display:block;font-weight:600;margin:10px 0 6px}
  textarea,input{width:100%;box-sizing:border-box;padding:10px;border:1px solid #c5d2dc;border-radius:8px;font-size:15px}
  textarea{font-family:monospace;min-height:70px}
  .row{display:flex;gap:8px;flex-wrap:wrap}
  button{background:var(--c);color:#fff;border:0;border-radius:8px;padding:10px 16px;font-size:15px;font-weight:600;cursor:pointer}
  button.sec{background:#e3ecf2;color:var(--c)}
  .ok{color:#137333;font-weight:600}.mal{color:#b3261e;font-weight:600}
  .nota{font-size:13px;color:#5a6b78;line-height:1.5}
  #codigo{background:#f4f8fb}
</style></head><body>
<header><h1>⚡ Generador de códigos de prueba</h1></header>
<main>
  <div class="card">
    <label for="clave">1. Tu clave privada</label>
    <textarea id="clave" placeholder="Pega aquí tu clave privada (termina en ==)"></textarea>
    <label class="nota"><input type="checkbox" id="recordar" style="width:auto"> Recordarla en este computador (solo si es tu equipo personal)</label>
    <p class="nota">Esta clave es la que crea los códigos. <b>No la compartas con nadie.</b> Si alguien la tiene, puede crear códigos sin tu permiso.</p>
  </div>
  <div class="card">
    <label>2. ¿Cuántos días dura el código?</label>
    <div class="row">
      <button class="sec" data-dias="3">3 días</button>
      <button class="sec" data-dias="7">7 días</button>
      <button class="sec" data-dias="15">15 días</button>
      <button class="sec" data-dias="30">30 días</button>
    </div>
    <label for="vence">O elige la fecha exacta en que vence</label>
    <input type="date" id="vence">
    <label for="id">3. Nombre o etiqueta (opcional)</label>
    <input id="id" placeholder="Ej.: Grupo electricistas, Juan Pérez">
  </div>
  <div class="card">
    <button id="generar" style="width:100%">Generar código</button>
    <p id="estado" class="nota"></p>
    <label for="codigo">Código para enviar</label>
    <textarea id="codigo" readonly placeholder="Aquí aparece el código"></textarea>
    <div class="row" style="margin-top:8px">
      <button id="copiar" class="sec">Copiar código</button>
      <button id="copiarMsj" class="sec">Copiar mensaje para WhatsApp</button>
    </div>
  </div>
  <p class="nota">Funciona sin internet. Cada código lleva su fecha de vencimiento y va firmado con tu clave,
  así nadie lo puede inventar ni alargar. Cuando vence, la app pide un código nuevo.</p>
</main>
<script>${nacl}</script>
<script>
${core}
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var LS = 'generadorClavePrueba';
  function hoyMas(d){ var t=new Date(); t.setDate(t.getDate()+d); return t.toISOString().slice(0,10); }
  try { var g = localStorage.getItem(LS); if (g) { $('clave').value = g; $('recordar').checked = true; } } catch(e){}
  $('vence').value = hoyMas(7);
  document.querySelectorAll('[data-dias]').forEach(function(b){
    b.addEventListener('click', function(){ $('vence').value = hoyMas(Number(b.dataset.dias)); });
  });
  var ultimoCodigo = '', ultimaFecha = '';
  $('generar').addEventListener('click', function(){
    var clave = $('clave').value.trim(), vence = $('vence').value, est = $('estado');
    est.className = 'nota';
    if (!clave) { est.className='mal'; est.textContent='Falta pegar tu clave privada.'; return; }
    if (!vence) { est.className='mal'; est.textContent='Elige una fecha de vencimiento.'; return; }
    try {
      try { if ($('recordar').checked) localStorage.setItem(LS, clave); else localStorage.removeItem(LS); } catch(e){}
      var codigo = firmarCodigo({ exp: vence, id: $('id').value.trim() }, clave, nacl);
      // Comprobación: el código debe validar con la clave pública de la app.
      var r = evaluarCodigo({ codigo: codigo, ahoraMs: Date.now(), nacl: nacl });
      if (!r.ok) {
        est.className='mal';
        est.textContent = r.motivo==='firma' ? 'Esa clave privada no corresponde a la app de prueba.' : ('El código no quedó válido ('+r.motivo+').');
        $('codigo').value=''; return;
      }
      ultimoCodigo = codigo; ultimaFecha = vence;
      $('codigo').value = codigo;
      est.className='ok'; est.textContent='✓ Código válido. Vence el '+vence.split('-').reverse().join('-')+'.';
    } catch(e) {
      est.className='mal'; est.textContent='La clave privada no es válida. Revisa que la pegaste completa.';
    }
  });
  function copiar(txt){ if(!txt) return; (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).catch(function(){ var t=document.createElement('textarea'); t.value=txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }); }
  $('copiar').addEventListener('click', function(){ copiar(ultimoCodigo); });
  $('copiarMsj').addEventListener('click', function(){
    if(!ultimoCodigo) return;
    // El codigo va en bloque de codigo (monospace) para que WhatsApp no lo convierta en cursiva ni cambie los guiones.
    var cerca = '\\x60\\x60\\x60';
    copiar('Hola! Este es tu código para activar Calculadoras RIC (versión de prueba). Vence el '+ultimaFecha.split('-').reverse().join('-')+'.\\n\\nAbre la app, pega TODO esto en el recuadro y toca Activar:\\n\\n'+cerca+ultimoCodigo+cerca);
  });
})();
</script>
</body></html>
`;

fs.writeFileSync(salida, html);
console.log('Generador creado en ' + salida);
