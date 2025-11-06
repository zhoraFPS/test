# VfL.ID / Unidy API Integration - Vollständige Übersicht

## Verfügbare API-Funktionen für das Self-Service Portal

---

## 1. 👤 BENUTZERVERWALTUNG (Users API)

### Was kannst du auslesen/verwalten:

**Basis-Profildaten:**
- ✅ `email` - E-Mail-Adresse (Primärschlüssel)
- ✅ `first_name` / `last_name` - Vor- und Nachname
- ✅ `phone_number` - Telefonnummer
- ✅ `date_of_birth` - Geburtsdatum
- ✅ `company_name` - Firmenname (falls B2B)
- ✅ `gender` - Geschlecht

**Adressdaten:**
- ✅ `address_line_1` - Straße und Hausnummer
- ✅ `address_line_2` - Adresszusatz
- ✅ `city` - Stadt
- ✅ `postal_code` - Postleitzahl
- ✅ `country_code` - Ländercode (z.B. "DE")

**System-Felder:**
- ✅ `id` - Eindeutige User-ID
- ✅ `created_at` - Registrierungsdatum
- ✅ `updated_at` - Letzte Aktualisierung
- ✅ `confirmed_at` - E-Mail-Bestätigungsdatum

**Plugin-Integrationen:**
- ✅ `hubspot_contact_id` - HubSpot CRM Integration
- ✅ `eventim_customer_number` - Eventim Ticketing
- ✅ `plenigo_customer_id` - Plenigo Payment/Subscription

### Verfügbare Endpoints:

```typescript
// User abrufen
GET /api/v1/users/{id}
GET /api/v1/users/by_email?email=user@example.com
GET /oauth/userinfo  // OAuth User-Info

// User erstellen/ändern
POST /api/v1/users
PUT /api/v1/users/{id}
PATCH /api/v1/users/{id}

// E-Mail ändern (mit Bestätigung)
POST /api/v1/users/{id}/change_email

// Plugin-Daten speichern
PUT /api/v1/users/{user_id}/plugin_data/{plugin_type}
```

---

## 2. 🎫 TICKETS & EVENTS

### Was kannst du verwalten:

**Ticket-Daten:**
- ✅ `title` - Event-Name (z.B. "VfL Bochum vs. FC Bayern München")
- ✅ `text` - Beschreibung
- ✅ `reference` - Ticket-Referenznummer
- ✅ `starts_at` - Event-Startzeit
- ✅ `ends_at` - Event-Endzeit
- ✅ `seating` - Sitzplatzinformation (z.B. "Block 12, Reihe 8, Platz 15")
- ✅ `venue` - Veranstaltungsort (z.B. "Vonovia Ruhrstadion")
- ✅ `price` / `currency` - Ticketpreis
- ✅ `state` - Status (active/passive/inactive)
- ✅ `button_cta_url` - Link zur Ticket-Aktion
- ✅ `info_banner` - Wichtige Hinweise
- ✅ `metadata` - Benutzerdefinierte Daten (JSON)
- ✅ `wallet_export` - Apple/Google Wallet Export-Konfiguration

### Verfügbare Endpoints:

```typescript
// Tickets abrufen
GET /api/v1/tickets  // Alle Tickets des Users
GET /api/v1/users/{user_id}/tickets  // Tickets eines bestimmten Users

// Ticket erstellen
POST /api/v1/tickets
POST /api/v1/users/{user_id}/tickets

// Ticket aktualisieren
PATCH /api/v1/tickets/{id}
PUT /api/v1/users/{user_id}/tickets/{id}

// Ticket löschen
DELETE /api/v1/tickets/{id}

// Batch-Import (1-100 Tickets gleichzeitig)
POST /api/v1/tickets/batch
```

**Nutzung im Portal:**
- Ticket-Übersicht mit allen Events
- QR-Codes für Einlass
- Apple/Google Wallet Export
- Ticket-Sharing mit Freunden
- Event-Details und Wegbeschreibung

---

## 3. 💳 MITGLIEDSCHAFTEN & ABONNEMENTS (Subscriptions)

### Was kannst du verwalten:

**Subscription-Daten:**
- ✅ `title` - Name des Abos (z.B. "VfL Bochum Fan-Mitgliedschaft")
- ✅ `text` - Beschreibung
- ✅ `reference` - Referenznummer
- ✅ `state` - Status (active/passive/inactive)
- ✅ `payment_frequency` - Zahlungsintervall:
  - daily, weekly, monthly, quarterly, six_monthly, yearly, onetime
- ✅ `price` / `currency` - Preis
- ✅ `starts_at` / `ends_at` - Laufzeit
- ✅ `payment_state` - Zahlungsstatus (payed/not_payed)
- ✅ `metadata` - Zusatzdaten
- ✅ `wallet_export` - Wallet-Integration

### Verfügbare Endpoints:

```typescript
// Abonnements abrufen
GET /api/v1/subscriptions
GET /api/v1/users/{user_id}/subscriptions

// Abonnement erstellen
POST /api/v1/subscriptions
POST /api/v1/users/{user_id}/subscriptions

// Abonnement aktualisieren
PATCH /api/v1/subscriptions/{id}

// Abonnement löschen
DELETE /api/v1/subscriptions/{id}

// Batch-Import
POST /api/v1/subscriptions/batch
```

**Nutzung im Portal:**
- Mitgliedschafts-Übersicht
- Auto-Renewal Verwaltung
- Upgrade/Downgrade von Mitgliedschaften
- Rechnungshistorie
- Kündigungsfunktion

---

## 4. 🎨 CUSTOM ATTRIBUTES (Benutzerdefinierte Felder)

### Was ist möglich:

Du kannst **beliebige eigene Felder** definieren und speichern:

**Mögliche Attribute:**
- Lieblingsmannschaft
- Präferierte Sitzplätze
- T-Shirt-Größe
- Lieblingsprodukte
- Fan-Kategorie (z.B. "Ultra", "Familie", "Gelegenheitsfan")
- Marketing-Präferenzen
- Sonstige benutzerdefinierte Daten

**Attribute-Typen:**
- Text (String)
- Zahlen (Integer/Float)
- Boolean (Ja/Nein)
- Datum
- Auswahllisten (Select)

### Verfügbare Endpoints:

```typescript
// Attribute-Definitionen abrufen
GET /api/v1/custom_attribute_definitions

// User-Attribute abrufen
GET /api/v1/users/{user_id}/custom_attributes
GET /api/v1/users/{user_id}/custom_attributes/{attribute_name}

// Attribute aktualisieren
PATCH /api/v1/users/{user_id}/custom_attributes
PATCH /api/v1/users/{user_id}/custom_attributes/{attribute_name}
```

**Nutzung im Portal:**
- Personalisierte Profile
- Fan-Präferenzen
- Marketing-Einstellungen
- Produktempfehlungen

---

## 5. 📧 NEWSLETTER-VERWALTUNG

### Was kannst du verwalten:

**Newsletter-Abonnements:**
- ✅ Liste aller verfügbaren Newsletter
- ✅ Newsletter abonnieren/abbestellen
- ✅ Topic-basierte Präferenzen (z.B. nur "Spielberichte", nicht "Merchandise")
- ✅ Double-Opt-In Bestätigung
- ✅ E-Mail-Änderungen

### Verfügbare Endpoints:

```typescript
// Newsletter auflisten
GET /api/v1/newsletters

// Abonnement erstellen
POST /api/v1/newsletters/{internal_name}/subscriptions

// Abonnement abrufen
GET /api/v1/newsletters/{internal_name}/subscriptions/by_email?email=...

// Abonnement bestätigen
POST /api/v1/newsletters/{internal_name}/subscriptions/{id}/confirm

// Präferenzen aktualisieren
PUT /api/v1/newsletters/{internal_name}/subscriptions/{id}

// Abonnement löschen
DELETE /api/v1/newsletters/{internal_name}/subscriptions/{id}
```

**Nutzung im Portal:**
- Newsletter-Präferenzen verwalten
- Themen auswählen
- Häufigkeit einstellen
- Abmelden mit einem Klick

---

## 6. 🔐 AUTHENTIFIZIERUNG & SECURITY

### OAuth 2.0 Features:

**Verfügbare Grant Types:**
- ✅ `authorization_code` - Klassischer OAuth-Flow (für User-Login)
- ✅ `client_credentials` - Server-zu-Server (für Backend-Operationen)
- ✅ `refresh_token` - Token-Erneuerung

**One-Time Login Tokens:**
- ✅ Einmal-Login für Drittanwendungen
- ✅ Sicherer SSO (Single Sign-On)

### Verfügbare Endpoints:

```typescript
// OAuth-Flow
GET /oauth/authorize
POST /oauth/token
GET /oauth/userinfo

// One-Time Login
POST /api/v1/one_time_login_tokens
```

**Nutzung im Portal:**
- Sichere Anmeldung
- Auto-Login in Partner-Apps
- Session-Management

---

## 7. 📱 WALLET-INTEGRATION

### Apple Wallet & Google Pay:

Sowohl **Tickets** als auch **Subscriptions** unterstützen `wallet_export`:

```json
{
  "wallet_export": {
    "enabled": true,
    "barcode_format": "qr",  // qr, aztec, pdf417
    "background_color": "#0066cc",
    "label_color": "#ffffff",
    "logo_url": "https://..."
  }
}
```

**Nutzung im Portal:**
- "Zu Apple Wallet hinzufügen"-Button
- "Zu Google Pay hinzufügen"-Button
- QR-Code-Generierung für Einlass
- Push-Benachrichtigungen bei Änderungen

---

## 8. 🔗 PLUGIN-INTEGRATIONEN

### Unterstützte Drittanbieter:

**1. HubSpot CRM:**
- Sync von Kontaktdaten
- Marketing-Automation
- Lead-Tracking

**2. Eventim (Ticketing):**
- Ticket-Import aus Eventim
- Kundennummern-Synchronisation

**3. Plenigo (Payment/Subscriptions):**
- Zahlungsabwicklung
- Abo-Verwaltung
- Rechnungsstellung

### Verfügbare Endpoints:

```typescript
PUT /api/v1/users/{user_id}/plugin_data/hubspot
PUT /api/v1/users/{user_id}/plugin_data/eventim
PUT /api/v1/users/{user_id}/plugin_data/plenigo

// User mit Plugin-Daten abrufen
GET /api/v1/users/{id}?include_plugins_data=true
```

---

## 9. 📊 WICHTIGE SCOPES FÜR SELF-SERVICE

### Benötigte OAuth-Scopes:

| Scope | Verwendung im Portal |
|-------|---------------------|
| `openid email profile` | Basic User-Login |
| `users:read` | Profil anzeigen |
| `users:write` | Profil bearbeiten |
| `users:change_email` | E-Mail ändern |
| `custom_attributes:read` | Präferenzen anzeigen |
| `custom_attributes:write` | Präferenzen ändern |
| `tickets:read` | Tickets anzeigen |
| `tickets:write` | Tickets verwalten |
| `subscriptions:read` | Mitgliedschaften anzeigen |
| `subscriptions:write` | Mitgliedschaften verwalten |
| `newsletter_subscriptions:read` | Newsletter-Status |
| `newsletter_subscriptions:write` | Newsletter an/abmelden |

---

## 10. 💡 PRAKTISCHE USE-CASES FÜR DEIN PORTAL

### ✅ **Profil-Verwaltung**
```typescript
// Profil komplett abrufen
const user = await api.getUser(userId);

// Profil aktualisieren
await api.updateUser(userId, {
  first_name: "Max",
  last_name: "Mustermann",
  phone_number: "+49123456789",
  address_line_1: "Musterstraße 123",
  city: "Bochum",
  postal_code: "44801"
});
```

### ✅ **Ticket-Übersicht**
```typescript
// Alle Tickets abrufen
const tickets = await fetch('/api/v1/tickets', {
  headers: { Authorization: `Bearer ${accessToken}` }
});

// Filtern nach Status
const activeTickets = tickets.filter(t => t.state === 'active');
const upcomingEvents = tickets.filter(t =>
  new Date(t.starts_at) > new Date()
);
```

### ✅ **Mitgliedschafts-Verwaltung**
```typescript
// Aktive Mitgliedschaften abrufen
const subscriptions = await fetch('/api/v1/subscriptions', {
  headers: { Authorization: `Bearer ${accessToken}` }
});

// Mitgliedschaft kündigen
await fetch(`/api/v1/subscriptions/${id}`, {
  method: 'PATCH',
  body: JSON.stringify({ state: 'passive' })
});
```

### ✅ **Newsletter-Präferenzen**
```typescript
// Newsletter-Liste
const newsletters = await fetch('/api/v1/newsletters');

// Newsletter abonnieren
await fetch(`/api/v1/newsletters/vfl-news/subscriptions`, {
  method: 'POST',
  body: JSON.stringify({ email: user.email })
});
```

### ✅ **Custom Attributes**
```typescript
// Fan-Präferenzen speichern
await fetch(`/api/v1/users/${userId}/custom_attributes`, {
  method: 'PATCH',
  body: JSON.stringify({
    custom_attributes: {
      favorite_player: "Manuel Riemann",
      preferred_block: "Block 12",
      tshirt_size: "L",
      fan_category: "ultra"
    }
  })
});
```

---

## 11. 🚀 EMPFOHLENE PORTAL-FEATURES

Basierend auf der API kannst du folgendes implementieren:

### **Muss-Features:**
1. ✅ Profil-Verwaltung (Name, Adresse, Telefon)
2. ✅ Ticket-Übersicht mit QR-Codes
3. ✅ Mitgliedschafts-Status und Verlängerung
4. ✅ Newsletter-Präferenzen
5. ✅ Passwort/E-Mail ändern

### **Erweiterte Features:**
6. ✅ Event-Kalender mit allen Spielen
7. ✅ Wallet-Export (Apple/Google)
8. ✅ Ticket-Sharing-Funktion
9. ✅ Fan-Präferenzen (Custom Attributes)
10. ✅ Zahlungshistorie
11. ✅ Abo-Upgrade/Downgrade
12. ✅ Sitzplatz-Präferenzen
13. ✅ Merchandise-Vorschläge basierend auf Präferenzen

### **Premium-Features:**
14. ✅ SSO zu Partner-Shops (One-Time Tokens)
15. ✅ HubSpot CRM Integration
16. ✅ Eventim Ticket-Import
17. ✅ Plenigo Payment-Integration
18. ✅ Push-Benachrichtigungen bei Event-Änderungen

---

## 12. 📝 NÄCHSTE SCHRITTE

### Phase 1: Basic Integration
- [ ] User-Profil mit echten Daten (GET/PUT /api/v1/users)
- [ ] OAuth Access Token in Session speichern
- [ ] Tickets von API laden (GET /api/v1/tickets)
- [ ] Newsletter-Präferenzen (GET/POST /api/v1/newsletters)

### Phase 2: Erweiterte Features
- [ ] Custom Attributes für Fan-Präferenzen
- [ ] Mitgliedschafts-Verwaltung
- [ ] Wallet-Export implementieren
- [ ] E-Mail-Änderung mit Bestätigung

### Phase 3: Premium-Features
- [ ] Plugin-Integrationen (HubSpot, Eventim, Plenigo)
- [ ] One-Time Login für Partner-Apps
- [ ] Batch-Import für Events
- [ ] Analytics & Reporting

---

## 13. 🔧 BEISPIEL-CODE FÜR INTEGRATION

Siehe `lib/api.ts` für die vollständige API-Wrapper-Implementierung.

**Wichtig:** Alle API-Calls benötigen einen gültigen `access_token` aus der OAuth-Session!

```typescript
import { VflAPI } from '@/lib/api';

// Im Server-Component oder API-Route
const session = await getServerSession();
const accessToken = (session as any).accessToken;
const api = new VflAPI(accessToken);

// User-Daten abrufen
const user = await api.getUser(session.user.id);

// Tickets abrufen
const tickets = await api.getTickets();

// Profil aktualisieren
await api.updateUser(userId, {
  phone_number: "+49123456789"
});
```
