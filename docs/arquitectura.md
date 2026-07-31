# Scan2Katalog — Documento de Arquitectura y Planificacion

> Version 1.2 | Julio 2026

---

## 1. Vision del Producto

### 1.1 Problema

En la venta directa por catalogo fisico (Esika, Cyzone, Natura), el proceso de compra sigue dependiendo del papel. Los clientes revisan la revista, anotan codigos a mano o por mensajes informales, y la consultora transcribe todo manualmente en la plataforma oficial.

| Problema | Impacto |
|---|---|
| Ineficiencia de tiempo | Horas de transcripcion manual de codigos de 5-6 digitos |
| Error humano | Confusion de digitos (8/0, B/8), cantidades mal anotadas, devoluciones |
| Falta de trazabilidad | Sin sistema centralizado para gestionar pedidos por cliente |

### 1.2 Solucion

Scan2Katalog es una PWA que actua como puente digital entre el catalogo fisico y el carrito de compras:

1. **Digitalizacion inteligente (OCR)**: Escanea una pagina del catalogo, extrae texto estructurado (codigos, nombres, precios).
2. **Mapeo y validacion**: Contrasta lo extraido contra un catalogo vigente para garantizar productos reales.
3. **Gestion de carritos (POO)**: Sistema modular que asigna productos a carritos por cliente, calcula totales y permite edicion antes del envio.
4. **Agente IA conversacional**: Chat con ScanBot que responde preguntas, busca productos, agrega al carrito y automatiza el envio al portal Esika.

### 1.3 Valor de negocio

- Reducir la toma de pedidos de horas a minutos
- Conservar la experiencia tactil del catalogo en papel
- Una consultora puede gestionar hasta el triple de clientes en el mismo tiempo

### 1.4 Usuario objetivo

Consultora Esika que recibe pedidos por WhatsApp, transcribe codigos manualmente en `somosbelcorp.com`, y ademas gestiona productos para su negocio propio (panaderia) con pedidos internos sin cliente asociado.

---

## 2. Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND PWA (React)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Pantalla de  │  │   Chat con   │  │ Gestion de        │  │
│  │ Escaneo OCR  │  │   Agente IA  │  │ Clientes/Carritos │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬──────────┘  │
│         │                 │                    │             │
│         └────────────┬────┘                    │             │
│                      │    REST API              │             │
└──────────────────────┼─────────────────────────┼─────────────┘
                       │                         │
          ┌────────────▼───────────┐  ┌──────────▼────────────┐
          │  PYTHON FLASK (5000)   │  │  JAVA SPRING BOOT     │
          │  Microservicio IA+OCR  │  │  (8080)               │
          │                        │  │                        │
          │  - Agente LangChain    │  │  - CRUD Productos      │
          │  - GPT-4o (Azure/GH)   │◄─┤  - CRUD Clientes       │
          │  - PyTesseract+OpenCV  │  │  - CRUD Carritos       │
          │  - Herramientas (tools)│  │  - CRUD Pedidos        │
          │  - Rate limiting       │  │  - Reglas de negocio   │
          │  - Filtros seguridad   │  │  - JPA + SQLite        │
          └────────────────────────┘  └────────────────────────┘
```

### 2.1 Justificacion de la division Python / Java

| Razon | Detalle |
|---|---|
| Python para IA/OCR | LangChain, PyTesseract, NumPy y OpenAI SDK son nativos de Python |
| Java para negocio | POO con herencia y polimorfismo es natural en Java. Spring Boot + JPA dan transacciones y madurez empresarial |
| Separacion de responsabilidades | El agente no toca la logica de negocio directamente; llama APIs REST del backend Java |
| Escalabilidad independiente | Se puede escalar el OCR sin tocar el backend, y viceversa |

### 2.2 Comunicacion entre servicios

```
Frontend (React) ──REST──> Python Flask (:5000) ──REST──> Java Spring Boot (:8080)
```

- Frontend -> Flask: Chat, escaneo OCR
- Flask -> Spring Boot: CRUD de entidades via proxy
- Frontend -> Spring Boot: Opcional directo para consultas rapidas

---

## 3. Stack Tecnologico

### 3.1 Microservicio Python — Agente IA + OCR

| Capa | Tecnologia |
|---|---|
| LLM | GPT-4o via GitHub Models (Azure) |
| Framework agente | LangChain (`langchain-core`, `langchain-openai`) |
| Function calling | `ChatOpenAI.bind_tools()` + `BaseTool` + Pydantic v2 |
| Servidor web | Flask 3.0 + Jinja2 |
| OCR | PyTesseract + OpenCV + NumPy |
| Cliente HTTP | `httpx` |
| Seguridad | SentenceTransformers (`all-MiniLM-L6-v2`), regex, rate limiting |
| Voz (pendiente) | `edge-tts` |

**¿Como funciona LangChain con el agente?**

- **Prompt del sistema**: `ChatPromptTemplate` que combina rol, contexto y mensajes del usuario
- **Historial conversacional**: Memoria por sesion (hasta 10 intercambios), reenviado al LLM en cada turno
- **Herramientas**: Cada tool hereda de `BaseTool` y define `args_schema` con Pydantic. Se vinculan al LLM con `bind_tools()`, traduciendose automaticamente al formato de function calling de OpenAI
- **Dos patrones de ejecucion**: (1) Modo chat: el modelo decide autonomamente que tool usar; (2) Pipeline deterministico: el backend invoca tools secuencialmente por codigo

### 3.2 Backend Java — Negocio POO

| Capa | Tecnologia |
|---|---|
| Framework | Spring Boot 3.4 |
| Persistencia | Spring Data JPA + Hibernate |
| Base de datos | SQLite (dev) -> PostgreSQL (prod) |
| API | REST (Spring Web) |
| Validacion | Bean Validation (Jakarta) |
| Testing | JUnit 5 + Mockito |

¿Por que SQLite inicialmente? Cero configuracion, portatil (un archivo), y JPA abstrae el dialecto para migrar a PostgreSQL cuando sea necesario.

### 3.3 Frontend PWA

| Capa | Tecnologia |
|---|---|
| Framework | React 19 + TypeScript + Vite 8 |
| UI | Tailwind CSS 4 (tema esika: `#7D4DBE`) |
| Router | React Router v7 |
| PWA | Vite PWA plugin (Workbox, instalable en movil) |
| HTTP | `fetch` nativo |

---

## 4. Agente IA — ScanBot

### 4.1 Personalidad y rol

```
Eres ScanBot, el asistente virtual de una consultora Esika.
Tu funcion es ayudar a gestionar pedidos de catalogo de forma
eficiente. Hablas en espanol, eres conciso, y siempre confirmas
antes de ejecutar acciones que modifiquen datos.

La consultora tiene dos tipos de pedidos:
- Pedidos de clientas: asociados a una clienta registrada.
- Pedidos internos: productos para el negocio (panaderia) que
  no van asociados a ninguna clienta.
```

### 4.2 Herramientas del agente

| Herramienta | Descripcion | Endpoint Java |
|---|---|---|
| `buscar_producto` | Busca en catalogo por nombre, codigo o categoria | `GET /api/productos?q=` |
| `ver_carrito` | Muestra el carrito de una clienta | `GET /api/clientes/{id}/carrito` |
| `ver_carrito_interno` | Muestra el carrito del negocio | `GET /api/carritos/interno` |
| `agregar_al_carrito` | Agrega producto al carrito de clienta | `POST /api/clientes/{id}/carrito/items` |
| `agregar_al_carrito_interno` | Agrega producto al carrito del negocio | `POST /api/carritos/interno/items` |
| `eliminar_del_carrito` | Quita producto del carrito | `DELETE /api/carritos/{id}/items/{id}` |
| `calcular_total` | Calcula total del carrito con descuentos | `GET /api/carritos/{id}/total` |
| `crear_pedido` | Convierte carrito en pedido final | `POST /api/pedidos` |
| `procesar_escaneo` | Recibe imagen base64, ejecuta OCR | Interno (Python) |
| `generar_reporte` | Reporte de ventas/rendimiento | `GET /api/reportes?tipo=` |
| `enviar_a_portal_esika` | Envia carrito completo al portal Esika | `esika_client.py` |

### 4.3 Flujo conversacional tipico

```
Consultora: "Muestrame el catalogo de fragancias"
    -> agente busca productos por categoria
    -> devuelve lista desde backend Java

Consultora: "Agrega el codigo 44821 al carrito de Maria"
    -> agente agrega al carrito de Maria
    -> backend Java valida y confirma

Consultora: [envia foto del catalogo]
    -> agente detecta imagen, ejecuta OCR
    -> muestra lista de productos encontrados

Consultora: "Agrega todo al pedido del negocio"
    -> agente agrega al carrito interno (cliente_id = NULL)
    -> confirma total
```

### 4.4 Seguridad

| Capa | Implementacion |
|---|---|
| Rate limiting | 30 peticiones/min por sesion |
| Validacion de entrada | 14 patrones regex contra inyeccion de prompts, deteccion de PII, limite 2000 chars |
| Filtro etico | Multilenguaje (es, en, fr, pt, de, it) |
| Embeddings semanticos | `all-MiniLM-L6-v2` con umbral de similitud coseno 0.68 |
| Sanitizacion de salida | Redaccion de PII en respuestas del LLM |

---

## 5. Pipeline de OCR

```
[Foto del catalogo]
        |
        v
[1. Preprocesamiento - OpenCV/NumPy]
   - Escala de grises, binarizacion adaptativa
   - Reduccion de ruido (filtro mediano)
   - Correccion de perspectiva
        |
        v
[2. Deteccion de regiones - OpenCV]
   - Deteccion de contornos
   - Segmentacion por bloques de producto
        |
        v
[3. OCR por bloque - PyTesseract]
   - Idioma: espanol ('spa')
   - Modo de segmentacion 6 (bloque uniforme)
        |
        v
[4. Post-procesamiento]
   - Regex para codigos (4-6 digitos)
   - Regex para precios ($X.XXX / $XX.XXX)
   - Separacion nombre vs codigo
        |
        v
[5. Validacion contra catalogo (backend Java)]
   - Coincidencia exacta o fuzzy matching
        |
        v
[6. Resultado estructurado -> Frontend / Agente]
```

---

## 6. Modelo de Negocio POO (Java)

### 6.1 Diagrama de clases

```
                    ┌─────────────────┐
                    │    Producto     │  (abstract)
                    │─────────────────│
                    │ - codigo        │
                    │ - nombre        │
                    │ - precioBase    │
                    │ - categoria     │
                    │─────────────────│
                    │ + calcularPrecioFinal(): double │ (abstract)
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
    ┌─────────▼──────┐ ┌────▼─────────┐
    │ProductoEstandar│ │ProductoPromocional│
    │────────────────│ │───────────────────│
    │ precioBase     │ │ - descuento: double│
    │────────────────│ │───────────────────│
    │+ calcularPrecio│ │+ calcularPrecio    │
    │  Final()       │ │  Final()           │
    └────────────────┘ └───────────────────┘

┌──────────────┐     ┌─────────────────────────┐
│   Cliente    │     │        Carrito          │
│──────────────│     │─────────────────────────│
│ - id         │     │ - cliente: Cliente (0..1)│
│ - nombre     │     │ - tipo: CLIENTE/INTERNO │
│ - telefono   │     │ - items: List<ItemCarrito>│
│ - email      │     │─────────────────────────│
└──────┬───────┘     │ + agregarItem()         │
       │             │ + eliminarItem()        │
       │ 0..1 ──*    │ + calcularTotal()       │
       │             └───────────┬─────────────┘
       │                         │
┌──────▼───────┐                 │ *
│    Pedido    │     ┌───────────▼──────────┐
│──────────────│     │     ItemCarrito      │
│ - cliente    │     │ - producto           │
│ - tipo       │     │ - cantidad           │
│ - total      │     │ + getSubtotal()      │
│ - estado     │     └──────────────────────┘
│ + finalizar()│
└──────────────┘
```

### 6.2 Principios POO aplicados

| Principio | Implementacion |
|---|---|
| Encapsulamiento | Atributos privados, getters/setters. Logica de precio dentro de cada subclase |
| Herencia | `Producto` abstracta con `calcularPrecioFinal()` abstracto. `ProductoEstandar` y `ProductoPromocional` lo implementan distinto |
| Polimorfismo | `Carrito.calcularTotal()` itera sobre `List<Producto>`, resolviendo `calcularPrecioFinal()` en runtime segun el tipo real |
| Abstraccion | `Producto` oculta como se calcula el precio. El `Carrito` no necesita saber el tipo concreto |

### 6.3 Modelo de datos (SQLite)

```sql
CREATE TABLE productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo VARCHAR(10) NOT NULL UNIQUE,
    nombre VARCHAR(200) NOT NULL,
    precio_base DECIMAL(10,2) NOT NULL,
    categoria VARCHAR(50),
    tipo_producto VARCHAR(20) NOT NULL,  -- ESTANDAR | PROMOCIONAL
    descuento DECIMAL(5,4) DEFAULT 0,
    pagina_catalogo INTEGER,
    activo BOOLEAN DEFAULT 1
);

CREATE TABLE clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100),
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE carritos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER,                        -- NULL = carrito interno
    tipo VARCHAR(10) NOT NULL DEFAULT 'CLIENTE',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT 1,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE items_carrito (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    carrito_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (carrito_id) REFERENCES carritos(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

CREATE TABLE pedidos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER,                        -- NULL = pedido interno
    tipo VARCHAR(10) NOT NULL DEFAULT 'CLIENTE',
    total DECIMAL(10,2) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE items_pedido (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pedido_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);
```

### 6.4 Endpoints REST (Java)

| Metodo | Ruta | Descripcion |
|---|---|---|
| `GET` | `/api/productos` | Listar productos (?categoria=, ?q=) |
| `GET` | `/api/productos/{codigo}` | Buscar por codigo |
| `POST` | `/api/productos` | Crear producto |
| `GET` | `/api/clientes` | Listar clientes |
| `POST` | `/api/clientes` | Crear cliente |
| `GET` | `/api/clientes/{id}/carrito` | Ver carrito activo del cliente |
| `POST` | `/api/clientes/{id}/carrito/items` | Agregar item al carrito |
| `GET` | `/api/carritos/interno` | Ver carrito interno |
| `POST` | `/api/carritos/interno/items` | Agregar item al carrito interno |
| `DELETE` | `/api/carritos/{id}/items/{itemId}` | Eliminar item |
| `GET` | `/api/carritos/{id}/total` | Calcular total |
| `POST` | `/api/pedidos` | Crear pedido desde carrito |
| `GET` | `/api/pedidos` | Listar pedidos (?estado=, ?clienteId=) |
| `PUT` | `/api/pedidos/{id}/estado` | Cambiar estado |
| `GET` | `/api/reportes/ventas` | Reporte de ventas |

---

## 7. Integracion con Portal Esika

### 7.1 Ingenieria inversa (2026-06-20)

Se capturo trafico HAR de `somosbelcorp.com` durante una sesion de pedido real. El portal es una aplicacion ASP.NET que expone endpoints REST JSON internos — no requiere Selenium ni scraping HTML.

### 7.2 Endpoints del portal

| Endpoint | Metodo | Funcion |
|---|---|---|
| `/Buscador/ObtenerProductosElastic` | POST | Busca producto por codigo CUV |
| `/PedidoRegistro/PedidoAgregarProductoTransaction` | POST | Agrega producto al carrito |
| `/PedidoRegistro/DeleteTransaction` | POST | Elimina producto del carrito |
| `/PedidoListado/CargarDetallePedido` | POST | Obtiene carrito actual |

### 7.3 Autenticacion

Cookies de sesion HttpOnly requeridas:
- `.ASPXAUTH` — autenticacion ASP.NET
- `loginWithUrltoken` — JWT con codigo y nombre de consultora
- `ASP.NET_SessionId` — sesion del servidor

Las cookies expiran periodicamente. Se obtienen via `esika_login.py` (Playwright) o manualmente desde F12 > Application > Cookies del navegador.

### 7.4 Flujo de automatizacion

```
Lista de codigos (desde OCR o manual)
        |
        v
Para cada codigo:
  1. POST /Buscador/ObtenerProductosElastic -> validar existencia, obtener precio
  2. POST /PedidoRegistro/PedidoAgregarProductoTransaction -> agregar al carrito
        |
        v
Pedido completo en el portal Esika
```

Los scripts `esika_client.py` y `esika_login.py` implementan este flujo. El agente ScanBot los invoca via la tool `enviar_a_portal_esika`.

### 7.5 Archivos relacionados

| Archivo | Funcion |
|---|---|
| `backend-python/esika_client.py` | Cliente HTTP con funciones `buscar_producto()`, `agregar_al_carrito()`, `eliminar_del_carrito()`, `obtener_carrito()` |
| `backend-python/esika_login.py` | Login automatico con Playwright, guarda cookies frescas en `esika_config.json` |
| `backend-python/esika_config.json` | Cookies de sesion y campania_id |
| `backend-python/TUTORIAL_ESIKA.txt` | Guia paso a paso para obtener cookies y usar el cliente |

---

## 8. Plan de Desarrollo por Fases

### Fase 1 — Cimentacion (Semana 1-2) — COMPLETADA

- Proyecto Spring Boot con dependencias (Web, JPA, SQLite, Validation)
- Entidades JPA con herencia (Producto -> Estandar/Promocional)
- Cliente, Carrito, ItemCarrito, Pedido, ItemPedido, TipoCarrito (CLIENTE/INTERNO)
- Endpoints CRUD REST para Producto y Cliente
- Seed data: 25 productos catalogo Esika + 2 clientes de prueba
- Proyecto Flask base con estructura de carpetas
- LangChain + GPT-4o via GitHub Models configurado

### Fase 2 — OCR (Semana 3-4) — PARCIAL

- Preprocesamiento OpenCV + NumPy (escala de grises, binarizacion, reduccion ruido)
- Integracion PyTesseract con config espanol
- Post-procesamiento con regex para codigos, precios, nombres
- Endpoint `POST /api/ocr/escanear`: recibe imagen, devuelve texto estructurado
- **Pendiente**: pruebas con imagenes reales de catalogos

### Fase 3 — Backend Negocio Completo (Semana 5-6) — COMPLETADA

- Endpoints CRUD para Carrito (cliente + interno)
- Endpoint `calcularTotal()` con polimorfismo
- Endpoints Pedido: crear desde carrito, listar, cambiar estado
- Proxy de Flask a Java (todas las rutas de negocio)
- Validaciones de negocio

### Fase 4 — Agente IA (Semana 7-9) — COMPLETADA

- Tools de LangChain: `buscar_producto`, `ver_carrito`, `agregar_al_carrito`, `eliminar_del_carrito`, `calcular_total`, `crear_pedido`
- Tool `procesar_escaneo` (invoca pipeline OCR internamente)
- Tool `enviar_a_portal_esika` (invoca cliente Esika)
- Memoria conversacional (historial por sesion, limite 10 intercambios)
- Prompt del sistema (rol, personalidad, instrucciones)
- Endpoint `POST /api/chat`
- Capa de seguridad (rate limit, regex, filtro etico, embeddings)

### Fase 5 — Frontend PWA (Semana 10-13) — AVANZADO

- React + TypeScript + Vite + Tailwind CSS
- 7 pantallas: Dashboard, Catalogo, Escaner, Chat, Carrito, Pedidos, Clientes
- PWA con service worker (instalable en movil)
- **Pendiente**: pantalla de Pedidos completa, integracion flujo end-to-end

### Fase 6 — Integracion y Pulido (Semana 14-15) — PENDIENTE

- Flujo completo: escanear -> confirmar -> carrito -> pedido
- Flujo completo: chat con agente -> agente modifica carrito -> pedido
- Manejo de errores cross-service

### Fase 7 — Extras (Semana 16+) — PENDIENTE

- Notificaciones WhatsApp/Email a clientas
- Sintesis de voz (edge-tts)
- Exportacion de pedidos a CSV/PDF
- Dashboard con metricas de ventas
- Autenticacion de consultora (login)

---

## 9. Bitacora de Desarrollo

### Sesion fundacional — 2026-06-20

**Ingenieria inversa del portal Esika**: Se identificaron 4 endpoints REST internos de `somosbelcorp.com`. Se desarrollo `esika_client.py` y se documento el proceso en `TUTORIAL_ESIKA.txt`.

**Backend Java**: Spring Boot + SQLite funcional. Modelo POO con herencia (`ProductoEstandar`, `ProductoPromocional`), JPA, seed data con 25 productos reales.

**Backend Python**: Flask + LangChain con agente ScanBot. 5 tools registradas (`buscar_producto`, `ver_carrito`, `agregar_al_carrito`, `eliminar_del_carrito`, `enviar_a_portal_esika`). Capa de seguridad con rate limiting, validacion regex, filtro etico. Endpoint OCR funcional.

**Frontend React**: 7 pantallas base con Tailwind CSS (tema esika `#7D4DBE`), PWA configurada, React Router v7.

**Instalaciones realizadas**:
- JDK 25.0.2 (`%USERPROFILE%\.jdks\openjdk-25.0.2`)
- Maven 3.9.9 (`%USERPROFILE%\apache-maven-3.9.9`)
- Node.js v24.15.0
- PyTesseract + OpenCV (pip)
- Tesseract OCR binary: **pendiente instalar** (UB-Mannheim)

**Pendientes al cierre de la sesion**:
- Instalar Tesseract OCR binary en Windows
- Completar pantalla de Pedidos en frontend
- Boton "Enviar a Esika" en UI del carrito
- Pruebas con imagenes reales de catalogos

---

## 10. Riesgos y Decisiones

| Riesgo | Mitigacion |
|---|---|
| OCR impreciso con catalogos de baja calidad | Preprocesamiento agresivo. Fallback: ingreso manual de codigo |
| GPT-4o deja de ser gratuito en GitHub Models | Stack abstraido con LangChain. Migrar de proveedor = 3 lineas de config |
| SQLite se queda corto en produccion | JPA abstrae el dialecto. Migrar a PostgreSQL es cambiar `application.properties` |
| Cookies de Esika expiran | Renovar con `esika_login.py` o manualmente via F12 |
| Complejidad de dos backends | Son independientes. Se desarrollan y testean por separado |

### Decisiones de arquitectura

- **Dos backends y no uno solo**: Python es nativo para IA/OCR/LLMs. Java es natural para POO empresarial con JPA. Separarlos permite escalar y fallar independientemente.
- **SQLite inicial**: Cero configuracion, portable, migrable a PostgreSQL cuando escale.
- **PWA y no app nativa**: Un solo codigo web+movil, no requiere tienda de apps, acceso a camara via `getUserMedia()`.
