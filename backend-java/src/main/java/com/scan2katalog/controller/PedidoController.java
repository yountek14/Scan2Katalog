package com.scan2katalog.controller;

import com.scan2katalog.model.EstadoPedido;
import com.scan2katalog.model.Pedido;
import com.scan2katalog.model.TipoCarrito;
import com.scan2katalog.service.PedidoService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping
    public Pedido crear(@RequestBody Map<String, Long> body) {
        Long carritoId = body.get("carritoId");
        return pedidoService.crearDesdeCarrito(carritoId);
    }

    @GetMapping
    public List<Pedido> listar(
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) Long clienteId,
            @RequestParam(required = false) String tipo) {
        if (estado != null) {
            return pedidoService.listarPorEstado(EstadoPedido.valueOf(estado.toUpperCase()));
        }
        if (clienteId != null) {
            return pedidoService.listarPorCliente(clienteId);
        }
        if (tipo != null) {
            return pedidoService.listarPorTipo(TipoCarrito.valueOf(tipo.toUpperCase()));
        }
        return pedidoService.listarPedidos();
    }

    @PutMapping("/{id}/estado")
    public Pedido cambiarEstado(@PathVariable Long id, @RequestBody Map<String, String> body) {
        EstadoPedido nuevoEstado = EstadoPedido.valueOf(body.get("estado").toUpperCase());
        return pedidoService.cambiarEstado(id, nuevoEstado);
    }
}
