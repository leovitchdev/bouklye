# Intégration de l’enquête BOUKLYE

## Architecture retenue

- Le site principal est une application Vite publiée par GitHub Actions sur GitHub Pages. Son build copie le contenu de `public/` dans le site publié.
- Le projet de l’enquête produit déjà `dist/enquete/`, avec la base de production `/enquete/`. Ce répertoire est copié dans `public/enquete/`; il devient donc `dist/enquete/` lors du build du site principal.
- GitHub Pages sert directement `enquete/index.html` pour `/enquete/` et les bundles sous `/enquete/assets/`. Il n’y a pas de routage Firebase Hosting sur le site principal, donc aucune rewrite et aucun remplacement de `firebase.json` ne sont nécessaires.
- Le service worker principal contrôle `/`. Il laisse maintenant passer `/enquete` et `/enquete/**` au réseau afin de ne pas remplacer cette navigation par la page d’accueil en cache.

## Firebase

- L’application de l’enquête utilise le projet Firebase `bouklye` et la collection `survey_responses`.
- Cette intégration ne change ni les règles Firestore publiées, ni les règles Storage, ni la configuration Firebase principale.
- L’envoi de réponses exige une connexion réseau; les écrans et assets de l’enquête restent à leur chemin `/enquete/`.

## Mise à jour

Après toute mise à jour du projet source de l’enquête, reconstruire avec `npm run build` dans le projet d’enquête, puis copier le contenu de son `dist/enquete/` vers le `public/enquete/` du site principal. Le workflow `.github/workflows/pages.yml` publie alors l’ensemble du site à chaque push sur `main`.

Le `sitemap.xml` du site principal inclut la page. Contrôler après publication :

1. ouvrir `https://bouklye.org/enquete/` directement;
2. actualiser sur cette URL et vérifier que l’écran reste celui de l’enquête;
3. parcourir le choix de langue, l’introduction et les questions;
4. vérifier l’envoi de la réponse selon le protocole de test approuvé pour la base de production.
