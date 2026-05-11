# 🚀 Guide de Déploiement Vercel — Kolcell Transport

> Déployer une application Angular 21 + Supabase sur Vercel (gratuit).
> Temps estimé : **20-30 minutes**.

---

## 📋 Vue d'ensemble

```
1. Préparer le code (vercel.json + .gitignore)
2. Pousser sur GitHub
3. Créer un compte Vercel (gratuit)
4. Importer le projet GitHub dans Vercel
5. Configurer le build Angular
6. Déployer → URL publique
```

---

## ✅ Étape 1 — Préparer le projet

### 1.1 Créer le fichier `vercel.json`

À la **racine** du projet (à côté de `package.json`), créez un fichier `vercel.json` :

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist/Kolcell-Transport/browser",
  "framework": null,
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

> 💡 **Pourquoi `rewrites` ?**
> Angular est une **SPA** (Single Page Application). Sans cette règle, taper `/admin` directement dans l'URL renverrait une **404** car Vercel chercherait un fichier `/admin.html`. Cette règle dit : *"Pour toute URL, sers `index.html` et laisse Angular gérer le routing."*

> 💡 **Pourquoi `dist/Kolcell-Transport/browser` ?**
> Depuis Angular 17+, la sortie du build est dans `dist/<nom-projet>/browser/`. Vérifiez le chemin exact en lançant `npm run build` une fois.

### 1.2 Vérifier le `.gitignore`

Assurez-vous que `.gitignore` contient :

```
node_modules
dist
.angular
.env
.env.local
```

> ⚠️ **Important** : ne commitez **jamais** `node_modules` ni `dist`. Ces dossiers sont reconstruits par Vercel.

### 1.3 Tester le build localement

Avant de pousser, vérifiez que le build fonctionne :

```bash
npm run build
```

Vous devez voir à la fin :
```
✓ Building...
Application bundle generation complete.
```

Et un dossier `dist/Kolcell-Transport/browser/` doit être créé avec :
- `index.html`
- `main.[hash].js`
- `styles.[hash].css`
- assets…

Si **erreur**, corrigez avant de continuer (impossible de déployer un build qui plante).

### 1.4 Vérifier les variables d'environnement

Ouvrez `src/environments/environment.ts` et `environment.development.ts`.

⚠️ **Important** : ces fichiers contiennent l'URL et la clé **anon** de Supabase. C'est **OK** car :
- La clé `anon` est **publique** par design (Supabase la prévoit pour le frontend)
- Les vraies protections sont côté **DB** (Row Level Security, triggers, contraintes)

Pour un projet école, on peut garder ces valeurs en dur dans le code. Pour un projet pro, on utiliserait les **environment variables Vercel**.

---

## ✅ Étape 2 — Pousser sur GitHub

### 2.1 Créer un repo GitHub

1. Allez sur [github.com](https://github.com)
2. **+ → New repository**
3. Nom : `kolcell-transport`
4. Visibilité : **Public** (recommandé pour le rendu) ou **Private**
5. **PAS** d'init avec README (vous avez déjà un projet)
6. **Create repository**

### 2.2 Initialiser Git localement

Dans le terminal, à la racine du projet :

```bash
git init
git add .
git commit -m "Initial commit - Kolcell Transport"
git branch -M main
git remote add origin https://github.com/VOTRE-USERNAME/kolcell-transport.git
git push -u origin main
```

> 💡 Si vous n'avez pas Git : téléchargez [Git for Windows](https://git-scm.com/download/win) et configurez avec :
> ```bash
> git config --global user.name "Votre Nom"
> git config --global user.email "votre@email.com"
> ```

### 2.3 Vérifier sur GitHub

Rafraîchissez la page de votre repo : vous devez voir vos fichiers (sans `node_modules` ni `dist`).

---

## ✅ Étape 3 — Créer un compte Vercel

1. Allez sur [vercel.com](https://vercel.com)
2. **Sign Up**
3. Choisissez **"Continue with GitHub"** (le plus simple)
4. Autorisez Vercel à accéder à vos repos

---

## ✅ Étape 4 — Importer le projet

1. Sur le dashboard Vercel → **Add New → Project**
2. Vous voyez la liste de vos repos GitHub
3. À côté de `kolcell-transport` → **Import**

### 4.1 Configurer le projet

Vercel détecte automatiquement Angular. Vérifiez :

| Paramètre | Valeur |
|-----------|--------|
| **Framework Preset** | Angular |
| **Root Directory** | `./` (ou laisser vide) |
| **Build Command** | `npm run build` (automatique) |
| **Output Directory** | `dist/Kolcell-Transport/browser` |
| **Install Command** | `npm install` (automatique) |

> ⚠️ Si Vercel ne détecte pas correctement le **Output Directory**, configurez-le manuellement à `dist/Kolcell-Transport/browser`.

### 4.2 (Optionnel) Variables d'environnement

**Si vous voulez** garder vos clés Supabase hors du code :

Cliquez sur **Environment Variables** → ajoutez :

```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
```

⚠️ **Mais** Angular ne lit pas directement `process.env`. Pour exploiter ces variables, il faudrait un script de build qui génère `environment.ts`. **Trop complexe pour l'école** — on laisse les clés en dur.

### 4.3 Déployer

Cliquez sur **Deploy**.

Vercel va :
1. Cloner votre repo
2. Lancer `npm install` (2-3 min)
3. Lancer `npm run build` (2-3 min)
4. Déployer le résultat

**Au bout de 4-5 minutes** → 🎉 **Confettis** !

---

## ✅ Étape 5 — Tester l'application déployée

Vercel vous donne une URL :
```
https://kolcell-transport.vercel.app
```

(ou `kolcell-transport-<hash>.vercel.app` au début).

### 5.1 Tests essentiels

| Test | Vérification |
|------|--------------|
| ✅ Page d'accueil | S'affiche correctement |
| ✅ Refresh sur `/transporteurs` | Pas de 404 |
| ✅ Inscription d'un nouveau compte | Marche (Supabase répond) |
| ✅ Connexion + redirection selon rôle | OK |
| ✅ Carte Leaflet sur détail commande | Tuiles OpenStreetMap visibles |
| ✅ Graphiques Chart.js sur dashboard | Bar + Donut s'affichent |

### 5.2 Si erreur sur Supabase

Allez dans **Supabase → Project Settings → API → CORS** et ajoutez votre URL Vercel comme **allowed origin** :

```
https://kolcell-transport.vercel.app
https://kolcell-transport-*.vercel.app
```

> 💡 La 2ème ligne couvre les **deploy previews** (chaque commit génère une URL unique).

---

## ✅ Étape 6 — Personnaliser l'URL (optionnel)

### 6.1 Renommer le projet

Sur Vercel → **Settings → General → Project Name**

Vous pouvez renommer en `kolcell` par exemple → l'URL devient `kolcell.vercel.app`.

### 6.2 Domaine custom (si vous en avez un)

Si vous avez un domaine perso (ex: `kolcell.sn`) :
1. **Settings → Domains → Add**
2. Suivez les instructions DNS (pointer un CNAME vers Vercel)
3. Vercel génère **automatiquement le HTTPS** ✅

---

## ✅ Étape 7 — Workflow continu

À chaque `git push` sur la branche `main`, Vercel **redéploie automatiquement** :

```bash
# Faire une modification
git add .
git commit -m "feat: ajout fonctionnalité X"
git push
```

→ Nouveau déploiement Vercel en ~3 min.

Et chaque **Pull Request** génère une **URL de preview** pour tester les changements avant le merge.

---

## 🔧 Dépannage courant

### Erreur : "Output Directory not found"

**Cause** : mauvais chemin dans `vercel.json` ou la config Vercel.

**Solution** : vérifiez le chemin réel après `npm run build` :
```bash
npm run build
ls dist/
```

Adaptez `dist/<nom-exact>/browser` dans `vercel.json` et dans Vercel **Settings → Build & Development**.

### Erreur : "404 on refresh"

**Cause** : le `rewrites` n'est pas pris en compte.

**Solution** : vérifiez que `vercel.json` est bien à la racine et bien committé. Redéployez.

### Erreur Supabase : "Failed to fetch"

**Cause** : CORS ou clé manquante.

**Solution** :
1. Vérifiez que `environment.ts` (production) contient les **bonnes valeurs**
2. Ajoutez l'URL Vercel dans Supabase → CORS

### Build qui prend trop de temps / timeout

**Solution** : vérifiez `package.json` que vous n'avez pas de dépendance lourde inutile (ex: `puppeteer`).

### Page blanche après déploiement

**Causes possibles** :
- Erreur JS au chargement → **F12 → Console** sur la prod
- Mauvais chemin dans `vercel.json`
- Variables d'environnement mal configurées

---

## 📊 Optimisations bonus

### Performance

Vercel optimise automatiquement :
- Compression Brotli
- HTTP/2
- CDN mondial (Edge Network)
- Cache automatique des assets statiques

**Lighthouse score attendu** : 90+ sur tous les axes.

### Analytics gratuites

**Vercel Analytics** (gratuit jusqu'à 2 500 events/mois) :
- **Settings → Analytics → Enable**
- Stats de visites, temps de réponse, devices…

À mentionner dans le rapport comme bonus.

---

## 🎯 Livrable final

Une fois déployé, vous obtenez :

✅ **Une URL publique** : `https://kolcell-transport.vercel.app`
✅ **HTTPS automatique** (certificat SSL)
✅ **Déploiements automatiques** à chaque push GitHub
✅ **Previews** pour chaque PR
✅ **Logs** consultables (Vercel Dashboard → Deployments → Logs)
✅ **Analytics** (optionnel)

### À ajouter aux livrables

1. **Lien GitHub** : `https://github.com/votre-username/kolcell-transport`
2. **Lien Vercel** : `https://kolcell-transport.vercel.app`
3. **Mettre à jour le rapport** : remplir l'Annexe A

---

## ✅ Checklist finale

- [ ] `vercel.json` créé à la racine
- [ ] Build local fonctionne (`npm run build`)
- [ ] Code poussé sur GitHub
- [ ] Projet importé dans Vercel
- [ ] Output Directory correctement configuré
- [ ] Premier déploiement réussi
- [ ] URL accessible et fonctionnelle
- [ ] Refresh sur sous-routes OK (test du rewrites)
- [ ] Connexion Supabase fonctionne en prod
- [ ] Lien ajouté dans le rapport

---

**Bonne mise en ligne ! 🚀**
