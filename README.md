# Scan2Katalog

Aplicacion PWA con agente IA conversacional para consultoras de venta por catalogo (Esika, Cyzone, Natura). Digitaliza la toma de pedidos desde el catalogo fisico mediante OCR, gestiona carritos y pedidos con logica de negocio POO en Java, e integra automatizacion directa con el portal de Esika.

## Arquitectura

```
┌──────────────────────────────────────────────────┐
│              Frontend PWA (React + Vite)          │
│  Escaner │ Chat IA │ Catalogo │ Clientes │ Pedidos│
└──────────┬───────────────────────┬────────────────┘
           │                       │
           ▼                       ▼
┌──────────────────────┐  ┌─────────────────────────┐
│  Python Flask (:5000)│  │  Java Spring Boot (:8080)│
│  - Agente LangChain  │  │  - CRUD Productos        │
│  - GPT-4o (Azure/GH) │◄─┤  - CRUD Clientes         │
│  - OCR PyTesseract   │  │  - Carritos + Pedidos    │
│  - Seguridad/Rate    │  │  - Reglas de negocio POO │
│  - Proxy a Esika     │  │  - JPA + SQLite          │
└──────────────────────┘  └─────────────────────────┘
```

## Prerrequisitos

| Herramienta | Version requerida | Verificar |
|---|---|---|
| Python | 3.10+ | `python --version` |
| Java (JDK) | 25+ | `java --version` |
| Maven | 3.9+ | `mvn --version` |
| Node.js + npm | 24+ | `node --version` |
| Tesseract OCR | 5.x | `tesseract --version` |

### Instalacion de Tesseract OCR (Windows)

1. Descargar instalador desde [UB-Mannheim/tesseract](https://github.com/UB-Mannheim/tesseract/releases)
2. Instalar y agregar al PATH (ej: `C:\Program Files\Tesseract-OCR\`)
3. Agregar dato de idioma espanol (`spa`) durante la instalacion

## Variables de entorno

Crear archivo `.env` en la raiz con:

```env
GITHUB_TOKEN=tu_github_token        # Token de GitHub Models (obligatorio para el agente IA)
OPENAI_BASE_URL=https://models.inference.ai.azure.com
MODEL_NAME=gpt-4o
JAVA_BACKEND_URL=http://localhost:8080
ESIKA_PASS=tu_password_esika        # Solo necesario para esika_login.py
ESIKA_NOMBRE=TuNombre               # Solo para esika_login.py
```

Ver `.env.example` como referencia.

## Instalacion

### 1. Backend Python

```powershell
cd backend-python
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Dependencias adicionales para Esika login automatico:
```powershell
pip install playwright
python -m playwright install chromium
```

### 2. Backend Java

```powershell
cd backend-java
mvn compile
```

### 3. Frontend

```powershell
cd frontend
npm install
```

## Ejecucion

### Modo produccion (1 terminal)

```powershell
cd backend-python
python app.py
```
Abrir http://localhost:5000 (Flask sirve la API + el frontend React compilado)

### Modo desarrollo (3 terminales)

```powershell
# Terminal 1: Backend Java
cd backend-java
mvn spring-boot:run

# Terminal 2: Backend Python + Agente IA
cd backend-python
python app.py

# Terminal 3: Frontend React (hot reload)
cd frontend
npm run dev
```
Abrir http://localhost:5173

### Script automatico

```powershell
.\iniciar.ps1
```

El script asume las rutas:
- JDK: `%USERPROFILE%\.jdks\openjdk-25.0.2`
- Maven: `%USERPROFILE%\apache-maven-3.9.9`

Ajustar en `iniciar.ps1` si tus rutas son diferentes.

## Integracion con Esika

El proyecto puede automatizar la carga de pedidos al portal `somosbelcorp.com` via API REST.

### Obtener cookies de sesion

**Metodo automatico** (requiere Playwright):
```powershell
cd backend-python
python esika_login.py
```

**Metodo manual**:
1. Iniciar sesion en [somosbelcorp.com](https://www.somosbelcorp.com)
2. F12 > Application > Cookies
3. Copiar `.ASPXAUTH`, `loginWithUrltoken`, `ASP.NET_SessionId`
4. Pegar en `backend-python/esika_config.json`

Ver `backend-python/TUTORIAL_ESIKA.txt` para instrucciones detalladas.

## Estructura del proyecto

```
Proyecto_Scan2Katalog/
├── README.md
├── .env.example
├── .gitignore
├── iniciar.ps1                    # Script para arrancar todo
├── docs/
│   └── arquitectura.md            # Arquitectura, stack, plan y bitacora
│
├── backend-python/
│   ├── app.py                     # Flask: API + sirve React build
│   ├── config.py                  # Config centralizada
│   ├── requirements.txt
│   ├── esika_client.py            # Cliente API portal Esika
│   ├── esika_login.py             # Login automatico (Playwright)
│   ├── esika_config.json          # Cookies de sesion Esika
│   ├── TUTORIAL_ESIKA.txt         # Guia de uso del cliente Esika
│   ├── agent/
│   │   ├── scanbot.py             # Agente LangChain + GPT-4o
│   │   ├── prompts.py             # System prompts
│   │   └── tools/
│   │       ├── catalogo_tools.py  # buscar_producto
│   │       └── portal_tools.py    # ver/agregar/eliminar carrito Esika
│   ├── security/
│   │   └── input_validator.py     # Rate limiting + regex
│   └── templates/
│       └── chat.html              # Chat standalone (legacy)
│
├── backend-java/
│   ├── pom.xml
│   └── src/main/java/com/scan2katalog/
│       ├── model/                 # Entidades POO (herencia, polimorfismo)
│       ├── repository/            # JPA Repositories
│       ├── service/               # Logica de negocio
│       ├── controller/            # REST Controllers
│       ├── dto/                   # Data Transfer Objects
│       └── config/                # CORS + Seed data
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── pages/                 # 7 pantallas (Dashboard, Scanner, etc.)
│       ├── components/layout/     # Sidebar + Layout
│       ├── services/              # API calls
│       └── types/                 # TypeScript interfaces
│
└── .vscode/                       # Configuracion VS Code
```

## APIs

### Python Flask (`:5000`)

| Endpoint | Metodo | Descripcion |
|---|---|---|
| `/api/chat` | POST | Chat con ScanBot (agente IA) |
| `/api/ocr/escanear` | POST | OCR sobre imagen (multipart) |
| `/api/health` | GET | Health check |
| `/api/productos` | GET/GET/:id | Proxy a backend Java |
| `/api/clientes` | GET/POST | Proxy a backend Java |
| `/api/carritos` | GET/POST/DELETE | Proxy a backend Java |
| `/api/pedidos` | GET/POST/PUT | Proxy a backend Java |

### Java Spring Boot (`:8080`)

| Endpoint | Metodo | Descripcion |
|---|---|---|
| `/api/productos` | GET | Listar/buscar productos |
| `/api/productos/{codigo}` | GET | Buscar por codigo |
| `/api/clientes` | GET/POST | Listar/crear clientes |
| `/api/clientes/{id}/carrito` | GET | Ver carrito de cliente |
| `/api/carritos/interno` | GET/POST | Carrito del negocio (sin cliente) |
| `/api/carritos/{id}/items` | POST/DELETE | Gestionar items del carrito |
| `/api/pedidos` | GET/POST | Listar/crear pedidos |
| `/api/pedidos/{id}/estado` | PUT | Cambiar estado de pedido |

## Pantallas del frontend

| Ruta | Pantalla |
|---|---|
| `/` | Dashboard |
| `/catalogo` | Busqueda de productos |
| `/escaner` | Escaneo OCR de catalogo |
| `/chat` | Chat con ScanBot |
| `/carrito` | Carrito activo |
| `/pedidos` | Historial de pedidos |
| `/clientes` | CRUD de clientes |

## Notas

- **Cookies de Esika expiran**: Si el agente no puede agregar productos, renovar cookies con `python esika_login.py` o manualmente via F12.
- **Tesseract OCR**: Si `POST /api/ocr/escanear` devuelve error, verificar que Tesseract este instalado y en el PATH.
- **Build del frontend**: Para produccion, ejecutar `npm run build` en `frontend/`. Flask sirve automaticamente `frontend/dist/`.
- **Token GitHub Models**: Se configura en variable de entorno `GITHUB_TOKEN`. No hardcodear en `config.py`.
- **SQLite**: La base de datos se crea automaticamente al iniciar el backend Java. El archivo `scan2katalog.db` esta en `.gitignore`.
