package com.scan2katalog.model;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("PROMOCIONAL")
public class ProductoPromocional extends Producto {

    @Column(columnDefinition = "DECIMAL(5,4) DEFAULT 0")
    private double descuento;

    public ProductoPromocional() {}

    public ProductoPromocional(String codigo, String nombre, double precioBase, String categoria, int paginaCatalogo, double descuento) {
        super(codigo, nombre, precioBase, categoria, paginaCatalogo);
        this.descuento = descuento;
    }

    @Override
    public double calcularPrecioFinal() {
        return getPrecioBase() * (1 - descuento);
    }

    public double getDescuento() { return descuento; }
    public void setDescuento(double descuento) { this.descuento = descuento; }
}
