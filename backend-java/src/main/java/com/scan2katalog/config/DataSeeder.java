package com.scan2katalog.config;

import com.scan2katalog.model.*;
import com.scan2katalog.repository.ClienteRepository;
import com.scan2katalog.repository.ProductoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(ProductoRepository productoRepo, ClienteRepository clienteRepo) {
        return args -> {
            if (productoRepo.count() > 0) return;

            productoRepo.save(new ProductoEstandar("00368", "Labial COLORFIX Barra Pimienta Caliente", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00369", "Labial COLORFIX Barra Rojo Imparable", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00376", "Labial COLORFIX Barra Rojo Seductor", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00384", "Labial COLORFIX Barra Rojo Actitud", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00389", "Labial COLORFIX Barra Vino Chic", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00391", "Labial COLORFIX Barra Vino Seductor", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00395", "Labial COLORFIX Barra Fucsia Express", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00396", "Labial COLORFIX Barra Coral Natural", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00397", "Labial COLORFIX Barra Nude Art", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00398", "Labial COLORFIX Barra Fucsia Sorprendente", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00405", "Labial COLORFIX Barra Rosa Soñadora", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00426", "Labial COLORFIX Barra Rojo Energía", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00429", "Labial COLORFIX Barra Fucsia Aura", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00431", "Labial COLORFIX Barra Rosa Esencial", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00435", "Labial COLORFIX Barra Rojo Poderosa", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("00436", "Labial COLORFIX Barra Vino Luchadora", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("07532", "Labial COLORFIX Barra Rosa Guerrera", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("10422", "Labial COLORFIX Barra Rojo Valentín", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("10423", "Labial COLORFIX Barra Vino Latido", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("10481", "Labial COLORFIX Barra Rosa Suspiro", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("10551", "Labial COLORFIX Barra Nude Lazos", 5990, "Maquillaje", 12));
            productoRepo.save(new ProductoEstandar("10552", "Labial COLORFIX Barra Nude Pétalo", 5990, "Maquillaje", 12));

            productoRepo.save(new ProductoEstandar("100491", "Pack x2 Labiales COLORFIX Barra", 11980, "Pack", 25));
            productoRepo.save(new ProductoPromocional("101500", "Pack Elige tus 3 favoritos", 52770, "Pack", 30, 0.5077));
            productoRepo.save(new ProductoEstandar("101623", "Pack x3 Crema Facial TAC 200g", 35970, "Cuidado Facial", 45));

            System.out.println("=== Datos de prueba cargados: " + productoRepo.count() + " productos ===");

            clienteRepo.save(new Cliente("Maria", "56912345678", "maria@gmail.com"));
            clienteRepo.save(new Cliente("Juan", "56987654321", "juan@gmail.com"));
            System.out.println("=== Clientes de prueba cargados ===");
        };
    }
}
