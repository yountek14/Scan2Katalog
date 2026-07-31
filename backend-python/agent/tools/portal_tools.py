from langchain_core.tools import BaseTool
from pydantic import BaseModel, Field
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from esika_client import (
    leer_config, crear_cliente, obtener_carrito,
    agregar_al_carrito, eliminar_del_carrito, buscar_producto
)


class VerCarritoInput(BaseModel):
    pass


class VerCarritoTool(BaseTool):
    name: str = "ver_carrito"
    description: str = "Muestra el carrito actual en el portal de Esika con todos los productos, cantidades y total."
    args_schema: type[BaseModel] = VerCarritoInput

    def _run(self) -> str:
        try:
            config = leer_config()
            client = crear_cliente(config)
            cart = obtener_carrito(client)
            client.close()
            items = cart.get("data", {}).get("ListaDetalleModel", [])
            total = cart.get("data", {}).get("Total", 0)
            if not items:
                return "El carrito esta vacio."
            lines = [f"{i.get('CUV')} - {i.get('DescripcionProd','?')[:50]} | ${i.get('PrecioUnidad',0):,.0f} x{i.get('Cantidad',1)}" for i in items]
            return "CARRITO ACTUAL:\n" + "\n".join(lines) + f"\nTotal: ${total:,.0f}"
        except Exception as e:
            return f"Error al ver carrito: {e}"


class AgregarAlCarritoInput(BaseModel):
    codigo: str = Field(description="Codigo CUV del producto a agregar")
    cantidad: int = Field(default=1, description="Cantidad de unidades")


class AgregarAlCarritoTool(BaseTool):
    name: str = "agregar_al_carrito"
    description: str = "Agrega un producto al carrito del portal de Esika usando su codigo CUV."
    args_schema: type[BaseModel] = AgregarAlCarritoInput

    def _run(self, codigo: str, cantidad: int = 1) -> str:
        try:
            config = leer_config()
            client = crear_cliente(config)
            prod = buscar_producto(client, codigo)
            result = agregar_al_carrito(client, prod, cantidad, config.get("campania_id", 202610))
            client.close()
            if result.get("success"):
                return f"Agregado: {prod['nombre']} ({prod['tono']}) x{cantidad} - Total carrito: ${result.get('total',0):,.0f}"
            return f"No se pudo agregar {codigo}: {result}"
        except Exception as e:
            return f"Error al agregar {codigo}: {e}"


class EliminarDelCarritoInput(BaseModel):
    codigo: str = Field(description="Codigo CUV del producto a eliminar")


class EliminarDelCarritoTool(BaseTool):
    name: str = "eliminar_del_carrito"
    description: str = "Elimina un producto del carrito del portal de Esika. PIDE CONFIRMACION antes de usar."
    args_schema: type[BaseModel] = EliminarDelCarritoInput

    def _run(self, codigo: str) -> str:
        try:
            config = leer_config()
            client = crear_cliente(config)
            result = eliminar_del_carrito(client, codigo)
            client.close()
            if result.get("success"):
                return f"Eliminado {codigo} del carrito. Total actual: ${result.get('total',0):,.0f}"
            return f"No se pudo eliminar {codigo}"
        except Exception as e:
            return f"Error al eliminar {codigo}: {e}"


class EnviarAPortalEsikaInput(BaseModel):
    codigos: str = Field(description="Lista de codigos separados por espacio, ej: '00368 01533 10422'")


class EnviarAPortalEsikaTool(BaseTool):
    name: str = "enviar_a_portal_esika"
    description: str = "Agrega multiples productos al portal de Esika. Usa esta herramienta cuando la consultora quiera pasar su pedido al portal."
    args_schema: type[BaseModel] = EnviarAPortalEsikaInput

    def _run(self, codigos: str) -> str:
        try:
            config = leer_config()
            client = crear_cliente(config)
            campania = config.get("campania_id", 202610)
            lista = codigos.strip().split()
            resultados = []
            for c in lista:
                try:
                    prod = buscar_producto(client, c)
                    r = agregar_al_carrito(client, prod, 1, campania)
                    if r.get("success"):
                        resultados.append(f"[OK] {c} - {prod['nombre']} - ${prod['precio']:,}")
                    else:
                        resultados.append(f"[ERROR] {c}")
                except Exception as e:
                    resultados.append(f"[ERROR] {c} - {e}")
            client.close()
            return "\n".join(resultados)
        except Exception as e:
            return f"Error al enviar al portal: {e}"
