import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getMagentoAPI, MagentoAPI } from "@/lib/magento-api";
import { VflAPI } from "@/lib/api";
import { getMockOrders } from "@/lib/mock-orders";

// Development Mode: Nutze Mock-Daten wenn kein Magento Token konfiguriert ist
const USE_MOCK_DATA = !process.env.MAGENTO_INTEGRATION_TOKEN ||
                      process.env.USE_MOCK_ORDERS === "true";

/**
 * GET /api/shop/orders - Holt Bestellungen des Users aus Magento (oder Mock-Daten im Dev-Modus)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Development-Modus: Gib Mock-Daten zurück
    if (USE_MOCK_DATA) {
      console.log("[Shop API] Using MOCK data (Development Mode)");
      return NextResponse.json(getMockOrders());
    }

    const user = session.user;
    const userId = (user as any).id;
    const accessToken = (session as any).accessToken;

    // 1. Magento API initialisieren
    const magento = await getMagentoAPI();

    // 2. Magento Customer ID ermitteln
    let magentoCustomerId: number | null = null;

    try {
      // Option A: Aus VfL.ID Custom Attributes holen (Performance-Optimierung)
      if (accessToken) {
        const vflAPI = new VflAPI(accessToken);
        const attributes = await vflAPI.getCustomAttributes(userId);
        const cachedId = attributes.find(
          (a) => a.name === "magento_customer_id"
        )?.value;

        if (cachedId) {
          magentoCustomerId = parseInt(cachedId);
          console.log(`[Shop API] Using cached Magento Customer ID: ${magentoCustomerId}`);
        }
      }

      // Option B: Via E-Mail suchen (Fallback)
      if (!magentoCustomerId && user.email) {
        console.log(`[Shop API] Searching Magento customer by email: ${user.email}`);
        const customer = await magento.getCustomerByEmail(user.email);

        if (customer) {
          magentoCustomerId = customer.id;
          console.log(`[Shop API] Found Magento Customer ID: ${magentoCustomerId}`);

          // Für zukünftige Requests in VfL.ID cachen
          if (accessToken) {
            try {
              const vflAPI = new VflAPI(accessToken);
              await vflAPI.updateCustomAttributes(userId, {
                magento_customer_id: customer.id.toString(),
              });
              console.log(`[Shop API] Cached Magento Customer ID in VfL.ID`);
            } catch (error) {
              console.error("[Shop API] Failed to cache Magento Customer ID:", error);
            }
          }
        } else {
          console.log(`[Shop API] No Magento customer found for email: ${user.email}`);
        }
      }
    } catch (error) {
      console.error("[Shop API] Error finding Magento customer:", error);
    }

    if (!magentoCustomerId) {
      return NextResponse.json({
        orders: [],
        total: 0,
        message: "Kein Magento-Konto gefunden. Bitte registriere dich im Shop.",
      });
    }

    // 3. Query-Parameter für Pagination
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");

    // 4. Bestellungen abrufen
    const ordersData = await magento.getCustomerOrders(magentoCustomerId, {
      currentPage: page,
      pageSize: pageSize,
    });

    console.log(`[Shop API] Found ${ordersData.total_count} orders for customer ${magentoCustomerId}`);

    // 5. Bestellungen mit zusätzlichen Infos anreichern
    const enrichedOrders = await Promise.all(
      ordersData.items.map(async (order) => {
        try {
          // Lieferstatus abrufen
          const shipments = await magento.getOrderShipments(order.entity_id);
          const tracking = shipments[0]?.tracks?.[0];

          // Shipping Address
          const shippingAddress =
            order.extension_attributes?.shipping_assignments?.[0]?.shipping?.address;

          return {
            id: order.entity_id,
            orderNumber: order.increment_id,
            date: order.created_at,
            status: order.status,
            statusLabel: MagentoAPI.translateStatus(order.status),
            statusColor: MagentoAPI.getStatusColor(order.status),
            state: order.state,
            total: order.grand_total,
            subtotal: order.subtotal,
            shippingAmount: order.shipping_amount,
            taxAmount: order.tax_amount,
            discountAmount: order.discount_amount,
            currency: order.base_currency_code,
            items: order.items.map((item) => ({
              id: item.item_id,
              name: item.name,
              sku: item.sku,
              qty: item.qty_ordered,
              price: item.price,
              rowTotal: item.row_total,
            })),
            shippingAddress: shippingAddress
              ? {
                  name: `${shippingAddress.firstname} ${shippingAddress.lastname}`,
                  street: shippingAddress.street.join(", "),
                  city: shippingAddress.city,
                  postcode: shippingAddress.postcode,
                  country: shippingAddress.country_id,
                  phone: shippingAddress.telephone,
                }
              : null,
            billingAddress: order.billing_address
              ? {
                  name: `${order.billing_address.firstname} ${order.billing_address.lastname}`,
                  street: order.billing_address.street.join(", "),
                  city: order.billing_address.city,
                  postcode: order.billing_address.postcode,
                  country: order.billing_address.country_id,
                  phone: order.billing_address.telephone,
                }
              : null,
            tracking: tracking
              ? {
                  number: tracking.track_number,
                  carrier: tracking.title,
                  carrierCode: tracking.carrier_code,
                }
              : null,
            paymentMethod: order.payment?.method || null,
            shippingDescription: order.shipping_description || null,
          };
        } catch (error) {
          console.error(`[Shop API] Error enriching order ${order.entity_id}:`, error);
          // Return basic order info if enrichment fails
          return {
            id: order.entity_id,
            orderNumber: order.increment_id,
            date: order.created_at,
            status: order.status,
            statusLabel: MagentoAPI.translateStatus(order.status),
            statusColor: MagentoAPI.getStatusColor(order.status),
            total: order.grand_total,
            currency: order.base_currency_code,
            items: order.items.map((item) => ({
              id: item.item_id,
              name: item.name,
              sku: item.sku,
              qty: item.qty_ordered,
              price: item.price,
            })),
          };
        }
      })
    );

    return NextResponse.json({
      orders: enrichedOrders,
      total: ordersData.total_count,
      page,
      pageSize,
      totalPages: Math.ceil(ordersData.total_count / pageSize),
    });
  } catch (error) {
    console.error("[Shop API] Error:", error);
    return NextResponse.json(
      {
        error: "Fehler beim Laden der Bestellungen",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
