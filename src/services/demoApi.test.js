import { beforeEach, describe, expect, it } from 'vitest';
import { demoApi as api } from './demoApi.js';
import { filtrarProductos, puedeCambiarEstado, resumenVentas } from './logic.js';

beforeEach(async () => {
  localStorage.clear();
  api.resetDemo();
  await api.logout();
});

describe('autenticación (RF-01, RF-02)', () => {
  it('registra un comprador nuevo y abre sesión', async () => {
    const u = await api.register({ nombre: 'Ana', apellidos: 'Rojas', correo: 'ana@test.cr', password: 'secreto1' });
    expect(u.rol).toBe('comprador');
    let actual;
    api.onAuthChange((x) => (actual = x));
    expect(actual.correo).toBe('ana@test.cr');
  });

  it('rechaza credenciales incorrectas', async () => {
    await expect(api.login('comprador@demo.cr', 'mala')).rejects.toThrow('incorrectos');
  });

  it('impide el ingreso de cuentas suspendidas', async () => {
    await api.login('admin@demo.cr', 'demo1234');
    await api.setUsuarioEstado('usr-comp2', 'suspendido');
    await api.logout();
    await expect(api.login('daniela@demo.cr', 'demo1234')).rejects.toThrow('suspendida');
  });
});

describe('catálogo (RF-05)', () => {
  it('solo muestra productos activos de emprendimientos aprobados', async () => {
    const productos = await api.listProductos();
    expect(productos.some((p) => p.id_emprendimiento === 'emp-tecno')).toBe(false);
    expect(productos.every((p) => p.activo)).toBe(true);
  });

  it('filtra por texto sin importar tildes, por cantón y por precio', async () => {
    const productos = await api.listProductos();
    expect(filtrarProductos(productos, { texto: 'cafe' }).length).toBeGreaterThan(0);
    expect(filtrarProductos(productos, { canton: 'Grecia' }).every((p) => p.canton === 'Grecia')).toBe(true);
    expect(filtrarProductos(productos, { min: 5000, max: 10000 }).every((p) => p.precio >= 5000 && p.precio <= 10000)).toBe(true);
  });
});

describe('pedidos (RF-06 a RF-09)', () => {
  it('crea un pedido por emprendimiento y descuenta existencias', async () => {
    await api.login('comprador@demo.cr', 'demo1234');
    const antes = (await api.getProducto('prd-cajeta')).existencias;
    const pedidos = await api.createPedidos(
      [
        { id_producto: 'prd-cajeta', nombre: 'Cajeta de coco', cantidad: 2 },
        { id_producto: 'prd-cafe-molido', nombre: 'Café molido', cantidad: 1 },
      ],
      { metodo_entrega: 'retiro' },
    );
    expect(pedidos).toHaveLength(2);
    expect(pedidos.find((p) => p.id_emprendimiento === 'emp-dulce').total).toBe(7000);
    expect((await api.getProducto('prd-cajeta')).existencias).toBe(antes - 2);
  });

  it('no permite comprar más de lo disponible', async () => {
    await api.login('comprador@demo.cr', 'demo1234');
    await expect(
      api.createPedidos([{ id_producto: 'prd-tejido', nombre: 'Bolso', cantidad: 99 }], { metodo_entrega: 'retiro' }),
    ).rejects.toThrow('Solo quedan');
  });

  it('el emprendedor avanza el estado y al cancelar se reponen existencias', async () => {
    await api.login('emprendedor@demo.cr', 'demo1234');
    const antes = (await api.getProducto('prd-pan')).existencias;
    await api.updatePedidoEstado('ped-4', 'cancelado');
    expect((await api.getProducto('prd-pan')).existencias).toBe(antes + 2);
    expect(puedeCambiarEstado('entregado', 'pendiente')).toBe(false);
  });
});

describe('reseñas (RF-10)', () => {
  it('solo permite reseñar productos de pedidos entregados y una vez', async () => {
    await api.login('comprador@demo.cr', 'demo1234');
    expect(await api.puedeResenar('prd-tamal')).toBe(true);
    await api.createResena({ id_producto: 'prd-tamal', calificacion: 5, comentario: 'Excelente' });
    expect(await api.puedeResenar('prd-tamal')).toBe(false);
    expect(await api.puedeResenar('prd-tejido')).toBe(false);
    expect((await api.getProducto('prd-tamal')).calificacion_prom).toBe(5);
  });
});

describe('administración (RF-12)', () => {
  it('al aprobar un emprendimiento su dueño pasa a ser emprendedor', async () => {
    await api.login('admin@demo.cr', 'demo1234');
    await api.setEmprendimientoEstado('emp-tecno', 'aprobado');
    const usuarios = await api.listUsuarios();
    expect(usuarios.find((u) => u.id === 'usr-comp2').rol).toBe('emprendedor');
  });

  it('un comprador no puede usar funciones de administrador', async () => {
    await api.login('comprador@demo.cr', 'demo1234');
    await expect(api.listUsuarios()).rejects.toThrow('permisos');
  });
});

describe('resumen de ventas (RF-11)', () => {
  it('suma solo pedidos entregados y ordena los más vendidos', () => {
    const r = resumenVentas([
      { fecha: new Date().toISOString(), estado: 'entregado', total: 1000, detalles: [{ id_producto: 'a', nombre: 'A', cantidad: 2, subtotal: 1000 }] },
      { fecha: new Date().toISOString(), estado: 'pendiente', total: 500, detalles: [{ id_producto: 'b', nombre: 'B', cantidad: 1, subtotal: 500 }] },
    ]);
    expect(r.totalVendido).toBe(1000);
    expect(r.masVendidos[0].id).toBe('a');
  });
});
