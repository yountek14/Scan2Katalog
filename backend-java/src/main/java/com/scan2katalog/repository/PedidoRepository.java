package com.scan2katalog.repository;

import com.scan2katalog.model.EstadoPedido;
import com.scan2katalog.model.Pedido;
import com.scan2katalog.model.TipoCarrito;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findByEstado(EstadoPedido estado);
    List<Pedido> findByClienteId(Long clienteId);
    List<Pedido> findByTipo(TipoCarrito tipo);
}
