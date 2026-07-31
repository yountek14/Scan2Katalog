package com.scan2katalog.service;

import com.scan2katalog.model.*;
import com.scan2katalog.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CarritoService {

    private final CarritoRepository carritoRepo;
    private final ProductoRepository productoRepo;
    private final ClienteRepository clienteRepo;

    public CarritoService(CarritoRepository carritoRepo, ProductoRepository productoRepo, ClienteRepository clienteRepo) {
        this.carritoRepo = carritoRepo;
        this.productoRepo = productoRepo;
        this.clienteRepo = clienteRepo;
    }

    public Carrito obtenerCarritoCliente(Long clienteId) {
        Cliente cliente = clienteRepo.findById(clienteId)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
        return carritoRepo.findByClienteIdAndActivoTrue(clienteId)
                .orElseGet(() -> {
                    Carrito c = new Carrito(cliente, TipoCarrito.CLIENTE);
                    return carritoRepo.save(c);
                });
    }

    public Carrito obtenerCarritoInterno() {
        return carritoRepo.findByTipoAndActivoTrue(TipoCarrito.INTERNO)
                .orElseGet(() -> {
                    Carrito c = new Carrito(null, TipoCarrito.INTERNO);
                    return carritoRepo.save(c);
                });
    }

    @Transactional
    public Carrito agregarItem(Long carritoId, String codigoProducto, int cantidad) {
        Carrito carrito = carritoRepo.findById(carritoId)
                .orElseThrow(() -> new RuntimeException("Carrito no encontrado"));
        Producto producto = productoRepo.findByCodigo(codigoProducto)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + codigoProducto));
        if (!producto.isActivo()) {
            throw new RuntimeException("Producto inactivo: " + codigoProducto);
        }
        carrito.agregarItem(producto, cantidad);
        return carritoRepo.save(carrito);
    }

    @Transactional
    public Carrito eliminarItem(Long carritoId, Long itemId) {
        Carrito carrito = carritoRepo.findById(carritoId)
                .orElseThrow(() -> new RuntimeException("Carrito no encontrado"));
        carrito.getItems().removeIf(item -> item.getId().equals(itemId));
        return carritoRepo.save(carrito);
    }

    public double calcularTotal(Long carritoId) {
        Carrito carrito = carritoRepo.findById(carritoId)
                .orElseThrow(() -> new RuntimeException("Carrito no encontrado"));
        return carrito.calcularTotal();
    }
}
