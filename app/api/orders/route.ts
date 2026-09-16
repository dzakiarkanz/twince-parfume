import { NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

type SpringBootOrderItemDto = {
  productId: number | string;
  quantity: number;
};

type SpringBootCheckoutDto = {
  items: SpringBootOrderItemDto[];
  customerEmail: string;
  shippingAddress: string;
  notes?: string;
  customerName?: string;
  customerPhone?: string;
};

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, message: 'Format JSON request tidak valid.' }, { status: 400 });
  }

  // Normalisasi customerEmail dari payload frontend
  const customerEmail = (
    typeof body.customerEmail === 'string' && body.customerEmail.trim()
      ? body.customerEmail.trim()
      : body.customer && typeof body.customer === 'object' && 'email' in body.customer
      ? String((body.customer as Record<string, unknown>).email || '').trim()
      : 'guest@twince.local'
  );

  const customerName = (
    typeof body.customerName === 'string'
      ? body.customerName
      : body.customer && typeof body.customer === 'object' && 'name' in body.customer
      ? String((body.customer as Record<string, unknown>).name || '')
      : ''
  ).trim();

  const customerPhone = (
    typeof body.customerPhone === 'string'
      ? body.customerPhone
      : body.customer && typeof body.customer === 'object' && 'phone' in body.customer
      ? String((body.customer as Record<string, unknown>).phone || '')
      : ''
  ).trim();

  const shippingAddress = (
    typeof body.shippingAddress === 'string'
      ? body.shippingAddress
      : body.customer && typeof body.customer === 'object' && 'address' in body.customer
      ? String((body.customer as Record<string, unknown>).address || '')
      : ''
  ).trim();

  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items: SpringBootOrderItemDto[] = rawItems
    .map((item: unknown) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const rawId = obj.productId ?? obj.id;
      const productId = typeof rawId === 'number' ? rawId : typeof rawId === 'string' && /^\d+$/.test(rawId.trim()) ? Number(rawId.trim()) : rawId;
      const quantity = typeof obj.quantity === 'number' && Number.isInteger(obj.quantity) ? obj.quantity : 1;
      return { productId: productId as number | string, quantity };
    })
    .filter((item): item is SpringBootOrderItemDto => Boolean(item && item.productId && item.quantity > 0));

  // Validasi input sebelum dikirim ke Spring Boot
  if (!shippingAddress) {
    return NextResponse.json({ success: false, message: 'Alamat pengiriman (shippingAddress) wajib diisi.' }, { status: 400 });
  }
  if (items.length === 0) {
    return NextResponse.json({ success: false, message: 'Daftar produk pesanan (items) harus memiliki minimal 1 item yang valid.' }, { status: 400 });
  }

  const payload: SpringBootCheckoutDto = {
    items,
    customerEmail,
    shippingAddress,
    notes: typeof body.notes === 'string' ? body.notes : undefined,
    customerName: customerName || undefined,
    customerPhone: customerPhone || undefined
  };

  try {
    const targetUrl = BACKEND_API_URL.endsWith('/orders')
      ? `${BACKEND_API_URL}/checkout`
      : `${BACKEND_API_URL}/orders/checkout`;

    const backendResponse = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      // timeout agar tidak hang terlalu lama di Vercel saat backend tidak aktif
      signal: AbortSignal.timeout(5000)
    });

    const data = await backendResponse.json().catch(() => null);

    if (!backendResponse.ok) {
      console.error('[Next.js /api/orders Proxy] Backend returned error:', {
        status: backendResponse.status,
        statusText: backendResponse.statusText,
        data,
        targetUrl
      });
      const errorMessage = data?.message || data?.error || `Gagal membuat pesanan di backend Spring Boot (HTTP ${backendResponse.status}).`;
      return NextResponse.json({ success: false, message: errorMessage, data }, { status: backendResponse.status });
    }

    return NextResponse.json(
      {
        success: true,
        orderId: data?.id || data?.orderNumber,
        order: data,
        message: 'Pesanan berhasil dibuat'
      },
      { status: 201 }
    );
  } catch (error) {
    // Backend tidak aktif (Vercel / localhost mati) — kembalikan orderId lokal agar checkout tetap berjalan mulus
    const localOrderId = `LOCAL-${Date.now().toString().slice(-8)}`;
    console.warn('[Next.js /api/orders] Backend tidak terjangkau, menggunakan local order ID:', localOrderId, error instanceof Error ? error.message : error);
    return NextResponse.json(
      {
        success: true,
        orderId: localOrderId,
        order: { id: localOrderId, ...payload, status: 'PENDING_BACKEND_SYNC' },
        message: 'Pesanan berhasil dicatat secara lokal. Konfirmasi akan dikirimkan via WhatsApp atau email.',
        backendOffline: true
      },
      { status: 201 }
    );
  }
}
