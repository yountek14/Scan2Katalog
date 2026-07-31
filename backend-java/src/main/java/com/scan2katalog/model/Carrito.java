package com.scan2katalog.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "carritos")
public class Carrito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id")
    private Cliente cliente;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TipoCarrito tipo = TipoCarrito.CLIENTE;

    @OneToMany(mappedBy = "carrito", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemCarrito> items = new ArrayList<>();

    private LocalDate fechaCreacion = LocalDate.now();

    @Column(nullable = false)
    private boolean activo = true;

    public Carrito() {}

    public Carrito(Cliente cliente, TipoCarrito tipo) {
        this.cliente = cliente;
        this.tipo = tipo;
    }

    public void agregarItem(Producto producto, int cantidad) {
        for (ItemCarrito item : items) {
            if (item.getProducto().getId().equals(producto.getId())) {
                item.setCantidad(item.getCantidad() + cantidad);
                return;
            }
        }
        ItemCarrito nuevo = new ItemCarrito(producto, cantidad);
        nuevo.setCarrito(this);
        items.add(nuevo);
    }

    public void eliminarItem(Producto producto) {
        items.removeIf(item -> item.getProducto().getId().equals(producto.getId()));
    }

    public double calcularTotal() {
        return items.stream()
                .mapToDouble(ItemCarrito::getSubtotal)
                .sum();
    }

    public int getCantidadItems() {
        return items.stream().mapToInt(ItemCarrito::getCantidad).sum();
    }

    public boolean esPedidoInterno() {
        return tipo == TipoCarrito.INTERNO;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }
    public TipoCarrito getTipo() { return tipo; }
    public void setTipo(TipoCarrito tipo) { this.tipo = tipo; }
    public List<ItemCarrito> getItems() { return items; }
    public LocalDate getFechaCreacion() { return fechaCreacion; }
    public void setFechaCreacion(LocalDate fechaCreacion) { this.fechaCreacion = fechaCreacion; }
    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
}
