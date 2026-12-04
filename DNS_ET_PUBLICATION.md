# Domaine et publication

## Configuration préparée

- Domaine canonique du site : `https://bouklye.org/`.
- `CNAME` contient `bouklye.org` pour GitHub Pages.
- La compilation et le workflow de publication sont définis dans `.github/workflows/pages.yml`.
- SEO : titre, description, URL canonique, cartes Open Graph/Twitter, `robots.txt`, `sitemap.xml` et image sociale 1200 × 630.

## État vérifié le 4 décembre 2026

- Les enregistrements DNS A du domaine racine répondent désormais avec les quatre adresses GitHub Pages.
- La page GitHub Pages du dépôt affiche **GitHub Actions** comme source, `bouklye.org` comme domaine, un contrôle DNS réussi et HTTPS activé.
- Le site public répond toutefois encore avec l’ancien HTML qui référence directement `/src/main.tsx`; cet artefact ne correspond pas au build Vite `dist/`. Après le dernier commit, vérifier que le workflow `Deploy NEXT_BOUKLYE to GitHub Pages` est le dernier déploiement actif et que la page sert `/assets/index-….js` ainsi que les fichiers du dossier `public/`.

Le domaine racine `bouklye.org` ne doit pas recevoir un CNAME DNS standard. Dans la zone DNS du registrar, remplacer les enregistrements A de stationnement pour `@` par ces quatre valeurs :

| Type | Nom | Valeur |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

Si `www.bouklye.org` doit aussi fonctionner, ajouter :

| Type | Nom | Valeur |
| --- | --- | --- |
| CNAME | `www` | `leovitchdev.github.io` |

Ne pas créer de CNAME wildcard. Les adresses IPv6 AAAA officielles sont facultatives; si elles sont ajoutées, elles doivent toutes être celles documentées par GitHub Pages. Vérifier l’absence d’anciens enregistrements A/AAAA contradictoires.

## Activation GitHub Pages

La configuration actuelle est déjà enregistrée dans les réglages Pages. Pour la recontrôler :

1. Ouvrir **Settings → Pages** dans `leovitchdev/bouklye` et confirmer **GitHub Actions** comme source.
2. Confirmer `bouklye.org` comme domaine personnalisé et **Enforce HTTPS** activé.
3. Vérifier le dernier workflow dans l’onglet **Actions**, puis ouvrir `https://bouklye.org/robots.txt` et `https://bouklye.org/sitemap.xml`.

Référence officielle pour les IP A/AAAA et le CNAME `www` : <https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>.

## Limite de sécurité de l’hébergement

GitHub Pages ne permet pas de servir `public/_headers` comme en-têtes HTTP. Le site actuel contient une Content Security Policy et d’autres en-têtes dans ce fichier; ils ne seront pas appliqués par GitHub Pages. Avant une mise en production qui active les sauvegardes distantes ou présente le site comme production, utiliser un hébergeur qui applique ces en-têtes ou mettre en place une couche équivalente et la vérifier.
