# VfL Self-Service Portal

Ein Demo Self-Service Portal mit Next.js und VfL.ID OAuth-Integration.

## Features

- OAuth 2.0 / OpenID Connect Integration mit VfL.ID
- **Development Login Bypass** - keine OAuth-Konfiguration für lokale Entwicklung erforderlich
- Sichere Authentifizierung über NextAuth.js
- Anzeige von Vorname und Nachname nach Login
- Moderne UI mit Tailwind CSS
- TypeScript für Type-Safety

## Voraussetzungen

### Für Production / OAuth-Login:
1. Node.js (Version 18+)
2. Ein VfL.ID Account (registriere dich unter https://vfl1848.unidy.de)
3. OAuth Client Credentials (Client ID und Client Secret)

### Für Development (ohne OAuth):
1. Node.js (Version 18+)
2. **Keine weiteren Voraussetzungen** - nutze einfach den Development Login!

## Setup-Anleitung

### 1. OAuth-App bei VfL.ID registrieren

Bevor du das Portal starten kannst, musst du eine OAuth-Anwendung bei VfL.ID registrieren:

1. Gehe zu https://vfl1848.unidy.de
2. Melde dich mit deinem Account an
3. Navigiere zu den Developer/App-Einstellungen
4. Erstelle eine neue OAuth-Anwendung mit folgenden Einstellungen:
   - **Redirect URI**: `http://localhost:3000/api/auth/callback/vfl-id`
   - **Scope**: `openid email profile`
5. Notiere dir die **Client ID** und das **Client Secret**

### 2. Umgebungsvariablen konfigurieren

Öffne die Datei `.env.local` und trage deine OAuth-Credentials ein:

```env
# VfL.ID OAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generiere-einen-sicheren-random-string-hier

# VfL.ID OAuth Credentials
VFL_CLIENT_ID=deine-client-id-hier
VFL_CLIENT_SECRET=dein-client-secret-hier

# VfL.ID OAuth Endpoints (bereits konfiguriert)
VFL_ISSUER=https://vfl1848.unidy.de
VFL_AUTHORIZATION_URL=https://vfl1848.unidy.de/oauth/authorize
VFL_TOKEN_URL=https://vfl1848.unidy.de/oauth/token
VFL_USERINFO_URL=https://vfl1848.unidy.de/oauth/userinfo
```

**NEXTAUTH_SECRET generieren:**
```bash
openssl rand -base64 32
```

### 3. Entwicklungsserver starten

```bash
npm run dev
```

Das Portal läuft nun unter: http://localhost:3000

### 4. Login testen

#### Option A: Development Login (ohne OAuth - empfohlen für lokale Entwicklung)

1. Öffne http://localhost:3000 im Browser
2. Du wirst zur Login-Seite weitergeleitet
3. Klicke auf **"Development Login (ohne OAuth)"**
4. Wähle eine der folgenden Optionen:
   - **Schnell-Login**: Klicke auf "Max Mustermann" oder "Anna Schmidt"
   - **Eigene Daten**: Gib Vorname und Nachname manuell ein
5. Nach erfolgreicher Anmeldung wirst du zur Home-Seite weitergeleitet
6. Dein **Vorname** und **Nachname** werden angezeigt

**Hinweis**: Der Development Login ist nur im Development-Modus (`npm run dev`) verfügbar und wird automatisch in Production deaktiviert!

#### Option B: OAuth Login mit VfL.ID

1. Öffne http://localhost:3000 im Browser
2. Du wirst zur Login-Seite weitergeleitet
3. Klicke auf "Mit VfL.ID anmelden"
4. Autorisiere die Anwendung
5. Nach erfolgreicher Anmeldung wirst du zur Home-Seite weitergeleitet
6. Dein **Vorname** und **Nachname** werden angezeigt

## Projektstruktur

```
home/
├── app/
│   ├── api/auth/[...nextauth]/
│   │   └── route.ts          # NextAuth OAuth-Konfiguration
│   ├── home/
│   │   └── page.tsx           # Home-Seite (zeigt Nutzerdaten)
│   ├── login/
│   │   └── page.tsx           # Login-Seite
│   ├── globals.css            # Tailwind CSS
│   ├── layout.tsx             # Root Layout
│   ├── page.tsx               # Root-Seite (redirect zu /login)
│   └── providers.tsx          # SessionProvider
├── types/
│   └── next-auth.d.ts         # TypeScript Types für NextAuth
├── .env.local                 # Umgebungsvariablen (NICHT committen!)
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

## API-Dokumentation

- **VfL.ID API**: https://vfl1848.unidy.de/api-docs/v1/swagger.json
- **Demo API**: https://demo.unidy.de/api-docs/

## OAuth-Flow

1. Nutzer klickt auf "Mit VfL.ID anmelden"
2. Weiterleitung zu `https://vfl1848.unidy.de/oauth/authorize`
3. Nutzer autorisiert die Anwendung
4. Callback zu `/api/auth/callback/vfl-id` mit Authorization Code
5. NextAuth tauscht Code gegen Access Token
6. Abrufen der Nutzerdaten von `/oauth/userinfo`
7. Session wird erstellt mit Vor- und Nachname
8. Weiterleitung zur Home-Seite

## Deployment (Production)

Für Production-Deployment musst du:

1. `NEXTAUTH_URL` auf deine Production-Domain setzen
2. Die **Redirect URI** in deiner VfL.ID OAuth-App aktualisieren
3. Sichere Secrets verwenden
4. HTTPS aktivieren

## Troubleshooting

### "Client authentication failed"
- Überprüfe, ob `VFL_CLIENT_ID` und `VFL_CLIENT_SECRET` korrekt sind
- Stelle sicher, dass die Redirect URI in deiner OAuth-App korrekt konfiguriert ist

### "Invalid redirect_uri"
- Die Redirect URI muss exakt `http://localhost:3000/api/auth/callback/vfl-id` sein
- In der VfL.ID App-Konfiguration muss diese URI eingetragen sein

### Nutzerdaten werden nicht angezeigt
- Überprüfe die Browser-Konsole auf Fehler
- Stelle sicher, dass der Scope `openid email profile` enthält
- Prüfe, ob die `/oauth/userinfo` Endpoint korrekt antwortet

## Nächste Schritte

- [ ] Weitere Self-Service Features implementieren (Tickets, Profile Management)
- [ ] API-Integration mit `/api/v1/users` Endpoints
- [ ] Profil-Bearbeitungs-Funktionalität
- [ ] Ticket-Verwaltung
- [ ] Responsive Design optimieren

## Lizenz

Demo-Projekt für VfL Bochum Self-Service Portal
