# Calculadoras RIC en Google Play: pasos para publicar y cobrar

La app de Google Play es una **app aparte** de la APK de GitHub:

| | APK de GitHub (actual) | App de prueba | **App de Google Play (nueva)** |
|---|---|---|---|
| Id | `cl.ric.calculadoras` | `cl.ric.calculadoras.prueba` | `cl.ric.calculadoras.play` |
| Acceso | código fijo | códigos que caducan | **7 días gratis y luego suscripción** |
| Hasta | **hasta que la app de Play esté publicada** (tú pones la fecha) | 16-12-2026 (luego se bloquea) | — |
| Se compila con | `App Android` | `App Android de PRUEBA` | **`App para Google Play (AAB)`** |

Precios: **mensual $5.990** y **anual $59.990** (10 meses: el cliente ahorra 2). Google cobra 15% de comisión en suscripciones,
así que te quedan aprox. **$5.090 al mes** o **$50.990 al año** por cliente (antes de impuestos).

> ⚠️ **Plazo:** si tu cuenta de Google Play Console es **personal** y se creó después del 13-11-2023, Google exige una
> **prueba cerrada con al menos 12 personas durante 14 días seguidos** antes de dejarte publicar en producción.
> Con eso, la app no estará en la tienda antes del 16 de diciembre. Por eso la APK de GitHub (con tu contraseña) **no tiene
> fecha de cierre**: sigue funcionando hasta que tú la cierres (paso 9). Las cuentas de **organización** (empresa con número D-U-N-S) no tienen ese requisito.

---

## 1. Crear la cuenta de desarrollador (una vez)
1. Entra a https://play.google.com/console/signup con la cuenta de Google que será dueña de la app.
2. Elige **Personal** (rápido) u **Organización** (necesita D-U-N-S, sin la prueba de 12 personas).
3. Paga la inscripción única de **US$25** y verifica tu identidad (cédula) y tu teléfono. La verificación puede tardar unos días.

## 2. Crear el perfil de pagos (cuenta de comerciante)
1. En Play Console: **Configuración › Perfil de pagos** (o **Monetizar con Play › Perfil de pagos**).
2. Crea el perfil con tu nombre o tu empresa, dirección en Chile y **cuenta bancaria** donde Google depositará las ventas.
3. Completa la **información tributaria** (RUT). Sin esto no se pueden crear suscripciones.

## 3. Crear la app
1. **Inicio › Crear app**. Nombre: *Calculadoras RIC*. Idioma: español (Latinoamérica). Tipo: **App**. **Gratis** (se descarga gratis; el cobro es la suscripción dentro de la app).
2. Acepta las declaraciones.

## 4. Subir la primera versión (prueba interna)
1. En GitHub: **Actions › App para Google Play (AAB) › Run workflow** (rama `main`).
2. Cuando termine, abre la ejecución y descarga **aab-google-play** (zip con el archivo `.aab`).
3. En Play Console: **Prueba y lanzamiento › Pruebas › Prueba interna › Crear versión**.
4. Cuando pregunte por la firma, deja que **Google administre y proteja la clave de firma** (Play App Signing). La clave de la app (`calculadoras-ric.p12`) queda como **clave de subida**.
5. Sube el `.aab`, ponle nombre a la versión y guárdala. (El id `cl.ric.calculadoras.play` queda fijo para siempre con esta primera subida.)
6. Agrega tu correo como probador interno y comparte el enlace de prueba.

> Google Play solo muestra los productos de suscripción a una app que ya tiene una versión subida; por eso se sube antes de crear la suscripción.

## 5. Crear la suscripción con la prueba gratis
En **Monetizar con Play › Productos › Suscripciones › Crear suscripción**:
1. **ID del producto:** `suscripcion_ric` (exacto: la app busca este id). Nombre: *Calculadoras RIC*.
2. Agrega los **beneficios** (ej.: "Todas las calculadoras RIC", "Asistente de instalaciones y memoria de cálculo", "Cotizaciones y planos").
3. **Plan base 1** › *Agregar plan base*:
   - ID: `mensual` · Tipo: **Renovación automática** · Periodo: **1 mes** · Periodo de gracia: 7 días.
   - Precio: **Establecer precios › Chile: CLP 5.990** (deja que Google calcule los demás países o desactívalos).
   - **Activar**.
4. **Plan base 2:** ID `anual` · Renovación automática · **1 año** · **CLP 59.990** · **Activar**.
5. **Oferta de prueba gratis** en cada plan base (*Agregar oferta*):
   - ID: `prueba-7-dias` · Elegibilidad: **Adquisición de clientes nuevos › Nunca tuvo esta suscripción**.
   - Fase: **Prueba gratuita, 7 días**. **Activar**.

La app muestra automáticamente los precios y los días gratis que estén en Play Console: si cambias un precio, no hay que compilar nada.

Sobre la prueba gratis: Google pide registrar un medio de pago al empezar, pero **no cobra nada si se cancela durante los 7 días**.
Cada cuenta de Google puede usar la prueba una sola vez.

## 6. Clave de licencias (verificación de compras)
1. En Play Console: **Monetizar con Play › Configuración de monetización › Licencias** y copia la **clave pública RSA** (texto largo en Base64).
2. En GitHub: **Settings › Secrets and variables › Actions › pestaña Variables › New repository variable**.
   Nombre `PLAY_CLAVE_LICENCIA`, valor: la clave copiada. (Es pública, no es un secreto.)
3. Vuelve a ejecutar **App para Google Play (AAB)** y sube el nuevo `.aab`. Desde ahí la app rechaza compras que no vengan firmadas por Google.

## 7. Probar la compra sin pagar
1. **Configuración › Pruebas de licencias**: agrega tu correo (y el de quien pruebe) y deja la respuesta en *RESPOND_NORMALLY*.
2. Instala la app desde el enlace de prueba interna. Con esas cuentas las compras son de prueba: no se cobra y el mes dura 5 minutos.
3. Prueba: suscribirse (mensual y anual), cerrar y abrir la app, **Restaurar compra** en otro teléfono con la misma cuenta,
   y cancelar desde **Administrar mi suscripción en Google Play** (abajo en el inicio de la app).

## 8. Ficha de la tienda y requisitos de Google
- **Ficha principal:** descripción corta (80 caracteres) y completa, ícono 512×512 (`icons/icon-512.png`), gráfico destacado 1024×500 y al menos 2 capturas del teléfono.
- **Política de privacidad:** `https://kevynavendao-hash.github.io/kv-app-2026/privacidad.html` (está en este repositorio).
- **Contenido de la app:** acceso a la app (explica que hay 7 días gratis; si Google pide acceso de revisión, agrega una cuenta de prueba de licencias),
  anuncios: **No**; seguridad de los datos: **no recopila ni comparte datos** (todo queda en el teléfono; el pago lo procesa Google);
  público objetivo: **18+**; clasificación de contenido: cuestionario (herramienta/utilidad); app de noticias: no; categoría: **Herramientas** o **Productividad**.
- **Prueba cerrada** (solo cuentas personales nuevas): crea un canal de prueba cerrada, invita a **12 o más** electricistas con su correo de Gmail,
  que la instalen y la mantengan **14 días seguidos**. Después pide el **acceso a producción** desde el Panel.
- Envía la versión a **Producción** y espera la revisión de Google (normalmente 1 a 7 días).

## 9. Cerrar las apps antiguas (APK de GitHub y de prueba)
- **APK de prueba** (códigos que caducan): la nueva versión avisa los últimos 30 días y **se bloquea el 17-12-2026 a las 00:00** (Chile).
  Las APK de prueba ya instaladas no se actualizan solas: no generes códigos que venzan después del 16 de diciembre.
  Para mover su fecha sin compilar: agrega `"cierrePrueba": "AAAA-MM-DDT00:00:00-03:00"` en `version.json`.
- **APK de GitHub** (con tu contraseña): **sigue funcionando** hasta que la app de Google Play esté publicada. Cuando ya esté en la tienda,
  edita `version.json` en GitHub y agrega la fecha de cierre, por ejemplo con 15 días de aviso:
  `{ "version": "1.14.0", "cierre": "2027-01-15T00:00:00-03:00" }`.
  Las apps leen esa fecha al abrirse con internet: muestran un aviso los últimos 30 días y desde esa fecha se bloquean,
  mandan a Google Play y dejan entrar a **Respaldo** para llevarse los datos.
- Para que los teléfonos que ya tienen la APK de GitHub sepan leer esa fecha, publica la 1.14.0: **Actions › App Android › Run workflow**.
  (La app les pide instalarla con "Actualización obligatoria"; la contraseña sigue igual.)

## 10. Pasar los datos a la app nueva
En la app antigua: **Respaldo › Guardar en el teléfono** (o *Enviar al PC o a Drive*). En la app de Google Play (después de empezar la prueba gratis): **Respaldo**, elegir ese archivo y **Restaurar este respaldo**.
