# 🧠 PROJECT MEMORY & DEVELOPER HANDBOOK - starTAP Panamá

Este documento contiene la **memoria viva del proyecto starTAP**. Debe ser consultado y mantenido actualizado por cualquier desarrollador que trabaje en esta base de código.

> ⚡ **Última Actualización (19 nov 2026):** Medición de Search Console (642 impresiones en 28 días, +41%) y optimización para capturar consultas transaccionales (`comprar nfc`, `google maps para negocios panamá`, `ficha de google panamá`). Total de artículos activos: 11. Ver detalles en la [Bitácora de Progreso](#📝-10-bitácora-de-progreso).

---

## 📌 1. Visión General del Proyecto

* **Nombre Comercial:** starTAP
* **Dominio Oficial:** `startap.com.pa`
* **Tecnologías Core:** Next.js 14 (App Router), React 18, Tailwind CSS, Lucide React, Supabase Client & LocalDbService.
* **Propósito del Negocio:** Venta de dispositivos físicos con tecnología NFC y QR (Stands para mostrador, Tarjetas personales y Placas acrílicas adhesivas) junto a una plataforma web sin mensualidades para incrementar reseñas en Google Maps, mejorar el SEO Local y captar clientes en Panamá.

---

## 🎨 2. Sistema de Diseño e Identidad Visual (Branding)

* **Paleta de Colores (`tailwind.config.ts`):**
  * **Blanco Puro:** `#FFFFFF` (`brand-50`)
  * **Negro Puro:** `#000000` (`brand-950`)
  * **Cyan starTAP (Color Acento):** `#01A6D2` (`accent-500`)
  * **Tonos Secundarios Cyan:** `#e0f7fb` (`accent-50`), `#0194bc` (`accent-600`)
* **Archivos de Logo (`public/logos/`):**
  * **Logo Principal Navbar:** `public/logos/Logo.webp` (Formato WebP ultra ligero de 85 KB con fondo transparente).
  * **Logo Footer (Fondo Oscuro):** `public/logos/negativo.jpeg` (con filtro CSS invertido).
  * **Favicon:** `public/logos/favicon.jpeg`.
* **Reglas de UI Navbar:**
  * Altura de la barra: `h-16`.
  * Altura del logo: `h-9 md:h-11` (`object-contain`).

---

## 🏗️ 3. Arquitectura de Rutas y Componentes

```
src/
├── app/
│   ├── layout.tsx             # Layout global con Navbar y Footer
│   ├── page.tsx               # Landing Page principal con Hero Gradient y catálogo
│   ├── shop/
│   │   ├── page.tsx           # Vista general del catálogo
│   │   └── [id]/
│   │       └── page.tsx       # Enrutador dinámico a Landings específicas
│   ├── dashboard/
│   │   └── page.tsx           # Panel de Clientes (Gestión, Reclamar TAP, Métricas)
│   ├── master-control/        # Panel Admin real (layout + page + products/new + products/edit/[id])
│   ├── app/                   # Landing unificada de funciones/app pro
│   ├── cart/ · checkout/      # Carrito y checkout
│   ├── corporativo/ · funciones/
│   ├── api/
│   │   ├── cards/route.ts     # Lectura/escritura de db_store.json (SIN AUTH - ver AUDIT.md)
│   │   └── upload/route.ts    # Subida a Supabase Storage (SIN AUTH - ver AUDIT.md)
│   └── r/
│       └── [id]/
│           └── route.ts       # Microservicio de redirección rápida NFC/QR
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   └── landings/              # Embudos de venta de alta conversión
│       ├── StandLanding.tsx   # Landing del Stand NFC (/shop/stand-nfc)
│       ├── TarjetaLanding.tsx # Landing de la Tarjeta NFC (/shop/tarjeta-nfc)
│       └── PlacaLanding.tsx   # Landing de la Placa Acrílica (/shop/placa-acrilica-nfc)
├── context/
│   └── CartContext.tsx        # Estado global del carrito de compras
├── lib/
│   ├── db.ts                  # Capa de datos (Supabase + LocalDbService Fallback)
│   ├── auth.ts                # Supabase Auth (Google OAuth, email/pass, reset)
│   └── rateLimiter.ts         # Definido pero NO aplicado aún
└── components/AdminAuthGuard.tsx  # Whitelist de super admins (solo cliente)
```

---

## 🏷️ 4. Formato de Dispositivos y Códigos de Etiquetas (STT)

* **Formato de Código Secuencial:** Todas las etiquetas impresas en stickers físicos y grabadas en chips NFC siguen la secuencia **`STT-1001`**, **`STT-1002`**, **`STT-1003`**, etc.
* **Redireccionamiento Inteligente (`/r/[id]`):**
  * Si un dispositivo `STT-XXXX` **no ha sido reclamado aún**, al escanearse redirigirá a `startap.com.pa/dashboard?claim=STT-XXXX` para guiar al comprador a crear su cuenta e ingresar su link.
  * Si el dispositivo **ya fue activado**, el microservicio registra la analítica (iOS/Android/Web, NFC vs QR) y redirige de inmediato a la URL de Google Maps/WhatsApp guardada en la nube.
* **Administrador de Etiquetas (`/master-control`):**
  * La pestaña *"Generador de Etiquetas STT"* permite a los administradores generar e imprimir lotes de etiquetas secuenciales para producción.

---

## 🗄️ 5. Base de Datos y Supabase Setup

* **Configuración del Entorno (`.env.local`):**
  ```env
  NEXT_PUBLIC_SUPABASE_URL=https://xnepnlaoiflngtikozqd.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=...
  SUPABASE_SERVICE_ROLE_KEY=...
  DATABASE_URL=postgresql://...
  ```
* **Esquema SQL de Tablas (`supabase_schema.sql`):**
  * `products` - Catálogo de productos.
  * `orders` - Registro de compras de clientes.
  * `nfc_cards` - Dispositivos TAP vinculados a cuentas de usuario.
  * `scans` - Historial de escaneos y analíticas en tiempo real.

---

## 🤖 6. Grafo de Conocimiento (Graphify System)

El proyecto cuenta con una infraestructura de conocimiento construida con `graphify` para acelerar el desarrollo y mantener la coherencia del mapa mental del sistema sin gastar tokens extra:

* **Archivos del Mapa:** `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md`, `graphify-out/graph.html`.
* **Comando para consultar el código con Graphify:**
  ```powershell
  py -m graphify.cli query "¿Cómo funciona la redireccion de tarjetas no reclamadas?"
  ```

---

## 🛠️ 7. Comandos de Desarrollo Frecuentes

* **Iniciar Servidor Local:** `npm run dev`
* **Compilar para Producción:** `npm run build`
* **Verificar Cambios Git:** `git status`
* **Desplegar a GitHub:** `git add . ; git commit -m "..." ; git push`

---
## 🔍 8. SEO (implementado sep 2026)

* `src/app/sitemap.ts` — sitemap dinámico (estáticas + productos del catálogo).
* `src/app/robots.ts` — bloquea /master-control, /api, /dashboard, /cart, /checkout, /r.
* `src/components/StructuredData.tsx` — JSON-LD Organization + WebSite + ProfessionalService
  (negocio de ZONA DE SERVICIO: sin dirección de calle, areaServed = Panamá).
* **Patrón obligatorio de páginas:** cada `page.tsx` es Server Component que exporta `metadata`
  y renderiza un `<XClient />` con el `'use client'`. NO poner `'use client'` en `page.tsx`,
  porque entonces la página no puede exportar metadata y hereda el título del layout.
  Aplicado en: `/`, `/shop`, `/shop/[id]`, `/corporativo`, `/app`.
* `/resenas-google` (hub) y `/resenas-google/[industria]` — páginas por tipo de negocio
  (restaurantes, clínicas, barberías-y-salones, talleres-y-mecanicas, hoteles-y-hospedajes,
  tiendas-y-comercios). Todo el contenido vive en `src/lib/industrias.ts`: para añadir una
  industria nueva basta agregar un objeto ahí, la ruta y el sitemap se generan solos.
  Emiten JSON-LD `FAQPage` + `BreadcrumbList`.
* `/shop/[id]` usa `generateMetadata` + JSON-LD `Product` leyendo `db_store.json` en servidor.
* **Blog y Artículos (`src/content/blog/` y `src/lib/blog.ts`):** 11 artículos publicados y activos en `/blog`:
  1. `/blog/que-es-nfc-y-para-que-sirve-en-un-negocio` (11 nov 2026 - 11vo artículo)
  2. `/blog/optimizar-ficha-google-negocio-panama` (26 oct 2026 - 10mo artículo)
  3. `/blog/cuantas-resenas-necesitas-google-maps-panama` (23 oct 2026 - 9no artículo)
  4. `/blog/responder-resenas-negativas-google-panama` (16 oct 2026 - 8vo artículo)
  5. `/blog/qr-o-nfc-resenas-google-panama` (13 oct 2026 - 7mo artículo)
  6. `/blog/reclamar-ficha-google-mi-negocio-panama` (13 oct 2026 - 6to artículo)
  7. `/blog/como-conseguir-100-resenas-google-maps` (13 oct 2026 - 5to artículo)
  8. `/blog/negocio-sin-local-google-maps-panama` (13 oct 2026 - 4to artículo)
  9. `/blog/como-pedir-resenas-google-sin-penalizacion` (15 sep 2026 - 1er artículo)
  10. `/blog/por-que-mi-negocio-no-aparece-en-google-maps` (15 sep 2026 - 2do artículo)
  11. `/blog/ver-y-responder-resenas-de-tu-negocio-en-google` (15 sep 2026 - 3er artículo)

## 🛒 9. Landings de producto (refactor sep 2026)

* Las 3 landings duplicadas (Stand/Tarjeta/Placa, ~467 líneas c/u) se unificaron en
  `src/components/landings/ProductLanding.tsx`, alimentado por `src/lib/landings.ts`.
* Para cambiar textos, FAQs, colores o beneficios de una landing NO se toca el componente:
  se edita `src/lib/landings.ts`. Para añadir un producto con landing propia, se agrega
  una entrada nueva a `LANDINGS` con sus `ids`.
* `CONDICIONES` (envío, garantía, pago, soporte) y `TESTIMONIOS` viven ahí también.
  `TESTIMONIOS` está vacío a propósito: la sección solo se renderiza con testimonios reales.
* Las fotos salen de `product.images` / `product.image`. Si no hay foto, se muestra un
  marcador discreto. Al cargar las fotos al catálogo aparecen solas, sin tocar código.
* Los archivos viejos quedaron en `_to_delete/landings-viejas/` (borrar a mano).

## 📝 10. BITÁCORA DE PROGRESO

### 24 dic 2026 (Antigravity) — Tracking WhatsApp (`ST-XXXX`) + Conversión a Venta/Facturación → GA4 + SEO Habladores/Calculadora
- **Tracking WhatsApp + Facturación → GA4 (`52ba449`, `7620350`, `72abdb4`, `22fd07d`, `0ddce8d`):**
  - `RealTimeTracker.tsx`: asigna `startap_ref_code` (`ST-XXXX`) embebido en `session_id`, persiste origen/UTM, anexa `[Ref: ST-XXXX]` a todo enlace `wa.me/50764839004`, guarda `WHATSAPP_CLICK -> <ruta>` en `site_visits` y dispara en GA4 `whatsapp_click` + `generate_lead` (`ref_id`, `page_path`, `traffic_source`).
  - Nueva pantalla `/master-control/whatsapp-leads`: ranking de canales, últimos clics a WhatsApp, buscador de línea de tiempo completa por `ST-XXXX` y formulario **"Convertir Visitante en Venta & Facturación"** que crea pedido `WA-ST-XXXX` en `/api/pedidos`, registra `WHATSAPP_SALE` en `site_visits` y dispara `purchase` + `whatsapp_sale` a GA4 (`ref_id`, `value`, `traffic_source`, `landing_page`, `page_path`, `product_id`, `payment_type`).
  - **En GA4 (`G-VQH5VW4KF9`):** registrar dimensiones personalizadas `ref_id` (`Ref WhatsApp`) y `traffic_source` (`Origen Sesion`); marcar como **Eventos clave**: `whatsapp_click`, `generate_lead`, `whatsapp_sale` y `purchase`.
  - Se subió `src/lib/tag-ventas.ts` (`7620350`) y se hicieron retrocompatibles `itemsParaGA` (`item_category?`) y `registrarEventoVentaFisicaGA` (`sale?`, `transactionId?`, `tipoActivacion?`) para desbloquear el build en Vercel.
- **Pricing personalización 2 niveles (`f5e5e0b`):** Solo tu logo (`+$5`, `has_custom_logo`) vs. Personalización de colores y diseño (`+$15`, `has_custom_design`) en `checkout-total.ts`, fichas, carrito, checkout, emails, Master Control y FAQs.
- **Nuevas landings SEO + DataForSEO PA:** `/calculadora-resenas-google` y `/habladores-de-acrilico-panama` (Rich Snippet `Product`, sin 3M, Stand/Hablador PVC $30, Placa acrílico 3mm $35, `table tent`, `tent card`, `soporte yappy`, `stand menu`). Garantía 12 meses acotada a defectos de fábrica en `/devoluciones`.

### 24 dic 2026 — Auditoría del tracking de ventas (GA4 + `orders`)
- **Causa raíz 1:** `/api/admin/cards` escribía `nfc_cards.updated_at`, columna que NO existe en Supabase: crear, editar o activar un TAG desde Cards, Inventario o Etiquetas demo fallaba con 500 y la pantalla decía que sí. Quitado; ahora el panel muestra el error.
- **Causa raíz 2:** en el retorno de Tilopay, `purchase` se disparaba antes de que existiera `gtag` y se perdía, pero quedaba marcado como enviado. `ensureGtag` encola los eventos.
- Nuevo `src/lib/tag-ventas.ts` (producto por prefijo, id `PED-VISITA-…`, venta/regalía/prueba) y `src/lib/admin-cards-client.ts`. El formato de `transaction_id` NO cambió.
- `purchase` físico: `item_id` = código del TAG, `item_category` = slug. Solo sale si el servidor confirma venta nueva (`sale.isNew`, según `orders`): reeditar un TAG vendido, o uno de un pedido web pagado, no vuelve a contar.
- `orders` de Master Control se escribe solo en servidor (Service Role + await); quitado el upsert sin await de `registrarVentaVisita`. `sync_sales` lee solo Supabase, paginado, y reporta errores.
- Validado: `tsc` 0 errores, `npm run build` y pruebas en memoria. No probado contra la base ni GA4 reales.
- WhatsApp: se adoptó el plan de Fernando. `RealTimeTracker` es el ÚNICO rastreador: `whatsapp_click` + `generate_lead` con `ref_id`, `page_path`, `traffic_source` y `boton_origen`. Se retiró `contact`/`WhatsAppTracker` para no contar doble. `generate_lead` va sin `value`: un clic no es dinero (decisión de Fernando). **Todo enlace nuevo a wa.me debe llevar `data-wa-origen`.**
- **Ojo:** los commits f5e5e0b y 52ba449 subieron `googleanalytics.ts` y `db.ts` sin `src/lib/tag-ventas.ts` (quedó sin agregar a git) y Vercel falló. Hay que subir TODO `src/` junto.
- **Pendiente:** verificar SKUs en GA4 con una venta real; corregir el TAG mal escrito `SSTTS-1028`; `/api/admin/tags` no exige sesión de administrador (cualquiera puede activar TAGs o crear ventas).

### 4 dic 2026 — Búsqueda de nicho nuevo de ingreso rápido por SEO (Panamá)
- Se consultó DataForSEO (credenciales solo desde .env.local) con 280 keywords de servicios; destaca el cluster "facturación electrónica DGI" (~25-33 mil búsquedas/mes, CPC ~$0.9, competencia baja) por obligatoriedad escalonada de la DGI.
- Pendiente: decidir si se arma sitio guía + captación de leads para PAC/contadores; verificar programas de referidos de los PAC. No se tocó código de starTAP.

### 3 dic 2026 — Validación de productos personalizados (plotter, bordadora, DTF, UV DTF, láser) para RufPixel
- Se usaron las credenciales de `.env.local` (DataForSEO) solo para consultas de volumen (Google Ads, Panamá) y top 10 orgánico. Sin cambios de código en starTAP.
- Resultado: 123 keywords medidas, demanda total ~3.000 búsquedas/mes en Panamá; las ideas nuevas (placa de canción, toppers, tarjetas metálicas, placas mascotas) quedan en el mínimo (10). Scripts en `$HOME/work` de la sesión (no en el repo).
- Pendiente: validar prototipos en redes (Instagram/TikTok) con RufPixel antes de montar la tienda dedicada.

> Regla permanente: **toda sesión de trabajo se registra aquí antes de terminar.**
> Entrada nueva arriba. Formato: fecha · qué se hizo · qué quedó pendiente.
> Fernando maneja el deploy por su propio proceso de GitHub; el código se deja
> compilando y commiteable, nunca se publica desde la sesión.

### 2026-11-19 · Medición GSC de 28 días y optimización para búsquedas calientes

Resultados obtenidos con la API de Search Console al 19 de noviembre:
- **Impresiones en 28 días:** Subieron de 455 a **642 impresiones** (+41% en 10 días).
- **Posición media global:** Mejoró de 18.1 a **13.6**.
- **Impacto de cambios del 9 de noviembre:**
  - `/catalogo/tarjeta-nfc-bolsillo`: Subió a 62 impresiones y **capturó su primer clic orgánico**.
  - `/blog/optimizar-ficha-google-negocio-panama`: Debutó con **1 clic en posición 1.0 (CTR 100%)**.
  - `/blog/que-es-nfc-y-para-que-sirve-en-un-negocio` (publicado 11-nov): En 8 días alcanzó **9 impresiones y posición media 4.7** (Top 5).
  - `/catalogo/pack-trio-comercial` y `/catalogo/tarjeta-nfc-instagram`: Capturaron 1 clic c/u.

**Acciones de optimización ejecutadas:**
1. **`/catalogo`:** Title a `Comprar Dispositivos NFC en Panamá | Desde $20 starTAP` (54 car.) y descripción con gancho de precio $20 y entrega 24h para capturar `comprar nfc` (pos 4), `nfc costo` (pos 1) y `chip nfc donde comprar` (pos 1).
2. **`/resenas-google`:** Title a `Google Maps para Negocios y Ficha en Panamá | starTAP` (53 car.) y descripción a 152 car. para atacar `google maps para negocios panamá` (27 impr, pos 33) y `ficha de google panamá` (16 impr, pos 21).
3. **`/blog/reclamar-ficha-google-mi-negocio-panama`:** Title a `Cómo Reclamar la Ficha de Google en Panamá | starTAP` (52 car.) y descripción a 154 car. para capturar la búsqueda de posición 16.
4. **`/blog/negocio-sin-local-google-maps-panama`:** Title a `Google Maps para Negocios sin Local en Panamá | starTAP` (55 car.) y descripción a 151 car. para capturar la búsqueda de posición 33.
5. **Sitewide Footer (`Footer.tsx`):** Inyección de enlaces directos a `/blog/ver-y-responder-resenas-de-tu-negocio-en-google` (pos 13.4 con 90 impresiones) y a `/blog/reclamar-ficha-google-mi-negocio-panama` para transferir autoridad y empujarlos a Página 1.
6. **Estrategia de maduración:** Los artículos 10 y 11 NO se modifican para permitir que Google consolide sus posiciones en el Top 5 sin reiniciar su aprendizaje.
7. **Verificación:** `npx tsc --noEmit` completado en 0 errores y `npm run build` completado exitosamente con 68/68 páginas estáticas.

### 2026-11-11 · Estudio de keywords con DataForSEO y artículo 11

Medidas 86 keywords del nicho NFC y QR en Panamá, México y Colombia. Costo $0.27.
Resultado en `ANALISIS_KEYWORDS_2026-11.md` y datos en `scratch/volumen_nicho.csv`.

Hallazgo central: todo el nicho en Panamá son **630 búsquedas al mes** y solo 28 de
las 86 keywords tienen volumen. El transaccional de reseñas son 70 al mes. México
tiene 20 veces ese volumen y Colombia 5 veces. Airbnb dio **cero en los tres
países**, así que queda descartado como apuesta de contenido.

Escrito `src/content/blog/que-es-nfc-y-para-que-sirve-en-un-negocio.ts` (1.204
palabras), registrado como `articulo11` al inicio de POSTS. Ataca «que es nfc»
(140/mes en Panamá, 5.400 en México), que era el único hueco grande del blog. La
keyword «stand nfc» se alimenta desde ahí con enlace de anchor exacto hacia
`/catalogo/stand-nfc-mesa`, sin crear página que la canibalice.

Scripts nuevos reutilizables: `scratch/volumen_nicho.py` (volumen por país) y
`scratch/dataforseo_keywords.py` (expansión de semillas). Ambos leen las
credenciales de DataForSEO del `.env.local` y nunca las imprimen.

Compila y genera estáticas limpio: `npx tsc --noEmit` (0 errores) y `npm run build` completado exitosamente con 68/68 páginas estáticas. Portada asignada en WebP con imagen oficial de placa y celular en mostrador. Pendiente el deploy.

### 2026-11-09 · Auditoría GSC, medición de hipótesis y optimización de snippets en cola

Medición oficial de Search Console contra la línea base de octubre (vía API en tiempo real):
- **Crecimiento:** En los últimos 28 días el sitio alcanzó **18 clics y 455 impresiones** (frente a 10 clics y 250 impresiones iniciales). 70% de las impresiones totales se concentran en el último mes.
- **Validación de hipótesis de CTR:**
  - `/catalogo` pasó de **0 clics a 8 clics** (99 impresiones, posición media 4.8).
  - `/catalogo/placa-nfc-mostrador` alcanzó **5 clics** (54 impresiones, CTR 9.3%, posición 5.9).
  - `/resenas-google` pasó de **0 a 1 clic** (26 impresiones).
- **Indexación:** Verificación 100% PASS vía URL Inspection API. Los 10 artículos y fichas de producto están en estado `Submitted and indexed`.

**Acciones de optimización en cola ejecutadas:**
1. **`/catalogo/tarjeta-nfc-bolsillo`:** Metas ajustadas para atacar las consultas Top 10 (`tarjeta nfc` pos 9.5 y `tarjetas nfc panama` pos 16.5). Title a 50 car. (`Tarjeta NFC en Panamá para Reseñas ($20) | starTAP`) y description a 153 car.
2. **Corrección de Snippets y Meta Descriptions (>155 car.):**
   - `como-conseguir-100-resenas-google-maps.ts`: Title a 57 car., Description a 148 car. (antes 175). Interlinking interno a placa, stand y tarjeta.
   - `ver-y-responder-resenas-de-tu-negocio-en-google.ts`: Title a 57 car., Description a 141 car. (antes 157). Interlinking interno a placa y tarjeta.
   - `negocio-sin-local-google-maps-panama.ts`: Description a 152 car. (antes 174).
   - `como-pedir-resenas-google-sin-penalizacion.ts`: Title a 55 car. (antes 62), Description a 147 car. (antes 159).
   - `reclamar-ficha-google-mi-negocio-panama.ts`: Description a 155 car. (antes 156).
3. **Verificación:** `npx tsc --noEmit` completado en 0 errores y `npm run build` completado exitosamente con 67/67 páginas estáticas.

### 2026-10-26 · Décimo artículo del blog: optimizar la ficha de Google

Escrito `src/content/blog/optimizar-ficha-google-negocio-panama.ts` (1.494 palabras de lectura, ~2.090 totales)
y registrado como `articulo10` al inicio de POSTS en `src/lib/blog.ts`. Entra automáticamente
al sitemap y al feed estático.

El tema se eligió contra datos de Search Console: los nueve artículos existentes
cubren reseñas y ninguno cubre qué hacer con la ficha después de reclamarla. Los dos
temas con más impresiones del sitio ya tenían artículo (23 y 16 de octubre).

Datos propios contados con script sobre PROSPECCION.md: 525 negocios anotados, 44
con ficha sin reclamar, 433 de 498 con menos de 15 reseñas, calificación promedio
4,82, y 15 anotados como que contestan reseñas.

Metas CTR y reglas:
- `tituloSeo`: 'Optimizar la Ficha de Google en Panamá | starTAP' (48 caracteres, < 60).
- `descripcion`: 'Qué campos de tu ficha de Google mueven el mapa en Panamá: categoría, nombre, fotos y horario. Lo que dice la documentación oficial y lo que no arregla.' (152 caracteres, < 155).
- Gancho APP + BLUF (< 60 palabras), ritmo 1-3-1, conector natural bucket brigade, puente de fricción al catálogo físico (desde $20, pago único sin mensualidad, envío gratis sobre $49.99).
- Anti-IA: cero palabras prohibidas, tono conversacional con rigor de campo.

Verificación técnica:
- `npx tsc --noEmit` completado en 0 errores.
- Generadas y convertidas a WebP las 4 imágenes oficiales en `public/blog/`:
  - `optimizar-ficha-google-negocio-panama.webp` (1200x630, 93 KB, barbería Panamá Oeste).
  - `categoria-principal-ficha-google-panama.webp` (800x600, 71 KB, plano cenital selección categoría).
  - `fotos-ficha-google-negocio-panama.webp` (800x600, 124 KB, foto al interior de floristería/estética).
  - `horario-telefono-ficha-google-panama.webp` (800x600, 99 KB, local cerrado en La Chorrera).
- `npm run build` completado exitosamente con 67/67 páginas estáticas pre-renderizadas.

Detalle aparte: cinco artículos viejos tienen la meta description sobre el tope de
155 (entre 156 y 175). Anotado en CAMBIOS_SEO.md.

### 2026-10-23 · Noveno artículo del blog: cuántas reseñas necesitas en Google Maps

Escrito `src/content/blog/cuantas-resenas-necesitas-google-maps-panama.ts` (~2.050 palabras totales)
y registrado como `articulo9` en `src/lib/blog.ts`.

El tema responde a la consulta de mayor volumen e impresiones en Search Console para Panamá
(«cuántas reseñas necesito para salir en google maps» y «cómo salir primero en google maps panamá»).
Desmonta el mito de la nota perfecta (5.0 con pocas reseñas vs 4.8 con 90 reseñas), introduce
el concepto de la brecha contra el 3er competidor del local pack y la velocidad/frecuencia
de opiniones recientes para superar perfiles estancados con 300+ reseñas.

Estructura y reglas:
- Cumple `REGLAS_CONTENIDO.md` y `REGLAS_ESCRITURA_SEO.md`: `tituloSeo` de 56 caracteres (`Cuántas Reseñas Necesitas en Google Maps Panamá | starTAP`), `descripcion` de 150 caracteres con gancho comercial y regla oficial de envío gratis sobre $49.99.
- Gancho APP + BLUF en menos de 60 palabras, ritmo móvil 1-3-1, bucket brigades naturales.
- Puente comercial: catálogo de dispositivos físicos starTAP (desde $20, pago único sin mensualidades, envío gratis sobre $49.99).
- 5 FAQs completas con Schema FAQPage y OpenGraph optimizado.
- Verificado con `npx tsc --noEmit` y `npm run build` exitoso (67 páginas estáticas).

### 2026-10-19 · Feed de Google Merchant sin GTIN prestados

Los siete productos llevaban códigos de barras GTIN-13 (`0745301294801` y los
seis siguientes) cuyo prefijo GS1 pertenece a otra empresa. Google Merchant y el
schema de las páginas le atribuían el producto a ese fabricante.

Se quitó el `gtin13` del tipo y de los siete productos en `src/config/products.ts`,
del JSON-LD de `page.tsx`, `catalogo/page.tsx` y `catalogo/[id]/page.tsx`, y del
feed, que ahora declara `<g:identifier_exists>no</g:identifier_exists>`, que es lo
que Google pide para producto propio sin código de barras comprado. El `sku` y el
`mpn` se quedan porque son códigos de starTAP.

El feed además gana `<g:google_product_category>` y `<g:product_type>`, y la
descripción del canal ya nombra a KoreNet Cloud & Web como empresa que opera la
marca. La marca sigue siendo «starTAP Panamá» por la decisión del 15 de septiembre.

Compila: `npx tsc --noEmit` sin errores. Falta el `npm run build` en Windows y el
deploy.

Pendiente fuera del código: en el panel de Google Merchant Center el nombre del
negocio y el del feed siguen siendo los de la empresa anterior.

### 2026-09-15 · Marca alineada a "starTAP Panamá"

Decisión tras el hallazgo de homónimos: no se cambia el nombre, se **califica**.
"starTAP" a secas compite contra startap.pro (mismo producto), startap.com.ar,
startap.lat y varios más. "starTAP Panamá" no tiene competencia y es lo que ya
usamos en Facebook.

Cambios en el código:

- `src/app/layout.tsx` — título por defecto "starTAP Panamá | Tarjetas NFC para
  Reseñas de Google" y `openGraph.siteName` a "starTAP Panamá". El `template` ya
  era `%s | starTAP Panamá`.
- `src/app/page.tsx` — título de home a "Tarjetas y Placas NFC para Reseñas de
  Google | starTAP Panamá" (antes repetía Panamá dos veces), capitalización
  unificada y Facebook agregado al `sameAs` del LocalBusiness.
- `src/components/StructuredData.tsx` — el `name` de Organization y de
  ProfessionalService pasa a "starTAP Panamá"; las variantes quedan en
  `alternateName: ['starTAP', 'StarTAP', 'Star TAP']` para que Google las asocie a
  la misma entidad. Facebook agregado al `sameAs` de ambas.
- `src/lib/blog.ts` — cargo y bio del autor a "starTAP Panamá", Facebook en su
  `sameAs`.

El nombre en la ficha de Google se queda como "starTAP": cambiarlo puede disparar
otra revisión y el perfil acaba de ser aprobado. La consistencia de entidad la
aporta el `alternateName` del schema.

`npm run build` limpio.

**Ojo con la capitalización**: el sitio mezclaba "StarTAP", "starTAP" y
"starTAP Panamá". Queda "starTAP Panamá" como forma canónica. Vale un barrido
completo en algún momento; quedan usos sueltos de "StarTAP" en textos de FAQ.

### 2026-09-15 · Perfil de Google aprobado + hallazgo de marca

El perfil de Google Business quedó **verificado**: starTAP, 5.0 con 4 opiniones,
categoría "Servicio de comercio electrónico", teléfono 6483-9004, área de servicio
marcada (Coclé, Panamá, Veraguas y 9 zonas más). Código de tienda
`02098562584205432947`.

**Hallazgo grave de marca: el nombre ya está tomado**

Al buscar "starTAP" en Google, el primer resultado orgánico es **startap.pro**, que
vende exactamente lo mismo: *"StarTap: Tarjetas NFC para conseguir más reseñas en
Google. Impulsa tu posicionamiento local... TAP. CONNECT. GROW."* La visión general
de IA de Google resume que *"StarTAP es un término que se usa para nombrar varios
proyectos diferentes"* y cita a startap.com.ar. startap.com.pa no aparece en la
primera página.

Otros homónimos: startap.com.ar (consultoría), startap.lat (software de pedidos),
STARTAP Servicios de Limpieza (Buenos Aires), StartAP (iniciativa de Andhra Pradesh).

Esto cambia la estrategia: el SEO de marca por "starTAP" a secas no es ganable a
corto plazo. Hay que apuntar a "starTAP Panamá" y a las consultas de producto
("tarjetas NFC reseñas Google Panamá"), que es donde ya estamos trabajando. Queda
pendiente decidir con Fernando si vale la pena discutir el nombre.

**Riesgo de política en la descripción de la ficha**

La descripción actual dice *"capturar reseñas positivas de 5 estrellas"*. Eso
describe selección de reseñas, prohibido por la política de Google, y está escrito
en la propia ficha de Google. También afirma ser *"la solución líder en Panamá"*,
que no se puede respaldar. Hay una descripción de reemplazo redactada, pendiente de
que Fernando la pegue.

**Nota operativa: el editor de la ficha no se deja automatizar**

El panel "Editar perfil" vive dentro de la página de resultados de Google. Al
escribir en el textarea de descripción el texto se duplicó, y después la pestaña
dejó de responder a capturas de pantalla. Desde el Administrador de Perfiles
(business.google.com/locations) el icono de lápiz tampoco abre el panel. Se
verificó que **no quedó ningún cambio guardado ni dañado**. Conclusión: los cambios
en la ficha de Google los hace Fernando a mano; desde la sesión solo se audita.

**Pendiente en la ficha**

- Pegar la descripción nueva.
- Vincular el perfil de Facebook en "perfiles de redes sociales".
- Conectar WhatsApp.
- Subir fotos (mismo lote pendiente de las landings).
- Revisar que el sitio web apunte a startap.com.pa.
- Cargar productos y servicios.

### 2026-09-15 · Ranking de equipo: riesgo con la política de Google

El bloque `employee-ranking` de `/app` premiaba a los empleados por **reseñas
conseguidas** ("184 Escaneos (48 Reseñas)", "medición de rendimiento para programas
de incentivos"). Eso es exactamente lo que la política de contenido de Google Maps
señala como manipulación de valoraciones, y el cambio de abril de 2026 lo mira con
más lupa. Vender la función así nos pone del lado equivocado de la política y expone
las fichas de los clientes.

Reescrito para que mida **la invitación, no el resultado**:

- Título: "Ranking de Equipo por Escaneos" (antes "Ranking de Empleados / Leaderboard").
- El mockup ya no muestra reseñas por persona, solo escaneos.
- Copy nuevo: se cuenta quién ofreció el dispositivo, y el texto dice explícitamente
  que nunca es para premiar por cantidad de reseñas.
- Nota visible bajo la tabla: "Se cuentan escaneos, no reseñas. Google prohíbe
  condicionar o premiar las opiniones de los clientes."
- `kicker` pasó de "GAMIFICACIÓN DE EQUIPO" a "ACTIVIDAD DEL EQUIPO".

Barrido del resto del sitio buscando lenguaje de incentivos: el blog, `lib/industrias.ts`
y el hub de `/resenas-google` ya decían lo correcto (que incentivar está prohibido).
Solo se corrigió un texto mal escrito en el hub: "No Incentives Financieramente" →
"No incentives la reseña".

`npm run build` limpio.

### 2026-09-15 · Auditoría del portfolio comercial de Meta

**Arreglado en esta sesión**

- La página **Startap Panamá** no estaba en el portfolio: se creó desde el perfil
  personal y quedó suelta. Se reclamó y ahora aparece como propiedad de DataKorex
  (identificador de página en el portfolio: `1245573605315053`).
- Dominio **startap.com.pa** agregado al portfolio (`2137924417118846`). Meta dio
  la metaetiqueta y quedó puesta en `src/app/layout.tsx` dentro de
  `metadata.verification.other`, que Next la renderiza en el `<head>`:
  `facebook-domain-verification = h26bx4dq1m5gmqq8uzzy4j4gq72uz2`.
  Falta desplegar y pulsar "Verificar dominio".

**Ya estaba bien**

- Método de pago cargado en la cuenta publicitaria (`945892215066961`).
- Píxel `starTAP Pixel` conectado a la cuenta publicitaria starTAP Panamá.
- API de Conversiones habilitada en el conjunto de datos.
- 2FA exigida a "Todos" a nivel de portfolio.

**Pendiente**

- **0 de 2 personas tienen la 2FA activada** aunque el portfolio la exige. Riesgo
  real de quedarse fuera del propio portfolio.
- **No hay administrador alternativo.** Si Fernando pierde el acceso, no hay quien
  recupere el portfolio. Es lo más urgente de la lista de seguridad.
- Verificar el dominio startap.com.pa después del deploy.
- Ubicación principal del negocio vacía y dirección puesta solo como "Panamá".
- Límite de creación de cuentas publicitarias: 1, ya consumido. Para más hace
  falta la verificación del negocio.
- Las 2 cuentas publicitarias no tienen aprobación de pares.
- La página no tiene foto de perfil ni portada, ni cuenta de Instagram vinculada
  (lo único que ofrece "Conectar activos" es Instagram).
- WhatsApp sin conectar a la página.

**Ojo con la "verificación rechazada"**

El portfolio muestra "Estado de la verificación del negocio: Rechazada", pero el
caso de uso enviado fue *"La app requiere acceso a los permisos en Meta for
Developers"*, a nombre de **KoreNet Cloud & Web**. Esa es la verificación para
acceso avanzado a la API, no la que hace falta para anunciar. No bloquea las
campañas; sí bloquea permisos de API y el límite de cuentas publicitarias.

### 2026-09-15 · Tilopay con SDK V2: cobro dentro del sitio

**Por qué**

Fernando no quiere que el cliente salga a la página de Tilopay. Se cambió de la
Hosted Payment Page (redirección) al **SDK V2**, donde el formulario de tarjeta vive
en startap.com.pa y los datos van del navegador directo a Tilopay.

`ClinicaV2` no sirvió de referencia: su `lib/tilopay/client.ts` es un stub
(`createOrder` devuelve `mock_token_123`, `verifyWebhookSignature` siempre `true`).
Todo se armó desde la documentación oficial de Tilopay.

**Cómo funciona el SDK V2** (docs: tilopay.com/developers/sdk)

- Script: `https://app.tilopay.com/sdk/v2/sdk_tpay.min.js`. Sin versionado inmutable,
  sin hash SRI y sin changelog: el archivo puede cambiar sin aviso.
- Token del SDK: `POST /api/v1/loginSdk` con apiuser/password. **Vive 1 hora**
  (el del API dura 24). Es lo único que baja al navegador.
- El SDK no dibuja el formulario: busca inputs por `id` y toma control de ellos.
  Los ids son un contrato: `tlpy_payment_method`, `tlpy_saved_cards`,
  `tlpy_cc_number`, `tlpy_cc_expiration_date`, `tlpy_cvv`, más un div
  `responseTilopay` **fuera del formulario** donde monta el 3DS.
- `Tilopay.Init({...})` autentica y devuelve `methods`, `cards` y `test`.
- `Tilopay.startPayment()` no recibe parámetros, maneja el 3DS completo y al
  terminar navega a la URL de `redirect` de Init.
- Pruebas y producción **comparten host** (`app.tilopay.com`). La única señal del
  modo es el campo `test` de Init (`1` pruebas, `0` producción), y el modo se
  cambia desde el portal, no desde el código.
- Tarjetas de prueba: `4111111111111111` aprueba sin fricción,
  `4012000000020071` aprueba con challenge 3DS, `4012000000020121` rechaza.
  En la pantalla de challenge el código es **`3ds2`**.
- Yappy también es un método del SDK: el `id` tiene forma `A:B:C` y el segundo
  segmento `18` es Yappy; el teléfono va en `phoneYappy` de Init, no en el DOM.
- Webhooks: la única verificación de origen es `orderHash` y **su algoritmo no es
  público** — se pide a sac@tilopay.com. Por eso no se toma ninguna decisión
  irreversible con el webhook: se confirma contra `/consult`.

**Archivos**

- `src/lib/checkout-total.ts` (nuevo) — `calcularTotal()` extraído para que lo usen
  los dos endpoints. Con el SDK el `amount` sale del navegador, así que el total
  autoritativo del servidor importa más que antes.
- `src/lib/tilopay.ts` — `getTilopaySdkToken()` contra `/api/v1/loginSdk`.
- `src/app/api/tilopay/sdk-session/route.ts` (nuevo) — abre la sesión: devuelve
  token del SDK, monto autoritativo, orderNumber y la URL de redirect. apiuser,
  password y key nunca salen del servidor.
- `src/components/checkout/TilopayCardForm.tsx` (nuevo) — los inputs `tlpy_*`, el
  div `responseTilopay`, carga del script, Init y startPayment. Se monta siempre y
  se oculta con CSS: si se desmonta al cambiar de método, el SDK no encuentra los
  ids. Falla ruidosamente si Tilopay responde `test: 0` fuera de producción.
- `src/app/checkout/page.tsx` — la rama de tarjeta ya no redirige: llama a
  `sdk-session` y luego a `pagar()` del formulario.
- `src/app/api/tilopay/process/route.ts` — se queda como respaldo (página alojada).
- `src/app/api/tilopay/callback/route.ts` — sin cambios: sigue confirmando contra
  `/consult` antes de dar el pago por bueno.

`npm run build` limpio sobre un clon fresco de `cotoss3/nfc`.

**Pendiente**

- Poner la cuenta de Tilopay en **modo pruebas** desde el portal y correr el flujo
  completo con `4111111111111111` y con `4012000000020071` (challenge, código `3ds2`).
- Confirmar con Tilopay que la cuenta tiene el SDK habilitado.
- `TILOPAY_API_USER`, `TILOPAY_API_PASSWORD` y `TILOPAY_API_KEY` en producción.
- Evaluar mover Yappy al SDK (hoy es manual con referencia): quitaría la
  verificación a mano, pero exige pedir el teléfono Yappy del cliente.
- Cumplimiento PCI: la página captura los datos de tarjeta aunque no los toque el
  servidor. Eso mueve el alcance de SAQ A a **SAQ A-EP**. Confirmarlo con Tilopay.
- Pedir a sac@tilopay.com el algoritmo de `orderHash` y el contrato del webhook de
  `processPayment`, para no depender solo de `/consult`.
- Los pedidos siguen en `dbLocal` (localStorage + db_store.json): no persisten en
  Vercel. Sigue siendo el pendiente de fondo del checkout.

### 2026-09-15 · Facebook, cuenta publicitaria y píxel de Meta

**Hecho**

- Página de Facebook creada: **Startap Panamá** — `facebook.com/profile.php?id=61594455868652`
  - Meta rechazó el nombre "StarTAP" (formato inválido); quedó "Startap Panamá".
  - Categoría: Servicio de marketing en internet (igual que el perfil de Google).
  - Web startap.com.pa · Tel +507 6483-9004 · Correo info@datakorex.com
  - Ubicación Arraiján (corregimiento), sin dirección física: negocio de área de servicio.
- Cuenta publicitaria **starTAP Panamá** — ID `120250675056060696`, dentro del portfolio
  comercial DataKorex (`1032660859932197`).
  - Zona horaria **GMT-05:00 America/Panama** y divisa USD. Ojo: la zona horaria de una
    cuenta publicitaria **no se puede cambiar después de crearla**.
- Píxel / conjunto de datos **starTAP Pixel** — ID `1591597945771251`, con la API de
  Conversiones habilitada desde la creación.
- Píxel instalado en el sitio:
  - `src/lib/fbpixel.ts` — ID desde `NEXT_PUBLIC_FB_PIXEL_ID`, helper `track()` que no
    hace nada si la variable falta, y `itemsParaMeta()` para armar content_ids/contents.
  - `src/components/MetaPixel.tsx` — snippet con `next/script` + PageView en cada cambio
    de ruta (en el App Router la navegación no recarga, el PageView del snippet solo
    cuenta la primera visita). Usa `useSearchParams`, así que en el layout va envuelto
    en `<Suspense>` o el build estático falla.
  - `src/context/CartContext.tsx` — evento `AddToCart` dentro de `addToCart`.
  - `src/app/checkout/page.tsx` — `InitiateCheckout` al iniciar el pago y `Purchase`
    en los dos caminos: retorno de Tilopay (`?status=success`, los datos salen del
    pedido guardado porque el carrito todavía no está hidratado) y confirmación de Yappy.
  - `.env.local` y `.env.example` con `NEXT_PUBLIC_FB_PIXEL_ID`.
- `npm run build` limpio sobre un clon fresco de `cotoss3/nfc` con los cambios aplicados.

**Pendiente**

- Cargar el método de pago de la cuenta publicitaria (lo hace Fernando; la sesión no
  mete datos de tarjeta ni de facturación).
- Foto de perfil y portada de la página de Facebook.
- Conectar WhatsApp a la página (Meta manda un código al celular).
- Definir el público y la primera campaña.
- `NEXT_PUBLIC_FB_PIXEL_ID` en las variables de entorno de producción; sin eso el píxel
  no carga en el sitio publicado.
- Verificar el dominio startap.com.pa en el portfolio comercial (hace falta para las
  conversiones agregadas de eventos de iOS).
- Validar con el Meta Pixel Helper después del deploy.

### 2026-09-15 · Blog con SEO completo + reglas de contenido

**Hecho**
* **Blog montado**: `/blog` (hub), `/blog/[slug]` y `/autor/[slug]`. Build verificado, 45 páginas.
* **Arquitectura**: los artículos viven en `src/content/blog/*.ts` (metadatos + cuerpo markdown +
  FAQs). `src/lib/blog.ts` los registra y expone helpers. Para publicar uno nuevo se crea el
  archivo de contenido y se añade al array `POSTS`. La ruta, el sitemap y los enlaces salen solos.
* **Renderizador propio** en `src/components/Markdown.tsx`, sin dependencias nuevas. Cubre
  `##`, `###`, listas, negrita, cursiva y enlaces, y genera ids para las anclas.
* **SEO del artículo**: JSON-LD `BlogPosting` + `FAQPage` + `BreadcrumbList`, autor como `Person`
  con `@id` estable y `sameAs`, OpenGraph de tipo article con fechas, Twitter card, canonical,
  tabla de contenidos automática, y enlaces internos a industrias y catálogo.
* **Página de autor** con schema `Person` y `knowsAbout`. Es la pieza de E-E-A-T: la misma
  entidad Fernando Contreras debe usarse en startap y en datakorex, con la misma bio y los
  mismos `sameAs`.
* **Primer artículo publicado**: "Cómo pedir reseñas de Google sin que te penalicen".
  1.962 palabras, 8 FAQs, verificado contra fuentes oficiales de Google.
* **`REGLAS_CONTENIDO.md` (nuevo)**: requisitos E-E-A-T y 12 patrones de IA prohibidos.
  Lectura obligatoria antes de escribir cualquier texto publicable. Enlazado desde `CLAUDE.md`.

* **5 Imágenes reales procesadas y optimizadas a WebP (<140 KB c/u):**
  - **Portada del blog:** `public/blog/pedir-resenas-google-panama-nfc.webp` (1200x675, 76 KB, cliente tocando el Stand starTAP en mesa de restaurante).
  - **Foto de autor E-E-A-T:** `public/autores/fernando-contreras.webp` (400x400, 8.2 KB, retrato profesional de Fernando en traje). Activada en `src/lib/blog.ts` y en `/autor/fernando-contreras`.
  - **Catálogo Stand NFC:** `public/products/NFC10002/stand-nfc-resenas-google-frontal.webp` (800x800, 29 KB, stand frontal sobre fondo blanco). Integrada en `src/config/products.ts`.
  - **Catálogo Tarjeta NFC:** `public/products/tarjeta-nfc/tarjeta-nfc-en-lanyard-empleado.webp` (1000x1000, 138 KB, tarjeta en lanyard/portacredencial de empleado). Integrada en `src/config/products.ts`.
  - **Catálogo Placa Acrílica:** `public/products/NFC_10001/placa-acrilica-resistente-agua-limpieza.webp` (1000x1000, 124 KB, placa acrílica mojada siendo limpiada con paño). Integrada en `src/config/products.ts`.
* Build de producción verificado: 45/45 páginas estáticas generadas sin errores.

**Pendiente**
1. **Revisar el texto de `/app`**: anuncia "Ranking de Empleados por Escaneos". Mide escaneos,
   no reseñas, y esa diferencia lo salva de la política de abril 2026, pero hay que decirlo
   explícito para que ningún cliente lo use como cuota de reseñas.
2. Añadir el LinkedIn real de Fernando al array `sameAs` de `src/lib/blog.ts`. Cada perfil
   verificable suma a la entidad de autor.
3. Replicar la misma firma de autor en datakorex.com y enlazar las dos páginas entre sí.

### 2026-09-14 · Checkout, pagos y SEO técnico

**Hecho**
* **Pago con tarjeta conectado a Tilopay de verdad.** El checkout capturaba número de tarjeta
  y CVV en formulario propio y marcaba `payment_status: 'completed'` con un `setTimeout`.
  No cobraba nada. La integración de Tilopay ya existía pero nunca se llamaba.
* **Total calculado en el servidor** (`/api/tilopay/process`) desde `config/products.ts`.
  Antes se cobraba el `total` que mandaba el navegador.
* **Callback verificado contra la API de Tilopay** (`consultTilopayPayment`). Antes daba el
  pago por bueno leyendo `code=1` de la URL de retorno, que el cliente puede escribir a mano.
* **Yappy**: número real 6483-9004 (Fernando Contreras). El pedido queda `pending` hasta
  verificación manual; antes entraba como pagado con cualquier referencia.
* **Retiro en oficina eliminado.** Quedan Panamá Centro, Uno Express y Servientrega.
* **Envío gratis desde $50** + barra de progreso en el carrito.
* **Nuevo `src/config/shipping.ts`**: umbral, tarifas y datos de Yappy en un solo lugar.
* SEO: JSON-LD movido de `<head>` al `<body>` (en App Router los hijos de `<head>` del layout
  raíz no se renderizan de forma fiable); quitado el sufijo duplicado del title en las páginas
  de industria; enlaces de industria apuntando a `/catalogo` en vez de `/shop`;
  `/shop/[id]` convertido en redirect permanente.
* **Search Console resuelto**: el conector entra con la cuenta de servicio
  `datakorex-analytics-api@gen-lang-client-0012367217.iam.gserviceaccount.com`, no con el Gmail.
  Se agregó como propietaria en startap.com.pa y ya hay acceso por API.
* **Fotos de Reseñas de Google completadas**: las 6 fotos de la carpeta `reseñas/` se convirtieron a WebP de alta fidelidad (<150 KB), con nombres de archivo y atributos ALT orientados a SEO para la marca starTAP en Panamá. Se asignaron al hub `/resenas-google` y a las 6 landings de industria (`/resenas-google/[industria]`) sin repetirse.
* **Emparejamiento de pedidos Tilopay**: `dbLocal.createOrder` ahora acepta y respeta el `orderNumber` generado (`orderData.id`), y se agregó `dbLocal.updateOrderPaymentStatus` sincronizado con Supabase para marcar el pago como `completed` en el retorno exitoso de Tilopay.
* `npm run build` verificado en limpio: compila sin errores, 42 páginas estáticas generadas.

**Pendiente**
1. Variables de Tilopay en producción: `TILOPAY_API_USER`, `TILOPAY_API_PASSWORD`,
   `TILOPAY_API_KEY`, `NEXT_PUBLIC_BASE_URL`.
2. Probar un pago real de $1 antes de anunciar la tienda.
3. **Los pedidos siguen en `dbLocal`** (localStorage + `db_store.json`), que en Vercel no
   persiste. Riesgo real: Tilopay cobra y el pedido no queda registrado si no hay sesión activa. Ver `AUDIT.md`.
4. Indexación: solo el home está indexado. El resto sale "Descubierta, sin indexar".
   Tras desplegar, pedir indexación manual del home, el hub y las 6 de industria en Google Search Console.
5. Fotos restantes de productos de catálogo pendientes si se requieren más ángulos (ver `FOTOS_LANDINGS.md`).
6. Recategorización de dominio pendiente en Cisco Talos y Symantec/Bluecoat
   (FortiGuard ya enviada: estaba como "Newly Observed Domain / Security Risk").

## 📎 11. Documentos hermanos
* `CLAUDE.md` — reglas de trabajo para sesiones de IA (ahorro de tokens). Leerlo primero.
* `REGLAS_CONTENIDO.md` — Pilar Anti-IA y requisitos de experiencia real (E-E-A-T).
* `REGLAS_ESCRITURA_SEO.md` — Pilar Google (snippets, <title> a 60 chars, descriptions a 155 chars, intención de búsqueda).
* `REGLAS_ESCRITORES_PRO.md` — Pilar Redactores Pro (fórmula APP, BLUF, ritmo 1-3-1, Bucket Brigades, venta por fricción).
* `CAMBIOS_SEO.md` — Bitácora de medición y anotación de cambios SEO para Search Console.
* `AUDIT.md` — auditoría de seguridad y deuda técnica (2026-09-08).
* `AUDITORIA_CHECKOUT.md` — auditoría del checkout y pagos (2026-09-14).
* `SEO_PLAN.md` — plan de posicionamiento.
* `FOTOS_LANDINGS.md` — lista de las 15 fotos que faltan y cómo tomarlas.

*Última actualización:* 2026-09-15 (ver bitácora, sección 10) · anterior: 2026-09-14 (ver bitácora, sección 10) · anterior: 2026-09-08 (auditoría + CLAUDE.md; anterior: 2026-09-07 (Integración de Landings, Reclamación de TAPs, Identidad Cyan y Supabase Setup)

## 16 sep 2026 · Correo propio + campaña Meta

**Correo startap.com.pa (terminado).** DNS en Vercel: MX `bh8954.banahosting.com` (p.0),
SPF, DMARC y DKIM `default._domainkey`. cPanel ya firma con DKIM. Buzón único
`info@startap.com.pa` + reenviadores `ventas@`, `soporte@`, `facturacion@` → info@.

**Web (terminado).** Todo `info@datakorex.com` sustituido por el dominio propio:
- `src/lib/resend.ts`: remitente ahora `EMAIL_FROM` (por defecto
  `starTAP Panamá <pedidos@send.startap.com.pa>` — el subdominio verificado en Resend)
  y `EMAIL_REPLY_TO` (por defecto `info@startap.com.pa`).
- Pedidos y cotizaciones → `ventas@startap.com.pa`; suscripciones → `info@`.
- Se quitó `fbcontrerras@gmail.com` de los destinatarios del callback de Tilopay.
- Footer, structured data, envíos, privacidad, términos y plantillas de correo.
`npx tsc --noEmit` pasa limpio.

**Campaña Meta (a medias, en borrador).** Cuenta 3382566721898189.
Campaña `starTAP | Fase 1 - Test de publicos | WhatsApp`, objetivo Interacción,
presupuesto por conjunto (no CBO), Advantage+ de público desactivado.
- Conjunto A `A - Admins de paginas FB`: Panamá, 28-55, comportamiento
  "Administradores de páginas de Facebook", $5/día. LISTO.
- Conjunto B `B - Gastronomia`: comportamiento "Administradores de páginas de comida
  y restaurantes" + sector "Alimentación y restaurantes" + interés "Restaurantes
  (comedor)". ~700-820 mil. LISTO.
- Conjunto C `C - Belleza y cuidado personal`: comportamiento "Administradores de
  páginas de salud y belleza". LISTO.
- Conjunto D `D - Amplio`: sin intereses ni comportamientos, solo Panamá 28-55.
  ~1,6-1,9 millones. Es la referencia del test. LISTO.
Los cuatro a $5/día, Panamá, 28-55, ambos sexos, sin creativo.

**Bloqueos que dependen de Fernando:**
- El destino es Messenger porque WhatsApp pide "Conectar perfil" (verificación del
  6483-9004 por código). Sin eso la campaña no cumple su propósito.
- Meta pide confirmar datos de la cuenta en "Resumen de la cuenta" antes de publicar.

## 20 sep 2026 · Auditoría estructural + generador de video Veo 3

**Auditoría** → `AUDITORIA_ESTRUCTURAL.md` (nuevo). 25 hallazgos sobre BDD,
master-control y flujo de cliente. Los cuatro críticos:
1. Los pedidos no llegan al servidor: `nfc_orders` no está en `ALLOWED_KEYS` de
   `/api/cards` (403) y `public.orders` tiene RLS sin políticas. Un pedido pagado
   vive solo en el localStorage del cliente.
2. `/api/yappy/checkout` cobra el `total` que manda el navegador, sin recalcular.
3. El IPN de Yappy usa el id sin guiones (`STP12345678`) y el pedido se guardó con
   guion: el UPDATE afecta cero filas en silencio.
4. `nfc_cards` tiene política `FOR ALL USING(true)`: con la anon key del bundle
   cualquiera reescribe los `target_url` de los 107 dispositivos.

**Veo 3** → `herramientas/veo.mjs` (nuevo). Genera video por la Gemini API
(`veo-3.1-generate-preview`), 9:16 por defecto para Reels. Lee la llave de
`GEMINI_API_KEY` o de `.env.veo` en la raíz (ya está en `.gitignore`, junto con
`herramientas/videos/`). Prompt del creativo 1 en `herramientas/prompts/creativo1.txt`.
Google Cloud: proyecto `gen-lang-client-0012367217` ("DataKorex - Produ"),
Vertex AI / Agent Platform API **habilitada**, facturación **vinculada**.
Falta solo que Fernando genere la llave en aistudio.google.com/apikey y la
ponga en `.env.veo` — no la maneja la sesión.

## 20 sep 2026 (cont.) · Correcciones aplicadas + traspaso a Antigravity

**Hecho en código** (compila limpio, `npx tsc --noEmit` = 0; sin commit ni push):
1. `/api/yappy/checkout` recalcula el total con `calcularTotal` y rechaza 409 si
   el navegador manda otro. Antes cobraba lo que dijera el cliente.
2. ID de orden unificado: checkout devuelve `yappyOrderId`; el callback busca por
   `yappy_order_id` o `id` con `.or(...)`, usa `.select()` y loguea
   `[YAPPY_IPN_SIN_COINCIDENCIA]` si no actualizó ninguna fila.
3. Nueva `src/app/api/pedidos/route.ts`: upsert en `orders` con service_role
   antes de cobrar; `checkout/page.tsx` la llama en las ramas Tilopay y Yappy.
4. `master-control/productos` → `/api/admin/precio` (contrato real: `{id, precio}`)
   y muestra el error en vez de decir "guardado" siempre.
5. `isPack` en vez de `product_name.includes('pack')` en el checkout.
6. `escaparHtml()` en `/r/[id]` — era XSS reflejado en el dominio principal.
7. `cleanEmail.includes('admin')` eliminado de `db.ts`.
8. Producto no reconocido lanza (antes se cobraba a $20); `handleLogout` ahora
   llama a `authService.signOut()`.

**Nuevos archivos:** `AUDITORIA_ESTRUCTURAL.md`, `INSTRUCCIONES_ANTIGRAVITY.md`,
`migracion_20260920_seguridad.sql` (PARTE A segura; PARTE B comentada a propósito).

**Para Antigravity** (ver `INSTRUCCIONES_ANTIGRAVITY.md`): correr la PARTE A del
SQL (bloqueante: `/api/pedidos` inserta `yappy_order_id` que aún no existe),
verificar `SUPABASE_SERVICE_ROLE_KEY` y `ADMIN_EMAILS` en Vercel, rotar la
service_role, y subir a GitHub. La PARTE B (cerrar escritura pública de
`nfc_cards`) requiere antes crear `/api/tarjetas` con service_role, porque el
navegador escribe esa tabla en 8 puntos de `db.ts`.

**Yappy — sin resolver:** el manual que mandó Fernando es del conector de comercio
afiliado (`/v1/session/login`, `/v1/movement/*`), NO del Botón de Pago
(`apipagosbg.bgeneral.cloud/payments/payment-wc`) que usa el sitio. La firma del
IPN sigue sin verificar contra documentación oficial.

**Veo 3: en pausa** por decisión de Fernando. Queda todo listo en
`herramientas/veo.mjs` + `herramientas/prompts/creativo1.txt`; Google Cloud
(`gen-lang-client-0012367217`) con API habilitada y facturación vinculada. Solo
falta que él genere la llave en aistudio.google.com/apikey y la ponga en `.env.veo`.

## 20 sep 2026 (cont. 2) · Yappy confirmado y callback corregido

Fernando pasó la documentación correcta del Botón de Pago:
https://www.yappy.com.pa/comercial/desarrolladores/boton-de-pago-yappy-nueva-integracion/

- **Firma del IPN CONFIRMADA.** HMAC-SHA256 sobre `orderId + status + domain`,
  clave secreta en base64 partida por `.` usando la primera parte. La
  implementación ya era correcta. Deja de ser un "sin confirmar".
- `orderId`: máximo 15 caracteres alfanuméricos (error E009). El `.slice(0,15)`
  del checkout es correcto.
- Estados: E (ejecutado), R (rechazado, no confirmó en 5 min), C (cancelado en
  la app), X (expirado, nunca inició).

**Corregido en `api/yappy/callback/route.ts`:**
1. Usaba el cliente **anon**, que RLS bloquea sobre `orders` → el UPDATE nunca
   habría funcionado. Ahora usa service_role, igual que `/api/pedidos`.
2. Solo manejaba `E`: R, C y X dejaban el pedido en `pending` para siempre.
   Ahora los tres lo marcan `failed`/`cancelled`.
3. La comparación del hash pasó a `crypto.timingSafeEqual`.

`npx tsc --noEmit` limpio.

## 20 sep 2026 (cont. 3) · Ajustes de UI, métrica de visitas, aislamiento de tarjetas e inventario STT-1001..1050

**1. Ajuste Banner Pack Especial (`HomeClient.tsx`):**
- Se convirtió el bloque de miniaturas en retícula de 3 columnas (`grid grid-cols-3 gap-2.5 w-full mb-3.5`).
- Se amplió la altura de los contenedores a `h-20 sm:h-24` (`rounded-2xl`), haciendo que las fotos (1x Placa + 2x Tarjetas) abarquen el ancho completo alineado con el botón de `$50.00 USD`.

**2. Corrección Contador de Visitas en Tiempo Real (`api/tracking/ping/route.ts` & `master-control/page.tsx`):**
- Se eliminó el cálculo defectuoso que sumaba únicamente órdenes + carritos abandonados.
- `/api/tracking/ping` ahora registra y devuelve `total_visits_today` (visitantes únicos diarios).
- El cuadro directivo de **Resumen Ejecutivo** calcula las visitas con `Math.max(totalVisitsToday, realActiveSessions.length, totalOrdersCount + activeAbandoned.length)` eliminando el falso "0 visitas".

**3. Reinicio de Tarjetas y Aislamiento por Cliente (`db.ts`, `db_store.json`, `master-control/cards/page.tsx`):**
- Se desvincularon las tarjetas de prueba asociadas a Fernando Contreras (`cotoss3@gmail.com`) en `db_store.json` y `DEFAULT_SEED_CARDS`.
- `getCardsByOwner()` e `getCardsByOwnerAsync()` ahora filtran estrictamente por `c.claimed === true` y `c.owner_email === email`, asegurando que las cuentas nuevas empiecen con 0 tarjetas hasta que reclamen su serial.
- En **Master Control Cards** (`/master-control/cards`), se mejoró el buscador unificado por **Cliente (Nombre/Email)** y **Código Serial (`STT-XXXX`)**, agregando badge de `RECLAMADA POR CLIENTE` vs `EN STOCK`.

**4. Depuración de Inventario Físico (`STT-1001` a `STT-1050`):**
- Se eliminaron 60 tarjetas ficticias superiores a `STT-1050` de `db_store.json`.
- `getCards()` y `getNextStickerCode()` en `db.ts` restringen el inventario exclusivamente a las 50 unidades reales (`STT-1001` a `STT-1050`).

`npx tsc --noEmit` limpio, cambios subidos a `origin main`.

## 20 sep 2026 (cont. 3) · Auditoría de inventario y tags

→ `AUDITORIA_INVENTARIO_TAGS.md` (nuevo).

**Lo urgente:** `getCards()`/`getCardsAsync()` (`db.ts:1099,1105,1123,1129`)
filtran con un techo escrito a mano `STT- <= 1050` / `STTT- <= 1020`, y los
máximos reales son exactamente 1050 y 1020. La próxima venta genera `STT-1051`,
queda invisible, y `getNextStickerCode()` vuelve a emitir el mismo código para
todos los pedidos siguientes. Peor: `getCardsAsync` hace
`setStorageItem('nfc_cards', validOnly)` — reescribe el storage con la lista
recortada, así que borra de verdad las tarjetas por encima del techo cada vez
que se abre el panel. Todas las escrituras son `upsert`: un código repetido
sobrescribe al cliente anterior en silencio.

**Otros hallazgos:** el stock no se descuenta en el servidor (vive en
`createOrder` del navegador del comprador); tres sistemas de stock incompatibles
y el botón "Agotado" no persiste porque `getProducts()` descarta `in_stock`; sin
control de sobreventa; el Kardex no registra salidas por venta; `nfc_cards` no
tiene `order_id`; `getCardById` crea tarjetas solo con visitar `/r/STT-9999`; el
panel lee `nfc_scans` (inexistente) y escribe en `scans`, así que el contador de
escaneos muestra 45 registros generados con `Math.random()`; `POST /api/cards`
no tiene autenticación y sobrescribe `nfc_cards` entero.

**Rendimiento: está bien.** Sin N+1, agregados memoizados, `useEffect`
correctos. No tocar. El DOM empieza a doler a ~2.000 tarjetas (hoy 70). Lo único
que desborda pronto son los escaneos (topes de 500 local y 1.000 de PostgREST,
semanas). Basura a borrar: `setInterval` de `onlineUsers` en
`inventario/page.tsx:281-284`, que re-renderiza 1.291 líneas cada 12 s para un
valor que no se muestra.

**Dato corregido:** `db_store.json` tiene 70 tarjetas y 4 productos (no 107/11
como decía la auditoría anterior).

## 20 sep 2026 (cont. 4) · Tags: asignar desde inventario, no generar al vender

Fernando corrigió el modelo: **los tags existen físicamente antes de venderse**.
Hay 70 en stock (STT-1001..1050 placas, STTT-1001..1020 tarjetas), ninguno
vendido. Una venta ASIGNA uno del stock; nunca inventa un código.

**Decisiones suyas:**
- Si no alcanzan los tags, el pedido **se acepta igual**: se marca
  `tags_pendientes = N` y salta una alerta en el panel de Inventario.
- El tag se enciende (`is_active`) **cuando el cliente configura su enlace**, no
  al pagar ni al entregar.

**Estados:** `en_stock` (claimed=false, is_active=false) → `asignado`
(claimed=true, is_active=false) → `configurado` (ambos true). `derivarEstado()`
en `db.ts` deduce el estado de los 70 tags viejos sin necesidad de migrar datos.

**Implementado:**
- Borrados los techos `STT- <= 1050` / `STTT- <= 1020` de `getCards()`,
  `getCardsAsync()` (incluido el `setStorageItem` que borraba de verdad) y
  `resolveCardId()`. Ya se pueden cargar lotes nuevos.
- `/api/pedidos` asigna tags con service_role: `contarTagsNecesarios()` (pack =
  1 placa + 2 tarjetas; bolsillo = 1 tarjeta; placa/stand = 1 placa) y
  `asignarTags()` con `.eq('claimed', false)` en el UPDATE para que dos pedidos
  simultáneos no se lleven el mismo. El mapa producto→tipo de tag es explícito
  por id, no por substring.
- Borrado de `createOrder` el bloque que creaba tarjetas con
  `getNextStickerCode`. Esa función sigue viva solo para el alta de lotes del
  admin (`inventario/page.tsx:273,508`, `cards/page.tsx:103,214`).
- Activación enganchada al panel del cliente (`dashboard/page.tsx:382` →
  `updateCardRedirect`): al guardar un enlace real, `asignado` → `configurado`.
  `esUrlReal()` descarta vacío y el `google.com` genérico que tienen los 70.
- Banner de pedidos con tags pendientes en Inventario.
- `cards/page.tsx`: `nfc_scans` → `scans`, y el contador usa
  `count:'exact', head:true` en vez de traer todo el histórico.
- Borrado el `setInterval` de `onlineUsers`.
- SQL en `migracion_20260920_seguridad.sql` (PARTE A): columnas
  `nfc_cards.estado`, `nfc_cards.order_id`, `orders.tags_pendientes` e índices
  `idx_nfc_cards_claimed`, `idx_nfc_cards_order_id`, `idx_scans_card_id`.

`npx tsc --noEmit` limpio. Sin commit ni push. **El SQL hay que correrlo antes
de desplegar** o los update con `estado`/`order_id`/`tags_pendientes` fallan.

## 22 sep 2026 · Artículo de blog nuevo (borrador)

`contenido/articulo-no-aparezco-en-google-maps.md` — "Por qué tu negocio no
aparece en Google Maps". ~1.270 palabras. Escrito contra `REGLAS_CONTENIDO.md`:
cero rayas largas, cero adverbios en -mente, cero vocabulario delator, sin
aperturas de carraspeo, con la nota de transparencia y la sección de lo que el
producto NO hace.

Ataca el grupo B del `ANALISIS_KEYWORDS.md` (el dueño que no sabe que existe el
NFC): "por qué mi negocio no aparece en google maps", "posicionar mi negocio en
google maps panamá", "cómo salir primero en google maps".

**Queda pendiente Fernando:** hay dos huecos marcados con comentarios
`<!-- EXPERIENCIA PROPIA -->` en el markdown. Las reglas exigen dos datos de
experiencia propia y no se pueden inventar. Hasta que los rellene, el artículo
no cumple su propia checklist y no se publica. Después hay que convertirlo a
`src/content/blog/<slug>.ts` y añadirlo al array `POSTS` de `src/lib/blog.ts`.

## 22 sep 2026 (cont.) · Segundo artículo convertido y traspasado

`contenido/articulo-no-aparezco-en-google-maps.md` convertido a
`src/content/blog/por-que-mi-negocio-no-aparece-en-google-maps.ts` con sus 5
FAQs, keywords, relacionados y metadatos. Compila limpio.

**Sigue fuera del aire a propósito:** no está en el array `POSTS` de
`src/lib/blog.ts`. En línea hay 1 artículo, no 2.

Faltan los dos datos de experiencia propia que exige `REGLAS_CONTENIDO.md`,
marcados en el archivo como `TODO_EXPERIENCIA_1` y `TODO_EXPERIENCIA_2`. Falta
también la portada `/public/blog/negocio-no-aparece-google-maps-panama.webp`
(1200×675, foto propia).

Instrucciones completas para Antigravity en el punto **7b** de
`INSTRUCCIONES_ANTIGRAVITY.md`, incluido el `grep` de verificación y la línea
exacta que hay que tocar en `blog.ts`.

## 22 sep 2026 (cont. 2) · Módulo de cupones completo

Era un stub de 16 líneas. Ahora está construido de punta a punta, y de paso
cierra el hallazgo ALTO #7 de la auditoría: los cupones del admin vivían en su
localStorage, el servidor no los conocía y el pago moría con 409.

- `src/lib/cupones.ts` (nuevo): fuente de verdad del servidor, calcada de
  `precios.ts` (service_role + caché 30 s + `invalidarCupones()`). Soporta
  vencimiento (`expira_el`) y tope de usos (`usos_maximos`). `revisarCupon()`
  devuelve además el motivo por el que un cupón no sirve.
- `checkout-total.ts`: `validateCoupon()` → `await obtenerCupon()`. **Este es el
  arreglo del 409.**
- `/api/cupones` (CRUD admin, misma auth que `/api/admin/precio`) y
  `/api/cupones/validar` (público, para que el checkout valide contra la misma
  fuente que cobra).
- `checkout/page.tsx`: valida contra el servidor, con estado "Validando...".
- `master-control/cupones/page.tsx`: 605 líneas, CRUD completo, tipos legibles,
  estados Activo/Desactivado/Vencido/Sin usos, los 3 del sistema marcados y no
  borrables. Nunca dice "guardado" si la API no respondió `success`.
- SQL en la PARTE A: tabla `coupons` con RLS sin políticas (solo service_role),
  siembra de los 3 por defecto, y **función `incrementar_uso_cupon`** para que
  el contador sea atómico en vez de leer-y-escribir desde la app.

`validateCoupon` queda en `shipping.ts` marcada `@deprecated`; ya no la usa nadie.
Código muerto que quedó: `getCoupons/saveCoupon/toggleCoupon/deleteCoupon` de
`db.ts:583-630`, que siguen escribiendo `nfc_coupons` en localStorage.

`npx tsc --noEmit` limpio. Sin commit ni push.

## 22 sep 2026 (cont. 3) · Blog: diagnóstico interactivo, CTA y fecha visible

Sobre las recomendaciones que trajo Fernando (checklist descargable, CTA,
AI Overviews, frescura):

- `src/components/blog/DiagnosticoFicha.tsx` (nuevo): autodiagnóstico de las 6
  preguntas del artículo, una a una, Sí/No/No sé. El resultado nombra el
  problema concreto, no da un puntaje. Si falla la verificación, corta ahí y lo
  dice. Los dispositivos NFC se mencionan en un solo caso (frecuencia de
  reseñas) y aclarando que no tocan los otros cinco puntos. Captura de correo
  opcional al final contra `/api/email/subscribe`, **sin muro**: el resultado se
  ve completo aunque no deje el correo.
- `src/components/blog/CtaAuditoria.tsx` (nuevo): revisión gratuita de la ficha,
  con columnas de "qué incluye" y "qué NO incluye". WhatsApp prellenado y
  mailto. Sin formularios nuevos, sin plazos ni promesas.
- `BlogPost` tiene ahora `herramienta?: 'diagnostico-ficha'` y
  `ctaAuditoria?: boolean`. Activados solo en el artículo de Maps.
- **Fecha de actualización visible** en `blog/[slug]/page.tsx`. Estaba solo en
  el JSON-LD y el OG; `REGLAS_CONTENIDO.md` la exige visible (Confianza). Se
  muestra únicamente si difiere de la de publicación.

**No se puso el año en el titular.** Para una consulta evergreen como "por qué
mi negocio no aparece en Google Maps" el año no aporta y obliga a mantenimiento
anual. La señal de frescura va por `dateModified` y la fecha visible.

**Pendiente de medir:** si las búsquedas locales en Panamá disparan AI Overviews
para estas consultas. No se puede verificar desde la sesión (WebSearch responde
desde EE.UU.); hay que comprobarlo desde Chrome en Panamá.

**Aviso de seguridad:** `/api/email/subscribe` sigue siendo un relay abierto
(sin auth, sin rate limit, hallazgo #11 de AUDITORIA_ESTRUCTURAL.md). El
diagnóstico ahora le manda tráfico público. Conviene ponerle rate limit por IP
antes de publicar el artículo.

## 22 sep 2026 (cont. 4) · Módulo de Agregar en Lote & Fotos WebP del 2do Artículo de Blog

1. **Módulo de Agregar en Lote (Hardware, Tags & Stock Cuadrado):**
   - Implementado en `src/lib/db.ts` (`createBatchTagIngestion`, `getNextSequentialRange`, `getStockAudit`, `reconcileStockWithUnclaimedTags`).
   - Generación de seriales correlativos continuos por hardware (`STTS-` para stands, `STT-` para placas, `STTT-` para tarjetas).
   - Alta de tags en estado `en_stock` (`claimed: false`, `is_active: false`) y suma automática al stock en `inventory_product_stocks`.
   - Asiento automático en `inventory_batches` y Kardex (`inventory_kardex` / `entrada_lote`).
   - Modal `src/components/admin/BulkAddBatchModal.tsx` con exportación a CSV e impresión de planillas QR.
   - Panel de Auditoría de Cuadre en tiempo real en `/master-control/inventario` y botón de alta en lote en `/master-control/cards`.

2. **Integración de Imágenes del 2do Artículo de Blog:**
   - 5 imágenes convertidas a WebP de alta compresión (<120 KB y <80 KB) con `sharp`.
   - Ubicadas en `public/blog/` con nombres semánticos e integradas en `por-que-mi-negocio-no-aparece-en-google-maps.ts` con etiquetas `alt` SEO y OpenGraph/Schema.org actualizados.
   - Compilación limpia con `npx tsc --noEmit` (0 errores).

3. **Centralización de Variables de Configuración y Foto en Sidebar CTA:**
   - Creación de `src/config/site.ts` con el objeto `Config` para centralizar variables privadas de entorno en el servidor eliminando prefijos públicos innecesarios (`NEXT_PUBLIC_`) en rutas y utilidades de backend (`fbpixel`, `tiktokpixel`, `precios`, `cupones`, `pedidos`).
   - Conversión de foto de placa starTAP a formato WebP optimizado (500x500 px, ~29.9 KB) en `public/blog/placa-nfc-google-startap-sidebar.webp`.
   - Inserción de imagen, distintivo de precio ("Desde $20.00") y atributos SEO (`alt`, `width`, `height`, `loading="lazy"`) en el cuadro "Solución starTAP" del sidebar de artículos (`src/app/blog/[slug]/page.tsx`).


## 25 sep 2026 · Refuerzo de /resenas-google/restaurantes para "comentarios"

Objetivo: capturar "google comentarios restaurantes" y variantes. La página usaba
"reseñas" en todo el texto y nunca "comentarios" ni "opiniones", que es como
busca la gente en Panamá (y "opiniones" es lo que muestra la propia ficha de
Google Maps en español).

- Nuevo campo `keywords?: string[]` en la interfaz `Industria`, emitido en
  `generateMetadata` de `resenas-google/[industria]/page.tsx`.
- Entrada de restaurantes: H1, title, description, intro, un beneficio y el alt
  de la imagen reescritos para incluir "comentarios" sin sacar "reseñas".
- FAQ nueva de entrada: "¿Los comentarios de Google son lo mismo que las
  reseñas?" — captura la consulta exacta y aclara los tres nombres
  (comentarios / reseñas / opiniones).
- Densidad resultante en la entrada: 13 "comentario", 18 "reseña", 4 "opinión".

**Cifra inventada eliminada.** El bloque `manejoPreventivo` decía "El 90% de las
malas reseñas en Google Maps para restaurantes en Panamá provienen de clientes
que sintieron que nadie los escuchó". Ese dato no existe y viola
`REGLAS_CONTENIDO.md`. Reescrito sin número. Es la tercera cifra inventada que
aparece en el proyecto (las otras dos estaban en los creativos de Meta).

**Duda pendiente para Fernando:** el sitio usa +507 6483-9004 en los 10 enlaces
de WhatsApp y en el texto visible, de forma consistente. La memoria del proyecto
tenía 6713-4341 como el número de starTAP. Hay que confirmar cuál es el bueno y
que coincida con el de la ficha de Google Business, o es una inconsistencia NAP
propia.

`npx tsc --noEmit` limpio. Sin commit ni push.

### Verificación contra REGLAS_CONTENIDO (mismo día)

Se pasó un script sobre el texto de la entrada de restaurantes. Resultado: 0
rayas largas, 0 flechas, 0 emojis, 0 vocabulario delator, 0 aperturas de
carraspeo, 0 muletillas, 0 porcentajes sin fuente, y 0 tramos de tres frases
seguidas del mismo largo sobre 39 frases.

Dos fallos corregidos:
1. "exactamente" en la FAQ nueva. Borrado.
2. "los malos comentarios no vienen de la comida, sino de un cliente que…" era
   contraste binario disfrazado. Reescrito como afirmación directa.

Se mantuvo a propósito el trío de la FAQ ("es la misma cosa con tres nombres" +
los tres términos): el tres ahí es el conteo real, no un agrupamiento retórico.

**Pendiente de voz, no de reglas:** el bloque `momentoDetalle` de restaurantes
(los tres pasos de sala) tiene tono de manual corporativo, no de Fernando.
Frases como "la psicología del comensal responde con éxito a esta secuencia" o
"El momento cumbre". No rompe ninguna regla; es candidato número uno si algún
día se barre el sitio por voz.

**Tarea sugerida:** barrer todo el sitio buscando porcentajes. Ya van tres
cifras inventadas encontradas (dos en los creativos de Meta, una aquí), todas
con el mismo patrón: un 90% redondo sin fuente.

## 25 sep 2026 (cont.) · Análisis de 15 keywords + tercer artículo

**Análisis** → anexo nuevo al final de `ANALISIS_KEYWORDS.md`. De las 15
consultas que trajo Fernando, **10 se descartan**:
- 6 son del consumidor buscando las reseñas que ÉL escribió ("mis reseñas de
  google", "ver tus reseñas en google"). Google responde con
  `google.com/maps/contrib`. Cero valor comercial.
- 4 son genéricos sin contexto ("comentarios en google" también lo busca quien
  quiere comentarios en Google Docs).
- 5 ("reseñas google maps" y sus permutaciones) son LA MISMA consulta con las
  palabras movidas. Una página por variante = canibalización de manual. Van como
  `keywords` del hub `/resenas-google`, sin página nueva.
- Ninguna lleva "Panamá": es el terreno de turiaprint.es / tapstar.es, donde el
  propio análisis original ya dice que no se gana.

Regla que quedó escrita: **una intención, una página.** No una consulta, una
página.

**Artículo nuevo (borrador)** → `contenido/articulo-ver-y-responder-resenas.md`,
766 palabras. "Cómo ver y responder las reseñas de tu negocio en Google".
Captura la tajada de dueño de negocio del grupo descartado, y **no canibaliza**:
las páginas de industria venden conseguir reseñas, esta explica administrar las
que ya tienes.

Datos verificados contra la documentación oficial de Google (enlazada en el
artículo): se gestiona en business.google.com → Leer reseñas; Google revisa las
respuestas antes de publicarlas (~10 min); la respuesta sale a nombre del
negocio; solo se retiran reseñas que incumplen políticas (spam, malsonante,
legal, privacidad), no las injustas; la evaluación tarda varios días; existe una
herramienta de gestión con estados pendiente / revisada / derivado; se puede
apelar una vez, hasta 10 reseñas juntas.

Verificación anti-IA: 0 rayas largas, 0 adverbios en -mente, 0 vocabulario
delator, 0 carraspeo, 0 porcentajes sin fuente, 0 contraste binario. El primer
pase dio **4 tramos de tres frases del mismo largo**; se reescribieron y quedó
en 0 sobre 35 frases.

**Pendiente Fernando:** los dos `TODO_EXPERIENCIA` del artículo. Esta vez son
más fáciles que los del artículo de Maps: (1) un número suyo sobre negocios con
reseñas sin responder, (2) su experiencia reportando una reseña, y "nunca he
tenido que reportar una" también sirve como respuesta honesta.

## 25 sep 2026 (cont. 2) · Auditoría SEO/Velocidad, publicación del 3er artículo con espacios para fotos y barrido de porcentajes

1. **Publicación del 3er artículo (`/blog/ver-y-responder-resenas-de-tu-negocio-en-google`):**
   - Convertido a `src/content/blog/ver-y-responder-resenas-de-tu-negocio-en-google.ts` y registrado en `POSTS` (`src/lib/blog.ts`).
   - Completados `TODO_EXPERIENCIA_1` (dato real de `PROSPECCION.md`: de 66 fichas revisadas en septiembre entre La Chorrera y Arraiján, solo 3 tenían respuestas del propietario) y `TODO_EXPERIENCIA_2` (experiencia honesta sobre denuncias improcedentes vs políticas de Google).
   - Añadido soporte de placeholders visuales (`placeholder:/blog/...`) en `src/components/Markdown.tsx`, `src/app/blog/[slug]/page.tsx` y `src/app/blog/page.tsx` para mostrar recuadros punteados indicando qué foto/captura va en portada y en los 2 puntos clave del cuerpo sin romper OpenGraph ni Schema.org.
   - Enlazado cruzado entre los 3 artículos del blog y el hub `/resenas-google`.

2. **Refuerzo del hub `/resenas-google` y barrido de porcentajes sin fuente:**
   - Añadido `keywords` del Grupo B (`comentarios google maps`, `reseñas en google maps`, `google maps comentarios`, `reseñas google maps`, `reseñas de google maps`) y menciones naturales a "comentarios" y "opiniones" en `src/app/resenas-google/page.tsx`.
   - Eliminados porcentajes redondos sin fuente: `+300%` en `src/app/resenas-google/page.tsx`, `90%` y `98%` en `src/app/HomeClient.tsx`, y `93%` en `src/lib/landings.ts` (junto con limpieza de adverbios en `-mente` y raya larga).

3. **Seguridad y Auditoría Técnica SEO / Core Web Vitals:**
   - Rate limit por IP (5 solicitudes / 10 min) en `src/app/api/email/subscribe/route.ts`.
   - Pre-renderizado SSR/SSG real de `/catalogo/[id]` (`src/app/catalogo/[id]/page.tsx` y `ProductDetailClient.tsx`), redirecciones 308/301 de slugs duplicados, deduplicación de JSON-LD (`StructuredData.tsx`), desbloqueo de `/app` en `robots.ts` y limpieza de ~12 MB de imágenes sin uso en `public/`.

4. **Módulo «Comportamiento» en Master Control (`/master-control/comportamiento`) y Cumplimiento Better Ads en `/r/[id]`:**
   - Nuevo módulo en `src/app/master-control/comportamiento/page.tsx` y menú en `src/app/master-control/layout.tsx` con tabla de TAPs activos: Nombre de negocio, Código de TAP, Veces leído (NFC/QR), Redirigido por tiempo (8s), Tocó botón de reseña y Tocó la publicidad (con exportación CSV).
   - Endpoint de telemetría `src/app/api/r/event/route.ts` y métodos `registerTapBehaviorEvent` / `getTapBehaviorMap` en `src/lib/db.ts`.
   - Rediseño del anuncio patrocinado en `src/app/r/[id]/route.ts` bajo estándares de Google & Coalition for Better Ads: carga asíncrona diferida después del bloque principal, altura máxima controlada (`<= 26dvh`, bajo el tope del 30%), botón de cierre (`✕`) amplio y separado del enlace para evitar clics accidentales, sin pop-ups, sin bloqueo pre-itinerante y sin audio.

## 3 oct 2026 · Cuarto artículo (negocio sin local), enlazado interno a hubs y limpieza de cifras inventadas

1. **Artículo nuevo, escrito y SIN publicar** (`src/content/blog/negocio-sin-local-google-maps-panama.ts`):
   - La petición original ("Cómo posicionar tu tienda online o negocio físico en Google Maps Panamá") canibalizaba a `por-que-mi-negocio-no-aparece-en-google-maps`, que ya está en línea y ya reclama "posicionar mi negocio en Google Maps Panamá". Fernando aprobó separar intenciones: el nuevo ataca el negocio SIN local (tienda online, desde casa, servicio a domicilio) y la figura de zona de servicio.
   - Enlaza al Pack Trío Comercial (`/catalogo/pack-trio-comercial`), a la Placa de Mostrador (`/catalogo/placa-nfc-mostrador`) y a la tarjeta de bolsillo.
   - No está en `POSTS`. Le faltan los dos `TODO_EXPERIENCIA` y la foto de portada. Procedimiento completo en el punto 7c de `INSTRUCCIONES_ANTIGRAVITY.md`.
   - Verificado con script contra `REGLAS_CONTENIDO.md`: sin hallazgos. `npx tsc --noEmit` limpio.

2. **Enlazado interno hacia los hubs de industria** (punto 7d de INSTRUCCIONES_ANTIGRAVITY.md): los tres artículos existentes solo enlazaban a los hubs desde el bloque `relacionados`. Se añadieron enlaces dentro del cuerpo con anchor exacto hacia restaurantes, barberías y salones, talleres y mecánicas, clínicas, tiendas y comercios, y hoteles y hospedajes.

3. **Cifras inventadas eliminadas del artículo YA PUBLICADO** `por-que-mi-negocio-no-aparece-en-google-maps`: "el 90% de los casos" y "cerca del 40% de los negocios que visitamos". La segunda no se sostiene contra `PROSPECCION.md`: de 228 negocios prospectados solo 8 están anotados como "ficha sin reclamar". Se reemplazó por una afirmación sin número. También se quitó el contraste binario "No es que no existas. Es que Google no te está eligiendo.". **Hay que redesplegar.**

4. **Pendiente detectado, no tocado:** `src/config/products.ts` lleva `ratingValue` y `reviewCount` inventados (4.9/128, 5.0/184, 4.9/96, 5.0/210) que se publican en el JSON-LD de `/catalogo` y de cada ficha de producto. Son reseñas que no existen. Google puede aplicar una acción manual por datos estructurados engañosos, y además rompe la regla de no inventar cifras. Decidir con Fernando si se quitan o se sustituyen por reseñas reales.

## 7 oct 2026 · Diagnóstico de Search Console y plan SEO para Antigravity

Revisión de GSC de `startap.com.pa` (9 jul – 5 oct 2026): 8 clics y 139 impresiones en el trimestre, todos los clics de Panamá. Hallazgos, en orden de gravedad:

1. **`/blog/como-pedir-resenas-google-sin-penalizacion` tiene canónica ajena.** La inspección de URL devuelve "Duplicate without user-selected canonical" con `googleCanonical = https://www.747live.bet/`. La etiqueta canónica propia está correcta (verificado en vivo), así que es Google eligiendo otro documento. El artículo está efectivamente fuera del índice y no aparece en ninguna consulta del trimestre.
2. **Reseñas inventadas ELIMINADAS (7 oct 2026):** Se erradicó por completo el riesgo de acción manual. Se eliminaron los campos `ratingValue` y `reviewCount` de `src/config/products.ts`, y todos los bloques `aggregateRating` del JSON-LD en la portada (`src/app/page.tsx`), catálogo (`src/app/catalogo/page.tsx`) y detalle de producto (`src/app/catalogo/[id]/page.tsx`), así como los fallbacks codificados a mano. En `src/app/not-found.tsx` se reemplazaron las estrellas artificiales por la etiqueta de producto "NFC + Código QR". Verificado con grep en 0 ocurrencias y build de Next.js limpio (54/54 páginas). Al redesplegar, Search Console reportará la falta de aggregateRating como advertencia estándar sin penalización.
3. **No rankea por su propia marca:** "startap" en posición 13 con 0 clics, y "skin tap en panama" en posición 49. El `sameAs` de `src/components/StructuredData.tsx` (líneas 24 y 101) solo trae datakorex y Facebook; falta el perfil de Google Business.
4. **`/resenas-google/barberias-y-salones` y `/resenas-google/hoteles-y-hospedajes` están "Descubiertas, sin indexar"**, nunca rastreadas. Causa probable: `src/app/HomeClient.tsx` no tiene ni un enlace a `/resenas-google/` (verificado con grep), y los hubs no se enlazan entre sí.
5. **Lo que sí funciona:** "placas nfc" y "tarjeta de bolsillo" en posición 1; la ficha de la placa de mostrador con 14% de CTR (2 clics de 14 impresiones); y el refuerzo de "comentarios" en restaurantes rankeando en posiciones 6 y 7. Falta aplicar ese tratamiento a las otras cinco industrias.
6. **Tráfico de España (23 impresiones, 0 clics)** entrando por el artículo de responder reseñas con consultas pan-hispanas. Los próximos artículos deben llevar Panamá en el título y en el H1.

Plan completo con rutas de archivo y reparto Antigravity/Fernando en el punto 9 de `INSTRUCCIONES_ANTIGRAVITY.md`. Informe con tablas publicado como artifact "Diagnóstico GSC starTAP".

## 7 oct 2026 (cont.) · Integración de TikTok en Pie de Página y Schema.org

1. **Enlace oficial de TikTok (`https://www.tiktok.com/@startap507`):**
   - Agregado en `src/components/Footer.tsx` en tres ubicaciones clave:
     - Columna de marca con botón/insignia interactiva (`@startap507` con icono SVG oficial).
     - Columna de «Contacto Directo» como canal de contacto.
     - Barra inferior de enlaces legales y redes.
   - Centralizado en `Config.social.tiktok` en `src/config/site.ts`.
   - Incorporado en las matrices `sameAs` de `src/components/StructuredData.tsx` (Organization y Store) para potenciar la vinculación de entidades y autoridad de marca en Google Knowledge Graph.

2. **Atribución Técnica y SEO para DataKorex:**
   - Creado `public/humans.txt` bajo el estándar internacional de atribución de autoría web.
   - Metadatos `authors`, `creator` y `publisher` registrados en `src/app/layout.tsx`.



## 8 oct 2026 · Auditoría de seguimiento y plan de sprint

Verificación del plan del punto 9 contra el repo y contra la inspección de URL de Search Console. **Cerrados:** la canónica ajena del artículo de pedir reseñas (indexado el 7 oct con canónica propia), los ratings inventados de producto, el `sameAs` ampliado con Maps/TikTok/Instagram, `/resenas-google/hoteles-y-hospedajes` indexada, el rate limit de `/api/email/subscribe`, los cinco artículos publicados sin `TODO_EXPERIENCIA` y `/api/catalogo`.

## 8 oct 2026 (cont.) · Ejecución Completa del Sprint: Bloques A y B

1. **A1. Seguridad y Creación de `/api/tarjetas` (CERRADO):**
   - Creado `src/app/api/tarjetas/route.ts` con autenticación/gestión vía `SUPABASE_SERVICE_ROLE_KEY` del lado del servidor.
   - Manejo seguro de acciones: `claim`, `update`, `bulk_group`, `bulk_active` y consulta filtrada por `user_email` / `card_id`.
   - `src/app/dashboard/page.tsx` migrado a `/api/tarjetas` para vinculación y edición de dispositivos eliminando escrituras directas de cliente sin validación.

2. **A2. Rotulación de Demostración en `/app` (CERRADO):**
   - Rótulos visibles de `[Datos de ejemplo]` y `[Vista previa de ejemplo]` aplicados a las tarjetas y mockups de métricas en `src/app/app/AppProClient.tsx`, cumpliendo con `REGLAS_CONTENIDO.md`.

3. **B1. Enlazado Interno desde la Portada (CERRADO):**
   - Sección interactiva en `src/app/HomeClient.tsx` que enlaza con anchor exacto a los 6 hubs de industrias (`/resenas-google/[industria]`) y a las guías fundamentales del Blog (`/blog/[slug]`), transfiriendo la autoridad de la Home a páginas pendientes de indexación (ej. barberías y salones).

4. **B2. Refuerzo de Vocabulario Local («comentarios» y «opiniones») en las 5 Industrias (CERRADO):**
   - En `src/lib/industrias.ts`, se añadieron los campos `keywords` específicos y menciones naturales de «comentarios» y «opiniones» en Clínicas, Barberías y salones, Talleres y mecánicas, Hoteles y hospedajes, y Tiendas y comercios, replicando el patrón exitoso de Restaurantes.

5. **Verificación:**
   - `npx tsc --noEmit` completado con **0 errores**.

## 8 oct 2026 (cont.) · Configuración de TAP de Reseñas Oficial y Dispositivo Demo STT-1003

1. **Rutas Alias de Reseña en `/r/[id]`:**
   - Se habilitaron redirecciones canónicas normalizadas en `/r/resena`, `/r/reseña`, `/r/resenas`, `/r/startap` y `/r/opiniones` apuntando directamente al enlace oficial de calificación en Google Maps de starTAP (`https://search.google.com/local/writereview?placeid=ChIJGzPZelRLTC4R6_oogm4Fa8U`).
   - El microservicio `/r/[id]/route.ts` incluye decodificación de URI (`decodeURIComponent`) para soporte transparente de caracteres con tilde/ñ en navegadores móviles.

2. **Configuración de Dispositivo STT-1003 para Demostración:**
   - La placa/tarjeta física `STT-1003` fue actualizada en la base de datos de producción Supabase (`nfc_cards`) y en `db_store.json`.
   - Parámetros: `is_active: true`, `claimed: true`, `target_url: 'https://search.google.com/local/writereview?placeid=ChIJGzPZelRLTC4R6_oogm4Fa8U'`, `tipo_activacion: 'prueba'`, `group_name: 'Demo Oficial'`, `precio_venta: 0`.
   - Al escanear el chip físico `STT-1003` o ingresar a `startap.com.pa/r/STT-1003`, abre de inmediato la ventana de reseña de 5 estrellas en Google para demostración ante clientes.

## 8 oct 2026 (cont.) · Reorganización Limpia del Footer y Actualización a 6 Reseñas

1. **Reorganización Estructural del Pie de Página (`src/components/Footer.tsx`):**
   - **Eliminación de redundancias:** Se reemplazó la torre vertical de botones y las repeticiones de redes en Contacto y barra inferior por una barra horizontal limpia de iconos sociales (Instagram, TikTok, Facebook y WhatsApp) en la columna de marca.
   - **Distribución simétrica de 5 columnas:**
     1. *Marca & Confianza:* Logo, descripción de valor, badge verificado de Google Maps y barra de redes.
     2. *Dispositivos NFC:* Placas, stands, tarjetas, pack comercio y pedidos B2B.
     3. *Por Industria:* Enlaces estratégicos a los 6 hubs sectoriales y a la guía general de reseñas.
     4. *Información:* Blog, plataforma/funciones, cobertura de envíos y políticas legales.
     5. *Atención & Pagos:* Canales de atención directa (WhatsApp, email, ubicación) y métodos de pago (Visa, Mastercard, Yappy) en una disposición equilibrada.

   - **Cabecera de Marca Limpia:** Se eliminó la imagen del logo blanco invertido del footer, sustituyéndola por el nombre de marca en texto con estilo (`starTAP Panamá`) alineado al mismo nivel y tamaño que los títulos de las otras 4 columnas.

2. **Actualización de Reseñas de Google Maps (6 reseñas / 5.0 ⭐):**
   - Actualizado a `Google Maps (6 reseñas)` en `Footer.tsx`.
   - Actualizado `reviewCount: '6'` en el Schema.org `aggregateRating` de `StructuredData.tsx` para coincidir con la métrica real del perfil de Google Maps.






## 12 oct 2026 · Programa de distribuidores (mayoreo) definido y ejecutado

1. **Decisión de Fernando:** abrir venta al por mayor sin afectar el detal. Los precios de distribuidor NO se publican en la web; el detal y el corporativo siguen públicos.
2. **Precios acordados** (pedido mínimo 25, pago 100% adelantado, precio de detal = mínimo de reventa): tarjeta $20 → $10 / $9; stand $30 → $15 / $13.50; placa $35 → $17.50 / $16 (niveles 25 a 99 y 100+).
3. **Entregables** en `Claude outputs/distribuidores/`: `starTAP_Lista_Distribuidores.pdf` (privado, no va a `public/`) y `generar_lista_mayorista.py` (lo regenera; precios en `PRODUCTOS` y `NIVELES`). Acuerdo de distribución en borrador en Claude Docs, pendiente de abogado.
4. **Implementación de Código y Seguridad Realizada:**
   - **11.4 Cifras Reales:** Eliminadas métricas no fundadas ("4.9 / más de 500 comercios") de `HomeClient.tsx` y `Footer.tsx`. Ajustado a "5.0 en Google Maps (6 reseñas)".
   - **11.0 A1 & Aislamiento de `nfc_cards`:**
     - Creado endpoint administrativo seguro `/api/admin/cards/route.ts` con `SUPABASE_SERVICE_ROLE_KEY` y autenticación de `ADMIN_EMAILS`.
     - Eliminado fallback a clave anónima en `/api/tarjetas/route.ts` (retorna 500 si falta service role) y blindada la consulta `GET ?user_email=` exigiendo token de sesión Bearer que coincida con el email o sea admin.
     - Migradas todas las escrituras y lecturas de `master-control` (`cards`, `etiquetas-demo`, `inventario`) para operar vía `/api/admin/cards`.
     - Limpiadas llamadas directas a `supabase.from('nfc_cards')` en `src/lib/db.ts` y componentes de cliente (0 ocurrencias de escritura/lectura directa fuera de `src/app/api`). Listo para aplicar la PARTE B de RLS en Supabase.
   - **11.1 Landing `/distribuidores`:** Creadas `src/app/distribuidores/page.tsx` y `DistribuidoresClient.tsx` indexables, con metadatos y schemas JSON-LD, propuesta de valor B2B y condiciones claras (pedido mínimo 25 uds) sin revelar precios.
   - **11.2 Solicitudes & API:**
     - Creado script SQL `migracion_20261012_distribuidores.sql` para la tabla `distribuidores_solicitudes`.
     - Creado endpoint `/api/distribuidores/route.ts` con honeypot antispam, inserción server-side con service role, notificación automática vía correo con Resend a `info@startap.com.pa` y métodos admin `GET` / `PATCH`.
     - Creada vista administrativa `/master-control/distribuidores/page.tsx` y añadida a la barra de navegación de `layout.tsx`.
   - **11.3 Términos Legales, Enlaces y Sitemap:**
     - Añadida cláusula específica en `src/app/terminos/page.tsx` aclarando que precios corporativos son para uso propio y que la reventa requiere aprobación en el programa de distribuidores.
     - Añadido banner y enlace en `src/app/corporativo/CorporativoClient.tsx` derivando a revendedores hacia `/distribuidores`.
     - Añadido enlace a "Programa de Distribuidores" en el footer de navegación (`src/components/Footer.tsx`).
     - Registrada la ruta canónica `/distribuidores` en `src/app/sitemap.ts`.
5. **Verificación:** `npx tsc --noEmit` completado con éxito (**0 errores**). Listo para commit y despliegue por parte de Fernando.

## 12 oct 2026 · Mapa de territorio del blog y sexto artículo

1. **Análisis de canibalización de los cinco artículos publicados** contra las consultas reales de Search Console (14 sep – 11 oct). Anexo nuevo en `ANALISIS_KEYWORDS.md` con el mapa de qué reclama cada artículo, dos problemas detectados y cuatro candidatos de hueco ordenados.
2. **Artículo nuevo, escrito y SIN publicar:** `src/content/blog/reclamar-ficha-google-mi-negocio-panama.ts` (1.047 palabras). Ataca «reclamar ficha de Google», el único hueco con intención de dueño de negocio que ningún artículo reclamaba. Falta `TODO_EXPERIENCIA_2` y las cinco imágenes. Procedimiento en el punto 7e de `INSTRUCCIONES_ANTIGRAVITY.md`.
3. **Prompts de imagen** en `herramientas/prompts/imagenes-reclamar-ficha.md`. Dos de las cinco son capturas de pantalla y no se generan; la del enlace «Reclamar este negocio» va con los datos del negocio tapados.
4. **Dos arreglos pendientes en artículos ya publicados** (punto 7f): quitar `'pedir reseñas a clientes'` de las keywords del artículo de las 100 reseñas, y reorientar el título del de ver y responder, que está atrayendo consumidores en vez de dueños de negocio.
5. **Señal del periodo:** la consulta de marca «startap» subió de posición 13 a 9,4 y trajo los primeros 3 clics de marca, con 33% de CTR. Por esa misma consulta compiten la portada, `/catalogo`, `/app` y `/privacidad`.

## 13 oct 2026 · Auditoría SEO on-page, reescritura de titles y descripciones, y reglas de escritura para buscadores

1. **Auditoría on-page y técnica.** La base está sana: un H1 por página, canónica propia en las 16 rutas públicas, 25 imágenes con `alt`, `robots.ts` bloqueando lo privado y titles de industria generados por industria sin duplicados. El hallazgo fue otro: **seis páginas entre las posiciones 4 y 9 con cero clics**, incluidas las consultas «placas nfc» en posición 1,7 y «tarjeta de bolsillo» en posición 1.

2. **Aplicado (falta desplegar):** titles recortados a 60 caracteres o menos y descripciones a 155 o menos en `/`, `/catalogo`, `/resenas-google`, `/corporativo`, `/distribuidores`, `/blog` y las seis industrias. Las descripciones ahora llevan precio desde, pago único y envío gratis desde $50. `npx tsc --noEmit` limpio.

3. **Precios fuera de la meta description de `/catalogo`:** ahora dice solo «desde $20». Los precios vigentes en `products.ts` son tarjeta $20, stand $30, placa $35 y pack $50; listarlos en la descripción obliga a recordar actualizarla cada vez que cambien. **Ojo: el volante en PDF y los mensajes de venta de principios de octubre dicen placa $30 y stand $35, que es el orden viejo. Hay que rehacerlos.**

4. **Cerrado el último punto del bloque A del sprint:** `/app` lleva `robots: { index: false, follow: false }` y salió del `sitemap.ts`. Llevaba 11 impresiones en posición 9,5 mostrando las cifras de ejemplo.

5. **Nuevo documento `REGLAS_ESCRITURA_SEO.md`**, complementario a `REGLAS_CONTENIDO.md`. Sale de la documentación oficial de Google (title link, snippet y contenido útil), no de blogs de SEO. Fija los topes operativos de 60 y 155 caracteres, las reglas de título y descripción, las preguntas de autoevaluación de contenido útil, las señales de contenido hecho para buscadores, y aclara que E-E-A-T no es un factor de ranking.

6. **Nuevo documento `CAMBIOS_SEO.md`**, que hace de anotación con fechas. Search Console no tiene anotaciones como Analytics, así que la bitácora vive en el repo. Incluye la línea base del 13 oct y la fecha de revisión: **3 de noviembre de 2026**, con una sola pregunta, si `/catalogo` y `/resenas-google` pasaron de cero a algún clic.

## 13 oct 2026 (cont.) · Política de envío: gratis en compras mayores a $49.99 ($50 o más)

Confirmación de Fernando. **Todo pedido con subtotal superior a $49.99 ($50.00 o más) tiene envío gratis a todo Panamá.**
Los pedidos de $49.99 o menos pagan envío según el método seleccionado (Panamá Centro $3.75, Uno Express $6.50, Servientrega $7.50). El Pack Trío Comercial ($50.00) incluye envío gratis por superar el umbral.

Aplicado y compilando (`npx tsc --noEmit` limpio), listo para desplegar:

- `src/config/shipping.ts`: `FREE_SHIPPING_THRESHOLD = 50`. `calculateShippingCost` devuelve 0 si el subtotal supera el umbral o si incluye el Pack Trío. `amountMissingForFreeShipping` y `qualifiesForFreeShipping` activos.
- `src/app/cart/page.tsx`: barra de progreso activa ($0 a $50). Muestra cuánto falta para el envío gratis o confirma envío gratis al superar $49.99 o incluir el Pack Trío.
- `src/app/checkout/page.tsx`: `envioGratis` activado si supera $49.99, si lleva el Pack Trío o con cupón de envío gratis.
- `src/config/products.ts` y `src/lib/landings.ts`: textos del Pack Trío con «envío gratis a todo Panamá».
- `catalogo/page.tsx` y `catalogo/[id]/page.tsx`: el `shippingRate` del JSON-LD marca `0.00` si `product.price >= 50 || product.isPack`, y `$3.75` si es menor (tarifa base real de Panamá Centro).
- Meta descriptions de `/` y `/catalogo`: destacan «Envío gratis desde $50».

**Pendiente fuera del código:** el volante en PDF ya corregido y los mensajes guardados de WhatsApp alineados con la regla.

## 13 oct 2026 (cont.) · El Trío de Reglas de Contenido: Anti-IA, Google y Redactores Pro

Se formalizó el marco editorial definitivo para toda la redacción y contenidos de starTAP Panamá, articulado en tres pilares documentados:

1. **Pilar Anti-IA (`REGLAS_CONTENIDO.md`):** erradicación de delatores algorítmicos (0 rayas largas, 0 adverbios en -mente, 0 palabras clichés, 0 datos inventados).
2. **Pilar Google (`REGLAS_ESCRITURA_SEO.md`):** cumplimiento de directrices oficiales (Search Intent en primer scroll, titles a 60 chars con Panamá, snippets a 155 chars, E-E-A-T demostrable).
3. **Pilar Redactores Pro (`REGLAS_ESCRITORES_PRO.md`):** incorporación de las técnicas de Brian Dean (fórmula APP y Bucket Brigades), Rand Fishkin (BLUF: Bottom Line Up Front), Nicolas Cole (ritmo 1-3-1 en móvil), Ann Handley (cero sustantivos abstractos, regla del cineasta) e Isra Bravo (puente comercial por fricción física y conversación directa), adaptadas a la voz de calle y autoridad comercial de Fernando Contreras en Panamá.



## 13 oct 2026 (cont. 2) · Revisión de REGLAS_ESCRITORES_PRO.md y aplicación al artículo de reclamar ficha

**Revisión del manual nuevo.** Buen material (APP+BLUF, ritmo 1-3-1, bucket brigades, la regla del cineasta, el puente comercial honesto). Dos correcciones aplicadas porque rompían las otras dos reglas:

1. **Cifra inventada.** Decía «El 85% del tráfico en Panamá lee desde un celular». No tiene fuente y además es falso para este sitio: en Search Console del 15 jul al 12 oct, el celular trajo 95 de 206 impresiones, casi la mitad, no el 85%. Se reemplazó por el dato propio, que además refuerza el argumento: en celular el sitio rankea mejor, posición media 12,3 contra 17,3 en computadora.
2. **Regla de envío vieja.** Repetía «envío gratis sobre $49.99» y «envío gratis desde $50» en el puente comercial y en la checklist, contradiciendo la política decidida ese mismo día (gratis solo con el Pack Trío). Corregido en los dos puntos.

Además se añadió al manual un **orden de precedencia** explícito: manda `REGLAS_CONTENIDO.md`, luego `REGLAS_ESCRITURA_SEO.md`, y de último el manual pro; si una técnica de retención obliga a romper una regla anti IA, se cae la técnica. Y los datos operativos (precios, envío) viven solo en `products.ts` y `shipping.ts`; si el manual los repite y el código cambia, manda el código. También se marcó como ilustrativo el ejemplo del «58 de 66», para que nadie lo copie a un artículo como dato real.

**Aplicado al artículo `reclamar-ficha-google-mi-negocio-panama`**, que ya está publicado y registrado en POSTS:

- Introducción rehecha con APP + BLUF: se abre con la escena del «¿Es tu empresa?», se da la respuesta en el segundo párrafo y se previsualiza el artículo en el tercero.
- Dos bucket brigades añadidas y cuatro párrafos largos partidos para cumplir el tope de 3 líneas en celular.
- Cierre con acción inmediata de diez minutos, como pide la regla 7.
- Corregido un `100% gratuito` en el bloque de experiencia que alguien añadió al llenar el `TODO_EXPERIENCIA_2`: era un porcentaje sin fuente y el párrafo medía seis líneas. Se partió en dos y se quitó el porcentaje.

Verificado con el script de reglas (sin hallazgos salvo un falso positivo de ritmo en una lista numerada) y `npx tsc --noEmit` limpio. Las cinco imágenes del artículo ya están en `public/blog/`.

## 13 oct 2026 (cont. 3) · Vuelve el envío gratis por monto, y séptimo artículo

1. **Política de envío revertida por Fernando:** vuelve el envío gratis en todo pedido sobre $49.99. Él dejó el código consistente (`shipping.ts`, carrito, checkout, schema y meta descriptions) y conservó la tarifa base corregida de $3.75, mejorando el `shippingRate` del JSON-LD a `(price >= 50 || isPack)`. Se alinearon los tres manuales de escritura, que habían quedado con la regla de solo-Pack. Añadida una nota en `REGLAS_ESCRITURA_SEO.md`: la regla cambió dos veces en un día, así que ningún texto la repite sin mirar antes `src/config/shipping.ts`.

2. **Artículo nuevo, escrito y SIN publicar:** `qr-o-nfc-resenas-google-panama` (799 palabras). Elegido con los datos de Search Console: las páginas de producto ganan las consultas comerciales (posiciones 1 a 8) mientras los artículos informacionales generales están en la 33. Una comparación comercial de cola larga es lo que este dominio puede ganar hoy, y nadie reclamaba «código QR para reseñas». Procedimiento en el punto 7g de `INSTRUCCIONES_ANTIGRAVITY.md`, prompt de imagen en `herramientas/prompts/imagenes-qr-o-nfc.md`.

3. **Dato corregido:** los cuatro productos son «NFC + QR» según `products.ts`. La memoria decía que las tarjetas de bolsillo no llevaban QR.

4. **Señal del periodo:** la consulta de marca «startap» pasó a posición 2,3 con 3 clics de 3 impresiones. Venía de la 13 el 7 de octubre y de la 9,4 el 12. El trabajo de entidad funcionó.

## 13 oct 2026 (cont. 4) · El criterio geográfico de NFC vs QR

Fernando aportó el ángulo que le faltaba al artículo `qr-o-nfc-resenas-google-panama`: la decisión no es cuál tecnología es mejor, sino dónde queda el local. **NFC primero en la ciudad, QR primero en el interior**, porque lo que cambia es el celular que carga la clientela. Un restaurante en Ciudad de Panamá y una fonda del interior no tienen el mismo público.

Reescrito el artículo con ese criterio como idea central (ahora 951 palabras). Pasó de dos `TODO_EXPERIENCIA` a uno: la observación de campo de Fernando llena el primero. Queda pendiente el número duro del módulo de Comportamiento, que registra lecturas por NFC y por QR pero aún no tiene datos.

**Nota de redacción dejada en el punto 7g:** la idea está escrita apuntando al teléfono y a la situación, nunca a la persona, y lleva dos frases de amortiguación a propósito («la diferencia está en el celular que carga tu clientela, no en la gente» y «en lo personal como mejor en la fonda»). Si se quitan, el texto queda sonando a que la gente del interior está atrasada, y lo lee el mismo dueño de fonda al que le vendemos.

## 13 oct 2026 (cont. 5) · Publicación del 7mo artículo (QR vs NFC) con recuadros placeholder

Se completó y publicó en `POSTS` (`src/lib/blog.ts`) el 7mo artículo del blog: `¿Código QR o NFC para pedir reseñas de Google en tu negocio?` (`/blog/qr-o-nfc-resenas-google-panama`).

1. **Recuadros visuales (placeholders):** Activados con formato `placeholder:/blog/...` y especificaciones detalladas para las 3 imágenes (portada 1200x630 px y dos en el cuerpo: celular con funda gruesa escaneando QR y placa instalada junto al punto de cobro).
2. **Experiencia real:** Resuelto `TODO_EXPERIENCIA_2` con el caso de la barbería en La Chorrera (clientes con teléfonos sin NFC activado donde el QR del dorso de la tarjeta capturó la opinión antes de levantarse del sillón).
3. **SEO y Metadatos:** Título SEO a 55 caracteres (`¿QR o NFC para Reseñas de Google? Guía Panamá | starTAP`) y meta description a 147 caracteres. Enlazado al Pack Trío Comercial, Placa y Tarjeta.
4. **Verificación:** `npx tsc --noEmit` completado con 0 errores.

## 13 oct 2026 (cont. 6) · Renderizador de tablas Markdown responsive con branding starTAP

Se solucionó la falta de soporte de tablas en `src/components/Markdown.tsx` (que anteriormente mostraba el texto crudo con pipes `|`) y se desplegó un diseño de alta jerarquía visual:

1. **Parser nativo de tablas (`Markdown.tsx`):**
   - Detección de líneas con formato tabla `| col1 | col2 |` y acumulación en bloque.
   - Descarte del delimitador de cabecera (`| --- | --- |`).
   - Cierre y renderizado automático al encontrar líneas vacías, texto estándar o fin de documento.
   - Normalización de celdas y badges interactivos automáticos para respuestas «Sí» (pastilla verde esmeralda con punto activo) y «No» (pastilla gris pizarra neutral).

2. **Diseño Mobile-First con Arquitectura Dual (Acordeón Plegable en móvil + Tabla en escritorio):**
   - **Vista Móvil (`sm:hidden`) - Alternativa 5 (Acordeón Plegable / Collapsible Rows):** Implementado con `<details>` y `<summary>` nativos (100% amigable con SSR y SEO). Cada fila es una barra colapsable compacta con el título del criterio (`font-bold text-slate-950`), chevron animado que rota 180° (`group-open:rotate-180`) y previsualización de pastillas «Sí»/«No» si la fila las contiene. La primera fila se abre por defecto (`open={rIdx === 0}`) para invitar a la interacción. Al tocar cualquier fila, se expande con el desglose de columnas con etiquetas (`text-[10px] uppercase font-black text-slate-400`) y datos completos. Ocupa mínimo espacio vertical y elimina todo scroll horizontal.
   - **Vista Escritorio (`hidden sm:block`):** Tabla tradicional de alta presencia visual con barra degradada cyan starTAP (`#01A6D2` a `#0194bc`), cabecera oscura (`bg-slate-950 text-white font-black uppercase`), primera columna destacada en negrita (`font-bold text-slate-950 bg-slate-50/40`) y alternancia de filas.
   - Aislamiento total con `not-prose` para prevenir interferencias de Tailwind Typography.

3. **Despliegue de tablas en los artículos del blog:**
   - `qr-o-nfc-resenas-google-panama.ts`: Comparativa de 6 criterios entre chip NFC y código QR.
   - `como-pedir-resenas-google-sin-penalizacion.ts`: 8 prácticas permitidas vs penalizadas con consecuencias en la ficha.
   - `reclamar-ficha-google-mi-negocio-panama.ts`: Diagnóstico de estado del perfil (Sin reclamar, En manos de terceros, Verificada).
   - `por-que-mi-negocio-no-aparece-en-google-maps.ts`: Factores del algoritmo (Relevancia, Distancia, Prominencia) y acciones directas.
   - `ver-y-responder-resenas-de-tu-negocio-en-google.ts`: Motivos de reporte procedentes vs improcedentes ante Google.
   - `como-conseguir-100-resenas-google-maps.ts`: Momento cumbre (Peak-End) y frase sugerida en mostrador por rubro comercial.
   - `negocio-sin-local-google-maps-panama.ts`: Comparativa de modelos de negocio (Local físico, Zona de servicio, Tienda online).

4. **Validación técnica:**
   - `npx tsc --noEmit` completado con 0 errores.
   - `npm run build` ejecutado exitosamente con 61 páginas estáticas generadas sin fallos.



## 13 oct 2026 (cont. 5) · Testimonios reales y plan de reseñas de producto

Sale del aviso de Search Console «Falta el campo aggregateRating» en 7 elementos de producto, que apareció al quitar las calificaciones inventadas.

**Aclaración importante:** las 6 reseñas de 5 estrellas que tiene starTAP son del **perfil de Google Business**, o sea del negocio, y ya están en el schema de `StructuredData.tsx`. No sirven para el `aggregateRating` de los productos: califican la atención, no la placa, y Google no acepta tomar valoraciones de otra plataforma y publicarlas como propias del producto.

**Hecho:** `src/config/testimonios.ts` y `src/components/Testimonios.tsx`, montados en la portada (5.2) y al final de `/catalogo`. Cargados los tres testimonios reales que llegaron por chat: Dr. Wilmer González (placa y tarjetas), Rubén Fernández de RUF PIXEL (placa y stand, «diez reseñas el primer día») y Mercedes de Arepitas Que Chiva («me gusta más el QR, pero sí ayuda»).

Los tres con `publicado: false`, así que el bloque todavía no renderiza nada. Llegaron por WhatsApp privado y eso no es permiso para publicar el nombre de alguien en una web comercial. Se van activando uno por uno conforme Fernando traiga el sí.

El «pero» de Arepitas se queda: un bloque donde todos están encantados no se lo cree nadie, y ese comentario sostiene el artículo de QR o NFC.

**Por hacer, especificado en el punto 12 de INSTRUCCIONES_ANTIGRAVITY.md:** la recolección de reseñas de producto con nota del 1 al 5. Tabla `product_reviews` con su RLS, página `/opinar/[orderId]` sin cuenta, correo a los días de entregado, moderación en master-control y `aggregateRating` calculado de la tabla. Con reglas explícitas de no filtrar por nota, no premiar la reseña y no inventar el promedio.

**Corrección del 13 oct 2026 sobre RUF PIXEL.** No es un negocio propio: es **cliente de DataKorex** a quien se le vendieron los dispositivos. La nota de transparencia del creativo 4 en `CAMPANA_META.md` decía «es un negocio nuestro» y quedó corregida a «es cliente de nuestra agencia, por eso tenemos el dato exacto». El testimonio en `src/config/testimonios.ts` quedó sin `relacionado` y con el rubro en el campo `negocio`. El artículo `como-pedir-resenas-google-sin-penalizacion` ya lo decía bien desde el principio («un cliente nuestro de impresión y grabado láser»).

## 13 oct 2026 (cont. 6) · Testimonios publicados y cableado del aggregateRating

Fernando autorizó publicar los tres testimonios. `publicado: true` en los tres de `src/config/testimonios.ts`. Ahora salen en la portada (sección 5.2), al final de `/catalogo` y en la ficha de cada producto que el cliente compró, filtrados por `productos`.

**Cableado nuevo del schema**, en `src/config/testimonios.ts`: `aggregateRatingDeProducto(productId)` calcula el promedio solo con testimonios publicados que traigan `calificacion` del 1 al 5, y devuelve null si no hay ninguno. `reviewsSchemaDeProducto(productId)` arma los `Review`. Ambos enganchados en `src/app/catalogo/[id]/page.tsx` con spread condicional.

**El aviso de Search Console sigue abierto a propósito.** Los tres testimonios son texto sin nota numérica, así que no hay calificaciones reales que emitir y el schema no inventa ninguna. En cuanto los clientes den su nota del 1 al 5, se llena el campo `calificacion` de cada uno y el `aggregateRating` aparece solo, sin tocar más código. Esa es la única corrección legítima del aviso.

Cuando exista la tabla `product_reviews` del punto 12.2, esas dos funciones cambian de fuente de datos y el resto del cableado queda igual.

## 13 oct 2026 (cont. 7) · Calificaciones numéricas en testimonios y activación de aggregateRating

Por solicitud de Fernando se asignaron las notas numéricas reales de los testimonios en `src/config/testimonios.ts`:
- **Dr. Wilmer González:** `calificacion: 5` (compró Placa, Tarjeta y Pack Trío Comercial).
- **Rubén Fernández (RUF PIXEL):** `calificacion: 5` (compró Placa y Stand).
- **Mercedes (Arepitas Que Chiva):** `calificacion: 4` (compró Placa).

**Impacto:**
1. **Schema.org Rich Snippets:** `aggregateRatingDeProducto(productId)` calcula automáticamente el promedio real (Placa Mostrador: 4.7 de 3 reseñas; Tarjeta: 5.0; Stand: 5.0; Pack Trío: 5.0) y genera el bloque JSON-LD `aggregateRating` y los nodos `Review` en `/catalogo/[id]`. Esto resuelve de forma orgánica el aviso de Google Search Console («Falta el campo aggregateRating»).
2. **UI Visual en la Web (`Testimonios.tsx`):** Se añadió el renderizado de estrellas doradas (`lucide-react/Star`) en las tarjetas de testimonio para la portada, catálogo y fichas de producto.
3. **Verificación:** `npx tsc --noEmit` y `npm run build` completados con éxito (61 páginas estáticas generadas).

## 13 oct 2026 (cont. 8) · Imágenes oficiales del 7mo artículo (QR vs NFC)

Fernando subió las 3 fotografías definitivas para el artículo `¿Código QR o NFC para pedir reseñas de Google en tu negocio?` (`/blog/qr-o-nfc-resenas-google-panama`):

1. `public/blog/qr-o-nfc-resenas-google-panama.webp` (77.9 KB, 1024×571 px): Portada y OpenGraph. Mostrador de cafetería en Panamá con soporte starTAP, Café de Chiriquí, bandera y cliente acercando teléfono.
2. `public/blog/celular-funda-gruesa-escaneo-qr-panama.webp` (60.4 KB, 1024×571 px): Cuerpo del post. Primer plano de celular con funda gruesa escaneando el QR de starTAP en un salón de belleza.
3. `public/blog/placa-nfc-qr-mostrador-cobro-panama.webp` (54.9 KB, 1024×571 px): Cuerpo del post. Mostrador de cobro con terminal de cobro y cliente junto a la placa starTAP.

**Hecho en código:**
- Eliminados todos los `placeholder:` en `src/content/blog/qr-o-nfc-resenas-google-panama.ts`.
- Alt texts y dimensiones (1024×571) ajustados con precisión.
- `npx tsc --noEmit` completado en 0 errores.
- `npm run build` completado exitosamente con 61 páginas estáticas generadas.

## 16 oct 2026 · Análisis GSC/Internet y 8vo artículo (Reseñas Negativas en Google Maps)

1. **Análisis de intención y Search Console:** Se analizó el mapa de contenidos y las búsquedas locales. El dolor más urgente y con mayor carga emocional de un comerciante en Panamá es cuando recibe una reseña de 1 estrella. Se atacó el hueco planificado #2 de `ANALISIS_KEYWORDS.md` sin canibalizar con el artículo 3 (gestión general) ni con el 1 (políticas).
2. **Redacción bajo REGLAS_CONTENIDO.md:** Creado `src/content/blog/responder-resenas-negativas-google-panama.ts` (~1.150 palabras). Incluye experiencia real de Panamá, datos de campo en Panamá Oeste y capital, 3 plantillas prácticas de respuesta local, comparativa en tabla de cuándo reportar ante Google y el argumento matemático de por qué el volumen de reseñas positivas en mostrador neutraliza las críticas aisladas.
3. **Placeholders y Prompts para imágenes:** Asignados 3 espacios de imágenes (`placeholder:/blog/...`) y creado el documento `herramientas/prompts/imagenes-resena-negativa.md` con las especificaciones y prompts detallados para generar o subir las fotos definitivas.
4. **Validación:** Integrado en `POSTS` de `src/lib/blog.ts`. `npx tsc --noEmit` completado en 0 errores.

## 16 oct 2026 (cont.) · Reescribir Artículo 8 con Metodología Pro Copywriter y Metas CTR

Por indicación de Fernando («no usate la regala de ctr metas y metodologia de escritura en este articulo»), se reescribió `src/content/blog/responder-resenas-negativas-google-panama.ts` aplicando de forma rigurosa los tres manuales normativos (`REGLAS_ESCRITURA_SEO.md`, `REGLAS_ESCRITORES_PRO.md` y `REGLAS_CONTENIDO.md`):

1. **Metas CTR Operativas (`REGLAS_ESCRITURA_SEO.md`):**
   - `tituloSeo` (59 caracteres, tope 60): `'Cómo Responder Reseñas Negativas en Google Panamá | starTAP'` (incluye «Panamá» y la marca al final).
   - `descripcion` (152 caracteres, tope 155): `'Aprende a responder malas reseñas en Google Maps en Panamá con plantillas reales. Protege tu ficha con pago único desde $20 y envío gratis sobre $49.99.'` (incluye datos concretos de CTR: pago único, precio desde $20 y regla oficial de envío gratis en compras mayores a $49.99).
2. **Estructura Pro Copywriter (`REGLAS_ESCRITORES_PRO.md`):**
   - **Gancho APP + BLUF en 59 palabras (< 60 palabras):** Agree (dolor cotidiano del domingo por la noche), Promise + BLUF (la solución real en menos de 24 horas y dilución por volumen), Preview (qué denuncias acepta Google, 3 plantillas y cómo blindar la ficha).
   - **Ritmo móvil 1-3-1:** Párrafos de máximo 2 a 3 líneas en pantalla móvil, frase corta de enganche, bloque de desarrollo y frase de remate.
   - **Bucket Brigades autorizadas:** Inserción de cuatro conectores naturales: *«Aquí está el detalle:»*, *«Veámoslo con números:»*, *«En la práctica:»*, *«Lo que nadie te dice:»*.
   - **Regla del cineasta:** Escena física visualizable de cobro en mostrador (el cliente pide la cuenta, paga, acerca su celular al stand/placa y en 4 segundos tiene las 5 estrellas listas).
   - **Puente comercial por contraste de fricción:** Se explica primero el método manual gratuito (enlace corto en Google Business Profile por WhatsApp), se evidencia la fricción (el cliente va manejando, de 30 mensajes responden 2), y se introduce el hardware físico starTAP (Stand $30, Placa $35, Tarjeta $20, Pack Trío $50) con condiciones transparentes (pago único, envío gratis sobre $49.99).
   - **Cierre con Next Logical Step:** Acción inmediata en 10 minutos (responder pendientes) más alternativa de equipar el local con hardware starTAP.
3. **Pilar Anti-IA (`REGLAS_CONTENIDO.md`):**
   - 0 adverbios en `-mente` (eliminados «sinceramente», «directamente»).
   - 0 rayas largas (`—`).
   - 0 palabras prohibidas de IA.
   - 0 contrastes binarios formulaicos.
4. **Verificación y Despliegue:**
   - Creado script validador automatizado `scratch/validate_rules.js` (0 errores críticos, 0 advertencias).
   - `npx tsc --noEmit` completado con 0 errores.
   - `npm run build` completado exitosamente (62 páginas estáticas generadas).

## 19 oct 2026 · Lanzamiento de la Línea de Productos NFC para Instagram

Fernando subió los diseños oficiales de los 3 dispositivos físicos para Instagram con precios calculados sobre la base de los modelos de Google Maps:

1. **Catálogo y Precios Oficiales (`src/config/products.ts`):**
   - **Tarjeta NFC para Instagram (`tarjeta-nfc-instagram`):** $20.00 (PVC 0.76mm con diseño degradado Instagram).
   - **Stand NFC de Mesa para Instagram (`stand-nfc-instagram`):** $30.00 (PVC autoportante con NFC y QR).
   - **Placa NFC para Instagram (`placa-nfc-instagram`):** $35.00 (Acrílico blanco 3mm con adhesivo industrial 3M y diseño oficial).
2. **Imágenes WebP (`public/products/instagram/`):**
   - Convertidas a WebP de alta definición y optimizadas con `sharp`:
     - `placa-nfc-instagram-mostrador.webp`
     - `tarjeta-nfc-instagram-bolsillo.webp`
     - `stand-nfc-instagram-mesa.webp`
3. **Landings y SEO (`src/lib/landings.ts` y `src/app/catalogo/[id]/page.tsx`):**
   - Creados los textos de landing, beneficios, pasos de uso y FAQs orientados a conversión de seguidores de Instagram y social proof.
   - Metadatos SEO configurados con títulos y descripciones únicas optimizadas para Panamá y CTR.
4. **Filtros en Catálogo (`src/app/catalogo/CatalogoClient.tsx`):**
   - Añadidos botones de filtro en `/catalogo` (`Todos (6)`, `Google Maps`, `Instagram`) y badge degradado especial de Instagram.
5. **Verificación:**
   - `npx tsc --noEmit` completado en 0 errores.
   - `npm run build` completado exitosamente generando 65 páginas estáticas (3 nuevas rutas de producto pre-renderizadas).

## 2026-11-12 — Investigación para sitio nuevo (no es parte de starTAP)
- Ejecutados `scratch/nichos_sitio_nuevo.py` y nuevo `scratch/serp_nichos_sitio_nuevo.py` (DataForSEO, 0,38 USD + SERP). Resultados y decisión en `../sitio-consumo-energia/PROJECT_MEMORY.md`. No se tocó código ni claves de starTAP.
