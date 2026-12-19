# Mi Cantón Market

Marketplace web que reúne la oferta de los emprendedores de un cantón y la acerca a los compradores de la zona. Proyecto del curso **16-0587 Desarrollo de Aplicaciones y Servicios Web** (ULACIT), construido con **React** y **Firebase**.

![Inicio](docs/capturas/inicio.jpg)

## Funcionalidades

| Requerimiento | Implementación |
| --- | --- |
| RF-01, RF-02 | Registro e inicio de sesión con correo o Google, cierre de sesión y recuperación de contraseña |
| RF-03 | Registro del emprendimiento con ubicación, contacto y logotipo; queda pendiente de aprobación |
| RF-04 | Crear, editar, ocultar y eliminar productos con imagen, precio, existencias y categoría |
| RF-05 | Catálogo público con búsqueda (sin importar tildes) y filtros por categoría, cantón y precio |
| RF-06, RF-07 | Carrito persistente; al confirmar se crea un pedido por emprendimiento y se descuentan existencias |
| RF-08 | El emprendedor confirma, entrega o cancela pedidos (al cancelar se reponen existencias) |
| RF-09 | Historial de pedidos del comprador con barra de avance |
| RF-10 | Reseñas de 1 a 5 estrellas, solo para productos de pedidos entregados y una vez por producto |
| RF-11 | Resumen de ventas por periodo y productos más vendidos |
| RF-12 | Panel de administración: aprobar emprendimientos, suspender cuentas, retirar reseñas y publicaciones |
| RF-13 | Gestión de categorías y ubicaciones |

La interfaz es adaptable a teléfono, tableta y escritorio (RNF-04).

## Cómo correrlo en Windows o Mac

### 1. Requisito: Node.js

Instale **Node.js 18 o superior** (versión LTS) desde <https://nodejs.org>. Para comprobarlo, abra una terminal y escriba `node -v`.

### 2. Descargar el proyecto

Con Git:

```bash
git clone https://github.com/iZen308/mi-canton-market.git
cd mi-canton-market
```

O sin Git: en GitHub, botón **Code > Download ZIP**, y descomprima la carpeta.

### 3. Iniciar

**Windows:** doble clic en `iniciar-windows.bat`.

**Mac:** doble clic en `iniciar-mac.command`. Si macOS dice que no puede abrirlo porque proviene de internet, haga clic derecho sobre el archivo, elija **Abrir** y confirme. También puede ejecutarlo desde la Terminal:

```bash
bash iniciar-mac.command
```

**Cualquier sistema, desde la terminal:**

```bash
npm install
npm run dev
```

La aplicación se abre en <http://localhost:5173>. La primera vez instala las dependencias, lo que tarda uno o dos minutos.

## Modo demo y modo Firebase

La aplicación funciona de dos maneras, sin cambiar el código:

- **Modo demo (predeterminado):** si no existe un archivo `.env`, la aplicación usa datos de ejemplo guardados en el navegador. Es ideal para revisar el proyecto sin configurar nada. Cuentas de prueba, todas con la contraseña `demo1234`:

  | Rol | Correo |
  | --- | --- |
  | Comprador | `comprador@demo.cr` |
  | Emprendedora (Dulce Barva) | `emprendedor@demo.cr` |
  | Administradora | `admin@demo.cr` |

  En la página **Acerca de** hay botones para entrar con cada cuenta y para restablecer los datos de ejemplo.

- **Modo Firebase:** al completar el archivo `.env`, la aplicación usa Firebase Authentication, Cloud Firestore y Cloud Storage reales.

### Configurar Firebase

1. Cree un proyecto en <https://console.firebase.google.com>.
2. Active **Authentication** con los proveedores *Correo electrónico/contraseña* y *Google*.
3. Cree una base de datos **Cloud Firestore** y active **Storage**.
4. En *Configuración del proyecto > Tus apps*, registre una app web y copie su configuración.
5. Copie `.env.example` como `.env` y pegue los valores:

   ```bash
   # Windows
   copy .env.example .env
   # Mac
   cp .env.example .env
   ```

6. Publique las reglas de seguridad y los índices (requiere `npm install -g firebase-tools` y `firebase login`):

   ```bash
   firebase use --add          # elija su proyecto
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```

7. Inicie la aplicación, cree su cuenta y, en la consola de Firestore, cambie el campo `rol` de su documento en la colección `usuarios` a `administrador`.
8. Entre a **Administración > Categorías y ubicaciones** y pulse **Cargar datos de ejemplo**. Se crean las categorías, las ubicaciones, los emprendimientos y los productos del modo demo; si alguna escritura es rechazada, el mensaje indica cuál documento falló.

### Publicar en Firebase Hosting

```bash
npm run deploy
```

Compila la aplicación y la publica con HTTPS en `https://<su-proyecto>.web.app`.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en <http://localhost:5173> |
| `npm start` | Igual que `dev`, pero abre el navegador |
| `npm test` | Pruebas unitarias de las reglas de negocio (Vitest) |
| `npm run build` | Compila la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión compilada en <http://localhost:4173> |
| `npm run deploy` | Compila y publica en Firebase Hosting |

Cada cambio en GitHub se compila y se prueba automáticamente en Windows, macOS y Linux con GitHub Actions (`.github/workflows/ci.yml`).

## Arquitectura

```
src/
├── components/      Componentes reutilizables (Layout, tarjetas, estrellas, selector de imagen)
├── context/         Sesión del usuario y carrito
├── lib/             Configuración, constantes y formato de moneda y fechas
├── pages/           Una pantalla por ruta (catálogo, carrito, paneles, administración)
└── services/
    ├── api.js           Punto único de acceso a datos
    ├── firebaseApi.js   Implementación con Firebase (Auth, Firestore, Storage)
    ├── demoApi.js       Implementación con localStorage para el modo demo
    ├── logic.js         Reglas de negocio compartidas (filtros, pedidos, reseñas, ventas)
    └── seed.js          Datos de ejemplo
firestore.rules       Control de acceso por rol (RNF-01)
storage.rules         Imágenes de hasta 5 MB en la carpeta de cada usuario
```

Los componentes de React nunca llaman a Firebase directamente: todo pasa por la **capa de servicios** (`src/services/api.js`), tal como se definió en la arquitectura del segundo avance. Así, el modo demo y el modo Firebase comparten la misma interfaz y las mismas reglas de negocio.

### Modelo de datos en Firestore

| Colección | Contenido |
| --- | --- |
| `usuarios/{uid}` | Perfil, rol (`comprador`, `emprendedor`, `administrador`) y estado |
| `ubicaciones` | Provincia, cantón y distrito |
| `categorias` | Nombre y descripción |
| `emprendimientos` | Datos del negocio, dueño, ubicación y estado de aprobación |
| `productos` | Precio, existencias, imagen, calificación promedio |
| `pedidos` y `pedidos/{id}/detalles` | Encabezado del pedido y una línea por producto con el precio vigente |
| `resenas` | Calificación y comentario; id `uid_producto` para garantizar una por usuario |

## Capturas

| Catálogo | Carrito |
| --- | --- |
| ![Catálogo](docs/capturas/catalogo.jpg) | ![Carrito](docs/capturas/carrito.jpg) |
| **Panel del emprendedor** | **Ventas** |
| ![Panel](docs/capturas/panel-emprendedor.jpg) | ![Ventas](docs/capturas/ventas.jpg) |
| **Administración** | **Teléfono** |
| ![Administración](docs/capturas/administracion.jpg) | ![Teléfono](docs/capturas/movil.jpg) |

## Equipo

- Edgar Ricardo Saenz Salazar
- [Integrante 2]
- [Integrante 3]
- [Integrante 4]
- [Integrante 5]

Profesor: Warner Carrillo Ramírez · ULACIT
