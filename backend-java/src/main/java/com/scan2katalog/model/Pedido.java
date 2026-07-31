package com.scan2katalog.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id")
    private Cliente cliente;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TipoCarrito tipo = TipoCarrito.CLIENTE;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemPedido> items = new ArrayList<>();

    @Column(nullable = false)
    private double total;

    @Column(nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private EstadoPedido estado = EstadoPedido.PENDIENTE;

    private LocalDateTime fechaCreacion = LocalDateTime.now();

    private LocalDateTime fechaEnvioMatriz;

    public Pedido() {}

    public Pedido(Carrito carrito) {
        this.cliente = carrito.getCliente();
        this.tipo = carrito.getTipo();
        for (ItemCarrito ic : carrito.getItems()) {
            ItemPedido ip = new ItemPedido(ic.getProducto(), ic.getCantidad());
            ip.setPedido(this);
            items.add(ip);
        }
        this.total = carrito.calcularTotal();
    }

    public boolean esPedidoInterno() {
        return tipo == TipoCarrito.INTERNO;
    }

    public void finalizar() {
        this.estado = EstadoPedido.CONFIRMADO;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }
    public TipoCarrito getTipo() { return tipo; }
    public void setTipo(TipoCarrito tipo) { this.tipo = tipo; }
    public List<ItemPedido> getItems() { return items; }
    public double getTotal() { return total; }
    public void setTotal(double total) { this.total = total; }
    public EstadoPedido getEstado() { return estado; }
    public void setEstado(EstadoPedido estado) { this.estado = estado; }
    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
    public void setFechaCreacion(LocalDateTime fechaCreacion) { this.fechaCreacion = fechaCreacion; }
    public LocalDateTime getFechaEnvioMatriz() { return fechaEnvioMatriz; }
    public void setFechaEnvioMatriz(LocalDateTime fechaEnvioMatriz) { this.fechaEnvioMatriz = fechaEnvioMatriz; }
}
