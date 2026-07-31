package com.scan2katalog.controller;

import com.scan2katalog.dto.AgregarItemRequest;
import com.scan2katalog.model.Carrito;
import com.scan2katalog.service.CarritoService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/carritos")
public class CarritoController {

    private final CarritoService carritoService;

    public CarritoController(CarritoService carritoService) {
        this.carritoService = carritoService;
    }

    @GetMapping("/cliente/{clienteId}")
    public Carrito verCarritoCliente(@PathVariable Long clienteId) {
        return carritoService.obtenerCarritoCliente(clienteId);
    }

    @GetMapping("/interno")
    public Carrito verCarritoInterno() {
        return carritoService.obtenerCarritoInterno();
    }

    @PostMapping("/cliente/{clienteId}/items")
    public Carrito agregarACliente(
            @PathVariable Long clienteId,
            @Valid @RequestBody AgregarItemRequest request) {
        Carrito carrito = carritoService.obtenerCarritoCliente(clienteId);
        return carritoService.agregarItem(carrito.getId(), request.getCodigoProducto(), request.getCantidad());
    }

    @PostMapping("/interno/items")
    public Carrito agregarAInterno(@Valid @RequestBody AgregarItemRequest request) {
        Carrito carrito = carritoService.obtenerCarritoInterno();
        return carritoService.agregarItem(carrito.getId(), request.getCodigoProducto(), request.getCantidad());
    }

    @DeleteMapping("/{carritoId}/items/{itemId}")
    public Carrito eliminarItem(@PathVariable Long carritoId, @PathVariable Long itemId) {
        return carritoService.eliminarItem(carritoId, itemId);
    }

    @GetMapping("/{carritoId}/total")
    public Map<String, Double> calcularTotal(@PathVariable Long carritoId) {
        return Map.of("total", carritoService.calcularTotal(carritoId));
    }
}
