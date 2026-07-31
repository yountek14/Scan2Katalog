package com.scan2katalog.service;

import com.scan2katalog.model.*;
import com.scan2katalog.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepo;
    private final CarritoRepository carritoRepo;

    public PedidoService(PedidoRepository pedidoRepo, CarritoRepository carritoRepo) {
        this.pedidoRepo = pedidoRepo;
        this.carritoRepo = carritoRepo;
    }

    @Transactional
    public Pedido crearDesdeCarrito(Long carritoId) {
        Carrito carrito = carritoRepo.findById(carritoId)
                .orElseThrow(() -> new RuntimeException("Carrito no encontrado"));
        if (carrito.getItems().isEmpty()) {
            throw new RuntimeException("El carrito esta vacio");
        }
        Pedido pedido = new Pedido(carrito);
        pedido = pedidoRepo.save(pedido);
        carrito.setActivo(false);
        carritoRepo.save(carrito);
        return pedido;
    }

    public List<Pedido> listarPedidos() {
        return pedidoRepo.findAll();
    }

    public List<Pedido> listarPorEstado(EstadoPedido estado) {
        return pedidoRepo.findByEstado(estado);
    }

    public List<Pedido> listarPorCliente(Long clienteId) {
        return pedidoRepo.findByClienteId(clienteId);
    }

    public List<Pedido> listarPorTipo(TipoCarrito tipo) {
        return pedidoRepo.findByTipo(tipo);
    }

    @Transactional
    public Pedido cambiarEstado(Long pedidoId, EstadoPedido nuevoEstado) {
        Pedido pedido = pedidoRepo.findById(pedidoId)
                .orElseThrow(() -> new RuntimeException("Pedido no encontrado"));
        pedido.setEstado(nuevoEstado);
        return pedidoRepo.save(pedido);
    }
}
