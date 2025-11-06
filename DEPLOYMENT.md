# Deployment Anleitung - Vercel

## 1. GitHub Repository erstellen

1. Gehe zu https://github.com/new
2. Erstelle ein neues Repository (z.B. `vfl-selfservice-portal`)
3. **WICHTIG**: Erstelle es als PRIVATE Repository (wegen sensiblen Daten)

## 2. Code zu GitHub pushen

```bash
# Im Projektordner:
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/DEIN-USERNAME/DEIN-REPO.git
git push -u origin main
```

## 3. Vercel Account erstellen

1. Gehe zu https://vercel.com/signup
2. Melde dich mit deinem GitHub-Account an
3. Autorisiere Vercel für GitHub

## 4. Projekt auf Vercel deployen

1. Klicke auf "Add New Project"
2. Importiere dein GitHub Repository
3. Framework: Next.js (wird automatisch erkannt)
4. Root Directory: `./`
5. **WICHTIG**: Environment Variables hinzufügen (siehe unten)

## 5. Environment Variables in Vercel eintragen

Gehe zu Project Settings → Environment Variables und füge hinzu:

### NextAuth (CRITICAL - ohne funktioniert Login nicht!)
```
NEXTAUTH_URL=https://deine-vercel-url.vercel.app
NEXTAUTH_SECRET=[Generiere mit: openssl rand -base64 32]
```

### VfL.ID OAuth
```
VFL_CLIENT_ID=deine-client-id
VFL_CLIENT_SECRET=dein-client-secret
VFL_ISSUER=https://vfl1848.unidy.de
VFL_AUTHORIZATION_URL=https://vfl1848.unidy.de/oauth/authorize
VFL_TOKEN_URL=https://vfl1848.unidy.de/oauth/token
VFL_USERINFO_URL=https://vfl1848.unidy.de/oauth/userinfo
```

### Magento Shop API
```
MAGENTO_API_URL=https://vfl-shop.de
MAGENTO_INTEGRATION_TOKEN=dein-token
NEXT_PUBLIC_SHOP_URL=https://vfl-shop.de
```

## 6. NEXTAUTH_SECRET generieren

Öffne Terminal und führe aus:
```bash
openssl rand -base64 32
```

Oder online: https://generate-secret.vercel.app/32

## 7. VfL.ID OAuth Redirect URL aktualisieren

Nach dem ersten Deployment:
1. Notiere deine Vercel URL (z.B. `https://dein-projekt.vercel.app`)
2. Aktualisiere in VfL.ID OAuth Settings:
   - Callback URL: `https://dein-projekt.vercel.app/api/auth/callback/vfl`

## 8. Deployment starten

Klicke auf "Deploy" - Vercel wird:
- Code aus GitHub holen
- `npm install` ausführen
- `npm run build` ausführen
- Projekt live schalten

## Automatische Updates

Jeder Push zu GitHub triggert automatisch ein neues Deployment auf Vercel!

## Troubleshooting

- **Login funktioniert nicht**: NEXTAUTH_SECRET und NEXTAUTH_URL überprüfen
- **API Fehler**: Magento Credentials überprüfen
- **Build Fehler**: Logs in Vercel Dashboard anschauen
