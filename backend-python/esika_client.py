"""
Cliente API para el portal de Esika/Belcorp (somosbelcorp.com).
Automatiza busqueda de productos y agregado al carrito via HTTP requests.

Basado en ingenieria inversa del HAR capturado el 2026-06-20.
"""

import json
import httpx
from typing import Optional

CONFIG_PATH = "esika_config.json"
BASE_URL = "https://www.somosbelcorp.com"


def leer_config() -> dict:
    with open(CONFIG_PATH, encoding="utf-8") as f:
        return json.load(f)


def buscar_producto(client: httpx.Client, codigo: str) -> dict:
    url = f"{BASE_URL}/Buscador/ObtenerProductosElastic"
    payload = {
        "TextoBusqueda": codigo,
        "Paginacion": {"NumeroPagina": 0, "Cantidad": 1},
        "IsMobile": False,
        "IsHome": False,
        "BuscadorOrigenExperiencia": 3,
    }
    resp = client.post(url, json=payload)

    if resp.status_code == 401 or resp.status_code == 302:
        raise Exception("ERROR: Sesion expirada. Las cookies ya no son validas. "
                        "Obtene cookies frescas desde F12 > Application > Cookies.")

    resp.raise_for_status()
    data = resp.json()
    productos = data.get("productos", [])
    if not productos:
        raise Exception(f"ERROR: Codigo '{codigo}' no encontrado en el catalogo.")

    p = productos[0]

    if not p.get("Stock"):
        raise Exception(f"ERROR: '{p.get('Descripcion')}' (CUV {p.get('CUV')}) SIN STOCK.")

    estrategia = data.get("estrategiaProductos", [{}])[0] if data.get("estrategiaProductos") else {}
    hermanos = estrategia.get("Hermanos", [])
    first_hermano = hermanos[0] if hermanos else {}

    return {
        "cuv": p["CUV"],
        "nombre": p["Descripcion"],
        "precio": p["Precio"],
        "marca_id": p["MarcaId"],
        "tipo_estrategia_id": p["TipoEstrategiaId"],
        "estrategia_id": p["EstrategiaID"],
        "codigo_estrategia": p["CodigoEstrategia"],
        "origen_pedido_web": p.get("OrigenPedidoWeb") or "1022326",
        "codigo_producto": first_hermano.get("CodigoProducto") or estrategia.get("CodigoProducto"),
        "tono": first_hermano.get("Color", ""),
        "tono_grupo": first_hermano.get("Grupo", "1"),
    }


def agregar_al_carrito(client: httpx.Client, producto: dict, cantidad: int = 1,
                       campania_id: int = 202610) -> dict:
    url = f"{BASE_URL}/PedidoRegistro/PedidoAgregarProductoTransaction"
    cuv_tonos = f"{producto['cuv']};{producto['tono_grupo']};{producto['precio']};{producto['tono']};1;1"

    payload = {
        "CampaniaID": campania_id,
        "CUV": producto["cuv"],
        "CuvTonos": cuv_tonos,
        "Cantidad": str(cantidad),
        "PrecioUnidad": producto["precio"],
        "TipoEstrategiaID": producto["tipo_estrategia_id"],
        "MarcaID": producto["marca_id"],
        "EstrategiaID": producto["estrategia_id"],
        "DescripcionProd": f"{producto['nombre']} {producto['tono']}".strip(),
        "CodigoEstrategia": producto["codigo_estrategia"],
        "FlagFestival": 0,
        "OrigenPedidoWeb": producto.get("origen_pedido_web") or "1022326",
        "ClienteID": "",
        "EsConfirmar": False,
        "EsDuoPerfecto": False,
        "ReemplazarFestival": False,
    }
    resp = client.post(url, json=payload)
    resp.raise_for_status()
    return resp.json()


def crear_cliente(config: dict) -> httpx.Client:
    return httpx.Client(
        cookies=config["cookies"],
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "X-Requested-With": "XMLHttpRequest",
            "Origin": BASE_URL,
            "Referer": f"{BASE_URL}/Pedido",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        timeout=30,
    )


def obtener_carrito(client: httpx.Client) -> dict:
    url = f"{BASE_URL}/PedidoListado/CargarDetallePedido"
    payload = {"sidx": "", "sord": "", "page": 1, "rows": 20, "clienteId": "-1", "mobil": False}
    resp = client.post(url, json=payload)
    resp.raise_for_status()
    return resp.json()


def eliminar_del_carrito(client: httpx.Client, codigo: str, cantidad_a_borrar: int = 1) -> dict:
    cart = obtener_carrito(client)
    items = cart.get("data", {}).get("ListaDetalleModel", [])

    encontrados = [i for i in items if i.get("CUV") == codigo]
    if not encontrados:
        raise Exception(f"ERROR: El codigo '{codigo}' no esta en el carrito.")

    item = encontrados[0]
    pedido_id = item.get("PedidoID")
    detalle_id = item.get("PedidoDetalleID")
    tipo_oferta = item.get("TipoOfertaSisID", 3036)
    set_id = item.get("SetID", 0)

    url = f"{BASE_URL}/PedidoRegistro/DeleteTransaction"
    payload = {
        "CampaniaID": 202610,
        "PedidoID": pedido_id,
        "PedidoDetalleID": detalle_id,
        "TipoOfertaSisID": tipo_oferta,
        "CUV": codigo,
        "CuvTexto": codigo,
        "ClienteID": 0,
        "CUVReco": "",
        "EsBackOrder": False,
        "SetID": set_id,
        "ReemplazarFestival": False,
        "FlagOfertaFinalPremioEliminar": False,
        "BaseCuv": "",
    }
    resp = client.post(url, json=payload)
    resp.raise_for_status()
    return resp.json()


def procesar_lista_codigos(codigos: list[str], cantidad: int = 1):
    config = leer_config()
    campania_id = config.get("campania_id", 202610)
    client = crear_cliente(config)

    resultados = []
    for codigo in codigos:
        try:
            prod = buscar_producto(client, codigo)
            result = agregar_al_carrito(client, prod, cantidad, campania_id)
            if result.get("success"):
                resultados.append({
                    "codigo": codigo,
                    "nombre": prod["nombre"],
                    "tono": prod["tono"],
                    "precio": prod["precio"],
                    "estado": "AGREGADO",
                })
                print(f"  [OK] {codigo} - {prod['nombre']} ({prod['tono']}) - ${prod['precio']}")
            else:
                resultados.append({
                    "codigo": codigo,
                    "estado": "ERROR",
                    "mensaje": str(result)[:200],
                })
                print(f"  [ERROR] {codigo} - {str(result)[:200]}")
        except Exception as e:
            resultados.append({"codigo": codigo, "estado": "ERROR", "mensaje": str(e)})
            print(f"  [ERROR] {codigo} - {e}")

    client.close()
    return resultados


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        codigos = sys.argv[1:]
    else:
        codigos = input("Codigos a agregar (separados por espacio): ").strip().split()

    if not codigos or codigos == [""]:
        print("Uso: python esika_client.py CODIGO1 CODIGO2 CODIGO3")
        print("     python esika_client.py 00368 01533 10422")
        sys.exit(1)

    print(f"\nProcesando {len(codigos)} codigos...\n")
    resultados = procesar_lista_codigos(codigos)

    ok = sum(1 for r in resultados if r["estado"] == "AGREGADO")
    errores = sum(1 for r in resultados if r["estado"] == "ERROR")
    print(f"\n=== RESUMEN: {ok} OK, {errores} ERRORES ===")
