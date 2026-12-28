package com.twince.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CheckoutRequest(
    @NotEmpty(message = "Items list cannot be empty")
    @Valid
    List<OrderItemRequest> items,

    @Size(max = 255, message = "Email maksimal 255 karakter")
    String customerEmail,
    @Size(max = 255, message = "Alamat pengiriman maksimal 255 karakter")
    String shippingAddress,
    @Size(max = 255, message = "Catatan maksimal 255 karakter")
    String notes
) {}

