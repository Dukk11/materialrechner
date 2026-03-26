# Materialrechner PRO auf GitHub pushen

## 🚀 Schritt-für-Schritt Anleitung

### Option 1: Über GitHub Website (Einfachste!)

1. **GitHub öffnen:**
   - Geh zu: https://github.com/new

2. **Repo erstellen:**
   - Repository name: `materialrechner`
   - Description: "Materialrechner für Heimwerker - Farbe, Tapete, Fliesen, Boden"
   - Visibility: **Public** ✅
   - ❌ **NICHT** initialisieren (kein README, kein .gitignore)
   - Klick auf **"Create repository"**

3. **Code pushen (Terminal Befehle kopieren):**
   
   GitHub zeigt dir dann diese Befehle – kopiere sie und führe sie im Terminal aus:
   
   ```bash
   cd /root/.openclaw/workspace/materialrechner
   git remote add origin https://github.com/dukk11s-projects/materialrechner.git
   git branch -M main
   git push -u origin main
   ```

4. **Vercel verknüpfen:**
   - Geh zu: https://vercel.com/new
   - Klick "Import Git Repository"
   - Wähle `materialrechner` aus
   - Klick "Deploy"

---

### Option 2: GitHub CLI (Wenn du schon eingeloggt bist)

```bash
cd /root/.openclaw/workspace/materialrechner
gh auth login  # Einmalig einloggen
gh repo create dukk11s-projects/materialrechner --public --source=. --remote=origin --push
```

---

### Option 3: GitHub Desktop (Für Windows/Mac)

1. **GitHub Desktop installieren:** https://desktop.github.com
2. **Repo öffnen:** File → Add Local Repository → `/root/.openclaw/workspace/materialrechner`
3. **Publish:** File → Publish Repository
4. **Name:** `materialrechner`
5. **Klick "Publish repository"**

---

## 📝 Nach dem Push:

### Impressum anpassen:

1. **Auf GitHub:**
   - Geh zu: https://github.com/dukk11s-projects/materialrechner/blob/main/app.js
   - Klick ✏️ (Edit)
   - Such nach `[` (Strg+F)
   - Ersetze alle Platzhalter:
     ```
     [Ihr Name / Firmenname]
     [Straße Hausnummer]
     [PLZ Ort]
     [Telefonnummer]
     [Ihre E-Mail-Adresse]
     [Ihre USt-IdNr.]
     ```
   - Klick "Commit changes"

2. **Vercel updated automatisch!** ✅

---

## ✅ Checkliste:

- [ ] GitHub Repo erstellt
- [ ] Code gepusht
- [ ] Vercel mit GitHub verknüpft
- [ ] Impressum angepasst
- [ ] Datenschutz angepasst
- [ ] Live getestet

---

## 🔗 Links:

- **GitHub Repo:** https://github.com/dukk11s-projects/materialrechner
- **Vercel Dashboard:** https://vercel.com/dukk11s-projects/materialrechner
- **Live App:** https://materialrechner.vercel.app
