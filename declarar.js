// Preparar una declaración TE1, TE2 o TE3 en e-Declarador (SEC).
// Fuentes: Instructivo de declaración bajo nueva normativa RIC (TE1, TE2, TE3),
// Instructivo para declaraciones TE1 ejecutadas bajo la NCh 4/2003, Manual Usuario Declarador
// (versión 13-01-2022), RIC N°18 punto 6.2.1 y Resolución Exenta SEC N°12.397/2016.

export const FECHA_DS8 = '2021-07-12';

export const DESTINOS = [
  'Ambientes húmedos, mojados y sumergibles', 'Ascensores y similares', 'Data center', 'Construcciones prefabricadas',
  'Construcciones agrícolas', 'Faenas mineras', 'Muelles o similares', 'Eventos masivos y carnavales', 'Lugares públicos',
  'Letreros publicitarios', 'Recintos deportivos', 'Instalaciones inteligentes', 'Ambientes explosivos',
  'Circos, ferias y fondas', 'Parque de entretenciones', 'Bodega',
];

export const GIROS = [
  'Agricultura, ganadería, caza y silvicultura', 'Pesca', 'Explotación de minas y canteras', 'Industrias manufactureras no metálicas',
  'Industrias manufactureras metálicas', 'Suministro de electricidad, gas y agua', 'Construcción',
  'Comercio al por mayor y menor; reparación de vehículos y enseres domésticos', 'Hoteles y restaurantes',
  'Transporte, almacenamiento y comunicaciones', 'Intermediación financiera', 'Actividades inmobiliarias, empresariales y de alquiler',
  'Administración pública y defensa; seguridad social obligatoria', 'Enseñanza', 'Servicios sociales y de salud',
  'Otras actividades de servicios comunitarios, sociales y personales', 'Consejo de administración de edificios y condominios',
  'Organizaciones y órganos extraterritoriales',
];

export const TRAMITES_TE = {
  TE1: 'TE1 · Instalación eléctrica interior',
  TE2: 'TE2 · Alumbrado público',
  TE3: 'TE3 · Cerco eléctrico',
};

const n = (x) => (Number.isFinite(+x) && String(x).trim() !== '' ? +x : null);

// ¿Es obligatoria la memoria explicativa? Devuelve el motivo o null.
export function motivoMemoria(d) {
  const p = n(d.potencia);
  if (d.tramite === 'TE2') {
    if (p != null && p > 10) return 'Potencia declarada mayor a 10 kW';
    if (d.empalmeMT) return 'Alumbrado alimentado desde empalme MT';
    return null;
  }
  if (d.tramite !== 'TE1') return null;
  if (d.nch4) return p != null && p >= 20 ? 'Potencia igual o mayor a 20 kW (NCh Elec. 4/2003)' : null;
  if (p != null && p > 10) return 'Potencia declarada mayor a 10 kW (RIC N°18, 6.2.1.1)';
  if (d.edificio) return 'Edificio o conjunto habitacional (RIC N°18, 6.2.1.2)';
  if (d.reunion) return 'Local de reunión de personas (RIC N°18, 6.2.1.3)';
  if (d.explosivos) return 'Ambiente explosivo (RIC N°18, 6.2.1.3)';
  if (d.empalmeMT) return 'Conectada por empalme de media tensión (RIC N°18, 6.2.1.4)';
  return null;
}

const NOTA_ADENDUM = 'La dirección de la instalación y los datos del propietario son datos esenciales: si están mal no se corrigen con adendum, hay que hacer una declaración nueva (R.E. SEC N°12.397/2016). Revísalos bien antes de enviar.';

// Arma lo que hay que tener listo: preguntas del formulario, adjuntos y avisos.
export function planDeclaracion(d = {}) {
  const t = d.tramite || 'TE1';
  const memoria = motivoMemoria({ ...d, tramite: t });
  const campos = []; const adjuntos = []; const avisos = [];
  const sn = (v) => (v ? 'Sí' : 'No');

  if (t === 'TE1') {
    campos.push(
      { paso: 3, campo: 'Destino de la propiedad', valor: d.destino || 'Elige uno de los 16 destinos' },
      { paso: 3, campo: 'Giro específico', valor: d.giro || 'Elige uno de los 18 giros' },
      { paso: 3, campo: 'Tipo de construcción', valor: 'Incluye las opciones "Depto. individual" y "Otro"' },
      { paso: 3, campo: '¿Posee documento que acredite que no aplica DS8?', valor: d.nch4 ? 'Sí' : 'No (proyecto diseñado y ejecutado con los RIC)' },
    );
    if (d.nch4) campos.push({ paso: 3, campo: 'Fecha del documento', valor: d.fechaDoc ? d.fechaDoc.split('-').reverse().join('-') : 'Fecha del permiso o solicitud' });
    campos.push(
      { paso: 3, campo: '¿Clasifica como lugar de reunión de personas?', valor: sn(d.reunion) },
      { paso: 3, campo: '¿Está o estará conectada por empalme de media tensión?', valor: sn(d.empalmeMT) },
      { paso: 3, campo: '¿Cuenta con ambientes explosivos?', valor: sn(d.explosivos) },
      { paso: 3, campo: 'Potencia total declarada', valor: n(d.potencia) != null ? `${n(d.potencia)} kW` : 'En kW' },
    );
    if (d.generacion) campos.push({ paso: 3, campo: 'Fuentes de generación', valor: 'Incluye la opción "Combustibles convencionales" (grupo electrógeno)' });

    adjuntos.push({ nombre: 'Memoria explicativa', obligatorio: !!memoria, motivo: memoria || 'No es obligatoria en este caso' });
    if (d.nch4) adjuntos.push({ nombre: 'Documento que acredite que no aplica DS8', obligatorio: true, motivo: 'Permiso o solicitud de edificación de la DOM, o en obras MOP sin permiso: decreto o certificado de identificación presupuestaria, certificado de suficiencia o adjudicación, con fecha anterior al 12-07-2021' });
    if (!d.nch4) {
      adjuntos.push({ nombre: 'Informe de verificación inicial', obligatorio: !!memoria, motivo: memoria ? 'Va siempre que hay memoria explicativa' : 'Solo si hay memoria explicativa' });
      adjuntos.push({ nombre: 'Informe de imágenes (DOC o PDF)', obligatorio: !!memoria, motivo: memoria ? 'Obligatorio cuando hay memoria explicativa' : 'Solo si hay memoria explicativa' });
    }
    if (d.viviendaSocial) adjuntos.push({ nombre: 'Certificado de proyecto de vivienda social', obligatorio: true, motivo: 'Emitido por la Dirección de Obras' });
    if (d.profesional) adjuntos.push({ nombre: 'Permiso de edificación municipal', obligatorio: true, motivo: 'Lo piden a quienes declaran como profesional (arquitectos y constructoras)' });

    if (d.nch4 && d.fechaDoc && d.fechaDoc >= FECHA_DS8) avisos.push({ tipo: 'error', texto: 'La fecha del documento es igual o posterior al 12-07-2021: el sistema aplicará los pliegos RIC (DS N°8). Revisa con "¿NCh 4/2003 o RIC?".' });
    avisos.push({ tipo: 'info', texto: 'Si la instalación es nueva, la potencia total declarada debe ser igual a la instalada y a la suma del detalle del paso 5. En los demás casos, la declarada no puede superar a la instalada.' });
  }

  if (t === 'TE2') {
    campos.push(
      { paso: 4, campo: 'Ejecutada según norma', valor: 'Elige la normativa vigente (RIC, DS 2/2014 y DS 51/2015)' },
      { paso: 4, campo: '¿Alguna luminaria o circuito de AP está alimentada desde empalme MT?', valor: sn(d.empalmeMT) },
      { paso: 5, campo: 'Tipo de luminaria', valor: d.solar ? 'LED autoenergizada (solar)' : 'Incluye la opción "LED autoenergizada (solar)"' },
    );
    adjuntos.push({ nombre: 'Memoria explicativa', obligatorio: !!memoria, motivo: memoria || 'Obligatoria solo sobre 10 kW o con empalme MT' });
    adjuntos.push({ nombre: 'Informe de puesta a tierra', obligatorio: true, motivo: 'Según la R.E. N°29.935' });
    if (d.apoyo) adjuntos.push({ nombre: 'Autorización de apoyo', obligatorio: true, motivo: 'Luminarias en postes de la distribuidora' });
    adjuntos.push({ nombre: 'Informe de verificación inicial', obligatorio: !!memoria, motivo: memoria ? 'Va siempre que hay memoria explicativa' : 'Solo si hay memoria explicativa' });
    adjuntos.push({ nombre: 'Informe de imágenes (DOC o PDF)', obligatorio: !!memoria, motivo: memoria ? 'Obligatorio cuando hay memoria explicativa' : 'Solo si hay memoria explicativa' });
  }

  if (t === 'TE3') {
    campos.push(
      { paso: 4, campo: 'Destino de la propiedad', valor: d.destino || 'Elige uno de los 16 destinos' },
      { paso: 4, campo: 'Tipo de construcción', valor: 'Incluye las opciones "Depto. individual" y "Otro"' },
    );
    avisos.push({ tipo: 'info', texto: 'Desde el 13-01-2022 el TE3 ya no pide el informe de verificación inicial.' });
  }

  if (((t === 'TE1' && d.explosivos) || (t !== 'TE2' && d.destino === 'Ambientes explosivos')) && d.clase && !['A', 'B'].includes(d.clase)) {
    avisos.push({ tipo: 'error', texto: `Con clase ${d.clase} no puedes declarar ambientes explosivos: solo instaladores clase A o B (DS 92/1983).` });
  }
  if (t === 'TE1') avisos.push({ tipo: 'info', texto: 'Desde el 13-01-2022 ya no se adjuntan los certificados de calibración de los instrumentos.' });
  avisos.push({ tipo: 'warn', texto: NOTA_ADENDUM });

  return { tramite: t, memoria, campos, adjuntos, avisos };
}
