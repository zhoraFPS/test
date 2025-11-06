# Magento Shop Integration - VfL Bochum

## Übersicht

Magento (Adobe Commerce) hat eine vollständige REST API für:
- ✅ Kundenbestellungen
- ✅ Bestellhistorie
- ✅ Rechnungen
- ✅ Lieferstatus
- ✅ Retouren
- ✅ Produktkatalog
- ✅ Warenkorb

---

## 1. 🔑 Magento API Authentifizierung

### Option A: Customer Token (User-spezifisch)

**Für einzelne Kunden (im Self-Service Portal):**

```bash
# Login mit Magento-Credentials
POST https://vfl-shop.de/rest/V1/integration/customer/token

Body:
{
  "username": "customer@example.com",
  "password": "customer_password"
}

Response:
"eyJraWQiOiIxIiwiYWxnIjoiSFMyNTYifQ..."  # Customer Token
```

**Problem:** User müssten sich separat im Shop einloggen.

**Lösung:** VfL.ID <-> Magento Kundennummer-Verknüpfung!

### Option B: Admin Token (Server-to-Server)

**Für Backend-API-Zugriff:**

```bash
POST https://vfl-shop.de/rest/V1/integration/admin/token

Body:
{
  "username": "admin_user",
  "password": "admin_password"
}

Response:
"eyJraWQiOiIxIiwiYWxnIjoiSFMyNTYifQ..."  # Admin Token
```

**Vorteil:** Kann alle Kunden-Daten abrufen
**Empfohlen für:** Self-Service Portal Backend

---

## 2. 👥 VfL.ID ↔ Magento Kunden-Verknüpfung

### Methode 1: E-Mail als Schlüssel (Einfachste Lösung)

```typescript
// 1. User-Email aus VfL.ID Session
const session = await getServerSession();
const email = session.user.email;

// 2. Magento Customer via Email suchen
GET https://vfl-shop.de/rest/V1/customers/search?searchCriteria[filter_groups][0][filters][0][field]=email&searchCriteria[filter_groups][0][filters][0][value]={email}

Response:
{
  "items": [{
    "id": 123,
    "email": "user@example.com",
    "firstname": "Max",
    "lastname": "Mustermann",
    "created_at": "2024-01-15"
  }]
}
```

### Methode 2: Custom Attribute "vfl_id" in Magento

**In Magento einrichten:**
- Custom Customer Attribute "vfl_id" anlegen
- Bei Registrierung: VfL.ID User-ID speichern

```typescript
// Magento Customer via vfl_id suchen
GET https://vfl-shop.de/rest/V1/customers/search?searchCriteria[filter_groups][0][filters][0][field]=vfl_id&searchCriteria[filter_groups][0][filters][0][value]={user_id}
```

### Methode 3: VfL.ID Custom Attribute "magento_customer_id"

**In VfL.ID speichern:**

```typescript
// Nach erster Verknüpfung speichern
await vflAPI.updateCustomAttributes(userId, {
  magento_customer_id: "123"
});

// Später abrufen
const attrs = await vflAPI.getCustomAttributes(userId);
const magentoId = attrs.find(a => a.name === 'magento_customer_id')?.value;
```

**Empfehlung:** Kombination aus Methode 1 + 3 (E-Mail als Fallback, Custom Attribute für Performance)

---

## 3. 🛒 Magento Orders API

### Bestellungen eines Kunden abrufen

```typescript
// Alle Bestellungen eines Kunden
GET https://vfl-shop.de/rest/V1/orders?searchCriteria[filter_groups][0][filters][0][field]=customer_id&searchCriteria[filter_groups][0][filters][0][value]={customer_id}

Response:
{
  "items": [
    {
      "entity_id": 12345,
      "increment_id": "000012345",  // Order Number
      "created_at": "2024-11-01 14:30:00",
      "status": "processing",
      "state": "processing",
      "grand_total": 89.99,
      "subtotal": 79.99,
      "shipping_amount": 5.00,
      "tax_amount": 5.00,
      "discount_amount": 0,
      "base_currency_code": "EUR",

      // Billing Address
      "billing_address": {
        "firstname": "Max",
        "lastname": "Mustermann",
        "street": ["Musterstraße 123"],
        "city": "Bochum",
        "postcode": "44801",
        "country_id": "DE",
        "telephone": "+49123456789"
      },

      // Items
      "items": [
        {
          "item_id": 456,
          "name": "VfL Bochum Trikot Home 24/25",
          "sku": "VFL-TRIKOT-HOME-L",
          "qty_ordered": 1,
          "price": 79.99,
          "row_total": 79.99
        }
      ],

      // Payment
      "payment": {
        "method": "paypal_express",
        "additional_information": []
      },

      // Shipping
      "shipping_description": "DHL Standard"
    }
  ],
  "total_count": 15
}
```

### Einzelne Bestellung abrufen

```typescript
GET https://vfl-shop.de/rest/V1/orders/{orderId}
```

### Bestellungen filtern

```typescript
// Nur offene Bestellungen
GET /rest/V1/orders?searchCriteria[filter_groups][0][filters][0][field]=status&searchCriteria[filter_groups][0][filters][0][value]=processing

// Zeitraum-Filter
GET /rest/V1/orders?searchCriteria[filter_groups][0][filters][0][field]=created_at&searchCriteria[filter_groups][0][filters][0][value]=2024-01-01&searchCriteria[filter_groups][0][filters][0][condition_type]=gteq

// Sortierung
GET /rest/V1/orders?searchCriteria[sortOrders][0][field]=created_at&searchCriteria[sortOrders][0][direction]=DESC

// Pagination
GET /rest/V1/orders?searchCriteria[pageSize]=10&searchCriteria[currentPage]=1
```

---

## 4. 📄 Rechnungen & Lieferscheine

### Rechnungen abrufen

```typescript
// Rechnungen eines Kunden
GET /rest/V1/invoices?searchCriteria[filter_groups][0][filters][0][field]=customer_id&searchCriteria[filter_groups][0][filters][0][value]={customer_id}

// Rechnung einer Bestellung
GET /rest/V1/invoices?searchCriteria[filter_groups][0][filters][0][field]=order_id&searchCriteria[filter_groups][0][filters][0][value]={order_id}
```

### Lieferscheine (Shipments)

```typescript
GET /rest/V1/shipments?searchCriteria[filter_groups][0][filters][0][field]=order_id&searchCriteria[filter_groups][0][filters][0][value]={order_id}

Response:
{
  "items": [{
    "entity_id": 789,
    "order_id": 12345,
    "created_at": "2024-11-02 10:15:00",
    "tracks": [{
      "track_number": "DHL12345678",
      "carrier_code": "dhl",
      "title": "DHL"
    }]
  }]
}
```

---

## 5. 🔄 Retouren (RMA)

```typescript
// Retouren eines Kunden
GET /rest/V1/returns?searchCriteria[filter_groups][0][filters][0][field]=customer_id&searchCriteria[filter_groups][0][filters][0][value]={customer_id}
```

---

## 6. 📦 Produktinformationen

```typescript
// Produkt-Details
GET /rest/V1/products/{sku}

// Produktbilder
GET /rest/V1/products/{sku}/media

// Produktkatalog
GET /rest/V1/products?searchCriteria[filter_groups][0][filters][0][field]=status&searchCriteria[filter_groups][0][filters][0][value]=1
```

---

## 7. 💻 Implementation im Self-Service Portal

### Umgebungsvariablen

`.env.local`:
```env
# Magento Shop API
MAGENTO_API_URL=https://vfl-shop.de
MAGENTO_ADMIN_USERNAME=api_user
MAGENTO_ADMIN_PASSWORD=secure_password

# Optional: Integration Token (besser als Username/Password)
MAGENTO_INTEGRATION_TOKEN=your_integration_token_here
```

### Magento API Helper-Klasse

`lib/magento-api.ts`:
```typescript
export class MagentoAPI {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  // Authentifizierung mit Admin Token
  async authenticate(username: string, password: string) {
    const response = await fetch(`${this.baseUrl}/rest/V1/integration/admin/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) throw new Error('Magento authentication failed');

    this.token = await response.json();
    return this.token;
  }

  // Kunde via E-Mail finden
  async getCustomerByEmail(email: string) {
    const searchCriteria = {
      searchCriteria: {
        filter_groups: [{
          filters: [{
            field: 'email',
            value: email,
            condition_type: 'eq'
          }]
        }]
      }
    };

    const params = new URLSearchParams();
    this.buildSearchParams(params, searchCriteria.searchCriteria);

    const response = await fetch(
      `${this.baseUrl}/rest/V1/customers/search?${params}`,
      {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const data = await response.json();
    return data.items[0] || null;
  }

  // Bestellungen eines Kunden abrufen
  async getCustomerOrders(customerId: number, options = {}) {
    const searchCriteria = {
      searchCriteria: {
        filter_groups: [{
          filters: [{
            field: 'customer_id',
            value: customerId.toString(),
            condition_type: 'eq'
          }]
        }],
        sortOrders: [{
          field: 'created_at',
          direction: 'DESC'
        }],
        pageSize: options.pageSize || 10,
        currentPage: options.currentPage || 1
      }
    };

    const params = new URLSearchParams();
    this.buildSearchParams(params, searchCriteria.searchCriteria);

    const response = await fetch(
      `${this.baseUrl}/rest/V1/orders?${params}`,
      {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return await response.json();
  }

  // Einzelne Bestellung abrufen
  async getOrder(orderId: number) {
    const response = await fetch(
      `${this.baseUrl}/rest/V1/orders/${orderId}`,
      {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return await response.json();
  }

  // Rechnungen abrufen
  async getOrderInvoices(orderId: number) {
    const searchCriteria = {
      searchCriteria: {
        filter_groups: [{
          filters: [{
            field: 'order_id',
            value: orderId.toString(),
            condition_type: 'eq'
          }]
        }]
      }
    };

    const params = new URLSearchParams();
    this.buildSearchParams(params, searchCriteria.searchCriteria);

    const response = await fetch(
      `${this.baseUrl}/rest/V1/invoices?${params}`,
      {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return await response.json();
  }

  // Lieferstatus abrufen
  async getOrderShipments(orderId: number) {
    const searchCriteria = {
      searchCriteria: {
        filter_groups: [{
          filters: [{
            field: 'order_id',
            value: orderId.toString(),
            condition_type: 'eq'
          }]
        }]
      }
    };

    const params = new URLSearchParams();
    this.buildSearchParams(params, searchCriteria.searchCriteria);

    const response = await fetch(
      `${this.baseUrl}/rest/V1/shipments?${params}`,
      {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return await response.json();
  }

  // Helper: SearchCriteria zu URL-Params konvertieren
  private buildSearchParams(params: URLSearchParams, criteria: any, prefix = 'searchCriteria') {
    Object.entries(criteria).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (typeof item === 'object') {
            this.buildSearchParams(params, item, `${prefix}[${key}][${index}]`);
          } else {
            params.append(`${prefix}[${key}][${index}]`, item);
          }
        });
      } else if (typeof value === 'object') {
        this.buildSearchParams(params, value, `${prefix}[${key}]`);
      } else {
        params.append(`${prefix}[${key}]`, value);
      }
    });
  }
}
```

---

## 8. 🚀 API-Route für Portal

`app/api/shop/orders/route.ts`:
```typescript
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { MagentoAPI } from "@/lib/magento-api";
import { VflAPI } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Magento API initialisieren
    const magento = new MagentoAPI(process.env.MAGENTO_API_URL!);
    await magento.authenticate(
      process.env.MAGENTO_ADMIN_USERNAME!,
      process.env.MAGENTO_ADMIN_PASSWORD!
    );

    // 2. Magento Customer ID ermitteln
    let magentoCustomerId: number | null = null;

    // Option A: Aus VfL.ID Custom Attributes holen (schnell)
    const vflAPI = new VflAPI((session as any).accessToken);
    const attributes = await vflAPI.getCustomAttributes((session.user as any).id);
    const cachedId = attributes.find(a => a.name === 'magento_customer_id')?.value;

    if (cachedId) {
      magentoCustomerId = parseInt(cachedId);
    } else {
      // Option B: Via E-Mail suchen (langsamer, Fallback)
      const customer = await magento.getCustomerByEmail(session.user.email!);
      if (customer) {
        magentoCustomerId = customer.id;

        // Für zukünftige Requests cachen
        await vflAPI.updateCustomAttributes((session.user as any).id, {
          magento_customer_id: customer.id.toString()
        });
      }
    }

    if (!magentoCustomerId) {
      return NextResponse.json({ orders: [], message: "No Magento account found" });
    }

    // 3. Bestellungen abrufen
    const ordersData = await magento.getCustomerOrders(magentoCustomerId);

    // 4. Mit zusätzlichen Infos anreichern
    const enrichedOrders = await Promise.all(
      ordersData.items.map(async (order: any) => {
        // Lieferstatus abrufen
        const shipments = await magento.getOrderShipments(order.entity_id);

        return {
          id: order.entity_id,
          orderNumber: order.increment_id,
          date: order.created_at,
          status: order.status,
          state: order.state,
          total: order.grand_total,
          currency: order.base_currency_code,
          items: order.items.map((item: any) => ({
            name: item.name,
            sku: item.sku,
            qty: item.qty_ordered,
            price: item.price
          })),
          shippingAddress: order.extension_attributes?.shipping_assignments?.[0]?.shipping?.address,
          billingAddress: order.billing_address,
          trackingNumber: shipments.items[0]?.tracks?.[0]?.track_number || null,
          carrier: shipments.items[0]?.tracks?.[0]?.title || null
        };
      })
    );

    return NextResponse.json({
      orders: enrichedOrders,
      total: ordersData.total_count
    });
  } catch (error) {
    console.error("Magento API Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
```

---

## 9. 📱 Frontend: Orders-Seite

Siehe separates File: `app/orders/page.tsx`

---

## 10. 🔐 Sicherheit & Best Practices

### ✅ DO's:
- Admin Token im Backend speichern (nie im Frontend!)
- Token regelmäßig erneuern (Magento Tokens ablaufen)
- Rate Limiting implementieren
- Caching für Customer ID (Custom Attributes)
- Error Handling für fehlende Kunden

### ❌ DON'Ts:
- Niemals Magento Admin-Credentials im Frontend
- Nicht bei jedem Request neu authentifizieren
- Keine sensiblen Zahlungsdaten im Frontend speichern

---

## 11. 📊 Order-Status-Übersetzung

```typescript
const ORDER_STATUS_LABELS = {
  'pending': 'Ausstehend',
  'processing': 'In Bearbeitung',
  'complete': 'Abgeschlossen',
  'closed': 'Geschlossen',
  'canceled': 'Storniert',
  'holded': 'Zurückgestellt',
  'payment_review': 'Zahlungsprüfung'
};

const ORDER_STATUS_COLORS = {
  'pending': 'bg-yellow-100 text-yellow-800',
  'processing': 'bg-blue-100 text-blue-800',
  'complete': 'bg-green-100 text-green-800',
  'canceled': 'bg-red-100 text-red-800'
};
```

---

## 12. 🎯 Nächste Schritte

1. **Magento Admin-Account für API erstellen**
   - Integration in Magento anlegen
   - Access Token generieren

2. **Customer Attribute "vfl_id" in Magento anlegen** (optional)
   - Für bessere Verknüpfung

3. **Custom Attribute "magento_customer_id" in VfL.ID anlegen**
   - Für Performance-Caching

4. **Testen:**
   - Customer-Suche via E-Mail
   - Order-Abruf
   - Tracking-Nummer-Anzeige

---

## 📚 Magento API Dokumentation

- **REST API Docs:** https://adobe-commerce.redoc.ly/
- **Developer Guide:** https://developer.adobe.com/commerce/webapi/rest/
- **Authentication:** https://developer.adobe.com/commerce/webapi/get-started/authentication/
