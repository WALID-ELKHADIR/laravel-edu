# ⚡ LaravelEdu — Plateforme d'apprentissage Laravel
### OFPPT · Filière Développement Web Full Stack · Module M13

> Chaque visiteur commence avec **tous les compteurs à 0** — la progression est sauvegardée individuellement dans le navigateur (localStorage).

---

## 🚀 Déploiement rapide — GitHub + Vercel

### ✅ Ce dont tu as besoin
- Un compte **GitHub** : [github.com](https://github.com)
- Un compte **Vercel** : [vercel.com](https://vercel.com) (gratuit, connexion avec GitHub)

---

## 📋 ÉTAPE 1 — Mettre le projet sur GitHub

### 1.1 — Créer le dépôt sur GitHub

1. Va sur [github.com](https://github.com)
2. Clique sur le bouton **"New"** (ou **"+"** → **"New repository"**)
3. Remplis les infos :
   - **Repository name** : `laravel-edu`
   - **Description** : `Plateforme d'apprentissage Laravel - OFPPT M13`
   - **Visibility** : Public ✅ (pour que tes amis puissent y accéder)
   - **Initialize** : ❌ Ne rien cocher (pas de README)
4. Clique **"Create repository"**

---

### 1.2 — Préparer les fichiers sur ton ordinateur

Assure-toi d'avoir cette structure de dossiers :

```
laravel-edu/
├── src/
│   ├── main.jsx
│   └── App.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

### 1.3 — Initialiser Git et pousser sur GitHub

Ouvre un terminal dans le dossier `laravel-edu` et tape ces commandes **une par une** :

```bash
# 1. Initialiser Git
git init

# 2. Ajouter tous les fichiers
git add .

# 3. Premier commit
git commit -m "🚀 Initial commit - LaravelEdu OFPPT M13"

# 4. Renommer la branche principale en "main"
git branch -M main

# 5. Connecter à ton dépôt GitHub
#    ⚠️ Remplace TON_USERNAME par ton nom d'utilisateur GitHub !
git remote add origin https://github.com/TON_USERNAME/laravel-edu.git

# 6. Pousser le code sur GitHub
git push -u origin main
```

> ✅ Actualise la page GitHub — tu dois voir tous tes fichiers !

---

## 📋 ÉTAPE 2 — Déployer sur Vercel

### 2.1 — Créer le compte Vercel

1. Va sur [vercel.com](https://vercel.com)
2. Clique **"Sign Up"**
3. Choisis **"Continue with GitHub"**
4. Autorise Vercel à accéder à GitHub

---

### 2.2 — Importer le projet

1. Sur le dashboard Vercel, clique **"Add New..."** → **"Project"**
2. Tu vois la liste de tes dépôts GitHub
3. Trouve **laravel-edu** et clique **"Import"**

---

### 2.3 — Configurer le déploiement

Vercel détecte automatiquement que c'est un projet **Vite + React**.

Vérifie ces paramètres (ils doivent être corrects automatiquement) :

| Paramètre | Valeur |
|-----------|--------|
| Framework Preset | **Vite** |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

4. Clique **"Deploy"** 🚀

> ⏳ Attends ~1-2 minutes...

---

### 2.4 — Ton site est en ligne ! 🎉

Vercel te donne une URL comme :
```
https://laravel-edu-ton-username.vercel.app
```

**Partage cette URL avec tes amis !**

---

## 🔄 Mettre à jour le site

Chaque fois que tu modifies le code et pousses sur GitHub, Vercel redéploie automatiquement !

```bash
# Modifier App.jsx, puis :
git add .
git commit -m "✨ Ajout de nouvelles leçons"
git push
# → Vercel redéploie en ~1 minute automatiquement !
```

---

## 🔒 Confidentialité — Chaque ami commence à 0

La progression est sauvegardée dans le **localStorage** du navigateur, avec une **clé unique par visiteur**.

```
Visiteur A → clé : u_abc123_mods_v4  → Progress: 0%
Visiteur B → clé : u_def456_mods_v4  → Progress: 0%
Visiteur C → clé : u_ghi789_mods_v4  → Progress: 0%
```

✅ **Chaque ami qui ouvre le lien commence avec tout à 0**
✅ La progression de l'un n'affecte pas celle des autres
✅ Si un ami efface son historique de navigation → repart à 0
✅ La progression persiste tant que le navigateur n'est pas vidé

---

## 🛠️ Lancer le projet en local (développement)

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
# → Ouvrir http://localhost:5173

# Construire pour la production
npm run build

# Prévisualiser le build
npm run preview
```

---

## 📁 Structure du projet

```
laravel-edu/
├── src/
│   ├── main.jsx          ← Point d'entrée React
│   └── App.jsx           ← Application complète (tout en un fichier)
├── index.html            ← Template HTML
├── package.json          ← Dépendances npm
├── vite.config.js        ← Configuration Vite
└── README.md             ← Ce fichier
```

---

## 📚 Contenu de la plateforme

### Modules disponibles (12 modules · 60+ leçons)

| # | Module | Niveau | XP |
|---|--------|--------|-----|
| 1 | 🚀 Introduction à Laravel | Débutant | 100 XP |
| 2 | ⚙️ Installation & Configuration | Débutant | 150 XP |
| 3 | 🛣️ Routing | Débutant | 150 XP |
| 4 | 🎮 Controllers | Débutant | 150 XP |
| 5 | 🎨 Blade Templates | Débutant | 150 XP |
| 6 | 🗄️ Migrations & Base de données | Intermédiaire | 200 XP |
| 7 | ⚡ Eloquent ORM | Intermédiaire | 250 XP |
| 8 | 🛡️ Middleware & Sécurité | Intermédiaire | 120 XP |
| 9 | 🔐 Authentication | Intermédiaire | 200 XP |
| 10 | ✅ Validation | Intermédiaire | 150 XP |
| 11 | 🌐 API REST | Avancé | 300 XP |
| 12 | 🏆 Projet Final — Mini CMS | Expert | 500 XP |

### Fonctionnalités

- 📖 **Cours complets** avec exemples de code
- 🧠 **Quiz interactifs** avec correction immédiate
- 🎯 **Challenges** avec solutions
- 📊 **Dashboard dynamique** — progression temps réel
- 🔒 **Modules séquentiels** — déverrouillage progressif
- ⚡ **Cheat Sheet** — référence rapide
- 📝 **Notes personnelles** sauvegardées
- 📝 **Mode Examen** — 10 questions, 25 minutes
- 🏆 **Système XP & niveaux**

---

## 🐛 Problèmes courants

### Le site ne se charge pas sur Vercel
→ Vérifier que `vite.config.js` existe et contient `base: '/'`

### Les routes donnent 404 sur Vercel
→ Créer un fichier `vercel.json` à la racine :
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### npm install échoue
→ Vérifier que `package.json` existe et que la version Node est >= 18

### La progression ne se sauvegarde pas
→ Le navigateur doit autoriser les cookies/localStorage. Certains navigateurs en mode privé bloquent le localStorage.

---

## 👥 Partager avec les amis

1. Copie l'URL Vercel : `https://laravel-edu-xxx.vercel.app`
2. Partage-la sur WhatsApp, Telegram, ou par email
3. Chaque ami ouvre le lien et **commence automatiquement à 0**
4. Vous pouvez comparer vos progressions !

---

## 📄 Licence

Projet éducatif — OFPPT · Module M13
Contenu basé sur les cours OFPPT Laravel et la documentation officielle Laravel 11
