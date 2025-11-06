# Rücksendungen Integration - Dokumentation

## Übersicht

Das Self-Service Portal ermöglicht es Kunden, Rücksendungen direkt aus ihrer Bestellübersicht zu beantragen. Die Integration leitet den User mit allen relevanten Bestelldaten zum Rücksendeformular weiter.

---

## 🔄 Rücksendung-Flow

### 1. Bestellung anzeigen

User sieht alle seine Bestellungen auf `/orders`:
- Mock-Daten im Development-Modus (wenn kein Magento Token)
- Echte Daten aus Magento (in Production)

### 2. "Rücksendung beantragen" Button

Der Button erscheint nur bei:
- ✅ Abgeschlossenen Bestellungen (`status === "complete"`)
- ✅ Bestellungen in Bearbeitung (`status === "processing"`)

**Nicht bei:**
- ❌ Stornierten Bestellungen (`status === "canceled"`)
- ❌ Offenen/ausstehenden Bestellungen

### 3. Weiterleitung zum Rücksendeformular

Beim Klick öffnet sich ein neues Browser-Tab mit:

```
https://selfservice.vfl-bochum.de/ruecksendeformular.html?orderNumber=VFL-2024-10001&orderId=10001&orderDate=2024-11-01T14:30:00&customerName=Max%20Mustermann&customerEmail=max@example.com&items=[...]
```

---

## 📦 Übertragene Daten

### Query-Parameter

| Parameter | Typ | Beispiel | Beschreibung |
|-----------|-----|----------|--------------|
| `orderNumber` | string | "VFL-2024-10001" | Bestellnummer |
| `orderId` | string | "10001" | Interne Order-ID |
| `orderDate` | string | "2024-11-01T14:30:00" | Bestelldatum (ISO 8601) |
| `customerName` | string | "Max Mustermann" | Kundenname (Vor- + Nachname) |
| `customerEmail` | string | "max@example.com" | Kunden-Email |
| `items` | JSON | siehe unten | Artikel-Array (JSON-encoded) |

### Items-Format (JSON)

```json
[
  {
    "name": "VfL Bochum Trikot Home 24/25",
    "sku": "VFL-TRIKOT-HOME-L",
    "qty": 1,
    "price": 79.99
  },
  {
    "name": "VfL Bochum Fan-Schal",
    "sku": "VFL-SCHAL-2024",
    "qty": 1,
    "price": 19.99
  }
]
```

---

## 💻 Implementation Details

### Frontend-Funktion

```typescript
const handleReturnRequest = (order: Order) => {
  const user = session?.user;

  // Baue Query-Parameter
  const params = new URLSearchParams({
    orderNumber: order.orderNumber,
    orderId: order.id.toString(),
    orderDate: order.date,
    customerName: `${(user as any)?.firstName || ""} ${(user as any)?.lastName || ""}`.trim(),
    customerEmail: user?.email || "",
    items: JSON.stringify(order.items.map(item => ({
      name: item.name,
      sku: item.sku,
      qty: item.qty,
      price: item.price
    })))
  });

  // Öffne in neuem Tab
  const returnFormUrl = `https://selfservice.vfl-bochum.de/ruecksendeformular.html?${params.toString()}`;
  window.open(returnFormUrl, '_blank');
};
```

---

## 🔧 Rücksendeformular (Empfang der Daten)

### JavaScript zum Auslesen der Parameter

```javascript
// Im Rücksendeformular (ruecksendeformular.html)
document.addEventListener('DOMContentLoaded', function() {
  const urlParams = new URLSearchParams(window.location.search);

  // Basis-Daten auslesen
  const orderNumber = urlParams.get('orderNumber');
  const orderId = urlParams.get('orderId');
  const orderDate = urlParams.get('orderDate');
  const customerName = urlParams.get('customerName');
  const customerEmail = urlParams.get('customerEmail');

  // Items parsen
  const itemsJson = urlParams.get('items');
  let items = [];
  try {
    items = JSON.parse(itemsJson);
  } catch (e) {
    console.error('Failed to parse items:', e);
  }

  // Formular vorausfüllen
  document.getElementById('orderNumber').value = orderNumber;
  document.getElementById('customerName').value = customerName;
  document.getElementById('customerEmail').value = customerEmail;

  // Artikel-Liste anzeigen
  const itemsList = document.getElementById('itemsList');
  items.forEach(item => {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'returnItems[]';
    checkbox.value = item.sku;
    checkbox.id = `item-${item.sku}`;

    const label = document.createElement('label');
    label.htmlFor = `item-${item.sku}`;
    label.textContent = `${item.name} (${item.qty}x, ${item.price}€)`;

    const div = document.createElement('div');
    div.appendChild(checkbox);
    div.appendChild(label);
    itemsList.appendChild(div);
  });
});
```

---

## 🎨 UI-Design der Buttons

### Hauptliste

```tsx
<button
  onClick={() => handleReturnRequest(order)}
  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg"
>
  <svg>...</svg>
  Rücksendung beantragen
</button>
```

**Farbe:** Orange (`#ea580c`) - Signalfarbe für wichtige Aktionen

### Modal

```tsx
<button
  onClick={() => {
    handleReturnRequest(selectedOrder);
    setSelectedOrder(null);
  }}
  className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg"
>
  <svg>...</svg>
  Rücksendung beantragen
</button>
```

---

## 🧪 Testing

### Development-Modus (Mock-Daten)

1. Stelle sicher, dass **kein** `MAGENTO_INTEGRATION_TOKEN` gesetzt ist
2. Starte Server: `npm run dev`
3. Gehe zu `/orders`
4. Du siehst 5 Mock-Bestellungen
5. Klicke auf "Rücksendung beantragen" bei einer abgeschlossenen Bestellung
6. Neues Tab öffnet sich mit vorausgefüllten Daten

### Production-Modus (Echte Daten)

1. Setze `MAGENTO_INTEGRATION_TOKEN` in `.env`
2. User muss echte Bestellungen im Shop haben
3. Rücksendung-Button erscheint nur bei eligiblen Bestellungen

---

## 📋 Mock-Bestellungen

### Verfügbare Mock-Daten (5 Bestellungen)

| Order Number | Status | Items | Tracking |
|--------------|--------|-------|----------|
| VFL-2024-10001 | ✅ Complete | 3 Items (Trikot, Schal, Aufkleber) | DHL12345678901234 |
| VFL-2024-10002 | 🔄 Processing | 3 Items (Cap, Tasse, Schlüsselanhänger) | DHL98765432109876 |
| VFL-2024-10003 | ✅ Complete | 4 Items (Away-Trikot, Jacke, Socken, Flasche) | DHL55555666667777 |
| VFL-2024-10004 | ✅ Complete | 1 Item (Rucksack) | DHL11112222333344 |
| VFL-2024-10005 | ❌ Canceled | 1 Item (Handtuch) | - |

**Nur 4 von 5** haben den Rücksendung-Button (alle außer Canceled)!

---

## 🔐 Sicherheit

### Datenschutz

- Keine sensiblen Zahlungsdaten werden übertragen
- Nur notwendige Bestellinformationen
- User-Email für Rückbestätigung

### Validierung im Rücksendeformular

**Empfohlen:**
```javascript
// Validiere Order-Number-Format
if (!/^VFL-\d{4}-\d{5}$/.test(orderNumber)) {
  alert('Ungültige Bestellnummer!');
  return;
}

// Prüfe, ob Bestellung existiert
const response = await fetch(`/api/orders/${orderId}/validate`);
if (!response.ok) {
  alert('Bestellung nicht gefunden!');
  return;
}
```

---

## 🚀 Erweiterte Features (Optional)

### 1. Direkte Rücksendung-API

Statt Weiterleitung zum externen Formular:

```typescript
// POST /api/returns
async function createReturn(orderId: number, items: Array<{ sku: string, qty: number, reason: string }>) {
  const response = await fetch('/api/returns', {
    method: 'POST',
    body: JSON.stringify({
      orderId,
      items,
      customerComment: "Größe passt nicht"
    })
  });
  return await response.json();
}
```

### 2. Rücksendestatus-Tracking

```typescript
// Zeige Rücksendestatus in der Orders-Übersicht
GET /api/returns?orderId=10001

Response:
{
  "returnId": "RMA-12345",
  "status": "pending_approval",
  "createdAt": "2024-11-06",
  "items": [...]
}
```

### 3. RMA-Label-Download

```typescript
// Generiere DHL-Retourenlabel
GET /api/returns/12345/label

Response: PDF-Download
```

---

## 🛠️ Konfiguration

### Environment-Variablen

```env
# Rücksendeformular-URL
NEXT_PUBLIC_RETURN_FORM_URL=https://selfservice.vfl-bochum.de/ruecksendeformular.html

# Optional: Interne Rücksende-API
RETURN_API_URL=https://api.vfl-bochum.de/returns
RETURN_API_KEY=your-api-key
```

### Anpassung der URL

```typescript
// In app/orders/page.tsx - Zeile 95
const returnFormUrl = process.env.NEXT_PUBLIC_RETURN_FORM_URL
  ? `${process.env.NEXT_PUBLIC_RETURN_FORM_URL}?${params.toString()}`
  : `https://selfservice.vfl-bochum.de/ruecksendeformular.html?${params.toString()}`;
```

---

## 📊 Analytics

### Tracking von Rücksendeanfragen

```typescript
// Google Analytics Event
const handleReturnRequest = (order: Order) => {
  // ... existing code ...

  // Track event
  if (typeof gtag !== 'undefined') {
    gtag('event', 'return_request', {
      order_id: order.orderNumber,
      order_value: order.total,
      items_count: order.items.length
    });
  }

  window.open(returnFormUrl, '_blank');
};
```

---

## ✅ Checkliste für Go-Live

- [ ] Rücksendeformular-URL korrekt konfiguriert
- [ ] Parameter-Handling im Formular implementiert
- [ ] Email-Benachrichtigung bei Rücksendeanfrage
- [ ] Validierung der Bestellnummer
- [ ] RMA-Nummer-Generierung
- [ ] Return-Label-Generierung (DHL/etc.)
- [ ] Status-Updates für User
- [ ] Mobile Responsiveness getestet
- [ ] Analytics-Tracking aktiviert

---

## 📞 Support

Bei Fragen zur Integration:
- **Frontend:** Self-Service Portal Team
- **Backend:** Magento/Shop Team
- **Rücksendeformular:** Web-Team VfL Bochum
