# 🚀 GUIDE DE DÉMARRAGE RAPIDE - Pragmatique+

## 📦 Installation en 3 étapes

### Étape 1 : Télécharger
- Télécharge le fichier `pragmatique-plus.zip`
- Extraire le contenu sur ton ordinateur

### Étape 2 : Lancer localement

**Option A - Python (le plus simple)**
```bash
cd pragmatique-plus
python -m http.server 8000
```

**Option B - Node.js**
```bash
cd pragmatique-plus
npx serve
```

**Option C - PHP**
```bash
cd pragmatique-plus
php -S localhost:8000
```

### Étape 3 : Ouvrir dans le navigateur
- Va sur : `http://localhost:8000`
- C'est prêt ! 🎉

---

## 🔐 Accès Administration

**URL** : `http://localhost:8000/x9p_q7-admin-92.html`

**Mot de passe** : `Pragmatique+Secure2026!`

---

## 🌐 Mise en ligne (Gratuit)

### Option 1 : Netlify (Recommandé)
1. Va sur [netlify.com](https://netlify.com)
2. Crée un compte gratuit
3. Drag & drop le dossier `pragmatique-plus`
4. Ton site est en ligne ! 🚀

### Option 2 : Vercel
1. Va sur [vercel.com](https://vercel.com)
2. Connecte ton compte GitHub
3. Upload le projet
4. Déploiement automatique

### Option 3 : GitHub Pages
1. Crée un repo GitHub
2. Upload les fichiers
3. Active GitHub Pages dans Settings
4. Ton site est accessible

---

## ✅ Fonctionnalités principales

### Pour les visiteurs
- ✨ 6 catégories de produits
- 🛒 Panier dynamique
- 📄 Génération PDF automatique
- 💌 Commande par email

### Pour l'administrateur
- 🔐 Authentification sécurisée
- ➕ Ajouter des produits
- ✏️ Modifier les produits
- 🗑️ Supprimer des produits
- 📥 Export JSON

---

## 🎨 Personnalisation

### Modifier les couleurs
Ouvre `css/style.css` et change les variables :

```css
:root {
    --color-primary: #a855f7;      /* Mauve principal */
    --color-secondary: #ec4899;    /* Rose */
    --color-accent: #fbbf24;       /* Jaune/Or */
}
```

### Ajouter des produits
1. Va sur la page admin
2. Clique sur "➕ Ajouter un produit"
3. Remplis les informations
4. Télécharge le nouveau `annonces.json`
5. Remplace l'ancien fichier dans `data/`

---

## 🐛 Problèmes courants

**Le site ne charge pas les produits ?**
- Vérifie que tu as bien lancé un serveur local
- Ne pas ouvrir `index.html` directement (ça ne marchera pas à cause du JSON)

**Les produits ne s'affichent pas ?**
- Vérifie que `data/annonces.json` existe
- Ouvre la console développeur (F12) pour voir les erreurs

**L'admin ne fonctionne pas ?**
- Mot de passe : `Pragmatique+Secure2026!` (sensible à la casse)
- URL exacte : `/x9p_q7-admin-92.html`

---

## 📧 Email de commande

⚠️ **Important** : Actuellement, l'email est simulé (le PDF est téléchargé).

Pour activer l'envoi réel par email, tu devras :
1. Créer un backend (Node.js, Python, PHP)
2. Utiliser un service comme SendGrid, Mailgun ou AWS SES
3. Voir le README complet pour les instructions détaillées

---

## 📚 Documentation complète

Pour plus d'informations :
- Ouvre `README.md` pour la doc complète
- Section "Migration Backend" pour connecter une vraie base de données

---

## 🎉 C'est tout !

Ton site **Pragmatique+** est maintenant opérationnel.

**Questions ?** Contacte : alexandre.bekona-manga@eleve.arjb.be

---

*Made with 💜 for Pragmatique+*
