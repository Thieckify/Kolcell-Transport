# 🎨 Brief Design — Kolcell Transport

> Document destiné à un·e designer pour concevoir la charte graphique
> et les maquettes haute-fidélité de l'application Kolcell Transport.

---

## 1. 🎯 Vue d'ensemble du projet

**Kolcell Transport** est une plateforme web d'agrégation de transporteurs de colis au Sénégal.
Elle met en relation 3 types d'utilisateurs :
- 👤 **Clients** : particuliers/PME qui veulent envoyer un colis
- 🚚 **Transporteurs** : sociétés de transport qui s'inscrivent pour recevoir des commandes
- 👑 **Admins** : modérateurs de la plateforme

**Contexte :** projet académique (M1 Info, EPF Africa) — démontre une architecture pro avec
Angular 21, Supabase (PostgreSQL), authentification multi-rôles, RGPD, audit log.

**URL en prod (à venir) :** déploiement sur Vercel.

---

## 2. 🌍 Identité voulue

### Mood
**Moderne minimaliste avec touche locale sénégalaise.**

- ✨ Frais, lumineux, professionnel
- 🌍 Ancré culturellement (Sénégal) sans tomber dans les clichés
- 🚀 Inspirant confiance (les utilisateurs vont confier leurs colis)
- 📱 Mobile-first (la majorité des Sénégalais accèdent au web via smartphone)

### Références d'inspiration
- **Stripe** (clarté, espacements généreux)
- **Linear** (minimalisme, micro-animations)
- **Notion** (typographie, hiérarchie)
- **Yango / Bolt** (apps locales africaines, simplicité d'usage)
- **Wave Sénégal** (palette africaine moderne)

### À éviter
- ❌ Les clichés "africains" (motifs ethniques génériques, couleurs tape-à-l'œil)
- ❌ Le "corporate" ennuyeux (gris foncé, lourdeurs)
- ❌ La surcharge visuelle (trop d'éléments, trop de couleurs)

---

## 3. 🎨 Palette de couleurs (proposition initiale)

| Token | Couleur | Usage |
|-------|---------|-------|
| Primary | `#15803d` (vert sénégalais profond) | Actions principales, liens, header |
| Primary dark | `#14532d` | Hover sur primary |
| Primary light | `#dcfce7` | Backgrounds doux, badges success |
| Accent | `#facc15` (jaune soleil) | Highlights, badges, CTAs secondaires |
| Success | `#16a34a` | Validations, statuts livrés |
| Warning | `#f59e0b` | Avertissements, en attente |
| Danger | `#dc2626` | Erreurs, suppressions, bannissements |
| Info | `#0284c7` | Notifications neutres |

> 💡 Le designer peut proposer une palette différente tant qu'elle reste dans l'esprit
> "moderne + africain subtil". Le drapeau sénégalais (vert/jaune/rouge) est une bonne base
> mais sans être copié littéralement.

---

## 4. ✏️ Typographie

**Police actuelle :** Inter (Google Fonts) — peut être conservée ou remplacée.

**Tailles utilisées :**
- xs : 12px (légendes, labels)
- sm : 14px (texte secondaire, badges)
- base : 16px (texte courant)
- lg : 18px (sous-titres)
- xl : 20px (titres section)
- 2xl : 24px (titres page)
- 3xl : 32px (hero)

**Graisses utilisées :** 400 (normal), 500 (medium), 600 (semibold), 700 (bold).

---

## 5. 🗺️ Sitemap (toutes les pages)

### Public (non connecté)
- `/` — **Page d'accueil** (à concevoir, voir section 7)
- `/login` — Connexion
- `/register` — Inscription client
- `/register-transporteur` — Inscription transporteur (formulaire long, 3 sections)
- `/transporteurs` — **Vitrine publique** (liste de cartes transporteurs)
- `/transporteurs/:id` — Détail d'un transporteur

### Espace Client
- `/transporteurs` — Vitrine (réutilisée)
- `/commandes/new` — Formulaire de création de commande
- `/mes-commandes` — Liste avec onglets (Actives / Historique) + bouton "Annuler" + bouton "Noter"
- `/commandes/:id` — Détail commande avec **carte Leaflet** (trajet)
- `/profil-client` — Modifier nom + téléphone

### Espace Transporteur
- `/transporteur` — **Dashboard** : 4 KPI basiques + 3 KPI avancés (CA, taux d'acceptation, total)
  + 2 graphiques (bar chart 30 jours + donut répartition)
- `/transporteur/demandes` — Cartes de commandes en attente avec boutons "Accepter / Refuser"
- `/transporteur/livraisons` — Tabs (Actives / Historique) avec changements de statut
- `/transporteur/profil` — Édition profil société (avec switch "Disponible", checkboxes destinations)

### Espace Admin
- `/admin` — Dashboard avec 4 KPI + 4 cartes d'action vers les sous-pages
- `/admin/utilisateurs` — Tableau filtrable (Tous/Clients/Transporteurs/Bannis) + actions Bannir
- `/admin/transporteurs` — Cartes transporteurs avec actions Activer/Désactiver/Supprimer
- `/admin/commandes` — Tableau avec contenu masqué (RGPD) — bouton "🔓 Afficher" demande une raison
- `/admin/audit` — Journal en lecture seule des actions sensibles

### Composants partagés
- **Navbar** dynamique selon rôle (3 versions : public, client, transporteur, admin)
- **Modal de notation** (étoiles + commentaire)
- **Dropdown notifications** (depuis cloche dans la navbar)

---

## 6. 👥 Personas

### Persona 1 — Aminata (Cliente)
- 28 ans, Dakar, employée
- Veut envoyer un colis à sa famille à Saint-Louis
- Utilise principalement son smartphone Android
- Pas très tech-savvy : a besoin d'une UX évidente

### Persona 2 — Modou (Transporteur)
- 35 ans, dirigeant d'une PME de transport "Sahel Express"
- Reçoit ~10 demandes par semaine via la plateforme
- Travaille principalement sur smartphone, parfois ordinateur
- Veut un dashboard clair pour gérer son business

### Persona 3 — Fatou (Admin)
- 30 ans, équipe Kolcell Transport
- Modère la plateforme : bannit les comportements abusifs, supprime les faux comptes
- Utilise un ordinateur de bureau
- A besoin de tableaux denses et de filtres

---

## 7. 🏠 Page d'accueil (à concevoir)

C'est la **première impression**. Elle n'existe pas encore visuellement.

**Sections suggérées :**
1. **Hero** — Titre accrocheur + sous-titre + 2 CTA (Connexion / Devenir transporteur) + visuel
2. **Comment ça marche** — 3 étapes (1. Choisir un transporteur, 2. Créer la commande, 3. Suivre la livraison)
3. **Nos transporteurs partenaires** — Vitrine de quelques transporteurs (extrait de `/transporteurs`)
4. **Pour les transporteurs** — Pitch d'inscription pro avec CTA vers `/register-transporteur`
5. **Footer** — Liens légaux, réseaux sociaux, copyright

**Tone :** local, accessible, rassurant.
**Phrases d'accroche possibles :**
- *"Envoyez vos colis partout au Sénégal, simplement."*
- *"Rejoignez la première plateforme de transporteurs sénégalais."*

---

## 8. 🧩 Composants à designer (prioritaires)

| Composant | Notes |
|-----------|-------|
| **Boutons** | Primary, Secondary, Accent (jaune), Danger — avec hover, focus, disabled |
| **Inputs** | Text, email, password, tel, textarea, select, checkbox, switch (iOS-like) |
| **Cards** | Carte transporteur (vitrine), carte commande, carte KPI |
| **Tables** | Avec rowhover, badges, actions inline |
| **Modals** | Modal de notation (avec étoiles), confirmations |
| **Tabs** | Onglets (utilisé sur Mes commandes, Livraisons) |
| **Navbar** | 4 variantes (public, client, transporteur, admin) avec cloche notif + badge rouge |
| **Dropdown** | Notifications (avec liste scrollable, état lu/non lu) |
| **Empty states** | "Aucune commande", "Aucun résultat" avec icônes/illustrations |
| **Loaders** | États de chargement (spinner ou skeleton) |
| **Badges statut** | en_attente, acceptee, en_route, livree, annulee (5 couleurs distinctes) |
| **Stars rating** | Notation 1-5 (sélecteur + affichage) |

---

## 9. 📊 Spécificités fonctionnelles à respecter

- **Cycle de vie commande** : `en_attente → acceptee → en_route → livree` (ou `annulee`)
  Chaque statut a une couleur dédiée + icône.
- **Notifications temps réel** : badge rouge sur cloche avec compteur, dropdown au clic
- **Carte interactive** : Leaflet (OpenStreetMap), à intégrer sur la page détail commande
- **Graphiques** : Chart.js (bar chart + donut sur dashboard transporteur)
- **RGPD** : sur `/admin/commandes`, le contenu (description, téléphone) est **masqué** par défaut.
  L'admin doit cliquer "🔓 Afficher" et fournir une **raison** (modal) avant que le contenu apparaisse.

---

## 10. 📱 Responsive

**Mobile-first obligatoire.** L'app doit être 100% utilisable sur smartphone.

- Breakpoints : mobile (<768px), tablet (768-1024px), desktop (>1024px)
- Sur mobile : navbar avec menu hamburger, tableaux scrollables horizontalement, modals plein écran

---

## 11. 🛠️ Contraintes techniques

- **Stack frontend :** Angular 21 (zoneless, signals)
- **Stack styles :** SCSS + variables CSS (design tokens)
- **Pas de framework UI** (pas de Bootstrap, ni Material, ni Tailwind) — tout en SCSS custom
- **Pas de dépendance design lourde** — éviter les libs JS supplémentaires si possible

➡️ Le designer livre idéalement **un Figma** avec :
1. Style guide (palette, typographie, ombres, radius, composants)
2. Maquettes haute-fidélité de toutes les pages clés
3. Variantes mobile pour les pages critiques (login, dashboard, mes commandes)

---

## 12. 🎁 Livrables attendus du designer

1. **Style guide Figma** complet
2. **Maquettes haute-fidélité** de :
   - Page d'accueil
   - Login + Register (client + transporteur)
   - Vitrine `/transporteurs`
   - Détail transporteur
   - Formulaire commande
   - Mes commandes (onglets + modal notation)
   - Dashboard transporteur (avec graphiques)
   - Demandes / Livraisons / Profil transporteur
   - Dashboards admin (tous)
   - Modal notification + dropdown
3. **Versions mobile** pour 5 pages clés
4. **Export des assets** (logo, illustrations, icônes custom si applicable)
5. **Specs des composants** (paddings, états hover/active/disabled, animations)

---

## 13. 🤝 Collaboration

- Le designer travaille en parallèle du développeur
- Les pages sont déjà fonctionnelles côté code — le design est une **refonte visuelle**
- Le code SCSS s'adaptera aux choix du designer (couleurs, espacements, typographie facilement modifiables grâce aux design tokens)

---

**Bonne création ! 🚀**
