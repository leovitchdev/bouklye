# Instructions pour les agents

Avant toute modification, lire `COORDINATION.md`, `EXIGENCES_PRODUIT_ET_DESIGN.md` et vérifier `git status`. Le dépôt est partagé entre plusieurs travaux : préserver les changements non liés, ne pas les réinitialiser, les écraser, ni les inclure dans un commit ciblé.

## Produit et promesses

- NEXT_BOUKLYE est une application bilingue français / créole haïtien de premiers secours numériques, avec un coffre de preuves chiffré localement et une sauvegarde distante facultative déclenchée par la personne.
- Décrire uniquement les fonctions réellement présentes dans le code. Ne pas présenter un projet, un contact ou un partenariat comme officiel sans vérification.
- Ne jamais ajouter de téléversement automatique, d’analyse d’usage ou de compte utilisateur sans demande et décision explicites de l’équipe. Les originaux et la phrase secrète ne doivent pas être envoyés au serveur.
- Ne pas inventer de numéro d’urgence, de statistique ou de conseil juridique. Vérifier les contacts avant de les changer.
- Le coffre et les ressources du site ne remplacent pas les services d’urgence ni un examen de sécurité indépendant.

## Interface et accessibilité

- Maintenir les traductions dans `src/i18n.ts` pour le français et le créole; éviter tout texte d’interface non traduit.
- Concevoir pour une compréhension rapide, la faible littératie, les troubles visuels/auditifs et moteurs, les écrans abîmés et les connexions lentes : libellés courts, contrastes suffisants, cibles accessibles, focus clavier et annonces accessibles.
- Préserver les comportements responsifs, la navigation clavier, les lecteurs d’écran, la réduction des animations et les réglages d’accessibilité existants.
- Réutiliser les composants et styles en place. Éviter les doublons d’information et les illustrations répétées. Pour tout nouvel asset bitmap, optimiser le poids, inclure un texte alternatif pertinent et documenter son usage.

## Développement

- Stack : React, TypeScript, Vite et Capacitor. Sources applicatives dans `src/`; assets web dans `public/`.
- Utiliser `npm run build` pour vérifier le typage et produire `dist/`; `npm run lint` pour Oxlint. Ne pas lancer la suite de tests sans demande explicite.
- Ne pas committer les secrets, clés privées, fichiers de compte de service ni valeurs `.env` réelles. Seuls des placeholders sont permis dans `.env.example`.
- Le workflow `.github/workflows/pages.yml` compile le site à publier sur GitHub Pages depuis `dist/`. La source de publication doit être sélectionnée dans les paramètres GitHub Pages du dépôt et le domaine doit y être configuré avant de considérer le site publié.
- Garder `CNAME`, canonical, sitemap et robots cohérents avec le domaine réellement configuré. Pour l’apex `bouklye.org`, le registrar doit utiliser les enregistrements A indiqués dans `DNS_ET_PUBLICATION.md`; le CNAME DNS concerne le sous-domaine optionnel `www`.
- GitHub Pages ne prend pas en charge les règles `public/_headers`; ne pas supposer qu’un fichier de ce nom applique des en-têtes de sécurité sur cet hébergeur. Le signaler avant toute décision de mise en production.

## Coordination

- Ajouter un résumé daté à `COORDINATION.md` après tout changement de contrat partagé, de backend, de sécurité ou d’expérience utilisateur majeur.
- Dans les commits, ne sélectionner que les fichiers de la tâche en cours; vérifier le diff staged avant de committer.
