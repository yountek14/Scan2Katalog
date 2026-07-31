package com.scan2katalog.repository;

import com.scan2katalog.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    Optional<Producto> findByCodigo(String codigo);

    @Query("SELECT p FROM Producto p WHERE p.activo = true AND LOWER(p.nombre) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Producto> buscarPorNombre(String q);

    List<Producto> findByCategoriaAndActivoTrue(String categoria);

    List<Producto> findByActivoTrue();
}
