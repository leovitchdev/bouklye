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

## Fichiers locaux exclus

`.gitignore` exclut les fichiers `.env`, `.env.*`, clés de signature Android, fichiers de compte de service Firebase, `node_modules` et les sorties `dist`. Le fichier `.env.example` ne contient que des champs vides et peut rester versionné.
