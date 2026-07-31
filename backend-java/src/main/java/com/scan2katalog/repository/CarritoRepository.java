package com.scan2katalog.repository;

import com.scan2katalog.model.Carrito;
import com.scan2katalog.model.TipoCarrito;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CarritoRepository extends JpaRepository<Carrito, Long> {
    Optional<Carrito> findByClienteIdAndActivoTrue(Long clienteId);
    Optional<Carrito> findByTipoAndActivoTrue(TipoCarrito tipo);
}
