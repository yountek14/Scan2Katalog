package com.scan2katalog.model;

import jakarta.persistence.*;

@Entity
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "tipo_producto", discriminatorType = DiscriminatorType.STRING)
public abstract class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 10)
    private String codigo;

    @Column(nullable = false, length = 200)
    private String nombre;

    @Column(nullable = false)
    private double precioBase;

    @Column(length = 50)
    private String categoria;

    private int paginaCatalogo;

    @Column(nullable = false)
    private boolean activo = true;

    public Producto() {}

    public Producto(String codigo, String nombre, double precioBase, String categoria, int paginaCatalogo) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.precioBase = precioBase;
        this.categoria = categoria;
        this.paginaCatalogo = paginaCatalogo;
    }

    public abstract double calcularPrecioFinal();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public double getPrecioBase() { return precioBase; }
    public void setPrecioBase(double precioBase) { this.precioBase = precioBase; }
    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }
    public int getPaginaCatalogo() { return paginaCatalogo; }
    public void setPaginaCatalogo(int paginaCatalogo) { this.paginaCatalogo = paginaCatalogo; }
    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
}
