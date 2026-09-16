package com.twince.service;

import com.twince.domain.Inventory;
import com.twince.domain.Order;
import com.twince.domain.OrderItem;
import com.twince.domain.OrderStatus;
import com.twince.domain.Product;
import com.twince.domain.Role;
import com.twince.domain.User;
import com.twince.dto.CheckoutRequest;
import com.twince.dto.OrderItemRequest;
import com.twince.dto.OrderResponse;
import com.twince.exception.InsufficientStockException;
import com.twince.repository.InventoryRepository;
import com.twince.repository.OrderRepository;
import com.twince.repository.ProductRepository;
import com.twince.repository.UserRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service("orderServiceV2")
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final UserRepository userRepository;

    @Transactional
    public OrderResponse processCheckout(String userEmail, CheckoutRequest request) {
        if (request == null || request.items() == null || request.items().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Checkout items cannot be empty");
        }

        // 1. Ambil entity User berdasarkan userEmail atau buat fallback GUEST_USER jika belum ada
        User user = userRepository.findByEmail(userEmail)
                .orElseGet(() -> userRepository.save(User.builder()
                        .email(userEmail)
                        .password("NO_PASSWORD_GUEST")
                        .fullName("GUEST_USER".equalsIgnoreCase(userEmail) || userEmail.contains("guest") ? "Guest Customer" : userEmail)
                        .role(Role.ROLE_CUSTOMER)
                        .build()));

        // 2. Inisialisasi Order baru
        Order order = Order.builder()
                .user(user)
                .status(OrderStatus.PENDING)
                .shippingAddress(request.shippingAddress())
                .notes(request.notes())
                .items(new ArrayList<>())
                .totalAmount(BigDecimal.ZERO)
                .createdAt(Instant.now())
                .build();

        BigDecimal totalAmount = BigDecimal.ZERO;

        // 3. Loop setiap item pada request dan validasi stok secara atomik
        for (OrderItemRequest item : request.items()) {
            Long productId = item.productId();
            int requestedQty = item.quantity();

            // Panggil method inventoryRepository.findByProductIdWithPessimisticLock
            Inventory inventory = inventoryRepository.findByProductIdWithPessimisticLock(productId)
                    .orElseGet(() -> {
                        Product p = productRepository.findById(productId)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: " + productId));
                        int initialStock = p.getStockQuantity() != null ? p.getStockQuantity() : 10;
                        Inventory newInv = Inventory.builder()
                                .product(p)
                                .stock(initialStock)
                                .build();
                        return inventoryRepository.save(newInv);
                    });

            // Validasi ketersediaan stok
            if (inventory.getStock() == null || inventory.getStock() < requestedQty) {
                int availableStock = inventory.getStock() == null ? 0 : inventory.getStock();
                String productName = inventory.getProduct() != null ? inventory.getProduct().getName() : "ID " + productId;
                throw new InsufficientStockException(
                        "Insufficient stock for product '" + productName + "'. Requested: " + requestedQty + ", Available: " + availableStock);
            }

            // Kurangi jumlah stok di entitas Inventory dan save
            inventory.setStock(inventory.getStock() - requestedQty);
            inventoryRepository.save(inventory);

            // Ambil snapshot harga saat ini (priceAtOrder)
            Product product = inventory.getProduct();
            if (product == null) {
                product = productRepository.findById(productId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: " + productId));
            }

            // Sinkronkan juga ke Product.stockQuantity
            product.setStockQuantity(inventory.getStock());
            productRepository.save(product);

            BigDecimal priceAtOrder = product.getPrice();
            BigDecimal itemTotal = priceAtOrder.multiply(BigDecimal.valueOf(requestedQty));
            totalAmount = totalAmount.add(itemTotal);

            // Buat OrderItem dengan snapshot harga
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(requestedQty)
                    .priceAtOrder(priceAtOrder)
                    .build();

            order.addItem(orderItem);
        }

        // 4. Set total amount dan status
        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.PENDING);

        // 5. Simpan Order ke OrderRepository dan kembalikan OrderResponse
        Order savedOrder = orderRepository.save(order);
        return OrderResponse.fromEntity(savedOrder);
    }
}
