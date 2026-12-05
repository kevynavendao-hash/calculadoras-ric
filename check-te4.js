// Checklists técnico de terreno (TT) que usa la SEC para pre-fiscalizar un TE4.
// Transcritos de las planillas SEC: Checklist_TE4_FV_2024-v1, Checklist_te4_Microinversor_2020_TT-v3,
// Checklist_te4_Cogeneracion-2020_TT-v3 y Checklist_te4_Gnral_2020_TT-v3. Las referencias citan la numeración
// de las instrucciones RGR vigentes cuando se publicó cada planilla.
// Formato: { clave: { titulo, version, secciones: [[título, [[id, texto, referencia], ...]], ...] } }
export const CHECKS_TE4 = {
 "fv": {
 "titulo": "Fotovoltaica con inversor string o central",
 "version": "2024",
 "secciones": [
 [
 "Formulario",
 [
 [
 "1.1",
 "Se declara correctamente la información solicitada en el TE-4\na) N° de cliente (verificar con el formulario 4)\nb) Tipo de diferencial (verificar que sea tipo A o B)\nc) Instalación en BT o MT (chequear con F4)\nd) Dirección de la propiedad (chequear con F4 y planos)\ne) CIP e IEP\nf) Sistema de control de inyecciones\ng) Cuenta con almacenamiento en Baterías (verificar con el formulario 4)",
 "Artículos 5-2, 5-10, 5-11 y 5-13 de la NT de Conexión y Operación de Equipamientos de Generación Punto 5.5 del RGR 01/2020 Punto 14.15 del RGR 02/2020"
 ],
 [
 "1.2",
 "Se declara correctamente los datos de la protección RI Centralizada:\na) Mide en BT o MT (chequear con F4 y planos)\nb) Marca\nc) Modelo",
 "Punto 6.3.5 del RGR 01/2020"
 ],
 [
 "1.3",
 "Potencia declarada del EG es conectada a la red como generador trifásico simétrico o con desbalance inferior a 5KVA por fase (en caso de ocupar más de un microinversor monofásico)\nRevisar que la potencia declarada al ser mayor o igual a 5 kW tenga protecciones tetrapolares y no bipolares (en caso de presentar sólo un inversor)",
 "Punto 5-3 de la NT de Conexión y Operación de Equipamientos de Generación"
 ],
 [
 "1.4",
 "Declaración del TE-4 corresponde a una instalación que no tiene actualmente otra declaración en paralelo en revisión.\n(no está permitido realizar ingresos simultáneos de declaraciones de una misma instalación que se encuentre en trámite)",
 "Punto 6.11 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Memoria y antecedentes",
 [
 [
 "2.1",
 "Adjunta memoria explicativa (para instalaciones eléctricas iguales o mayores a 10 kW e instalaciones con almacenamiento) que contiene:\na) Descripción del sistema conectado a la red\nb) Cálculos Justificativos\nc) Especificaciones Técnicas\nd) Cubicación de materiales\ne) Estimación de la producción de energía",
 "Tabla 1 y Punto 7.3.1 del RGR 01/2020"
 ],
 [
 "2.2",
 "Acompaña memoria de cálculo de estructura firmada por el profesional que realizó dicho cálculo. (Sólo para aquellas instalaciones sobre la techumbre y que tengan una potencia mayor o igual a 30 kW)",
 "Tabla 1 del RGR 01/2020 Punto 7.2 del RGR 02/2020"
 ],
 [
 "2.3",
 "Se adjuntan planos de la instalación",
 "Tabla 1 y Punto 7.3.2 del RGR 01/2020"
 ],
 [
 "2.4",
 "Adjunta informe de ensayos y mediciones del generador. Para instalaciones mayores de 3 kW o que tengan Sistema de limitación de inyecciones.",
 "Tabla 1 (letra g) del RGR 01/2020"
 ],
 [
 "2.5",
 "Adjunta Certificado de conformidad del fabricante del equipo limitador de inyecciones y autorización de relé de potencia inversa (Aplica solo si se tiene un sistema de limitación de inyecciones)",
 "Punto 6.3.6 del RGR 01/2020. Punto 16.4.5 del RGR 02/2020"
 ],
 [
 "2.6",
 "Adjunta Formularios de Solicitud de Conexión y respuesta a la Solicitud de Conexión.",
 "Punto 6.3.3 del RGR 01/2020."
 ],
 [
 "2.7",
 "Adjunta el informe de parametrización o configuración emitido por el fabricante del inversor en conformidad con la norma técnica, para los siguientes casos:\na) Instalaciones con empalme en MT\nb) Instalaciones que tengan protección RI Centralizada\nc) Instalaciones que tengan inversor sin perfil de red (BT o MT)\n•\nSi inversor cuenta con perfil de red y tiene empalme en BT, no se requiere adjuntar el informe de parametrización.",
 "Artículo 5-10 y 5-11 de la NT de Conexión y Operación de Equipamientos de Generación Puntos 6.3.4 y 6.3.5 del RGR 01/2020."
 ],
 [
 "2.8",
 "Adjunta Informe de Operación de la Unidad Generadora y Declaración del Propietario (Debe venir firmado por el instalador que declara y por el propietario)\nAdjunta oficio de autorización especial (emitido por SEC) que permite el uso de tecnologías diferentes a las establecidas en los RGR o pliegos técnicos del RIC, siempre que se mantenga el nivel de seguridad que el texto normativo contempla",
 "Tabla 1 del RGR 01/2020 Anexo N° 5 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Informe de imágenes",
 [
 [
 "3.1",
 "Informe de imágenes contiene: N° de propiedad",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.2",
 "Informe de imágenes contiene: paneles FV y su aterrizaje",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.3",
 "Informe de imágenes contiene: orden de cableado y conectores MC4",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.4",
 "Informe de imágenes contiene: Canalización",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.5",
 "Informe de imágenes contiene: inversor y su configuración (perfil de red si aplica)",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.6",
 "Informe de imágenes contiene: Tablero Fotovoltaico y su cableado interior",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.7",
 "Informe de imágenes contiene: Protecciones termomagnéticas y diferenciales tipo A o B",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.8",
 "Informe de imágenes contiene: Riesgo mecánico en conductores CC y CA",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.9",
 "Informe de imágenes contiene: Protección RI centralizada, interruptor de acoplamiento",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "3.10",
 "Informe de imágenes contiene: Sistema de control de inyección y sistema de almacenamiento (Aplica en caso de que tenga alguno de estos sistemas).",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Planos",
 [
 [
 "4.1",
 "Formato del plano cumple con la normativa tecnica RIC N°18 anexo 18.2 y RGR 01/2020.\nIncluye croquis de ubicación completo o dirección es suficientemente clara para su ubicación (Como sugerencia, indicar referencias Publiguías o Mapcity)\nIncluye coordenadas UTM e incluye nota de matriales que requieren certificación.",
 "RIC N°18 Punto Anexo 18.1, 18.2.1 y 18.2.2 y RGR 01/2020"
 ],
 [
 "4.2",
 "Incluye las notas con la información:\nNombre del perfil del inversor (en caso de que lo tenga)\nInversor permite o no mostrar la configuración de los ajustes\nMarca de protección RI externa y cuadro de ajustes (en caso que la tengan)",
 "Punto 7.3.2.1 letra d del RGR N° 01/2020"
 ],
 [
 "4.3",
 "Incluye diagrama unilineal, cuadro(s) de generación, cuadros de caída de tensión, cuadro de resumen de láminas y cuadro de resumen de generación (Aplica a más de un cuadro de generación), según el tipo de inversor",
 "Punto 7.3.2.1 letra f, g y k del RGR N° 01/2020"
 ],
 [
 "4.4",
 "Incluye plano de planta con ubicación de unidad de generación. (Ubicación de paneles, inversor y tableros)",
 "Punto 7.3.2.1 letra i del RGR N° 01/2020"
 ],
 [
 "4.5",
 "Validación de los cálculos resultantes en los planos, cuadros de generación y cuadros de caídas de tensión.",
 "Punto 7.3.2.1 letra f, y k del RGR N° 01/2020"
 ],
 [
 "4.6",
 "Validación del diagrama unilineal a partir del empalme con sus características, además debe incluir valores de ajustes, lugar de ubicación cableado de fuerza y control de Protección RI centralizada, interruptor de acoplamiento, sistema de control de inyección y sistema de almacenamiento (Aplica en caso de que tenga alguno de estos sistemas).",
 "Punto 7.3.2.1 letra g del RGR N° 01/2020"
 ],
 [
 "4.7",
 "El tipo de aislamiento y capacidad de transporte del alimentador y los conductores de CA como de CC cumplen con la normativa vigente.",
 "Puntos 11.1, 11.11, 11.12 y 11.13 del RGR N° 02/2020"
 ],
 [
 "4.8",
 "La caída de tensión entre el empalme y la UG, no deben superar el 3% y la caída de tensión entre el inversor y paneles no debe superar el 1,5%.",
 "Puntos 11.16 y 11.19 del RGR N° 02/2020"
 ],
 [
 "4.9",
 "Instalación cuenta con protecciones independientes para el generador y la instalación de consumo. (Interruptor termomagnético y protector diferencial tipo A o B)",
 "Puntos 14.12 y 14.15 del RGR N° 02/2020"
 ],
 [
 "4.10",
 "El valor de resistencia de puesta a tierra de servicio y protección (neutralización) informados, cumplen con la normativa tecnica RIC N°6 y RGR 02/2020, según corresponda,",
 "Puntos 17.7 y 17.8 RGR N° 02/2020"
 ],
 [
 "4.11",
 "La tensión máxima de la UG en lado de CC, no supera los 1000 V",
 "Punto 11.25. RGR N° 02/2020."
 ],
 [
 "4.12",
 "La UG conectada a un empalme monofásico no supera los 10 kW. En caso de UG de potencia superior o igual a 10 kW, conectada a un empalme trifásico, son UG trifásicas simétricas.",
 "Artículo 5-3 NT de conexión y operación de equipamiento de generación."
 ],
 [
 "4.13",
 "El conductor CC utilizado en la UG es del tipo H1Z2Z2-K o equivalente.",
 "Punto 11.12 RGR 02/2020."
 ],
 [
 "4.14",
 "Los dispositivos de sobrecorriente en el lado CC están bien dimensionados (Deben conducir una corriente no inferior a 1,25 veces la máxima corriente del string y no superior a la corriente inversa máxima que soporta los módulos que forman parte del string) y son adecuados para extinguir arcos eléctricos en CC.",
 "Puntos 14.5, 14.6, 14.7 y 14.8 del RGR 02/2020."
 ],
 [
 "4.15",
 "Cuando se utilicen diodos de bloqueo o fusibles para limitar la corriente inversa, estos deberán ser igual o superior a 2 veces la tensión máxima del string a circuito abierto.",
 "Punto 14.10 RGR 02/2020."
 ],
 [
 "4.16",
 "Para inversores centrales, los tableros de CC o cajas de conexión, cuentan con: seccionador bajo carga, descargadores de sobretensión tipo 2, fusibles o interruptores automáticos en CC.",
 "Puntos 9.9, 9.10, 9.11 y 14.8 RGR 02/2020"
 ],
 [
 "4.17",
 "Verificar que todas las baterías sean de la misma química (plomo ácido reguladas por válvulas VRLA o litio), tengan protecciones eléctricas de seccionamiento y se tenga la información técnica del sistema de almacenamiento. (Sólo aplica en caso de contar con almacenamiento)",
 "Puntos 7.3.1.3.4 y 7.3.2.1 letra o del RGR N° 01/2020. Puntos 6.3, 23.3.32 y 24.2.6 del RGR 02/2020 y RGR N°06/2021"
 ],
 [
 "4.18",
 "Verificar explicación de funcionamiento de sistema de limitación de inyección junto a sus diagrama de conexión (Sólo aplica en caso de contar con sistema de limitación de inyección)",
 "Puntos 7.3.1.3.2 y 7.3.2.1 letras g5, i, m2 y m5 del RGR N°01/2020"
 ],
 [
 "4.19",
 "Verificar el tipo de protección RI centralizada empleada (interruptor de acoplamiento centralizado o disparo transferido) y corroborar su instalación lo más cercana al equipo de medida.",
 "Puntos 15.1, 15.3 y 15.7 del RGR N° 02/2020. Puntos 7.3.1.3.1 y 7.3.2 letra g5 del RGR N° 01/2020."
 ],
 [
 "4.20",
 "Verificar que protección RI centralizada realice la medición en equipo compacto de medida MT (corroborar anexo de F4 y diagrama unilineal). En caso justificado por Distribuidora de no medir en MT, verificar que la caida de tensión de RI centralizada al punto de transformación no supere el 3% (Sólo aplica en caso de contar con almacenamiento)",
 "Puntos 11.19 y 15.6 del RGR N° 02/2020."
 ],
 [
 "4.21",
 "Verificación de parámetros informados en el \"Informe de ensayo del generador FV\" de frecuencia, voltaje y ajuste de protecciones en conformidad a la norma técnica de conexión y operación de equipamiento de generación en baja tensión. (Verificar ajustes en función del empalme en BT o MT)",
 "Artículos 5-10 y 5-11 \"ajustes de las funciones de protección para conexiones en BT y MT\". NT de conexión y operación de equipamiento de generación Tabla 1 (letra g) del RGR 01/2020"
 ],
 [
 "4.22",
 "Para proyectos en techumbre cuya potencia instalada sea mayor o igual a 30 kW contiene infraestructura de acceso, pasillo técnico, cuerda de vida y vía de tránsito necesaria para permitir la mantención de la instalación fotovoltaica.",
 "Punto 7.8 del RGR 02/2020."
 ]
 ]
 ],
 [
 "Terreno",
 [
 [
 "5.1",
 "Instalación eléctrica se encuentra ejecutada y concuerda con el proyecto declarado (Diferencias importantes)",
 "Puntos 6.6 y 6.10 del RGR 01/2020."
 ],
 [
 "5.2",
 "Existe camarilla de registro o un punto accesible de manera permanente para la medición del sistema de puesta a tierra.",
 "Punto 4.5.1 del RIC N°6"
 ],
 [
 "5.3",
 "Verificar que el valor medido de resistencia de puesta a tierra de protección y servicio esté de acuerdo a la normativa tecnica RIC N°6 (Máximo 20 ohm) o RGR 02/2020 (80 ohm), según corresponda",
 "RIC N°06/2020 Punto 17.8 RGR N° 02/2020"
 ],
 [
 "5.4",
 "La UG cuenta en el tablero general o de distribución, con un interruptor magnetotérmico. (Bipolar para instalaciones monofásicas y tetrapolar para instalaciones trifásicas)",
 "Punto 14.12 RGR 02/2020."
 ],
 [
 "5.5",
 "La UG cuenta en el tablero general o de distribución, con un protector diferencial tipo A o B destinados a la UG. (El protector diferencial para UG menores a 10 kW de 30 mA y para iguales o mayores a 10 kW no debe ser mayor a 300 mA)",
 "Puntos 14.15, 14.16 y 14.19 RGR 02/2020"
 ],
 [
 "5.6",
 "Los tableros de CA cumplen con el RIC N°02 \"TABLEROS ELÉCTRICOS\" (Observaciones Generales)",
 "RIC N°02"
 ],
 [
 "5.7",
 "Tableros de CA cumplen con el volumen libre, uso de terminales y rotulación en forma legible e indeleble.",
 "RIC N°02 Punto 6.1.16"
 ],
 [
 "5.8",
 "Tableros de CA cuentan con cubierta cubre equipos y están aterrizados.",
 "RIC N°02 Puntos 6.1.3 y 6.4"
 ],
 [
 "5.9",
 "El cableado de CC no pasa por Tableros de CA (Los tableros eléctricos no deben contener protecciones de CA y CC, deben ser tableros independientes)",
 "Puntos 11.2 y 14.13 del RGR 02/2020."
 ],
 [
 "5.10",
 "Los alimentadores y conductores de los circuitos de CA quedan protegidos por la capacidad de su correspondiente protección.",
 "Puntos 11.1, 11.18 y 14.12 del RGR 02/2020"
 ],
 [
 "5.11",
 "La canalización está en conformidad con lo indicado en el RIC N°04.\nNo se permite tramo de CC aérea",
 "RIC N°04 sección 7.2 y 7.3 y RGR 02/2020 Punto 11.1 y 9.12"
 ],
 [
 "5.12",
 "La UG y sus componentes cumplen con el etiquetado, señaléticas, procedimientos de apagado y placa requerida en la instrucción técnica RGR N° 02/2020 (en forma legible e indeleble).",
 "RGR 02/2020 Puntos 12.10, 18.1 y 18.12."
 ],
 [
 "5.13",
 "La ubicación y distancias del inversor cumplen con la instrucción técnica RGR N° 02/2020. (No se puede instalar en baños, cocinas, dormitorios, debe contar con espacio mínimo de 15 cm. A cada lado del inversor, etc.)",
 "RGR 02/2020 Punto 12.5 y 12.6."
 ],
 [
 "5.14",
 "Verificación en terreno de los parámetros de la protecció RI integrada en el inversor (frecuencia, voltaje y ajuste de protecciones de conexión y reconexión para conexiones en BT o MT), la cual está protegida mediante una contraseña de seguridad, mientras que la protección RI centralizada está sellada.",
 "Punto 23.3.30 del RGR 02/2020."
 ],
 [
 "5.15",
 "Los conductores de UG en CC y CA , se identifican o cumplen con el código de colores.",
 "Punto 11.24 del RGR 02/2020 y punto 5.32 del RIC N°04"
 ],
 [
 "5.16",
 "El conductor FV del panel al inversor es del tipo H1Z2Z2-K o equivalente. (Cumple con la norma UNE-EN 50618)",
 "Punto 11.12 RGR 02/2020."
 ],
 [
 "5.17",
 "La capacidad del conductor del lado CC de la UG es superior a la capacidad de la protección de sobrecorriente. (Ver excepciones para uno y dos string)",
 "Puntos 11.17 y 23.3.11 del RGR 02/2020."
 ],
 [
 "5.18",
 "Los conductores positivos y negativos que van al inversor son canalizados en forma ordenada y separada, en los casos que se utilice canalización metálica o en canalizaciones embutidas o pre-embutidas (muros de hormigón o lozas de construcción) podrá canalizarse en forma conjunta el positivo y negativo en tuberías no metálicas.",
 "Punto 11.3 del RGR 02/2020."
 ],
 [
 "5.19",
 "Los strings llegan directamente al inversor, sin fusibles, seccionadores, protecciones termomagnéticas. (No aplica a inversores con mas de 2 string por MPPT ni a inversores sin seccionador incorporado)",
 "Punto 9.5.1 del RGR 02/2020"
 ],
 [
 "5.20",
 "Los conductores y conexiones eléctricas no quedan sometidos a esfuerzos mecánicos permanentes, ni accidentales.",
 "Punto 11.6 del RGR 02/2020."
 ],
 [
 "5.21",
 "Las conexiones de los módulos fotovoltaicos cuentan con conectores tipo MC4 o equivalentes.",
 "Punto 9.1 del RGR 02/2020."
 ],
 [
 "5.22",
 "Existe continuidad entre las partes metálicas de la instalación.",
 "Punto 17.1 del RGR 02/2020."
 ],
 [
 "5.23",
 "Partes metálicas de la instalación están protegidos contra tensiones peligrosas y conectadas a tierra de protección. Esto incluye las estructuras de soporte, módulos y los equipos. (Se debe verificar que las uniones estén bien afianzadas, de modo que si se quita un módulo del circuito de la UG no se interrumpa la continuidad de ningún conductor de la puesta a tierra de protección).",
 "Punto 17.1 del RGR 02/2020."
 ],
 [
 "5.24",
 "Los módulos fotovoltaicos están sin daños (fisuras) y los módulos que conforman un string corresponden a un mismo tipo de panel. (Marca, modelos y características técnicas)",
 "Punto 8.12 del RGR 02/2020."
 ],
 [
 "5.25",
 "Los tableros, caja de diodos de los módulos fotovoltaicos, los inversores y demás componentes de la instalación cumplen con el grado IP para el lugar donde están instalados.",
 "Puntos 8.4, 9.2, 9.3.9, 9.9 letra g), 12.4 y 12.6 del RGR 02/2020."
 ],
 [
 "5.26",
 "Los tableros externos de CC o cajas de combinación de string cuentan con un seccionador bajo carga, descargadores de sobretensión tipo 2, fusibles o interruptores automáticos en CC. (Aplicable conexiones de inversor central)",
 "Puntos 9.9, 9.10 y 9.11 RGR 02/2020."
 ],
 [
 "5.27",
 "Verificar que todas las baterías sean de la misma química (plomo ácido reguladas por válvulas VRLA o litio), tengan protecciones eléctricas de seccionamiento y se tenga la información técnica del sistema de almacenamiento. (Sólo aplica en caso de contar con almacenamiento)",
 "Puntos 6.3, 23.3.32 y 24.2.6 del RGR 02/2020 y RGR N°06/2021"
 ],
 [
 "5.28",
 "El sistema de limitación de inyección deberá reducir la potencia inyectada en una ventana de 5 segundos en caso de que cualquiera de sus componentes falle, pierda su comunicación, señal o su fuente de alimentación. Debe comprobarse su funcionamiento al igual que el de la protección de potencia inversa y su operación (Sólo aplica cuando se requiere de limitación de inyección)",
 "Puntos 16.1, 16.2, 16.3, 16.4 y 23.3.28 del RGR N°02/2020"
 ],
 [
 "5.29",
 "La protección RI centralizada está lo más cerca del equipo de medida y está al interior de un tablero o gabinete con un tipo de cerradura adecuado que permita su sellado por la empresa distribuidora (si hay sistemas de limitación de inyección pueden estar junto al interior del Tablero de Punto de conexión).",
 "Articulo 5-13 Norma técnica de conexión y operación netbilling."
 ],
 [
 "5.30",
 "Verificar la configuración (BT o MT) de la protección RI centralizada y corroborar su operación a través del botón de pueba.",
 "Articulo 5-10 Norma técnica de conexión y operación netbilling."
 ],
 [
 "5.31",
 "Comprobar prueba básica Anti-Isla, desconectar protección termomagnética del empalme y verificar que los inversores se desconecten en forma automática, en los casos que no se pueda desconectar desde el empalme, se desconectará desde el circuito dedicado a la UG. (Prueba también aplica cuando existe un sistema de almacenamiento)",
 "Puntos 19.6 y 23.3.26 RGR 02/2020"
 ],
 [
 "5.32",
 "Prueba básica de conexión y reconexión, deberá comprobar a través del botón de prueba de la protección RI centralizada su correcto funcionamiento junto con el interruptor de acoplamiento y volver a conectar la red CA y verificar que la protección RI se reconecte en un tiempo no inferior a 300 segundos. (Sólo aplica a RI centralizadas)",
 "Punto 23.3.26 RGR 02/2020"
 ],
 [
 "5.33",
 "Para proyectos en techumbre cuya potencia instalada sea mayor o igual a 30kW contiene infraestructura de acceso, pasillo técnico, cuerda de vida y vía de tránsito necesaria para permitir la mantención de la instalación fotovoltaica",
 "Punto 7.8 del RGR 02/2020"
 ],
 [
 "5.34",
 "Comprobar que productos declarados en TE-4 sean iguales a productos instalados (ver modelo, marca y potencia), al igual que verificar el oficio de autorización especial (emitido por SEC) que permite el uso de tecnologías diferentes a las establecidas en los RGR o pliegos técnicos del RIC, siempre que se mantenga el nivel de seguridad que el texto normativo contempla",
 "Puntos 5.5 y 5.13 del RGR 01/2020"
 ]
 ]
 ]
 ]
 },
 "micro": {
 "titulo": "Fotovoltaica con microinversores",
 "version": "2020",
 "secciones": [
 [
 "Formulario",
 [
 [
 "1.1",
 "Se declara correctamente la información solicitada en el TE-4\na) N° de cliente (verificar con el formulario 4)\nb) Tipo de diferencial (verificar que sea tipo A o B)\nc) Instalación en BT o MT (chequear con F4)\nd) Dirección de la propiedad (chequear con F4 y planos)\ne) CIP e IEP\nf) Sistema de control de inyecciones\ng) Cuenta con almacenamiento en Baterías (verificar con el formulario 4)",
 "Artículos 5-2, 5-10, 5-11 y 5-13 de la Norma Técnica de Conexión y Operación de Equipamientos de Generación Punto 5.5 del RGR 01/2020 Punto 14.15 del RGR 02/2020"
 ],
 [
 "1.2",
 "Se declara correctamente los datos de la protección RI Centralizada:\na) Mide en BT o MT (chequear con F4 y planos)\nb) Marca\nc) Modelo",
 "Punto 6.3.5 del RGR 01/2020"
 ],
 [
 "1.3",
 "Potencia declarada del EG es conectada a la red como generador trifásico simétrico o con desbalance inferior a 5KVA por fase (en caso de ocupar más de un microinversor monofásico)\nRevisar que la potencia declarada al ser mayor o igual a 5 kW tenga protecciones tetrapolares y no bipolares (en caso de presentar sólo un inversor)",
 "Punto 5-3 de la Norma Técnica de Conexión y Operación de Equipamientos de Generación"
 ],
 [
 "1.4",
 "Declaración del TE-4 corresponde a una instalación que no tiene actualmente otra declaración en paralelo en revisión.\n(no está permitido realizar ingresos simultáneos de declaraciones de una misma instalación que se encuentre en trámite)",
 "Punto 6.11 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Memoria y antecedentes",
 [
 [
 "2.1",
 "Acompaña memoria explicativa. (Para todas las instalaciones diferentes a las fotovoltaicas de cualquier potencia) que contiene:\na) Descripción del sistema conectado a la red\nb) Cálculos Justificativos\nc) Especificaciones Técnicas\nd) Cubicación de materiales\ne) Estimación de la producción de energía\nf) Anexo con la información técnica del sistema de puesta a tierra",
 "Tabla 1 y Punto 7.3.1 del RGR 01/2020"
 ],
 [
 "2.2",
 "Acompaña memoria de cálculo de estructura firmada por el profesional que realizó dicho cálculo. (Sólo para aquellas instalaciones sobre la techumbre y que tengan una potencia mayor o igual a 30 kW)",
 "Tabla 1 del RGR 01/2020 Punto 7.2 del RGR 02/2020"
 ],
 [
 "2.3",
 "Se adjuntan planos de la instalación",
 "Tabla 1 y Punto 7.3.2 del RGR 01/2020"
 ],
 [
 "2.4",
 "Adjunta informe de ensayos y mediciones del generador. Para instalaciones mayores de 3 kW o que tengan Sistema de limitación de inyecciones.",
 "Tabla 1 (letra g) del RGR 01/2020"
 ],
 [
 "2.5",
 "Adjunta Certificado de conformidad del fabricante del equipo limitador de inyecciones y autorización de relé de potencia inversa (Aplica solo si se tiene un sistema de limitación de inyecciones)",
 "Punto 6.3.6 del RGR 01/2020. Punto 16.4.5 del RGR 02/2020"
 ],
 [
 "2.6",
 "Adjunta Formularios de Solicitud de Conexión y respuesta a la Solicitud de Conexión.",
 "Punto 6.3.3 del RGR 01/2020."
 ],
 [
 "2.7",
 "Adjunta el informe de imágenes que contiene:\na) N° de propiedad\nb) paneles fv y su aterrizaje\nc) orden de cableado y conectores MC4\nd) canalización\ne) microinversor y su configuración (perfil de red si aplica)\nf) Tablero Fotovoltaico\ng) protecciones termomagnéticas y diferenciales tipo A o B\nh) riesgo mecánico en conductores CC\ni) Protección RI centralizada, interruptor de acoplamiento\nj) Sistema de control de inyección y sistema de almacenamiento (Aplica en caso de que tenga alguno de estos sistemas).",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "2.8",
 "Adjunta el informe de parametrización o configuración emitido por el fabricante del inversor en conformidad con la norma técnica, para los siguientes casos:\na) Instalaciones con empalme en MT\nb) Instalaciones que tengan protección RI Centralizada\nc) Instalaciones que tengan inversor sin perfil de red (BT o MT)\nSi inversor cuenta con perfil de red y tiene empalme en BT, no se requiere adjuntar el informe de parametrización.",
 "Puntos 6.3.4 y 6.3.5 del RGR 01/2020. Artículo 5-10 y 5-11 de la Norma Técnica de Conexión y Operación de Equipamientos de Generación"
 ],
 [
 "2.9",
 "Adjunta Informe de Operación de la Unidad Generadora y Declaración del Propietario (Debe venir firmado por el instalador que declara y por el propietario)",
 "Tabla 1 del RGR 01/2020 Anexo N° 5 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Planos",
 [
 [
 "3.1",
 "Formato del plano cumple con la norma NCH Elec. 2/84\nIncluye croquis de ubicación completo o dirección es suficientemente clara para su ubicación (Como sugerencia, indicar referencias Publiguías o Mapcity)\nIncluye coordenadas UTM e incluye nota de matriales que requieren certificación.",
 "Punto 7.3.2.1 letras a y c del RGR N° 01/2020"
 ],
 [
 "3.2",
 "Incluye las notas con la información:\nNombre del perfil del inversor (en caso de que lo tenga)\nInversor permite o no mostrar la configuración de los ajustes\nMarca de protección RI externa y cuadro de ajustes (en caso que la tengan)",
 "Punto 7.3.2.1 letra d del RGR N° 01/2020"
 ],
 [
 "3.3",
 "Incluye diagrama unilineal, cuadro(s) de generación, cuadros de caída de tensión, cuadro de resumen de láminas y cuadro de resumen de generación (Aplica a más de un cuadro de generación), según el tipo de inversor",
 "Punto 7.3.2.1 letra f, g y k del RGR N° 01/2020"
 ],
 [
 "3.4",
 "Incluye plano de planta con ubicación de unidad de generación. (Ubicación de paneles, inversor y tableros)",
 "Punto 7.3.2.1 letra i del RGR N° 01/2020"
 ],
 [
 "3.5",
 "Validación de los cálculos resultantes en los planos, cuadros de generación y cuadros de caídas de tensión.",
 "Punto 7.3.2.1 letra f, y k del RGR N° 01/2020"
 ],
 [
 "3.6",
 "Validación del diagrama unilineal a partir del empalme con sus características, además debe incluir valores de ajustes, lugar de ubicación cableado de fuerza y control de Protección RI centralizada, interruptor de acoplamiento, sistema de control de inyección y sistema de almacenamiento (Aplica en caso de que tenga alguno de estos sistemas).",
 "Punto 7.3.2.1 letra g del RGR N° 01/2020"
 ],
 [
 "3.7",
 "El tipo de aislamiento y capacidad de transporte del alimentador y los conductores de CA como de CC cumplen con la normativa vigente.",
 "Puntos 11.1, 11.11, 11.12 y 11.13 del RGR N° 02/2020"
 ],
 [
 "3.8",
 "La caída de tensión entre el empalme y la UG, no deben superar el 3% y la caída de tensión entre el inversor y paneles no debe superar el 1,5%.",
 "Puntos 11.16 y 11.19 del RGR N° 02/2020"
 ],
 [
 "3.9",
 "Instalación cuenta con protecciones independientes para el generador y la instalación de consumo. (Interruptor termomagnético y protector diferencial tipo A o B)",
 "Puntos 14.12 y 14.15 del RGR N° 02/2020"
 ],
 [
 "3.10",
 "El valor de resistencia de puesta a tierra de servicio y protección (neutralización) informados, cumplen con la NCH Elec. 4/2003 (Máximo 20 ohm) o RGR 02/2020 (80 ohm), según corresponda",
 "Puntos 9.2.7.3, 9.2.7.4 y 10.2.4 Norma NCH ELEC. 4/2003 Punto 17.8 RGR N° 02/2020"
 ],
 [
 "3.11",
 "La tensión máxima de la UG en lado de CC, no supera los 1000 V",
 "Punto 11.25. RGR N° 02/2020"
 ],
 [
 "3.12",
 "La UG conectada a un empalme monofásico no supera los 10 kW. En caso de UG de potencia superior o igual a 10 kW, conectada a un empalme trifásico, son UG trifásicas simétricas.",
 "Artículo 5-3 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "3.13",
 "El conductor CC utilizado en la UG es del tipo H1Z2Z2-K o equivalente.",
 "Punto 11.12 RGR 02/2020"
 ],
 [
 "3.14",
 "Verificar que los arreglos cumplan con las configuraciones del microinversor",
 "Punto 9.6 RGR 02/2020"
 ],
 [
 "3.15",
 "Verificación en terreno de los parámetros de la protecció RI integrada en el microinversor (frecuencia, voltaje y ajuste de protecciones de conexión y reconexión para conexiones en BT o MT), la cual está protegida mediante una contraseña de seguridad, mientras que la protección RI centralizada está en un tablero apropiado para ser sellada",
 "Artículos 5-10, 5-11 y 5-13 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "3.16",
 "Verificar que todas las baterías sean de la misma química (plomo ácido reguladas por válvulas VRLA o litio), tengan protecciones eléctricas de seccionamiento y se tenga la información técnica del sistema de almacenamiento. (Sólo aplica en caso de contar con almacenamiento)",
 "Puntos 6.3 y N° 6 de las disposiciones trasitorias del RGR N° 02/2020. Puntos 7.3.1.3.4 y 7.3.2.1 letra o del RGR N° 01/2020."
 ],
 [
 "3.17",
 "Verificar explicación de funcionamiento de sistema de limitación de inyección junto a sus diagrama de conexión (Sólo aplica en caso de contar con sistema de limitación de inyección)",
 "Puntos 7.3.1.3.2 y 7.3.2.1 letras g5, i, m2 y m5 del RGR N°01/2020"
 ],
 [
 "3.18",
 "Verificar el tipo de protección RI centralizada empleada (interruptor de acoplamiento centralizado o disparo transferido) y corroborar su instalación lo más cercana al equipo de medida.",
 "Puntos 15.1, 15.3 y 15.7 del RGR N° 02/2020. Puntos 7.3.1.3.1 y 7.3.2 letra g5 del RGR N° 01/2020."
 ],
 [
 "3.19",
 "Verificar que protección RI centralizada realice la medición en equipo compacto de medida MT (corroborar anexo de F4 y diagrama unilineal). En caso justificado por Distribuidora de no medir en MT, verificar que la caida de tensión de RI centralizada al punto de transformación no supere el 3% (Sólo aplica en caso de contar con almacenamiento)",
 "Puntos 11.19 y 15.6 del RGR N° 02/2020."
 ],
 [
 "3.20",
 "Verificación de parámetros informados en el \"Informe de ensayo del generador FV\" de frecuencia, voltaje y ajuste de protecciones en conformidad a la norma técnica de conexión y operación de equipamiento de generación en baja tensión. (Verificar ajustes en función del empalme en BT o MT)",
 "Artículos 5-10 y 5-11 \"ajustes de las funciones de protección para conexiones en BT y MT\" NT de conexión y operación de equipamiento de generación Tabla 1 (letra g) del RGR 01/2020"
 ],
 [
 "3.21",
 "Para proyectos en techumbre cuya potencia instalada sea mayor o igual a 30 kW contiene infraestructura de acceso, pasillo técnico, cuerda de vida y vía de tránsito necesaria para permitir la mantención de la instalación fotovoltaica.",
 "Punto 7.8 del RGR 02/2020"
 ]
 ]
 ],
 [
 "Terreno",
 [
 [
 "4.1",
 "Instalación eléctrica se encuentra ejecutada y concuerda con el proyecto declarado (Diferencias importantes)",
 "Puntos 6.6 y 6.10 del RGR 01/2020"
 ],
 [
 "4.2",
 "Existe camarilla de registro o un punto accesible de manera permanente para la medición del sistema de puesta a tierra.",
 "Punto 10.4.2 NCH ELEC. 4/2003"
 ],
 [
 "4.3",
 "Verificar que el valor medido de resistencia de puesta a tierra de protección y servicio esté de acuerdo a la NCH Elec. 4/2003 (Máximo 20 ohm) o RGR 02/2020 (80 ohm), según corresponda",
 "Puntos 9.2.7.3, 9.2.7.4 y 10.2.4 Norma NCH ELEC. 4/2003 Punto 17.8 RGR N° 02/2020"
 ],
 [
 "4.4",
 "La UG cuenta en el tablero general o de distribución, con un interruptor magnetotérmico. (Bipolar para instalaciones monofásicas y tetrapolar para instalaciones trifásicas)",
 "Punto 14.12. RGR 02/2020"
 ],
 [
 "4.5",
 "La UG cuenta en el tablero general o de distribución, con un protector diferencial tipo A o B destinados a la UG. (El protector diferencial para UG menores a 10 kW de 30 mA y para iguales o mayores a 10 kW no debe ser mayor a 300 mA)",
 "Puntos 14.15, 14.16 y 14.19 RGR 02/2020"
 ],
 [
 "4.6",
 "Los tableros de CA cumplen con la NCH Elec. 4/2003. (Volumen libre, uso de terminales, cubierta cubre equipos, rotulación en forma legible e indeleble).",
 "Puntos 5.4.3.3, 6.2.1.8 y 6.2.13 de la NCH ELEC. 4/2003"
 ],
 [
 "4.7",
 "Los alimentadores y conductores de los circuitos de CA quedan protegidos por la capacidad de su correspondiente protección.",
 "Puntos 11.1, 11.18 y 14.12 RGR 02/2020"
 ],
 [
 "4.8",
 "La canalización está en conformidad con la NCH Elec. 4/2003\nNo se permite tramo de CC aérea",
 "Punto 8.2 NCH ELEC. 4/2003 Puntos 9.12 y 11.14 del RGR N° 02/2020"
 ],
 [
 "4.9",
 "La UG y sus componentes cumplen con el etiquetado, señaléticas, procedimientos de apagado y placa requerida en la instrucción técnica RGR N° 02/2020 (en forma legible e indeleble).",
 "Puntos 8.3, 18.12 y Sección 18 del RGR 02/2020"
 ],
 [
 "4.10",
 "La ubicación y distancias del microinversor cumplen con la instrucción técnica RGR N° 02/2020 no queda expuesto directamente a la luz solar o a la lluvia de forma prolongada.",
 "Puntos 13.3, 13.4 y 13.5 del RGR 02/2020"
 ],
 [
 "4.11",
 "Verificación en terreno de los parámetros de la protección RI integrada en el microinversor (frecuencia, voltaje y ajuste de protecciones de conexión y reconexión para conexiones en BT o MT), la cual está protegida mediante una contraseña de seguridad, mientras que la protección RI centralizada está sellada.",
 "Artículos 5-10, 5-11 y 5-13 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "4.12",
 "Los conductores de UG en CC y CA , se identifican o cumplen con el código de colores.",
 "Punto 11.24 RGR 02/2020 Punto 8.0.4.4 NCH ELEC. 4/2003"
 ],
 [
 "4.13",
 "El conductor FV del panel al microinversor es del tipo H1Z2Z2-K o equivalente. (Cumple con la norma UNE-EN 50618)",
 "Punto 11.12 RGR 02/2020"
 ],
 [
 "4.14",
 "Los conductores y conexiones eléctricas no quedan sometidos a esfuerzos mecánicos permanentes, ni accidentales.",
 "Puntos 9.2, 11.6 y 23.3.6 del RGR 02/2020"
 ],
 [
 "4.15",
 "La conexión en paralelo entre microinversores no sobrepasa el número máximo especificado por el Fabricante",
 "Puntos 9.6.2 y 13.7 RGR 02/2020"
 ],
 [
 "4.16",
 "Los conectores no utilizados están cubiertos con las tapas estancas indicadas por el fabricante.",
 "Punto 13.8 RGR 02/2020"
 ],
 [
 "4.17",
 "Conductor de unión entre microinversores es adecuado al tipo condición a la cual está expuesto (verificar aislación)",
 "Punto 13.9 RGR 02/2020"
 ],
 [
 "4.18",
 "Las conexiones de los módulos fotovoltaicos cuentan con conectores tipo MC4 o equivalentes.",
 "Punto 9.3. del RGR 02/2020"
 ],
 [
 "4.19",
 "Partes metálicas de la instalación están protegidos contra tensiones peligrosas. Esto incluye las estructuras de soporte, módulos y los microinversores. (Se debe verificar que las uniones estén bien afianzadas, de modo que si se quita un módulo del circuito de la UG no se interrumpa la continuidad de ningún conductor de la puesta a tierra de protección). Existe continuidad del sistema de puesta a tierra y / o red equipotencial.",
 "Puntos 7.6, 17.1, 17.4 y 17.5 del RGR 02/2020"
 ],
 [
 "4.20",
 "Los módulos fotovoltaicos están sin daños (fisuras) y los módulos que conforman un string corresponden a un mismo tipo de panel. (Marca, modelos y características técnicas)",
 "Puntos 8.7 y 8.12 RGR 02/2020"
 ],
 [
 "4.21",
 "Verificar distancia de separación entre la parte inferior del microinversor y el techo de la instalación (al menos 2 cm) y distancia de separación entre la parte superior del microinversor y la parte trasera del panel fotovoltaico (al menos 1,5 cm).",
 "Punto 13.5 RGR 02/2020"
 ],
 [
 "4.22",
 "Los tableros, caja de diodos de los módulos fotovoltaicos, los microinversores y demás componentes de la instalación cumplen con el grado IP para el lugar donde están instalados.",
 "Puntos 8.4, 9.2, 9.3.9, 13.3 y 13.4 del RGR 02/2020."
 ],
 [
 "4.23",
 "Verificar que todas las baterías sean de la misma química (plomo ácido reguladas por válvulas VRLA o litio), tengan protecciones eléctricas de seccionamiento y se tenga la información técnica del sistema de almacenamiento. (Sólo aplica en caso de contar con almacenamiento)",
 "Puntos 6.3, 23.3.32 y 24.2.6 del RGR 02/2020"
 ],
 [
 "4.24",
 "El sistema de limitación de inyección deberá reducir la potencia inyectada en una ventana de 5 segundos en caso de que cualquiera de sus componentes falle, pierda su comunicación, señal o su fuente de alimentación. Debe comprobarse su funcionamiento al igual que el de la protección de potencia inversa y su operación (Sólo aplica cuando se requiere de limitación de inyección)",
 "Puntos 16.1, 16.2, 16.3, 16.4 y 23.3.28 del RGR N°02/2020"
 ],
 [
 "4.25",
 "Comprobar prueba básica Anti-Isla, desconectar protección termomagnética del empalme y verificar que los inversores se desconecten en forma automática, en los casos que no se pueda desconectar desde el empalme, se desconectará desde el circuito dedicado a la UG. (Prueba también aplica cuando existe un sistema de almacenamiento)",
 "Puntos 19.6, 23.3.26 y 23.3.27 del RGR 02/2020"
 ],
 [
 "4.26",
 "Prueba básica de conexión y reconexión, deberá apagar el microinversor desconectándolo de la red CA (desde la protección termomagnética) y volver a conectar la red CA y verificar que el inversor se conecte en un tiempo no inferior a 60 segundos. (Sólo aplica a RI integradas que estén conectadas en un empalme en BT)",
 "Punto 23.3.26 RGR 02/2020"
 ],
 [
 "4.27",
 "La protección RI centralizada está lo más cerca del equipo de medida y está al interior de un tablero o gabinete con un tipo de cerradura adecuado que permita su sellado por la empresa distribuidora (si hay sistemas de limitación de inyección pueden estar junto al interior del Tablero de Punto de conexión). Aplica solo a instalaciones mayores de 100 kW",
 "Artículos 3-19 y 5-13 NT de conexión y operación de equipamiento de generación. Puntos 15.3 y 18.14 del RGR N° 02/2020"
 ],
 [
 "4.28",
 "Verificar la configuración (BT o MT) de la protección RI centralizada y corroborar su operación a través del botón de pueba. Aplica solo a instalaciones mayores de 100 kW",
 "Artículos 5-10, 5-11, 5-12 y 5-13 NT de conexión y operación de equipamiento de generación. Puntos 15.2 y 15.4 del RGR N°02/2020"
 ],
 [
 "4.29",
 "Para proyectos en techumbre cuya potencia instalada sea mayor o igual a 10 kW e inferior a 30kW contiene infraestructura de acceso y cuerda de vida.",
 "Punto 7.7 del RGR 02/2020"
 ],
 [
 "4.30",
 "Para proyectos en techumbre cuya potencia instalada sea mayor o igual a 30 kW contiene infraestructura de acceso, pasillo técnico, cuerda de vida y vía de tránsito necesaria para permitir la mantención de la instalación fotovoltaica.",
 "Punto 7.8 del RGR 02/2020"
 ],
 [
 "4.31",
 "Comprobar que productos declarados en TE-4 sean iguales a productos instalados (ver modelo, marca y potencia)",
 "Punto 5.5 del RGR 01/2020"
 ]
 ]
 ]
 ]
 },
 "cogen": {
 "titulo": "Cogeneración eficiente",
 "version": "2020",
 "secciones": [
 [
 "Formulario",
 [
 [
 "1.1",
 "Se declara correctamente la información solicitada en el TE-4\na) N° de cliente (verificar con el formulario 4)\nb) Tipo de diferencial (verificar que sea tipo A o B)\nc) Instalación en BT o MT (chequear con F4)\nd) Dirección de la propiedad (chequear con F4 y planos)\ne) CIP e IEP\nf) Sistema de control de inyecciones\ng) Cuenta con almacenamiento en Baterías (verificar con el formulario 4)",
 "Artículos 5-2, 5-10, 5-11 y 5-13 de la Norma Técnica de Conexión y Operación de Equipamientos de Generación Punto 5.5 del RGR 01/2020 Punto 11.8 del RGR 05/2020"
 ],
 [
 "1.2",
 "Se declara correctamente los datos de la protección RI (Integrada o Centralizada):\na) Mide en BT o MT (chequear con F4 y planos)\nb) Marca\nc) Modelo",
 "Punto 6.3.5 del RGR 01/2020"
 ],
 [
 "1.3",
 "Potencia declarada del EG es conectada a la red como generador trifásico simétrico o con desbalance inferior a 5KVA por fase (en caso de ocupar más de un inversor monofásico)\nRevisar que la potencia declarada al ser mayor o igual a 5 kW tenga protecciones tetrapolares y no bipolares (en caso de presentar sólo un inversor)",
 "Punto 5-3 de la Norma Técnica de Conexión y Operación de Equipamientos de Generación"
 ],
 [
 "1.4",
 "Declaración del TE-4 corresponde a una instalación que no tiene actualmente otra declaración en paralelo en revisión.\n(no está permitido realizar ingresos simultáneos de declaraciones de una misma instalación que se encuentre en trámite)",
 "Punto 6.11 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Memoria y antecedentes",
 [
 [
 "2.1",
 "Acompaña memoria explicativa. (Para todas las instalaciones diferentes a las fotovoltaicas de cualquier potencia) que contiene:\na) Descripción del sistema conectado a la red\nb) Cálculos Justificativos\nc) Especificaciones Técnicas\nd) Cubicación de materiales\ne) Estimación de la producción de energía\nf) Anexo con la información técnica del sistema de puesta a tierra",
 "Tabla 1 y Punto 7.3.1 del RGR 01/2020"
 ],
 [
 "2.2",
 "Se adjuntan planos de la instalación",
 "Tabla 1 y Punto 7.3.2 del RGR 01/2020"
 ],
 [
 "2.3",
 "Adjunta informe de ensayos y mediciones del generador. (Anexo 4.1A para empalme en BT o 4.2 para empalme en MT)",
 "Tabla 1 (letra g) del RGR 01/2020"
 ],
 [
 "2.4",
 "Adjunta Certificado de conformidad del fabricante del equipo limitador de inyecciones y autorización de relé de potencia inversa (Aplica solo si se tiene un sistema de limitación de inyecciones)",
 "Punto 6.3.6 del RGR 01/2020. Punto 14.4.5 del RGR 05/2020"
 ],
 [
 "2.5",
 "Adjunta Formularios de Solicitud de Conexión y respuesta a la Solicitud de Conexión.",
 "Punto 6.3.3 del RGR 01/2020."
 ],
 [
 "2.6",
 "Se adjunta Especificaciones Técnicas y/o manual de instalación del equipo de cogeneración eficiente",
 "Puntos 5.9 y 5.13 del RGR 05/2020"
 ],
 [
 "2.7",
 "Adjunta informe de cálculos realizados para la determinación del Rendimiento Global de la unidad de cogeneración eficiente, que resulta ser mayor o igual a 0,75. (Informe de cogeneración eficiente de web SEC)",
 "Tabla 1 letra l del RGR 01/2020"
 ],
 [
 "2.8",
 "Adjunta Check List de auto evaluación realizado por el instalador.",
 "Tabla 1 y Punto 7.3.4 del RGR 01/2020"
 ],
 [
 "2.9",
 "Adjunta el informe de imágenes que contiene:\na) N° de propiedad\nb) Equipo de cogeneración\nc) Orden de cableado\nd) Canalización\ne) Protección RI y señalética\nf) Tablero de Cogeneración\ng) Protecciones termomagnéticas y diferenciales tipo A o B\nh) Riesgo mecánico en conductores CC/CA\ni) Protección RI centralizada, interruptor de acoplamiento (Aplica solo si tiene RI Centralizada)\nj) Sistema de control de inyección y sistema de almacenamiento (Aplica en caso de que tenga alguno de estos sistemas).",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "2.10",
 "Adjunta el informe de parametrización o configuración emitido por el fabricante de la protección RI (integrada o centralizada) en conformidad con la norma técnica, para los siguientes casos:\na) Instalaciones con empalme en MT\nb) Instalaciones que tengan protección RI Centralizada\nc) Instalaciones que tengan inversor sin perfil de red (BT o MT)\nSi el equipo de cogeneración eficiente cuenta con un inversor el que sí tiene la protección RI integrada con el perfil de red y tiene empalme en BT, no se requiere adjuntar el informe de parametrización.",
 "Artículo 5-10 y 5-11 de la NT de Conexión y Operación de Equipamientos de Generación Puntos 6.3.4 y 6.3.5 del RGR 01/2020."
 ],
 [
 "2.11",
 "Adjunta Informe de Operación de la Unidad Generadora y Declaración del Propietario (Debe venir firmado por el instalador que declara y por el propietario)",
 "Tabla 1 del RGR 01/2020 Anexo N° 5 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Planos",
 [
 [
 "3.1",
 "Formato del plano cumple con la norma NCH Elec. 2/84\nIncluye croquis de ubicación completo o dirección es suficientemente clara para su ubicación (Como sugerencia, indicar referencias Publiguías o Mapcity)\nIncluye coordenadas UTM e incluye nota de matriales que requieren certificación.",
 "Punto 7.3.2.1 letras a y c del RGR N° 01/2020"
 ],
 [
 "3.2",
 "Incluye las notas con la información:\nNombre del perfil del inversor (en caso de que lo tenga)\nInversor permite o no mostrar la configuración de los ajustes\nMarca de protección RI externa y cuadro de ajustes (en caso que la tengan)",
 "Punto 7.3.2.1 letra d del RGR N° 01/2020"
 ],
 [
 "3.3",
 "Incluye diagrama unilineal, cuadro(s) de generación, cuadros de caída de tensión, cuadro de resumen de láminas y cuadro de resumen de generación (Aplica a más de un cuadro de generación), según el tipo de inversor",
 "Punto 7.3.2.1 letra f, g y k del RGR N° 01/2020"
 ],
 [
 "3.4",
 "Incluye plano de planta con ubicación de unidad de generación. (Ubicación de la unidad de cogeneración, canalización, tableros y medidor)",
 "Punto 7.3.2.1 letras i y j del RGR N° 01/2020"
 ],
 [
 "3.5",
 "Validación de los cálculos resultantes en los planos, cuadros de generación y cuadros de caídas de tensión.",
 "Punto 7.3.2.1 letra f, y k del RGR N° 01/2020"
 ],
 [
 "3.6",
 "Validación del diagrama unilineal a partir del empalme con sus características, además debe incluir valores de ajustes, lugar de ubicación cableado de fuerza y control de Protección RI centralizada, interruptor de acoplamiento, sistema de control de inyección y sistema de almacenamiento (Aplica en caso de que tenga alguno de estos sistemas).",
 "Punto 7.3.2.1 letra g del RGR N° 01/2020"
 ],
 [
 "3.7",
 "Los conductores seleccionados en la unidad de generación no deben ser inferior a 1,25 veces la coriente máxima del cogenerador",
 "Punto 9.1.2 del RGR N° 05/2020"
 ],
 [
 "3.8",
 "El tipo de aislación del conductor utilizado en la UG, es el adecuado según las condiciones del ambiente",
 "Puntos 10.4, 10.7 y 10.9 del RGR N° 05/2020"
 ],
 [
 "3.9",
 "La caída de tensión entre el empalme y la protecion RI, no superar el 3%.",
 "Punto 10.6 del RGR N° 05/2020"
 ],
 [
 "3.10",
 "Instalación cuenta con protecciones independientes para el cogenerador y la instalación de consumo. (Interruptor termomagnético y protector diferencial tipo A o B)",
 "Puntos 11.7, 11.8 y 11.9 del RGR N° 05/2020"
 ],
 [
 "3.11",
 "El valor de resistencia de puesta a tierra de servicio y protección (neutralización) indicados, cumplen con la NCH Elec. 4/2003. (Máximo 20 ohm)",
 "Punto 9.2.7.4 NCH ELEC. 4/2003"
 ],
 [
 "3.12",
 "La UG conectada a un empalme monofásico no supera los 10 kW. En caso de UG de potencia superior o igual a 10 kW, conectada a un empalme trifásico, son UG trifásicas simétricas.",
 "Artículo 5-3 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "3.13",
 "Verificación en terreno de los parámetros de la protecció RI integrada en el cogenerador o externa a él (frecuencia, voltaje y ajuste de protecciones de conexión y reconexión para conexiones en BT o MT), la cual está protegida mediante una contraseña de seguridad, mientras que la protección RI centralizada está sellada.",
 "Artículos 5-10, 5-11 y 5-13 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "3.14",
 "Verificar que todas las baterías sean de la misma química (plomo ácido reguladas por válvulas VRLA o litio), tengan protecciones eléctricas de seccionamiento y se tenga la información técnica del sistema de almacenamiento. (Sólo aplica en caso de contar con almacenamiento)",
 "Punto N° 6 de las disposiciones trasitorias del RGR N° 05/2020. Puntos 7.3.1.3.4 y 7.3.2.1 letra o del RGR N° 01/2020."
 ],
 [
 "3.15",
 "Verificar explicación de funcionamiento de sistema de limitación de inyección junto a sus diagrama de conexión (Sólo aplica en caso de contar con sistema de limitación de inyección)",
 "7.3.1.3.2 y 7.3.2.1 letras g5, i, m2 y m5 del RGR N°01/2020"
 ],
 [
 "3.16",
 "Verificar el tipo de protección RI centralizada empleada (interruptor de acoplamiento centralizado o disparo transferido) y corroborar su instalación lo más cercana al equipo de medida.",
 "Puntos 13.1, 13.3 y 13.7 del RGR N° 05/2020. Puntos 7.3.1.3.1 y 7.3.2 letra g5 del RGR N° 01/2020."
 ],
 [
 "3.17",
 "Verificar que protección RI centralizada realice la medición en equipo compacto de medida MT (corroborar anexo de F4 y diagrama unilineal). En caso justificado por Distribuidora de no medir en MT, verificar que la caida de tensión de RI centralizada al punto de transformación no supere el 3% (Sólo aplica en caso de contar con almacenamiento)",
 "Puntos 10.6 y 13.6 del RGR N° 05/2020."
 ]
 ]
 ],
 [
 "Terreno",
 [
 [
 "4.1",
 "Instalación eléctrica se encuentra ejecutada y concuerda con el proyecto declarado (Diferencias importantes)",
 "Puntos 6.6 y 6.10 del RGR 01/2020"
 ],
 [
 "4.2",
 "Existe camarilla de registro o un punto accesible de manera permanente para la medición del sistema de puesta a tierra.",
 "Punto 10.4.2 NCH ELEC. 4/2003"
 ],
 [
 "4.3",
 "Verificar que el valor medido de resistencia de puesta a tierra de protección y servicio esté de acuerdo a la NCH Elec. 4/2003 (Máximo 20 ohm) o RGR 02/2020 (80 ohm), según corresponda",
 "Puntos 9.2.7.3, 9.2.7.4 y 10.2.4 Norma NCH ELEC. 4/2003"
 ],
 [
 "4.4",
 "La UG cuenta en el tablero general o de distribución, con un interruptor magnetotérmico. (Bipolar para instalaciones monofásicas y tetrapolar para instalaciones trifásicas)",
 "Puntos 11.7 y 11.11. RGR 05/2020"
 ],
 [
 "4.5",
 "La UG cuenta en el tablero general o de distribución, con un protector diferencial tipo A o B destinados a la UG. (El protector diferencial para UG menores a 10 kW de 30 mA y para iguales o mayores a 10 kW no debe ser mayor a 300 mA)",
 "Puntos 11.5, 11.8 y 11.9 RGR 05/2020"
 ],
 [
 "4.6",
 "Los tableros de CA cumplen con la NCH Elec. 4/2003. (Volumen libre, uso de terminales, cubierta cubre equipos, rotulación en forma legible e indeleble).",
 "Puntos 5.4.3.3, 6.2.1.8 y 6.2.13 de la NCH ELEC. 4/2003"
 ],
 [
 "4.7",
 "Los alimentadores y conductores de los circuitos de AC quedan protegidos por la capacidad de su correspondiente protección.",
 "Puntos 9.1, 10.2 y 11.11 del RGR N° 05/2020"
 ],
 [
 "4.8",
 "Los conductores del equipo de cogeneración (fase, neutro y tierra) son de igual sección y aislación",
 "Punto 10.7 del RGR N° 05/2020"
 ],
 [
 "4.9",
 "La canalización está en conformidad con la NCH Elec. 4/2003\nNo se permite tramo de CC aérea",
 "Puntos 10.1, 10.2, 10.3 y 10.4 del RGR N° 05/2020"
 ],
 [
 "4.10",
 "Las canalizaciones eléctricas están instaladas a no menos de 0,15 m de ductos de calefacción, conductos, ductos de escape de gases o aire caliente.",
 "Punto 8.0.4.8 NCH ELEC. 4/2003 Punto 6.7 del RGR N°05/2020"
 ],
 [
 "4.11",
 "La conexión a canalizaciones fijas en los equipos de cogeneración se realiza con tuberías metálicas flexibles.",
 "Punto 8.2.7 NCH ELEC. 4/2003 Punto 6.9 del RGR N°05/2020"
 ],
 [
 "4.12",
 "En los puntos de interconexión se identifican los conductores según el código de colores y según la rotulación del cogenerador eficiente",
 "Puntos 16,13 y 22.5.6 del RGR N°05/2020"
 ],
 [
 "4.13",
 "Los interruptores poseen la capacidad de ruptura en kA adecuada a los aportes del SD y del Equipamiento de Generación en caso de falla.",
 "Punto 5.0.2 NCH ELEC. 4/2003"
 ],
 [
 "4.14",
 "La UG y sus componentes cumplen con el etiquetado, señaléticas, procedimientos de apagado y placa requerida en la instrucción técnica RGR N° 05/2020 (en forma legible e indeleble).",
 "Puntos 7.4, 7.5, 11.2, 16.3 y Sección 16 del RGR 05/2020"
 ],
 [
 "4.15",
 "La unidad de cogeneración cuenta con botón/interruptor de parada manual y procedimientos de parada",
 "Puntos 12.4 y 12.5 del RGR 05/2020"
 ],
 [
 "4.16",
 "Partes metálicas de la instalación están protegidos contra tensiones peligrosas. Esto incluye las estructuras de soporte, canalización y el equipo de cogeneración. Existe continuidad del sistema de puesta a tierra y / o red equipotencial.",
 "Puntos 7.9, 15.1, 15.2 y 15.3 del RGR 05/2020"
 ],
 [
 "4.17",
 "Verificar que todas las baterías sean de la misma química (plomo ácido reguladas por válvulas VRLA o litio), tengan protecciones eléctricas de seccionamiento y se tenga la información técnica del sistema de almacenamiento. (Sólo aplica en caso de contar con almacenamiento)",
 "Punto N° 6 de las disposiciones trasitorias y Punto 22.5.14 del RGR 05/2020"
 ],
 [
 "4.18",
 "El sistema de limitación de inyección deberá reducir la potencia inyectada en una ventana de 5 segundos en caso de que cualquiera de sus componentes falle, pierda su comunicación, señal o su fuente de alimentación. Debe comprobarse su funcionamiento al igual que el de la protección de potencia inversa y su operación (Sólo aplica cuando se requiere de limitación de inyección)",
 "Puntos 14.1, 14.2, 14.3, 14.4 y 22.5.10 del RGR N°05/2020"
 ],
 [
 "4.19",
 "Comprobar prueba básica Anti-Isla, desconectar protección termomagnética del empalme y verificar que los inversores se desconecten en forma automática, en los casos que no se pueda desconectar desde el empalme, se desconectará desde el circuito dedicado a la UG. (Prueba también aplica cuando existe un sistema de almacenamiento)",
 "Puntos 11.3 y 11.14 del RGR 05/2020"
 ],
 [
 "4.20",
 "Prueba básica de conexión y reconexión, deberá comprobar a través del botón de prueba de la protección RI centralizada su correcto funcionamiento junto con el interruptor de acoplamiento y volver a conectar la red CA y verificar que la protección RI se reconecte en un tiempo no inferior a 300 segundos. (Sólo aplica a RI centralizadas)",
 "Artículos 5-10, 5-11 y 5-16 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "4.21",
 "La UG cuenta con un equipo de sincronización que cumple con las tolerancias definidas para valores de tensión, frecuencia y desfase.",
 "Artículo 5-17 NT de conexión y operación de equipamiento de generación. Puntos 18.3 y 18.4 del RGR N°05/2020"
 ],
 [
 "4.22",
 "La protección RI integrada está protegida mediante una contraseña de seguridad, o la protección RI centralizada está sellada.",
 "Artículos 3-19 y 5-13 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "4.23",
 "La protección RI centralizada está lo más cerca del equipo de medida y está al interior de un tablero o gabinete con un tipo de cerradura adecuado que permita su sellado por la empresa distribuidora (si hay sistemas de limitación de inyección pueden estar junto al interior del Tablero de Punto de conexión). Aplica solo a instalaciones mayores de 100 kW",
 "Artículos 3-19 y 5-13 NT de conexión y operación de equipamiento de generación. Puntos 13.3 y 16.16 del RGR N° 05/2020"
 ],
 [
 "4.24",
 "Verificar la configuración (BT o MT) de la protección RI centralizada y corroborar su operación a través del botón de pueba. Aplica solo a instalaciones mayores de 100 kW",
 "Artículos 5-10, 5-11, 5-12 y 5-13 NT de conexión y operación de equipamiento de generación. Puntos 13.2 y 13.4 del RGR N°05/2020"
 ],
 [
 "4.25",
 "Comprobar que productos declarados en TE-4 sean iguales a productos instalados (ver modelo, marca y potencia)",
 "Punto 5.5 del RGR 01/2020"
 ]
 ]
 ]
 ]
 },
 "gral": {
 "titulo": "Otras ERNC (eólica, hidro, etc.)",
 "version": "2020",
 "secciones": [
 [
 "Formulario",
 [
 [
 "1.1",
 "Se declara correctamente la información solicitada en el TE-4\na) N° de cliente (verificar con el formulario 4)\nb) Tipo de diferencial (verificar que sea tipo A o B)\nc) Instalación en BT o MT (chequear con F4)\nd) Dirección de la propiedad (chequear con F4 y planos)\ne) CIP e IEP\nf) Sistema de control de inyecciones\ng) Cuenta con almacenamiento en Baterías (verificar con el formulario 4)",
 "Artículos 5-2, 5-10, 5-11 y 5-13 de la NT de Conexión y Operación de Equipamientos de Generación Punto 5.5 del RGR 01/2020 Punto 14.15 del RGR 02/2020"
 ],
 [
 "1.2",
 "Se declara correctamente los datos de la protección RI Centralizada:\na) Mide en BT o MT (chequear con F4 y planos)\nb) Marca\nc) Modelo",
 "Punto 6.3.5 del RGR 01/2020"
 ],
 [
 "1.3",
 "Potencia declarada del EG es conectada a la red como generador trifásico simétrico o con desbalance inferior a 5KVA por fase (en caso de ocupar más de un inversor monofásico)\nRevisar que la potencia declarada al ser mayor o igual a 5 kW tenga protecciones tetrapolares y no bipolares (en caso de presentar sólo un inversor)",
 "Punto 5-3 de la NT de Conexión y Operación de Equipamientos de Generación"
 ],
 [
 "1.4",
 "Declaración del TE-4 corresponde a una instalación que no tiene actualmente otra declaración en paralelo en revisión.\n(no está permitido realizar ingresos simultáneos de declaraciones de una misma instalación que se encuentre en trámite)",
 "Punto 6.11 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Memoria y antecedentes",
 [
 [
 "2.1",
 "Adjunta memoria explicativa (siempre) que contiene:\na) Descripción del sistema conectado a la red\nb) Cálculos Justificativos\nc) Especificaciones Técnicas\nd) Cubicación de materiales\ne) Estimación de la producción de energía",
 "Tabla 1 y Punto 7.3.1 del RGR 01/2020"
 ],
 [
 "2.2",
 "Se adjuntan planos de la instalación",
 "Tabla 1 y Punto 7.3.2 del RGR 01/2020"
 ],
 [
 "2.3",
 "Adjunta informe de ensayos y mediciones del generador. (Anexo 4.1A para empalme en BT o 4.2 para empalme en MT)",
 "Tabla 1 (letra g) del RGR 01/2020"
 ],
 [
 "2.4",
 "Adjunta Certificado de conformidad del fabricante del equipo limitador de inyecciones y autorización de relé de potencia inversa (Aplica solo si se tiene un sistema de limitación de inyecciones)",
 "Punto 6.3.6 del RGR 01/2020. Punto 16.4.5 del RGR 02/2020"
 ],
 [
 "2.5",
 "Adjunta Formularios de Solicitud de Conexión y respuesta a la Solicitud de Conexión.",
 "Punto 6.3.3 del RGR 01/2020."
 ],
 [
 "2.6",
 "Se adjunta Especificaciones Técnicas y/o manual de instalación del equipo de generación",
 "Puntos 5.7 y 5.13 del RGR 03/2020 Puntos 5.12 y 6.1 del RGR 04/2020"
 ],
 [
 "2.7",
 "Adjunta Check List de auto evaluación realizado por el instalador.",
 "Tabla 1 y Punto 7.3.4 del RGR 01/2020"
 ],
 [
 "2.8",
 "Adjunta el informe de imágenes que contiene:\na) N° de propiedad\nb) Equipo de generación\nc) Orden de cableado\nd) Canalización\ne) Protección RI y señalética\nf) Tablero de generación\ng) Protecciones termomagnéticas y diferenciales tipo A o B\nh) Riesgo mecánico en conductores CC/CA\ni) Protección RI centralizada, interruptor de acoplamiento (Aplica solo si tiene RI Centralizada)\nj) Sistema de control de inyección y sistema de almacenamiento (Aplica en caso de que tenga alguno de estos sistemas).",
 "Tabla 1 y Punto 7.3.5 del RGR 01/2020"
 ],
 [
 "2.9",
 "Adjunta el informe de parametrización o configuración emitido por el fabricante de la protección RI (integrada o centralizada) en conformidad con la norma técnica, para los siguientes casos:\na) Instalaciones con empalme en MT\nb) Instalaciones que tengan protección RI Centralizada\nc) Instalaciones que tengan inversor sin perfil de red (BT o MT)\nSi el equipo de generación eficiente cuenta con un inversor el que sí tiene la protección RI integrada con el perfil de red y tiene empalme en BT, no se requiere adjuntar el informe de parametrización.",
 "Artículo 5-10 y 5-11 de la NT de Conexión y Operación de Equipamientos de Generación Puntos 6.3.4 y 6.3.5 del RGR 01/2020."
 ],
 [
 "2.10",
 "Adjunta Informe de Operación de la Unidad Generadora y Declaración del Propietario (Debe venir firmado por el instalador que declara y por el propietario)",
 "Tabla 1 del RGR 01/2020 Anexo N° 5 del RGR 01/2020"
 ]
 ]
 ],
 [
 "Planos",
 [
 [
 "3.1",
 "Formato del plano cumple con la norma NCH Elec. 2/84\nIncluye croquis de ubicación completo o dirección es suficientemente clara para su ubicación (Como sugerencia, indicar referencias Publiguías o Mapcity)\nIncluye coordenadas UTM e incluye nota de matriales que requieren certificación.",
 "Punto 7.3.2.1 letras a y c del RGR N° 01/2020"
 ],
 [
 "3.2",
 "Incluye las notas con la información:\nNombre del perfil del inversor (en caso de que lo tenga)\nInversor permite o no mostrar la configuración de los ajustes\nMarca de protección RI externa y cuadro de ajustes (en caso que la tengan)",
 "Punto 7.3.2.1 letra d del RGR N° 01/2020"
 ],
 [
 "3.3",
 "Incluye diagrama unilineal, cuadro(s) de generación, cuadros de caída de tensión, cuadro de resumen de láminas y cuadro de resumen de generación (Aplica a más de un cuadro de generación), según el tipo de inversor",
 "Punto 7.3.2.1 letra f, g y k del RGR N° 01/2020"
 ],
 [
 "3.4",
 "Incluye plano de planta con ubicación de unidad de generación. (Ubicación de la unidad de generación, canalización, tableros y medidor)",
 "Punto 7.3.2.1 letras i y j del RGR N° 01/2020"
 ],
 [
 "3.5",
 "Validación de los cálculos resultantes en los planos, cuadros de generación y cuadros de caídas de tensión.",
 "Punto 7.3.2.1 letra f, y k del RGR N° 01/2020"
 ],
 [
 "3.6",
 "Validación del diagrama unilineal a partir del empalme con sus características, además debe incluir valores de ajustes, lugar de ubicación cableado de fuerza y control de Protección RI centralizada, interruptor de acoplamiento, sistema de control de inyección y sistema de almacenamiento (Aplica en caso de que tenga alguno de estos sistemas).",
 "Punto 7.3.2.1 letra g del RGR N° 01/2020"
 ],
 [
 "3.7",
 "El tipo de aislamiento y capacidad de transporte del alimentador y los conductores CA cumplen con la normativa vigente.",
 "Tablas 8.6, 8.6a, 8.7 y 8.7a NCH ELEC. 4/2003"
 ],
 [
 "3.8",
 "La caída de tensión entre el empalme y la protecion RI, no superar el 3%.",
 "Punto 11.9 del RGR N° 03/2020 Punto 10.9 del RGR N° 04/2020"
 ],
 [
 "3.9",
 "Instalación cuenta con protecciones independientes para el generador y la instalación de consumo. (Interruptor termomagnético y protector diferencial)",
 "Punto 12.14 del RGR N° 03/2020 Punto 11.8 del RGR N° 04/2020"
 ],
 [
 "3.10",
 "Instalación del protector diferencial es del tipo A o B (dependiendo si hay inversor o no) y en caso de usar diferencial del tipo electrónico se explica su funcionamiento y tiempos de operación (memoria explicativa)",
 "Puntos 12.16, 12.17, 12.18 y 12.19 del RGR N° 03/2020 Punto 11.9, 11.10, 11.12 y 11.13 del RGR N° 04/2020"
 ],
 [
 "3.11",
 "El valor de resistencia de puesta a tierra de servicio y protección (neutralización) indicados, cumplen con la NCH Elec. 4/2003. (Máximo 20 ohm)",
 "Punto 9.2.7.4 NCH ELEC. 4/2003"
 ],
 [
 "3.12",
 "La UG conectada a un empalme monofásico no supera los 10 kW. En caso de UG de potencia superior o igual a 10 kW, conectada a un empalme trifásico, son UG trifásicas simétricas.",
 "Artículo 5-3 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "3.13",
 "Verificación en terreno de los parámetros de la protecció RI integrada en el generador o externa a él (frecuencia, voltaje y ajuste de protecciones de conexión y reconexión para conexiones en BT o MT), la cual está protegida mediante una contraseña de seguridad, mientras que la protección RI centralizada está sellada.",
 "Artículos 5-10, 5-11 y 5-13 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "3.14",
 "Verificar que todas las baterías sean de la misma química (plomo ácido reguladas por válvulas VRLA o litio), tengan protecciones eléctricas de seccionamiento y se tenga la información técnica del sistema de almacenamiento. (Sólo aplica en caso de contar con almacenamiento)",
 "Punto N° 5 de las disposiciones trasitorias del RGR N° 03/2020. Punto N° 6 de las disposiciones trasitorias del RGR N° 04/2020. Puntos 7.3.1.3.4 y 7.3.2.1 letra o del RGR N° 01/2020."
 ],
 [
 "3.15",
 "Verificar explicación de funcionamiento de sistema de limitación de inyección junto a sus diagrama de conexión (Sólo aplica en caso de contar con sistema de limitación de inyección)",
 "7.3.1.3.2 y 7.3.2.1 letras g5, i, m2 y m5 del RGR N°01/2020"
 ],
 [
 "3.16",
 "Verificar el tipo de protección RI centralizada empleada (interruptor de acoplamiento centralizado o disparo transferido) y corroborar su instalación lo más cercana al equipo de medida.",
 "Puntos 7.3.1.3.1 y 7.3.2 letra g5 del RGR N° 01/2020."
 ],
 [
 "3.17",
 "Verificar que protección RI centralizada realice la medición en equipo compacto de medida MT (corroborar anexo de F4 y diagrama unilineal). En caso justificado por Distribuidora de no medir en MT, verificar que la caida de tensión de RI centralizada al punto de transformación no supere el 3% (Sólo aplica en caso de contar con almacenamiento)",
 "Puntos 11.9 y 14.6 del RGR N° 03/2020. Puntos 10.9 y 13.6 del RGR N° 04/2020."
 ]
 ]
 ],
 [
 "Terreno",
 [
 [
 "4.1",
 "Instalación eléctrica se encuentra ejecutada y concuerda con el proyecto declarado (Diferencias importantes)",
 "Puntos 6.6 y 6.10 del RGR 01/2020"
 ],
 [
 "4.2",
 "Existe camarilla de registro o un punto accesible de manera permanente para la medición del sistema de puesta a tierra.",
 "Punto 10.4.2 NCH ELEC. 4/2003"
 ],
 [
 "4.3",
 "Verificar que el valor medido de resistencia de puesta a tierra de protección y servicio esté de acuerdo a la NCH Elec. 4/2003 (Máximo 20 ohm) o RGR 02/2020 (80 ohm), según corresponda",
 "Puntos 9.2.7.3, 9.2.7.4 y 10.2.4 Norma NCH ELEC. 4/2003"
 ],
 [
 "4.4",
 "La UG cuenta en el tablero general o de distribución, con un interruptor magnetotérmico. (Bipolar para instalaciones monofásicas y tetrapolar para instalaciones trifásicas)",
 "Puntos 11.8 y 11.14. RGR 04/2020 Puntos 12.14 y 12.20 RGR 04/2020"
 ],
 [
 "4.5",
 "La UG cuenta en el tablero general o de distribución, con un protector diferencial tipo A o B destinados a la UG. (El protector diferencial para UG menores a 10 kW de 30 mA y para iguales o mayores a 10 kW no debe ser mayor a 300 mA)",
 "Puntos 12.16, 12.17 y 12.18 RGR 03/2020 Puntos 11.9, 11.10 y 11.12 RGR 04/2020"
 ],
 [
 "4.6",
 "Los tableros de CA cumplen con la NCH Elec. 4/2003. (Volumen libre, uso de terminales, cubierta cubre equipos, rotulación en forma legible e indeleble).",
 "Puntos 5.4.3.3, 6.2.1.8 y 6.2.13 de la NCH ELEC. 4/2003"
 ],
 [
 "4.7",
 "Los alimentadores y conductores de los circuitos de AC quedan protegidos por la capacidad de su correspondiente protección.",
 "Puntos 10.1, 11.1 y 12.21 del RGR N° 03/2020 Puntos 9.1, 10.1 y 11.14 del RGR N° 04/2020"
 ],
 [
 "4.8",
 "Los conductores del equipo de generación (fase, neutro y tierra) son de igual sección y aislación",
 "Punto 11.10 del RGR N° 03/2020 Punto 10.10 del RGR N° 04/2020"
 ],
 [
 "4.9",
 "Los conductores de UG en CC y CA , se identifican o cumplen con el código de colores.",
 "Punto 11.11 del RGR 03/2020 Punto 10.7 del RGR 04/2020"
 ],
 [
 "4.10",
 "Los conductores y conexiones eléctricas no quedan sometidos a esfuerzos mecánicos permanentes, ni accidentales.",
 "Puntos 11.2 y 11.7 del RGR 03/2020. Puntos 10.3 y 10.4 del RGR 04/2020."
 ],
 [
 "4.11",
 "La canalización está en conformidad con la NCH Elec. 4/2003.",
 "Puntos 11.1, 11.2, 11.3 y 11.4 del RGR N° 03/2020 Puntos 10.1, 10.2, 10.3 y 10.4 del RGR N° 03/2020"
 ],
 [
 "4.12",
 "La UG y sus componentes cumplen con el etiquetado, señaléticas, procedimientos de apagado y placas requeridas (en forma legible e indeleble).",
 "Puntos 8.2, 17.4, 17.15 y Sección 17 del RGR 03/2020. Puntos 8.1, 16.4, 16.15 y Sección 16 del RGR 04/2020."
 ],
 [
 "4.13",
 "Partes metálicas de la instalación están protegidos contra tensiones peligrosas. Esto incluye las estructuras de soporte, canalización y el equipo de generación. Existe continuidad del sistema de puesta a tierra y / o red equipotencial.",
 "Puntos 7.5, y 16.1, 16.4 y 16.11 del RGR 03/2020 Puntos 8.6, y 15.1, 15.2 y 15.9 del RGR 03/2020"
 ],
 [
 "4.14",
 "Los tableros, las cajas de derivación y demás componentes de la instalación cumplen con el grado IP para el lugar donde están instalados.",
 "Punto 5.2 del RGR 03/2020. Punto 5.2 del RGR 04/2020."
 ],
 [
 "4.15",
 "Verificar que todas las baterías sean de la misma química (plomo ácido reguladas por válvulas VRLA o litio), tengan protecciones eléctricas de seccionamiento y se tenga la información técnica del sistema de almacenamiento. (Sólo aplica en caso de contar con almacenamiento)",
 "Punto N° 5 de las disposiciones trasitorias y Punto 22.7.24 del RGR 03/2020 Punto N° 6 de las disposiciones trasitorias y Punto 22.12.14 del RGR 04/2020"
 ],
 [
 "4.16",
 "El sistema de limitación de inyección deberá reducir la potencia inyectada en una ventana de 5 segundos en caso de que cualquiera de sus componentes falle, pierda su comunicación, señal o su fuente de alimentación. Debe comprobarse su funcionamiento al igual que el de la protección de potencia inversa y su operación (Sólo aplica cuando se requiere de limitación de inyección)",
 "Puntos 15.1, 15.2, 15.3, 15.4 y 22.7.20 del RGR N°03/2020 Puntos 14.1, 14.2, 14.3, 14.4 y 22.12.9 del RGR N°03/2020"
 ],
 [
 "4.17",
 "Comprobar prueba básica Anti-Isla, desconectar protección termomagnética del empalme y verificar que los inversores se desconecten en forma automática, en los casos que no se pueda desconectar desde el empalme, se desconectará desde el circuito dedicado a la UG. (Prueba también aplica cuando existe un sistema de almacenamiento)",
 "Puntos 12.22 y 22.7.18 del RGR 03/2020 Puntos 12.15 y 22.12.9 del RGR 04/2020"
 ],
 [
 "4.18",
 "Prueba básica de conexión y reconexión, deberá comprobar a través del botón de prueba de la protección RI centralizada su correcto funcionamiento junto con el interruptor de acoplamiento y volver a conectar la red CA y verificar que la protección RI se reconecte en un tiempo no inferior a 300 segundos. (Sólo aplica a RI centralizadas)",
 "Artículos 5-10, 5-11 y 5-16 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "4.19",
 "La protección RI integrada está protegida mediante una contraseña de seguridad, o la protección RI centralizada está sellada.",
 "Artículos 3-19 y 5-13 NT de conexión y operación de equipamiento de generación"
 ],
 [
 "4.20",
 "La protección RI centralizada está lo más cerca del equipo de medida y está al interior de un tablero o gabinete con un tipo de cerradura adecuado que permita su sellado por la empresa distribuidora (si hay sistemas de limitación de inyección pueden estar junto al interior del Tablero de Punto de conexión). Aplica solo a instalaciones mayores de 100 kW",
 "Artículos 3-19 y 5-13 NT de conexión y operación de equipamiento de generación. Puntos 14.3 y 17.16 del RGR N° 03/2020 Puntos 13.3 y 16.16 del RGR N° 04/2020"
 ],
 [
 "4.21",
 "Verificar la configuración (BT o MT) de la protección RI centralizada y corroborar su operación a través del botón de pueba. Aplica solo a instalaciones mayores de 100 kW",
 "Artículos 5-10, 5-11, 5-12 y 5-13 NT de conexión y operación de equipamiento de generación. Puntos 14.2 y 14.4 del RGR N°03/2020 Puntos 13.2 y 13.4 del RGR N°04/2020"
 ],
 [
 "4.22",
 "Comprobar que productos declarados en TE-4 sean iguales a productos instalados (ver modelo, marca y potencia)",
 "Punto 5.5 del RGR 01/2020"
 ]
 ]
 ]
 ]
 }
};

export const totalItemsTE4 = (k) => (CHECKS_TE4[k]?.secciones || []).reduce((s, [, it]) => s + it.length, 0);
