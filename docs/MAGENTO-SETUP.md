# Magento Shop Integration - Setup-Anleitung

## 1. 🔑 Magento Integration Token erstellen

### Im Magento Admin Panel:

1. **Login** als Administrator
2. **System → Extensions → Integrations**
3. **"Add New Integration"** klicken
4. Folgende Felder ausfüllen:
   - **Name**: `VfL Self-Service Portal`
   - **Email**: `portal@vfl-bochum.de`
   - **Your Password**: [Admin-Passwort]

5. **API Tab** aufrufen
6. **Resource Access**: "Custom" auswählen
7. Folgende Berechtigungen aktivieren:
   - ✅ `Customers` (alle)
   - ✅ `Orders` (alle)
   - ✅ `Invoices` (alle)
   - ✅ `Shipments` (alle)
   - ✅ `Credit Memos` (optional)
   - ✅ `RMA` (optional, für Retouren)

8. **Save & Activate** klicken
9. **Allow** im Bestätigungs-Dialog
10. **Access Token** kopieren (wird nur einmal angezeigt!)

### Token in .env.local eintragen:

```env
MAGENTO_INTEGRATION_TOKEN=eyJraWQiOiIxIiwiYWxnIjoiSFMyNTYifQ...
```

---

## 2. 👥 User-Verknüpfung konfigurieren

### Option A: E-Mail als Schlüssel (Standard)

**Keine weitere Konfiguration nötig!**

Das Portal nutzt automatisch die E-Mail-Adresse aus VfL.ID, um den Magento-Kunden zu finden.

**Wichtig:** User müssen dieselbe E-Mail in VfL.ID und Magento nutzen!

### Option B: Custom Attribute in Magento (Optional, für Performance)

**Vorteil:** Schnellere Suche ohne E-Mail-Vergleich

1. **In Magento:**
   - System → Stores → Attributes → Customer
   - "Add New Attribute"
   - Code: `vfl_id`
   - Type: Text
   - Required: No
   - Visible in Storefront: No

2. **Bei Registrierung im Shop:**
   - VfL.ID User-ID im Feld `vfl_id` speichern
   - Kann über Magento API oder Observer geschehen

3. **Im Portal:**
   - Code unterstützt automatisch Custom Attribute-Suche
   - Fallback auf E-Mail funktioniert weiterhin

---

## 3. 🧪 Testen

### Test 1: API-Verbindung prüfen

```bash
# Terminal
cd C:\Users\faber\Desktop\retouren\home

# Test-Script erstellen
node -e "
const fetch = require('node-fetch');

const token = 'DEIN_MAGENTO_TOKEN';
const apiUrl = 'https://vfl-shop.de';

fetch(\`\${apiUrl}/rest/V1/customers/search?searchCriteria[pageSize]=1\`, {
  headers: { 'Authorization': \`Bearer \${token}\` }
})
.then(res => res.json())
.then(data => console.log('✅ Magento API funktioniert!', data))
.catch(err => console.error('❌ Fehler:', err));
"
```

### Test 2: Portal starten

```bash
npm run dev
```

1. Gehe zu http://localhost:3000
2. Login mit Development-Login (Max Mustermann)
3. Klicke auf **"Bestellungen"** in der Navigation
4. Prüfe, ob Fehler in der Browser-Konsole erscheinen

### Test 3: Bestellungen anzeigen

Wenn der User im Shop schon Bestellungen hat:
- Sollten diese automatisch geladen werden
- Falls nicht: Prüfe E-Mail-Übereinstimmung!

---

## 4. 🔧 Troubleshooting

### Problem: "Magento authentication failed"

**Lösung:**
- Prüfe `MAGENTO_INTEGRATION_TOKEN` in `.env.local`
- Token korrekt kopiert? (sehr lang, ca. 500+ Zeichen)
- Integration in Magento aktiviert?

### Problem: "No Magento account found"

**Ursachen:**
1. **E-Mail stimmt nicht überein**
   - VfL.ID Email: `user@example.com`
   - Magento Email: `user2@example.com`
   - ✅ Lösung: Emails angleichen

2. **Kunde existiert nicht in Magento**
   - User hat noch nichts im Shop bestellt
   - ✅ Lösung: Testkauf durchführen

3. **API-Berechtigung fehlt**
   - Integration hat keine Customer-Read-Rechte
   - ✅ Lösung: Integration neu erstellen mit Customers-Berechtigung

### Problem: "Failed to fetch orders"

**Mögliche Ursachen:**
- Integration Token abgelaufen (extrem selten)
- Magento API Down
- Netzwerk-Probleme
- API-Berechtigungen fehlen

**Debug:**
```bash
# Check Logs
# Browser Konsole → Network Tab → api/shop/orders → Preview
# Server Console → [Shop API] Log-Ausgaben
```

### Problem: Performance - Langsam beim Laden

**Optimierungen:**
1. **Caching aktiviert?**
   - Magento Customer ID wird in VfL.ID Custom Attributes gecacht
   - Beim 2. Aufruf sollte es schneller sein

2. **Pagination nutzen:**
   ```typescript
   // Nur 10 Bestellungen pro Seite laden
   GET /api/shop/orders?pageSize=10&page=1
   ```

3. **Background-Loading:**
   - Shipment-Details nachladen statt bei jedem Order

---

## 5. 📊 API-Rate-Limits

Magento hat keine fixen Rate-Limits, aber:

**Best Practices:**
- Max. 100 Requests/Minute
- Caching nutzen (Customer ID, Orders)
- Nicht bei jedem Seitenaufruf neu authentifizieren
- Shipment-Details nur on-demand laden

---

## 6. 🚀 Production-Deployment

### Checklist:

- [ ] Magento Integration Token generiert
- [ ] Token in Production `.env` eingetragen
- [ ] HTTPS für API-Calls aktiviert
- [ ] Error-Logging eingerichtet
- [ ] Monitoring für API-Calls
- [ ] Fallback-UI für API-Fehler
- [ ] Rate-Limiting implementiert
- [ ] Security Headers gesetzt

### Empfohlene .env für Production:

```env
# Production Magento Config
MAGENTO_API_URL=https://shop.vfl-bochum.de
MAGENTO_INTEGRATION_TOKEN=<production-token>
NEXT_PUBLIC_SHOP_URL=https://shop.vfl-bochum.de

# Optional: Separate Staging-Umgebung
# MAGENTO_API_URL=https://staging-shop.vfl-bochum.de
```

---

## 7. 🔐 Sicherheit

### ✅ DO's:

- Integration Token **nur** in Backend-Environment
- HTTPS für alle API-Calls
- Token regelmäßig rotieren (alle 6 Monate)
- Error-Messages sanitizen (keine Token in Logs!)
- Rate-Limiting implementieren

### ❌ DON'Ts:

- Token **niemals** im Frontend-Code
- Keine Customer-Daten im LocalStorage
- Keine unverschlüsselten API-Calls (HTTP)
- Keine Admin-Credentials in Git committen

---

## 8. 📝 Weitere Features (Optional)

### Feature 1: Rechnungen downloaden

```typescript
// In Magento API Helper
async getInvoicePDF(invoiceId: number): Promise<Blob> {
  const response = await fetch(
    `${this.baseUrl}/rest/V1/invoices/${invoiceId}/pdf`,
    { headers: this.getHeaders() }
  );
  return await response.blob();
}
```

### Feature 2: Retouren-Management

```typescript
// Retoure erstellen
POST /rest/V1/returns

Body:
{
  "entity": {
    "order_id": 12345,
    "items": [{
      "order_item_id": 456,
      "qty_requested": 1,
      "reason": "Falsche Größe"
    }]
  }
}
```

### Feature 3: Wunschliste

```typescript
GET /rest/V1/customers/{customerId}/wishlist
```

### Feature 4: Newsletter-Status

```typescript
GET /rest/V1/customers/{customerId}/newsletter
POST /rest/V1/customers/{customerId}/newsletter/subscribe
```

---

## 9. 🆘 Support

### Magento API Probleme:

- **Dokumentation:** https://adobe-commerce.redoc.ly/
- **Community:** https://community.magento.com/
- **Stack Overflow:** https://stackoverflow.com/questions/tagged/magento2

### VfL-Spezifische Fragen:

- IT-Team kontaktieren
- API-Logs prüfen
- Integration neu erstellen

---

## 10. ✅ Fertig!

Nach erfolgreicher Konfiguration sollten User jetzt:

✅ Alle ihre Bestellungen sehen
✅ Bestellstatus in Echtzeit
✅ Tracking-Nummern
✅ Rechnungsadressen
✅ Artikel-Details

**Viel Erfolg!** 🎉
