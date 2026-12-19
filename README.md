# Mi Cantón Market

Marketplace web que reúne la oferta de los emprendedores de un cantón y la acerca a los compradores de la zona. Proyecto del curso **16-0587 Desarrollo de Aplicaciones y Servicios Web** (ULACIT), construido con la misma base del **lab-05 (product-crud)**: React 19, Vite, React Router, Firebase (Authentication y Cloud Firestore), Bootstrap 5 con el tema Bootswatch Spacelab y SweetAlert2, administrado con **pnpm**.

![Inicio](docs/capturas/inicio.jpg)

## Cómo correrlo en Windows o Mac

### 1. Requisito: Node.js

Instale **Node.js 20.19 o superior** (versión LTS, se recomienda la 22) desde <https://nodejs.org>. Para comprobarlo, abra una terminal y escriba `node -v`. No hace falta instalar pnpm aparte: los scripts lo ejecutan con `npx`.

### 2. Descargar el proyecto

```bash
git clone https://github.com/iZen308/mi-canton-market.git
cd mi-canton-market
```

También puede usar **Code > Download ZIP** en GitHub y descomprimirlo.

### 3. Iniciar

- **Windows:** doble clic en `iniciar-windows.bat`.
- **Mac:** doble clic en `iniciar-mac.command` (la primera vez, clic derecho > Abrir para autorizarlo).
- **Desde la terminal (cualquier sistema):**

```bash
npx --yes pnpm@10.34.10 install
npx --yes pnpm@10.34.10 dev
```

La aplicación queda en <http://localhost:5173>. Si ya tiene pnpm instalado (`corepack enable` o `npm i -g pnpm`), basta con `pnpm install` y `pnpm dev`, igual que en el lab-05.

> Si la carpeta `node_modules` se creó antes con npm, bórrela y vuelva a instalar con pnpm.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo en el puerto 5173 |
| `pnpm start` | Igual que `dev`, y abre el navegador |
| `pnpm lint` | Revisión con ESLint (configuración del lab-05) |
| `pnpm test` | 30 pruebas automatizadas con Vitest |
| `pnpm build` | Compila la versión de producción en `dist/` |
| `pnpm preview` | Sirve la compilación de `dist/` |
| `pnpm deploy` | Compila y publica en Firebase Hosting |

## Modo demo y modo Firebase

Sin archivo `.env` la aplicación arranca en **modo demo**: guarda los datos en el navegador (localStorage) con una réplica de las funciones de Firestore que se usan, así que funciona sin conexión y sin cuenta de Firebase. Sirve de respaldo para la exposición. En la página **Acerca de** se puede entrar con un clic como cualquier usuario de prueba o reiniciar los datos.

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@demo.cr | demo1234 |
| Emprendedora (Dulce Barva) | emprendedor@demo.cr | demo1234 |
| Comprador | comprador@demo.cr | demo1234 |
| Compradora con solicitud de venta pendiente | daniela@demo.cr | demo1234 |

Tarjetas de prueba del pago simulado: `4242 4242 4242 4242` se aprueba y `4000 0000 0000 0002` se rechaza (cualquier vencimiento futuro y CVV de 3 dígitos). Nunca se guarda el número completo ni el CVV, solo la marca y los últimos cuatro dígitos.

### Configurar Firebase (proyecto nuevo)

1. En <https://console.firebase.google.com> cree un proyecto nuevo y agregue una **app web**.
2. En **Authentication > Método de acceso** habilite **Correo electrónico/contraseña** y, si desea, **Google**.
3. En **Firestore Database** cree la base de datos en modo producción.
4. Copie `.env.example` como `.env` y complete los valores de la app web. El archivo `.env` nunca se sube a GitHub.
5. Publique reglas e índices:

```bash
npx firebase-tools login
npx firebase-tools use --add          # elija el proyecto nuevo
npx firebase-tools deploy --only firestore:rules,firestore:indexes
```

6. Regístrese en la aplicación y, en la consola de Firestore, cambie el campo `rol` de su documento en `usuarios` a `administrador`.
7. Entre a **Administración > Catálogos** y pulse **Cargar datos de ejemplo** para crear categorías, ubicaciones y productos iniciales.
8. Opcional: instale la extensión **Trigger Email from Firestore** apuntando a la colección `mail` para que los correos de confirmación salgan por SMTP. Sin la extensión, los correos igual se guardan y se ven en la bandeja **Correos** de cada usuario.

No se usa Firebase Storage: las imágenes de productos se registran como URL, igual que en el lab-05.

## Requerimientos del proyecto final

| Requerimiento | Implementación |
| --- | --- |
| 1. Usuarios | Registro como comprador o vendedor, inicio de sesión con correo o Google, recuperación de contraseña, perfil editable, rutas públicas y protegidas como en el lab-05 |
| 2. Productos | CRUD del vendedor con hasta 5 imágenes, SKU, etiquetas, existencias y opciones de envío; los productos nuevos esperan aprobación |
| 3. Búsqueda | Búsqueda sin importar tildes y filtros por categoría, cantón, precio, etiqueta, calificación, disponibilidad y envío a domicilio, con orden |
| 4. Carrito y compra | Carrito persistente, un pedido por emprendimiento, retiro o envío a domicilio, IVA del 13 % y costo de envío |
| 5. Pago y confirmación | Pago simulado con tarjeta (validación Luhn), PayPal o SINPE Móvil; libreta de direcciones; correo de confirmación al comprador y aviso al vendedor |
| 6. Pedidos | Historial con línea de tiempo (pendiente, en proceso, enviado, entregado), cambios de estado por el vendedor y chat en tiempo real por pedido |
| 7. Reseñas | Reseñas de productos y de vendedores después de una entrega, una por usuario, con promedio actualizado |
| 8. Administración y vendedores | Panel de ventas con informes por periodo y por mes, aprobación de vendedores y productos, gestión de usuarios, pedidos, reseñas y catálogos |

## Arquitectura

Se sigue la organización por funcionalidades del lab-05:

```
src/
  app/          PublicRoute, ProtectedRoute y RoleRoute
  components/   AppLayout, AppNavbar, ProductCard y componentes de interfaz
  contexts/     AuthContext y CartContext
  features/     una carpeta por módulo (products, orders, reviews, seller, admin...)
                con domain/ (reglas puras), repository/ (Firestore) y ui/ (pantallas)
  lib/          firebase.js, firestore.js, alert.js (SweetAlert2) y el respaldo local del modo demo
  services/     authService.js
  pages/        Inicio, Acerca de y página no encontrada
  tests/        pruebas de dominio y de integración
```

### Modelo de datos en Firestore

`usuarios`, `emprendimientos`, `productos`, `categorias`, `ubicaciones`, `pedidos` (con las subcolecciones `detalles` y `mensajes`), `resenas`, `resenas_emprendimientos` y `mail`. Las reglas de `firestore.rules` limitan cada colección por dueño y por rol, y la compra se escribe en un solo lote atómico que crea los pedidos, sus detalles, descuenta existencias y genera los correos.

## Capturas

| Catálogo | Pago |
| --- | --- |
| ![Catálogo](docs/capturas/catalogo.jpg) | ![Pago](docs/capturas/checkout.jpg) |
| **Mis pedidos** | **Panel del vendedor** |
| ![Pedidos](docs/capturas/pedidos.jpg) | ![Panel](docs/capturas/panel-emprendedor.jpg) |
| **Administración** | **Teléfono** |
| ![Administración](docs/capturas/administracion.jpg) | ![Teléfono](docs/capturas/movil.jpg) |

## Equipo

- Edgar Ricardo Saenz Salazar
- Gabriel Guzman Jimenez
- Isaac Benavides Saborio
- Jorshan Salazar Artavia
- Santiago Cruz Lopez

Profesor: Warner Carrillo Ramírez · ULACIT
