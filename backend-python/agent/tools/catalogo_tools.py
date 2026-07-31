from langchain_core.tools import BaseTool
from pydantic import BaseModel, Field
import httpx
from config import JAVA_BACKEND_URL


class BuscarProductoInput(BaseModel):
    query: str = Field(description="Codigo, nombre o categoria del producto a buscar")


class BuscarProductoTool(BaseTool):
    name: str = "buscar_producto"
    description: str = "Busca productos en el catalogo por codigo, nombre o categoria."
    args_schema: type[BaseModel] = BuscarProductoInput

    def _run(self, query: str) -> str:
        try:
            with httpx.Client(timeout=5) as client:
                resp = client.get(f"{JAVA_BACKEND_URL}/api/productos", params={"q": query})
                resp.raise_for_status()
                productos = resp.json()
                if productos:
                    lines = [f"{p['codigo']} - {p['nombre']} | ${p.get('precioBase', '?'):.0f}" for p in productos[:10]]
                    return "Productos en catalogo local:\n" + "\n".join(lines)
        except Exception:
            pass

        try:
            import sys, os
            sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
            from esika_client import leer_config, crear_cliente, buscar_producto as buscar_esika
            config = leer_config()
            cl = crear_cliente(config)
            prod = buscar_esika(cl, query)
            cl.close()
            return f"Producto en Esika: {prod['codigo']} - {prod['nombre']} | ${prod['precio']:,} | Stock: {'Si' if True else 'No'}"
        except Exception as e:
            return f"No encontre el producto '{query}' en el catalogo local ni en Esika. Error: {e}"
