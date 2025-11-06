# Merchandising Shop Integration - Möglichkeiten

## Problem
Die VfL.ID API hat **keine direkten Shop/Order-Endpoints**.

## Lösungen

---

## ✅ Option 1: Plenigo Integration (Empfohlen)

### Was ist Plenigo?
Plenigo ist ein **Payment & Subscription Provider**, der auch E-Commerce unterstützt. Die VfL.ID API hat bereits eine Plenigo-Integration!

### Wie funktioniert's?

#### Schritt 1: Plenigo Customer ID aus VfL.ID API holen
```typescript
const response = await fetch(
  'https://vfl1848.unidy.de/api/v1/users/{user_id}?include_plugins_data=true',
  {
    headers: { Authorization: `Bearer ${accessToken}` }
  }
);

const user = await response.json();
const plenigoCustomerId = user.plenigo_customer_id;
```

#### Schritt 2: Plenigo API für Bestellungen aufrufen
```typescript
// Plenigo API Credentials benötigt (separater API-Key)
const plenigoResponse = await fetch(
  `https://api.plenigo.com/api/v3/customers/${plenigoCustomerId}/orders`,
  {
    headers: {
      'X-plenigo-token': process.env.PLENIGO_API_KEY
    }
  }
);

const orders = await plenigoResponse.json();
```

### Plenigo API Endpoints

**Bestellungen:**
```
GET /api/v3/orders?customerId={id}
GET /api/v3/orders/{orderId}
```

**Kaufhistorie:**
```
GET /api/v3/customers/{customerId}/purchases
GET /api/v3/customers/{customerId}/invoices
```

**Produkte:**
```
GET /api/v3/products
GET /api/v3/products/{productId}
```

### Vorteile:
✅ Bereits in VfL.ID integriert (Customer ID vorhanden)
✅ Professionelle E-Commerce-Lösung
✅ Payment-Processing inklusive
✅ Rechnungs-Management

### Nachteile:
❌ Benötigt separate Plenigo API-Credentials
❌ Eventuell Kosten für Plenigo API-Zugriff

### Dokumentation:
- Plenigo API Docs: https://api.plenigo.com/doc/v3/
- Plenigo Developer Portal: https://www.plenigo.com/developers

---

## ✅ Option 2: Custom Attributes für Order-Tracking

### Konzept
Speichere Order-Referenzen als Custom Attributes in der VfL.ID API.

### Implementation

#### Order erstellen und Referenz speichern
```typescript
// Nach erfolgreichem Kauf im Shop:
await fetch(`/api/v1/users/${userId}/custom_attributes`, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    custom_attributes: {
      last_order_id: "VFL-ORDER-12345",
      last_order_date: "2024-11-06",
      last_order_total: "89.99",
      total_lifetime_orders: "15",
      total_lifetime_spent: "1249.85"
    }
  })
});
```

#### Order-Historie als JSON-String
```typescript
const orderHistory = [
  {
    id: "VFL-ORDER-12345",
    date: "2024-11-06",
    total: 89.99,
    items: ["Trikot Home 24/25", "Schal"]
  },
  {
    id: "VFL-ORDER-12344",
    date: "2024-10-15",
    total: 45.00,
    items: ["Cap", "Aufkleber-Set"]
  }
];

await fetch(`/api/v1/users/${userId}/custom_attributes`, {
  method: 'PATCH',
  body: JSON.stringify({
    custom_attributes: {
      order_history: JSON.stringify(orderHistory)
    }
  })
});
```

#### Abrufen und Anzeigen
```typescript
const response = await fetch(`/api/v1/users/${userId}/custom_attributes`);
const attributes = await response.json();

const orderHistory = JSON.parse(
  attributes.find(a => a.name === 'order_history')?.value || '[]'
);
```

### Vorteile:
✅ Keine zusätzliche API nötig
✅ Direkt in VfL.ID integriert
✅ Einfache Implementation

### Nachteile:
❌ Begrenzte Datenmenge (Custom Attributes haben Size-Limits)
❌ Keine echte Order-Management-Funktionen
❌ Manuelles Sync erforderlich

---

## ✅ Option 3: Standard-Shop-API Integration

### Mögliche Shop-Systeme

#### **Shopify**
Wenn VfL Bochum Shopify nutzt:

```typescript
// Shopify Customer Orders API
GET https://{shop-name}.myshopify.com/admin/api/2024-01/customers/{customer_id}/orders.json

Headers:
  X-Shopify-Access-Token: {access_token}
```

**Dokumentation:** https://shopify.dev/api/admin-rest/2024-01/resources/order

#### **WooCommerce** (WordPress)
```typescript
// WooCommerce REST API
GET https://vfl-shop.de/wp-json/wc/v3/orders?customer={customer_id}

Headers:
  Authorization: Basic {base64(consumer_key:consumer_secret)}
```

**Dokumentation:** https://woocommerce.github.io/woocommerce-rest-api-docs/

#### **Shopware**
```typescript
// Shopware Store API
POST https://vfl-shop.de/store-api/account/order

Headers:
  sw-access-key: {access_key}
  sw-context-token: {user_token}
```

**Dokumentation:** https://shopware.stoplight.io/docs/store-api

#### **Magento / Adobe Commerce**
```typescript
// Magento REST API
GET https://vfl-shop.de/rest/V1/orders?searchCriteria[filter_groups][0][filters][0][field]=customer_id&searchCriteria[filter_groups][0][filters][0][value]={customer_id}

Headers:
  Authorization: Bearer {admin_token}
```

**Dokumentation:** https://adobe-commerce.redoc.ly/

### Vorteile:
✅ Vollständige Order-Daten
✅ Echtzeit-Zugriff
✅ Professionelle Shop-Features

### Nachteile:
❌ Benötigt separate API-Credentials
❌ Zusätzliche Integration erforderlich
❌ Abhängig vom Shop-System

---

## ✅ Option 4: Hybride Lösung (Empfohlen für Self-Service Portal)

### Konzept
Kombiniere mehrere Ansätze für optimale UX:

```typescript
// 1. Basic Order-Info in Custom Attributes (schnell, immer verfügbar)
const quickStats = await getCustomAttributes(userId);
const totalOrders = quickStats.total_lifetime_orders;
const lastOrder = quickStats.last_order_id;

// 2. Detaillierte Order-Daten von Shop-API (auf Anfrage)
async function loadFullOrderHistory() {
  // Plenigo oder Shopify API aufrufen
  const orders = await fetchFromShopAPI(plenigoCustomerId);
  return orders;
}

// 3. SSO zum Shop für neue Bestellungen
const ssoToken = await createOneTimeLoginToken();
window.location = `https://vfl-shop.de/sso?token=${ssoToken}`;
```

### Implementation im Portal

#### Dashboard: Schnelle Übersicht
```tsx
<div className="bg-white rounded-lg shadow p-6">
  <h3>Meine Bestellungen</h3>
  <div className="text-4xl font-bold">{totalOrders}</div>
  <p className="text-gray-600">Letzte Bestellung: #{lastOrder}</p>
  <button onClick={() => router.push('/orders')}>
    Details anzeigen
  </button>
</div>
```

#### Order-Seite: Vollständige Historie
```tsx
// /app/orders/page.tsx
export default function OrdersPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // Lädt von Plenigo/Shop-API
    async function loadOrders() {
      const data = await fetch('/api/shop/orders');
      setOrders(await data.json());
    }
    loadOrders();
  }, []);

  return (
    <div>
      {orders.map(order => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}
```

---

## 🎯 Empfehlung für dein Portal

### **Kurzfristig (Sofort umsetzbar):**
1. **Custom Attributes** für Order-Stats nutzen
   - Total Orders
   - Last Order ID
   - Total Spent
   - → Zeige diese auf dem Dashboard

2. **SSO Button zum Shop**
   - "Zum Shop" Button mit One-Time-Login-Token
   - User wird automatisch eingeloggt

### **Mittelfristig (Nach Klärung mit VfL):**
3. **Plenigo API Integration**
   - Falls VfL Plenigo nutzt
   - Vollständige Order-Historie
   - Rechnungen downloaden

4. **Oder: Shop-API Integration**
   - Falls Shopify/WooCommerce/etc.
   - Direkter Zugriff auf Bestellungen

### **Langfristig:**
5. **Unified Order-Management**
   - Alle Bestellungen (Shop, Tickets, Mitgliedschaften) an einem Ort
   - Download-Center für Rechnungen
   - Retouren-Management

---

## 📋 Nächste Schritte

### 1. Informationen vom VfL einholen:
```
Fragen an VfL IT/Marketing:
□ Welches Shop-System nutzt ihr? (Shopify, WooCommerce, etc.)
□ Nutzt ihr Plenigo für Payments?
□ Gibt es eine Shop-API?
□ Können wir API-Credentials bekommen?
□ Wie ist die Kunden-ID-Verknüpfung? (VfL.ID ↔ Shop)
```

### 2. Quick Win: Custom Attributes
```typescript
// Sofort umsetzbar ohne zusätzliche APIs:
// Im Shop (nach Bestellung):
await syncOrderToVflId(userId, {
  last_order_id: order.id,
  last_order_date: order.date,
  total_orders: user.totalOrders + 1
});

// Im Self-Service Portal:
const stats = await getUserOrderStats(userId);
// → Zeige auf Dashboard
```

### 3. SSO zum Shop
```typescript
// One-Time-Login-Token für nahtlosen Übergang zum Shop:
const token = await createOneTimeLoginToken();
const shopUrl = `https://vfl-shop.de/sso?token=${token}&redirect=/my-orders`;
```

---

## 💡 Code-Beispiel: Shop-Integration im Portal

### Neue Seite: `/app/orders/page.tsx`
```typescript
"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function OrdersPage() {
  const { data: session } = useSession();
  const [orderStats, setOrderStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrderStats() {
      // Option 1: Custom Attributes
      const response = await fetch('/api/user/order-stats');
      const stats = await response.json();
      setOrderStats(stats);
      setLoading(false);
    }
    loadOrderStats();
  }, []);

  const handleGoToShop = async () => {
    // SSO zum Shop mit One-Time-Token
    const response = await fetch('/api/shop/sso-token');
    const { url } = await response.json();
    window.location.href = url;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h2 className="text-3xl font-bold">Meine Bestellungen</h2>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-600 text-sm">Gesamt</div>
            <div className="text-3xl font-bold">{orderStats?.total || 0}</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-600 text-sm">Letzte Bestellung</div>
            <div className="text-lg font-medium">
              {orderStats?.lastOrderId || '-'}
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-600 text-sm">Gesamt ausgegeben</div>
            <div className="text-2xl font-bold">
              €{orderStats?.totalSpent || '0.00'}
            </div>
          </div>
        </div>

        {/* CTA zum Shop */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-2">
            Vollständige Bestellhistorie
          </h3>
          <p className="text-gray-600 mb-4">
            Sieh dir alle deine Bestellungen, Rechnungen und Lieferstatus im Shop an.
          </p>
          <button
            onClick={handleGoToShop}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            Zum Shop (automatisch eingeloggt)
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
```

### API-Route: `/app/api/user/order-stats/route.ts`
```typescript
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export async function GET() {
  const session = await getServerSession();
  const userId = (session?.user as any)?.id;

  // Custom Attributes abrufen
  const response = await fetch(
    `https://vfl1848.unidy.de/api/v1/users/${userId}/custom_attributes`,
    {
      headers: {
        Authorization: `Bearer ${(session as any).accessToken}`
      }
    }
  );

  const attributes = await response.json();

  return NextResponse.json({
    total: findAttribute(attributes, 'total_lifetime_orders') || 0,
    lastOrderId: findAttribute(attributes, 'last_order_id'),
    totalSpent: findAttribute(attributes, 'total_lifetime_spent') || '0.00'
  });
}

function findAttribute(attributes: any[], name: string) {
  return attributes.find(a => a.name === name)?.value;
}
```
