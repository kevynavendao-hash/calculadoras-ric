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

// ---------- Enlaces oficiales (https://www.sec.cl/e-declarador/) ----------
export const PAGINA_EDECLARADOR = 'https://www.sec.cl/e-declarador/';
export const INGRESO_EDECLARADOR = 'https://wlhttp.sec.cl/edeclarador/usuario_declarador.jsp';
export const CORREO_TE1 = 'consultas_TE1@sec.cl';
export const DOCS_EDECLARADOR = [
  { t: 'Instructivo para proyectos con DS 8', url: 'https://www.sec.cl/sitio-web/wp-content/uploads/2022/01/instructivo-para-declarar-proyectos-que-les-aplique-el-DS8.pdf' },
  { t: 'Instructivo para proyectos con NCh 4/2003', url: 'https://www.sec.cl/sitio-web/wp-content/uploads/2022/01/instructivo-que-no-es-aplicable-el-DS-8-Ex-Norma-4-2003.pdf' },
  { t: 'Manual del usuario declarador (13-01-2022)', url: 'https://www.sec.cl/sitio-web/wp-content/uploads/2022/01/Manual-Usuario-Declarador-13.01.2022.pdf' },
];
const D8 = 'https://www.sec.cl/sitio-web/descargar/669/checklist-decreto-8/';
const N4 = 'https://www.sec.cl/sitio-web/wp-content/uploads/2019/07/';
export const CHECKLISTS_SEC = {
  TE1: [
    ['Habitacional', `${D8}32956/checklist-tt-habitacional.pdf`], ['Edificio', `${D8}32949/checklist-tt-edificio.pdf`],
    ['Comercial', `${D8}32952/checklist-tt-comercial.pdf`], ['Asistencial', `${D8}32950/checklist-tt-asistencial.pdf`],
    ['Educacional', `${D8}32955/checklist-tt-educacional.pdf`], ['Especial', `${D8}32953/checklist-tt-especial.pdf`],
    ['Eventos masivos', `${D8}32954/checklist-tt-eventos-masivos.pdf`], ['Provisional', `${D8}32951/checklist-tt-provisional.pdf`],
  ],
  TE1N4: [
    ['Casa habitacional', `${N4}te1-casa_habitacional.pdf`], ['Edificios', `${N4}te1-edificios.pdf`],
    ['Comercial e industrial', `${N4}te1-comercial_e_industrial.pdf`], ['Asistenciales', `${N4}te1-asistenciales.pdf`],
    ['Educacional', `${N4}te1-educacional.pdf`], ['Especiales', `${N4}te1-especiales.pdf`], ['Provisionales', `${N4}te1-provisionales.pdf`],
  ],
  TE2: [['Checklist TE2', 'https://www.sec.cl/sitio-web/descargar/670/te2/32958/check_tt_te2.pdf']],
  TE3: [['Checklist TE3', 'https://www.sec.cl/sitio-web/descargar/671/te3/32960/check_tt_te3.pdf']],
};

// Checklist técnico de terreno (TT) que usa la SEC para fiscalizar un TE1 de casa habitacional con DS 8.
// [ítem, aspecto verificado, referencia]
export const CHECK_HABITACIONAL = [
  ['1', 'Formulario', [
    ['1.1', 'La clase de tu licencia es consistente con el tipo de instalación que declaras.', ''],
    ['1.2', 'El destino de la propiedad del formulario es el mismo del título del plano.', ''],
    ['1.3', 'La potencia total declarada es igual a la potencia del cuadro de cargas del plano.', ''],
    ['1.4', 'La longitud del alimentador del formulario calza con el diagrama unilineal.', ''],
    ['1.5', 'Si son varias instalaciones, adjuntas el listado de direcciones.', ''],
    ['1.6', 'Si hay generación o respaldo, sus potencias están bien declaradas.', ''],
  ]],
  ['2', 'Memoria y antecedentes', [
    ['2.1', 'La memoria explicativa tiene sus 4 partes: descripción de la obra, cálculos justificativos, especificaciones técnicas y cubicación (cuando corresponde).', 'RIC N°18 6.2'],
    ['2.2', 'Incluye el permiso de edificación (solo arquitectos y constructores civiles).', ''],
    ['2.3', 'Adjunta el informe de imágenes (cuando hay memoria explicativa).', ''],
    ['2.4', 'Adjunta la resolución de autorización y registro del ascensor (si declara ascensores).', ''],
  ]],
  ['3', 'Informe de verificación inicial', [
    ['3.1', 'Indica los resultados de ensayos y mediciones y los instrumentos usados (cuando hay memoria explicativa).', 'RIC N°19'],
  ]],
  ['4', 'Planos', [
    ['4.1', 'El plano cumple formato e información (lámina 1 de 3, nombre de dependencias, etc.).', 'RIC N°18'],
    ['4.2', 'Adjunta plano de loteo (conjuntos habitacionales, condominios, villas o similares).', ''],
    ['4.3', 'Incluye croquis de ubicación con calles, manzana, referencia y coordenadas (UTM o WGS84).', ''],
    ['4.4', 'Incluye cuadro de cargas y cuadro resumen (si hay más de un cuadro).', ''],
    ['4.5', 'Incluye diagrama unilineal: empalme, alimentador, barras, valores de puesta a tierra, tablero y diferenciales.', ''],
    ['4.6', 'Incluye cuadro resumen de alimentadores y subalimentadores (si hay más de uno).', 'RIC N°18 6.3.18'],
    ['4.7', 'La sección del alimentador (medidor a tablero) cumple.', 'RIC N°03 5.1.2 y 5.1.3'],
    ['4.8', 'Los valores informados de puesta a tierra de servicio y protección cumplen.', 'RIC N°06 6.1, 6.2 y 7.3'],
    ['4.9', 'Con más de 3 circuitos, el tablero tiene interruptor general termomagnético omnipolar.', 'RIC N°10 5.1.3.3 y RIC N°02 6.6.2'],
    ['4.10', 'La coordinación de protecciones cumple.', 'RIC N°10 5.1.4.2'],
    ['4.11', 'Los circuitos de iluminación y enchufes tienen protección diferencial.', 'RIC N°10 5.1.3.5'],
    ['4.12', 'Cada diferencial está protegido contra sobrecarga y cortocircuito por un termomagnético.', 'RIC N°10 5.1.3.6'],
    ['4.13', 'Ningún diferencial tiene más de 3 circuitos ni protege el 100% de la instalación.', 'RIC N°10 5.1.3.7'],
    ['4.14', 'Los conductores quedan protegidos por la capacidad del disyuntor.', 'RIC N°10 5.1.5.1'],
    ['4.15', 'La suma de potencias de los centros no supera el 90% de la capacidad del circuito.', 'RIC N°10 5.1.4.4'],
    ['4.16', 'La canalización cumple.', 'RIC N°04 7.1.1'],
    ['4.17', 'Cantidad de centros y potencia mínima por dependencia (iluminación 100 W y enchufes 250 W).', 'RIC N°10 5.1.4.5, 5.1.4.6 y 5.2.2'],
    ['4.18', 'El tablero no está en dormitorio, baño, lavadero ni lugar de difícil acceso.', 'RIC N°10 5.1.3.2'],
    ['4.19', 'En baños, canalizaciones, artefactos, luces y enchufes cumplen volúmenes y grado IP.', 'RIC N°11 6.4.2, 6.4.3 y 6.6'],
  ]],
  ['5', 'Terreno', [
    ['5.1', 'La instalación está ejecutada y terminada.', 'RIC N°19 9.1.2'],
    ['5.2', 'Lo ejecutado se ajusta al proyecto declarado.', 'RIC N°19 6.2.2'],
    ['5.3', 'El medidor se puede leer desde el exterior (no aplica con telemedida).', 'RIC N°01 7.1 y 7.4'],
    ['5.4', 'Hay cámara o caja de registro de las puestas a tierra y las secciones de TP y TS cumplen.', 'RIC N°06 5.15, 6.6 y 7.7'],
    ['5.5', 'La resistencia medida de puesta a tierra de servicio y protección cumple.', 'RIC N°06 6.1, 6.2 y 7.3'],
    ['5.6', 'Hay tablero general si el de distribución está a más de 30 m del empalme.', 'RIC N°02 6.5.2'],
    ['5.7', 'El tablero tiene cubierta cubreequipos, puerta, luces piloto (más de 3 circuitos) y grado IP.', 'RIC N°02 6.1.3, 6.2.14 y 6.1.21'],
    ['5.8', 'El tablero tiene placa, diagrama unilineal, cuadro indicador y circuitos rotulados.', 'RIC N°02 5.3.6'],
    ['5.9', 'El tablero tiene barras o peinetas y protección contra contactos directos.', 'RIC N°02 6.2.1, 6.2.3 y 6.2.4'],
    ['5.10', 'Los conductores tienen terminal (salvo diseño que no lo requiera).', 'RIC N°04 5.9'],
    ['5.11', 'El tablero tiene 25% de espacio libre.', 'RIC N°02 6.1.16'],
    ['5.12', 'La sección de los alimentadores está bien dimensionada.', 'RIC N°03 5.1.2 y 5.1.3'],
    ['5.13', 'Con más de 3 circuitos hay interruptor general termomagnético omnipolar.', 'RIC N°10 5.1.3.3 y RIC N°02 6.6.2'],
    ['5.14', 'Ningún diferencial tiene más de 3 circuitos ni protege el 100% de la instalación.', 'RIC N°10 5.1.3.7'],
    ['5.15', 'Cada diferencial está protegido por un termomagnético.', 'RIC N°10 5.1.3.6'],
    ['5.16', 'Los circuitos de iluminación y enchufes tienen diferencial.', 'RIC N°10 5.1.3.5'],
    ['5.17', 'Los diferenciales operan correctamente (prueba).', 'RIC N°19 7.6.7.1'],
    ['5.18', 'Los conductores quedan protegidos por el disyuntor.', 'RIC N°10 5.1.5.1'],
    ['5.19', 'Los conductores cumplen el código de colores.', 'RIC N°04 5.32'],
    ['5.20', 'La resistencia de aislamiento cumple.', 'RIC N°19 7.3'],
    ['5.21', 'La continuidad de los conductores de protección cumple.', 'RIC N°19 7.2'],
    ['5.22', 'Las partes metálicas están protegidas contra tensiones peligrosas.', 'RIC N°06 7.2'],
    ['5.23', 'Los conductores cumplen sus condiciones de uso.', 'RIC N°04 6.2.1'],
    ['5.24', 'No hay alimentación de centro a centro en uniones y derivaciones.', 'RIC N°10 5.1.2.2'],
    ['5.25', 'La canalización cumple sección, tipo y código de tubería.', 'RIC N°10 5.1.2.1'],
    ['5.26', 'En baños, todo cumple volúmenes y grado IP.', 'RIC N°11 6.4.2, 6.4.3 y 6.6'],
    ['5.27', 'Cantidad y capacidad de enchufes de cocina y lavadero cumplen.', 'RIC N°10 5.2.1 d) y e), 5.2.2 c) a f)'],
    ['5.28', 'Todos los centros de iluminación tienen conductor de protección y caja (salvo embutidas).', 'RIC N°10 5.1.2.12'],
    ['5.29', 'Productos y artefactos con su certificación.', 'RIC N°18 6.2.4.1'],
  ]],
];
export const totalItemsHabitacional = () => CHECK_HABITACIONAL.reduce((s, [, , it]) => s + it.length, 0);
