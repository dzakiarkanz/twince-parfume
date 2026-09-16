package com.twince.config;

import com.twince.domain.Inventory;
import com.twince.domain.Product;
import com.twince.repository.InventoryRepository;
import com.twince.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;

    private record SeedItem(
            String name,
            String slug,
            String sku,
            String category,
            BigDecimal price,
            int stock,
            String topNotes,
            String heartNotes,
            String baseNotes,
            String description,
            String imageUrl
    ) {}

    @Override
    @Transactional
    public void run(String... args) {
        log.info(">> [DATA SEEDER] Memeriksa ketersediaan 8 varian parfum mewah TWINCE...");

        List<SeedItem> seedItems = List.of(
                new SeedItem(
                        "Velvet Santal Extrait",
                        "velvet-santal",
                        "TW-VS-50ML",
                        "Woody",
                        BigDecimal.valueOf(1450000),
                        50,
                        "Cardamom, Calabrian Bergamot",
                        "Florentine Iris, French Violet",
                        "Australian Sandalwood, Cedarwood, Warm Amber",
                        "Aroma kehangatan kayu cendana Australia berpadu rempah kapulaga aromatik dan sentuhan mewah bedak iris.",
                        "/images/products/velvet-santal.webp"
                ),
                new SeedItem(
                        "Oud Nocturne",
                        "oud-nocturne",
                        "TW-ON-50ML",
                        "Woody",
                        BigDecimal.valueOf(1850000),
                        35,
                        "Incense, Pink Pepper",
                        "Smoky Agarwood, Tuscan Leather",
                        "Natural Ambergris, Dark Labdanum",
                        "Intensitas misterius gaharu berasap yang dibalut kulit Italia dan keanggunan abadi ambergris.",
                        "/images/products/oud-nocturne.webp"
                ),
                new SeedItem(
                        "Rose Imperiale",
                        "rose-imperiale",
                        "TW-RI-50ML",
                        "Floral",
                        BigDecimal.valueOf(1250000),
                        60,
                        "Pink Pepper, Wild Lychee",
                        "Damask Rose, Taif Rose Petals",
                        "Cashmeran, Warm Amber, White Musk",
                        "Mahakarya floral yang megah dari mawar Damask segar dengan sengatan pedas merica merah muda dan kelembutan cashmeran.",
                        "/images/products/rose-imperiale.webp"
                ),
                new SeedItem(
                        "Citrus Bergamota",
                        "citrus-bergamota",
                        "TW-CB-50ML",
                        "Fresh",
                        BigDecimal.valueOf(980000),
                        80,
                        "Calabrian Bergamot, Petitgrain, Lemon Zest",
                        "Tunisian Neroli, Orange Blossom",
                        "Haitian Vetiver, White Cedar",
                        "Sensasi ledakan kesegaran citrus Mediterania yang membangkitkan energi murni, dihiasi kelopak neroli dan vetiver basah.",
                        "/images/products/citrus-bergamota.webp"
                ),
                new SeedItem(
                        "Vanilla Bourbon Absolu",
                        "vanilla-bourbon",
                        "TW-VB-50ML",
                        "Gourmand",
                        BigDecimal.valueOf(1350000),
                        45,
                        "Aged Caribbean Rum, Brown Sugar",
                        "Madagascar Vanilla Bourbon, Benzoin",
                        "Roasted Tonka Bean, Caramelized Amber",
                        "Kelembutan gourmand adiktif dari ekstrak vanila hitam Madagaskar, diperkaya aged rum dan kacang tonka panggang.",
                        "/images/products/vanilla-bourbon.webp"
                ),
                new SeedItem(
                        "Marine Sauvage",
                        "marine-sauvage",
                        "TW-MS-50ML",
                        "Fresh",
                        BigDecimal.valueOf(1150000),
                        70,
                        "Sea Salt Accord, Ocean Ozone",
                        "Mineral Sage, Crisp Juniper",
                        "Weathered Driftwood, Sun-bleached Cedar",
                        "Embusan angin laut liar beraroma garam samudra dan sage mineral yang menyelimuti kayu apung pesisir pantai karang.",
                        "/images/products/marine-sauvage.webp"
                ),
                new SeedItem(
                        "Matcha Euphoria",
                        "matcha-euphoria",
                        "TW-ME-50ML",
                        "Fresh",
                        BigDecimal.valueOf(1100000),
                        55,
                        "Ceremonial Uji Matcha, Bergamot Zest",
                        "Green Fig Leaf, White Tea",
                        "Clean White Musk, Cedar Leaves",
                        "Ketenangan meditatif dari serbuk matcha seremonial Jepang, daun ara hijau yang segar, dan selimut white musk yang bersih.",
                        "/images/products/matcha-euphoria.webp"
                ),
                new SeedItem(
                        "Tobacco Cuir",
                        "tobacco-cuir",
                        "TW-TC-50ML",
                        "Woody",
                        BigDecimal.valueOf(1600000),
                        40,
                        "Virginia Tobacco Leaf, Spiced Wild Honey",
                        "Bitter Cacao, Tonka Accord",
                        "Aged Leather, Smoky Woods",
                        "Pesona wibawa karismatik dari tembakau Virginia kering yang dicelupkan madu hangat, cokelat hitam pahit, dan kulit antik.",
                        "/images/products/tobacco-cuir.webp"
                )
        );

        List<Product> existingProducts = productRepository.findAll();
        int newlyAdded = 0;

        for (SeedItem item : seedItems) {
            boolean exists = existingProducts.stream()
                    .anyMatch(p -> (p.getSlug() != null && p.getSlug().equalsIgnoreCase(item.slug()))
                            || (p.getName() != null && p.getName().equalsIgnoreCase(item.name())));

            if (!exists) {
                Product product = Product.builder()
                        .name(item.name())
                        .slug(item.slug())
                        .sku(item.sku())
                        .category(item.category())
                        .price(item.price())
                        .stockQuantity(item.stock())
                        .topNotes(item.topNotes())
                        .heartNotes(item.heartNotes())
                        .baseNotes(item.baseNotes())
                        .description(item.description())
                        .imageUrl(item.imageUrl())
                        .concentration("Extrait de Parfum")
                        .isActive(true)
                        .build();

                Product savedProduct = productRepository.save(product);

                Inventory inventory = Inventory.builder()
                        .product(savedProduct)
                        .stock(item.stock())
                        .build();

                inventoryRepository.save(inventory);
                newlyAdded++;
                log.info(">> [DATA SEEDER] Terdaftar baru: {} (Stok: {})", item.name(), item.stock());
            } else {
                existingProducts.stream()
                        .filter(p -> (p.getSlug() != null && p.getSlug().equalsIgnoreCase(item.slug()))
                                || (p.getName() != null && p.getName().equalsIgnoreCase(item.name())))
                        .findFirst()
                        .ifPresent(p -> {
                            p.setImageUrl(item.imageUrl());
                            productRepository.save(p);
                        });
                log.info(">> [DATA SEEDER] Varian sudah terdaftar, gambar diperbarui: {}", item.name());
            }
        }

        log.info(">> [DATA SEEDER] Selesai seeding. Produk baru ditambahkan: {}, Total produk di katalog: {}.",
                newlyAdded, productRepository.count());
    }
}
