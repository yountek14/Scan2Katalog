"""
Login automatico al portal de Esika/Belcorp (somosbelcorp.com).
Uso: python esika_login.py --codigo TU_CODIGO --pass TU_PASSWORD
"""

import json, sys, argparse, base64, os
from playwright.sync_api import sync_playwright

CONFIG_PATH = "esika_config.json"
PEDIDO_URL = "https://www.somosbelcorp.com/Pedido"
PORTAL_URL = "https://www.somosbelcorp.com/portal/"


def guardar_config(cookies: dict):
    with open(CONFIG_PATH, encoding="utf-8") as f:
        config = json.load(f)
    config["cookies"] = cookies
    codigo_str = codigo.strip()
    nombre = os.environ.get("ESIKA_NOMBRE", "Consultora")
    extras = {
        "CL_consultantName": base64.b64encode(nombre.encode()).decode(),
        "CL_consultantCode": base64.b64encode(codigo_str.encode()).decode() + "%3D%3D",
        "cl_consultantName": base64.b64encode(nombre.encode()).decode(),
        "cl_consultantCode": base64.b64encode(codigo_str.encode()).decode() + "%3D%3D",
    }
    for k, v in extras.items():
        if k not in config["cookies"]:
            config["cookies"][k] = v
    with open(CONFIG_PATH, "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2)


def login(codigo: str, password: str):
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        ctx = browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        )
        page = ctx.new_page()

        page.goto(PORTAL_URL, timeout=60000)
        page.wait_for_load_state("domcontentloaded")
        page.wait_for_timeout(5000)

        print(f"  URL: {page.url}")

        codigo_field = page.locator("#txtUsuario")
        pass_field = page.locator("#txtContrasenia")
        btn_login = page.locator("#btnLogin")

        if codigo_field.count() == 0 or not codigo_field.is_visible():
            codigo_field = page.locator("input[type='text']").first
        if pass_field.count() == 0 or not pass_field.is_visible():
            pass_field = page.locator("input[type='password']").first

        if codigo_field.count() == 0:
            print("  Ya hay sesion activa, saltando login...")
        else:
            print("  Llenando credenciales...")
            codigo_field.fill(codigo)
            pass_field.fill(password)
            btn_login = page.locator("#btnLogin")
            btn_login.click()
            page.wait_for_timeout(10000)

        print(f"  URL post-login: {page.url}")

        cookies = {c["name"]: c["value"] for c in ctx.cookies()}

        if ".ASPXAUTH" not in cookies:
            print("  Esperando y navegando a Pedido para completar cookies...")
            try:
                page.goto(PEDIDO_URL, timeout=30000, wait_until="domcontentloaded")
            except Exception:
                pass
            page.wait_for_timeout(5000)
            cookies = {c["name"]: c["value"] for c in ctx.cookies()}

        print(f"  Cookies: {len(cookies)}")
        for k in [".ASPXAUTH", "ASP.NET_SessionId", "loginWithUrltoken"]:
            print(f"    {k}: {'SI' if k in cookies else 'NO'}")

        if ".ASPXAUTH" in cookies:
            guardar_config(cookies)
            print("\n  [OK] Login exitoso! Cookies frescas guardadas.")
        else:
            print("\n  [ERROR] No se obtuvo .ASPXAUTH")

        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Login automatico Esika")
    parser.add_argument("--codigo", help="Codigo de consultora")
    parser.add_argument("--pass", dest="password", help="Contrasena")
    args = parser.parse_args()
    codigo = args.codigo or input("Codigo: ").strip()
    password = args.password or os.environ.get("ESIKA_PASS") or input("Password: ").strip()
    login(codigo, password)
