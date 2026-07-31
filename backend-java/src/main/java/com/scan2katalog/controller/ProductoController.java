package com.scan2katalog.controller;

import com.scan2katalog.model.Producto;
import com.scan2katalog.repository.ProductoRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoRepository productoRepo;

    public ProductoController(ProductoRepository productoRepo) {
        this.productoRepo = productoRepo;
    }

    @GetMapping
    public List<Producto> listar(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String q) {
        if (q != null && !q.isBlank()) {
            return productoRepo.buscarPorNombre(q);
        }
        if (categoria != null && !categoria.isBlank()) {
            return productoRepo.findByCategoriaAndActivoTrue(categoria);
        }
        return productoRepo.findByActivoTrue();
    }

    @GetMapping("/{codigo}")
    public ResponseEntity<Producto> buscarPorCodigo(@PathVariable String codigo) {
        return productoRepo.findByCodigo(codigo)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Producto crear(@RequestBody Producto producto) {
        return productoRepo.save(producto);
    }
}
