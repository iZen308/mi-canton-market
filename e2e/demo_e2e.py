# Prueba de extremo a extremo en modo demo (Playwright para Python).
# Uso: pnpm build && pnpm preview --port 4173, y en otra terminal:
#   pip install playwright && python e2e/demo_e2e.py carpeta_de_capturas
# Ajuste executable_path si Google Chrome está en otra ruta.
import re, sys
from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:4173"
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/e2e/shots"
errores = []
pasos = []

def paso(nombre):
    pasos.append(nombre)
    print("OK", nombre, flush=True)

def entrar(page, quien):
    page.goto(BASE + "/acerca")
    btns = page.get_by_role("button", name=re.compile("Entrar como"))
    expect(btns.first).to_be_visible()
    textos = btns.all_inner_texts()
    idx = next(i for i, t in enumerate(textos) if quien in t.lower())
    btns.nth(idx).click()
    page.wait_for_url(BASE + "/")
    page.wait_for_timeout(300)

def cerrar_alerta(page):
    page.wait_for_timeout(250)
    boton = page.locator(".swal2-confirm:visible")
    if boton.count():
        boton.first.click()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = browser.new_context(viewport={"width": 1366, "height": 900}, locale="es-CR")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errores.append(f"pageerror: {e}"))
    page.on("console", lambda m: errores.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

    page.goto(BASE + "/")
    page.evaluate("localStorage.clear(); sessionStorage.clear()")
    page.goto(BASE + "/")
    expect(page.locator("nav.navbar")).to_be_visible()
    page.screenshot(path=f"{OUT}/inicio.jpg", quality=80)
    paso("inicio")

    # Catálogo con búsqueda sin tildes
    page.goto(BASE + "/catalogo")
    page.wait_for_timeout(400)
    total = page.locator(".card:has(button:has-text('Agregar'))").count()
    page.locator("#f-texto").fill("cafe")
    page.wait_for_timeout(400)
    filtrados = page.locator(".card:has(button:has-text('Agregar'))").count()
    assert 0 < filtrados < total, (total, filtrados)
    page.locator("#f-texto").fill("")
    page.wait_for_timeout(300)
    page.screenshot(path=f"{OUT}/catalogo.jpg", quality=80)
    paso(f"catalogo ({total} productos, 'cafe' -> {filtrados})")

    # Comprador: carrito y pago
    entrar(page, "compr")
    page.goto(BASE + "/catalogo")
    page.wait_for_timeout(400)
    agregar = page.locator(".card button:has-text('Agregar'):enabled")
    agregar.nth(0).click(); page.wait_for_timeout(200)
    agregar.nth(1).click(); page.wait_for_timeout(200)
    page.goto(BASE + "/carrito")
    page.wait_for_timeout(300)
    page.screenshot(path=f"{OUT}/carrito.jpg", quality=80)
    page.get_by_role("link", name=re.compile("Continuar al pago|pago", re.I)).first.click() if page.get_by_role("link", name=re.compile("pago", re.I)).count() else page.get_by_role("button", name=re.compile("pago", re.I)).first.click()
    page.wait_for_url(re.compile("/checkout"))
    page.wait_for_timeout(400)
    expect(page.get_by_text("IVA (13 %)")).to_be_visible()

    # Tarjeta rechazada
    page.fill("#titular", "Carlos Araya")
    page.fill("#numero", "4000 0000 0000 0002")
    page.fill("#vencimiento", "12/29")
    page.fill("#cvv", "123")
    page.get_by_role("button", name=re.compile("^Pagar")).click()
    expect(page.locator(".swal2-popup")).to_be_visible(timeout=6000)
    texto = page.locator(".swal2-popup").inner_text()
    assert "rechaz" in texto.lower(), texto
    cerrar_alerta(page)
    paso("tarjeta rechazada")

    # Envío a domicilio con una dirección nueva
    domicilio = page.locator("input[type=radio][id$='-domicilio']:enabled")
    assert domicilio.count() > 0, "no hay opción de domicilio"
    domicilio.first.check()
    page.wait_for_timeout(300)
    page.get_by_role("button", name="+ Agregar otra dirección").click()
    page.fill("#dir-alias", "Oficina")
    page.fill("#dir-telefono", "88776655")
    page.select_option("#dir-provincia", "Heredia")
    page.fill("#dir-canton", "Barva")
    page.fill("#dir-distrito", "San Pablo")
    page.fill("#dir-senas", "Frente a la plaza, edificio azul")
    page.get_by_role("button", name="Guardar y usar esta dirección").click()
    cerrar_alerta(page)
    expect(page.get_by_text("Oficina")).to_be_visible(timeout=4000)
    paso("dirección nueva guardada y seleccionada")
    page.fill("#numero", "4242 4242 4242 4242")
    page.screenshot(path=f"{OUT}/checkout.jpg", quality=80, full_page=True)
    page.get_by_role("button", name=re.compile("^Pagar")).click()
    expect(page.get_by_text(re.compile("MCM-"))).to_be_visible(timeout=8000)
    cerrar_alerta(page)
    page.screenshot(path=f"{OUT}/confirmacion.jpg", quality=80)
    paso("pago con tarjeta aprobado")

    page.goto(BASE + "/correos")
    page.wait_for_timeout(500)
    expect(page.get_by_text(re.compile("MCM-")).first).to_be_visible()
    page.screenshot(path=f"{OUT}/correos.jpg", quality=80)
    paso("correo de confirmación en bandeja")

    page.goto(BASE + "/mis-pedidos")
    page.wait_for_timeout(500)
    page.screenshot(path=f"{OUT}/pedidos.jpg", quality=80, full_page=True)
    paso("mis pedidos")

    # PayPal
    page.goto(BASE + "/catalogo")
    page.wait_for_timeout(300)
    page.locator(".card button:has-text('Agregar'):enabled").nth(2).click()
    page.goto(BASE + "/checkout")
    page.wait_for_timeout(400)
    page.locator("label:has-text('PayPal')").click()
    page.fill("#correo", "carlos@demo.cr")
    page.get_by_role("button", name=re.compile("^Pagar")).click()
    expect(page.locator(".swal2-confirm:has-text('Pagar con PayPal')")).to_be_visible(timeout=5000)
    page.screenshot(path=f"{OUT}/paypal.jpg", quality=80)
    page.locator(".swal2-confirm").click()
    expect(page.get_by_text(re.compile("MCM-"))).to_be_visible(timeout=8000)
    paso("pago con PayPal")

    # Vendedora: cambia estado y chatea
    entrar(page, "empre")
    page.goto(BASE + "/vender")
    page.wait_for_timeout(600)
    acciones = page.locator("button.btn-primary.btn-sm").filter(has_text=re.compile("proceso|Iniciar|Preparar|Aceptar", re.I))
    n = acciones.count()
    assert n > 0, "no hay acciones de estado"
    acciones.first.click()
    cerrar_alerta(page)
    page.wait_for_timeout(500)
    paso(f"vendedora cambió estado ({n} acciones disponibles)")
    page.get_by_role("button", name=re.compile("Mensajes con el comprador")).first.click()
    page.wait_for_timeout(300)
    page.get_by_placeholder("Escriba un mensaje…").first.fill("Hola, su pedido ya está en preparación.")
    page.get_by_role("button", name="Enviar").first.click()
    expect(page.get_by_text("Hola, su pedido ya está en preparación.")).to_be_visible(timeout=4000)
    page.screenshot(path=f"{OUT}/panel-emprendedor.jpg", quality=80)
    paso("chat de la vendedora")
    page.get_by_role("tab", name=re.compile("Ventas y estadísticas")).click()
    page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/ventas.jpg", quality=80, full_page=True)
    paso("informe de ventas")

    # Administrador aprueba producto y vendedor
    entrar(page, "admin")
    page.goto(BASE + "/admin")
    page.wait_for_timeout(600)
    page.get_by_role("tab", name=re.compile("^Productos")).click()
    page.wait_for_timeout(300)
    page.get_by_role("button", name="Aprobar").first.click()
    cerrar_alerta(page)
    page.wait_for_timeout(300)
    paso("admin aprobó producto")
    page.get_by_role("tab", name=re.compile("^Vendedores")).click()
    page.wait_for_timeout(300)
    page.screenshot(path=f"{OUT}/administracion.jpg", quality=80)
    page.get_by_role("button", name="Aprobar").first.click()
    cerrar_alerta(page)
    page.wait_for_timeout(300)
    paso("admin aprobó vendedor")

    # Vista móvil
    m = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mp = m.new_page()
    mp.on("pageerror", lambda e: errores.append(f"pageerror(movil): {e}"))
    mp.goto(BASE + "/catalogo")
    mp.wait_for_timeout(600)
    mp.screenshot(path=f"{OUT}/movil.jpg", quality=80)
    ancho = mp.evaluate("document.documentElement.scrollWidth")
    assert ancho <= 392, ancho
    paso("vista móvil sin desbordes")

    browser.close()

print("\nPASOS:", len(pasos))
print("ERRORES:", len(errores))
for e in errores:
    print(" ", e)
