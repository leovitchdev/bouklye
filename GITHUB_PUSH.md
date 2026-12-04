# Publier NEXT_BOUKLYE sur GitHub

## Dépôt

- Dépôt : <https://github.com/leovitchdev/bouklye>
- Branche : `main`
- Remote Git : `origin` → `git@github-bouklye:leovitchdev/bouklye.git`
- La clé publique dédiée est enregistrée comme Deploy Key avec l’accès en écriture.

## Clé SSH locale

- Clé privée : `%USERPROFILE%\.ssh\id_ed25519_bouklye_github_push`
- Clé publique : `%USERPROFILE%\.ssh\id_ed25519_bouklye_github_push.pub`
- Alias SSH `github-bouklye` dans `%USERPROFILE%\.ssh\config` sélectionne cette clé pour ce dépôt.
- Ne jamais copier la clé privée dans le dépôt, dans un document ou dans une conversation.

## Envoyer les prochaines mises à jour

Depuis la racine du projet :

```powershell
git status
git add <fichiers-modifiés>
git commit -m "Décrire la mise à jour"
git push
```

Le premier commit du projet a été poussé sur `main` sous `bd60447`.

## Domaine et publication GitHub Pages

- Domaine canonique prévu : <https://bouklye.org>.
- Le workflow `.github/workflows/pages.yml` compile le site avec `npm ci` et `npm run build`, puis publie `dist/` sur GitHub Pages à chaque push sur `main`, après activation de cette source.
- `CNAME` conserve le domaine dans le dépôt; la configuration Pages du dépôt doit également avoir `bouklye.org` comme domaine personnalisé et la source de publication `GitHub Actions`. L’API a renvoyé 404 avec le compte CLI connecté (qui n’a pas les droits d’administration); un administrateur du dépôt devra effectuer ce réglage sous **Settings → Pages**.
- `public/robots.txt` et `public/sitemap.xml` déclarent uniquement l’accueil, car les écrans internes sont des états de l’application sans URL partageable distincte.
- L’image de partage social est générée depuis `design-src/og-bouklye.svg` vers `public/og-bouklye.png`.
- Le fournisseur DNS doit pointer `@` vers les quatre adresses A publiées par GitHub Pages et, si le sous-domaine `www` est utilisé, `www` vers `leovitchdev.github.io`. Retirer tout ancien enregistrement de parking pour `@`. Les enregistrements sont détaillés dans la documentation GitHub Pages : <https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>.
- Voir [DNS_ET_PUBLICATION.md](DNS_ET_PUBLICATION.md) pour les valeurs exactes et les étapes d’activation.
- Tant que le DNS n’est pas corrigé et propagé, le domaine et son certificat HTTPS peuvent ne pas être disponibles. Le statut DNS doit être vérifié après modification chez le registrar.
- GitHub Pages ne sert pas `public/_headers` comme en-têtes HTTP. Avant une publication de production, choisir un hébergeur qui applique les en-têtes décrits dans ce fichier, ou valider une autre configuration de sécurité.

## Fichiers locaux exclus

`.gitignore` exclut les fichiers `.env`, `.env.*`, clés de signature Android, fichiers de compte de service Firebase, `node_modules` et les sorties `dist`. Le fichier `.env.example` ne contient que des champs vides et peut rester versionné.
