package com.scan2katalog.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("ESTANDAR")
public class ProductoEstandar extends Producto {

    public ProductoEstandar() {}

    public ProductoEstandar(String codigo, String nombre, double precioBase, String categoria, int paginaCatalogo) {
        super(codigo, nombre, precioBase, categoria, paginaCatalogo);
    }

    @Override
    public double calcularPrecioFinal() {
        return getPrecioBase();
    }
}
