# Coordination frontend / backend — NEXT_BOUKLYE

## 3 décembre 2026 — audit frontend et corrections responsive/accessibilité

### Périmètre annoncé avant modification
- Responsable de cette discussion : accueil, Guide, Coffre, Sécurité, styles et essais visuels.
- Fichiers potentiellement concernés : `src/App.tsx`, `src/App.css`, `src/i18n.ts`, `src/App.test.tsx`, et éventuellement icônes correspondantes sous `design-src/icons` / `public/assets/icons`.
- `src/App.tsx` est potentiellement partagé avec la discussion backend. Avant toute édition, vérification du journal : aucun travail backend ni interface Firebase n’y est consigné à ce jour. Toute modification envisagée ici porte uniquement sur le rendu et les interactions frontend existants; aucune API, règle, synchronisation, upload ou promesse de sauvegarde distante ne sera ajoutée.

### État initial
- Le dépôt ne contenait pas ce fichier de coordination.
- Les exigences, le dossier, le README, le plan, `package.json`, `src/App.tsx`, `src/App.css`, les tests UI et les sources d’icônes ont été consultés.
- Objectif de l’étape : constater l’interface réelle sur mobile/tablette/ordinateur, corriger les défauts visuels et d’accessibilité identifiés, puis exécuter tests, lint et build.

### Journal des changements
- À compléter après chaque étape importante avec fichiers, comportement visible, commandes/résultats, problèmes ouverts et dépendances backend.

### Attentes backend
- Aucun contrat backend ou composant Firebase attendu pour les corrections frontend listées ci-dessus.
- Ne pas afficher la sauvegarde distante comme disponible. Toute interface Firebase dans `src/App.tsx` doit être annoncée ici par la discussion qui l’ajoute avant modification.

## 3 décembre 2026 — prise en charge backend Firebase (annonce préalable)

### Périmètre annoncé avant modification
- Cette discussion prend en charge l’inspection Firebase, la proposition du contrat backup, puis les seuls fichiers backend dédiés après vérification des décisions et de l’état du projet.
- Fichiers backend envisagés, uniquement après validation des choix bloquants : `firebase.json`, `.firebaserc` (sans identifiants secrets), `firestore.rules`, `storage.rules`, `functions/**` si un service serveur est requis, et tests/fixtures synthétiques dédiés. `COORDINATION.md` est le seul fichier modifié durant l’inspection initiale.
- Aucun changement à `src/**`, au design, aux règles distantes, au compte ou aux ressources Firebase pendant la phase d’inspection.

### Constat initial
- Le dépôt indique que le coffre actuel est local, que l’upload et le compte ne sont pas présents, et que fournisseur/hébergement, région, identité, budget/quota, rétention et récupération doivent être décidés avec l’équipe.
- `package.json` ne contient ni Firebase SDK, ni Admin SDK, ni CLI. Aucun `firebase.json`, `.firebaserc`, règle Firestore/Storage ou dossier Functions n’a été repéré hors `node_modules`.
- Le dossier partagé ne contient pas de répertoire `.git`; l’état de travail Git ne peut donc pas être établi ici.
- Le binaire global `firebase` est absent. L’inspection distante reste à tenter avec le CLI Firebase isolé via `npx` si disponible; aucun compte/projet n’est encore confirmé.

## 3 décembre 2026 — résultat de l’audit frontend

### Fichiers modifiés
- `COORDINATION.md` uniquement : création du journal puis consignation de l’audit.
- Aucun fichier applicatif n’a été modifié. Le code de chiffrement, la séparation original/copie masquée et le comportement de sauvegarde locale restent inchangés.
- `src/App.tsx` est resté intact afin d’éviter le conflit potentiel avec l’interface Firebase de la discussion backend.

### Comportement visible constaté
- Accueil, Guide, Coffre (écran de création affiché sans saisie) et Sécurité inspectés dans le navigateur intégré sur ordinateur.
- Le dégradé bleu-violet reste sur l’en-tête et l’aside; l’accueil et les pages partagent le thème et la navigation attendus.
- La vue Sécurité présente les appels PNH et ambulance avant l’avertissement et les ressources secondaires.
- Le raccourci d’accessibilité est visible dans l’en-tête. Les tests UI existants couvrent son déplacement tactile/clavier et la mémorisation locale.
- Aucun élément de sauvegarde Firebase ou de synchronisation distante n’est affiché.

### Vérifications effectuées
- `npm test` — 9 fichiers et 31 tests réussis.
- `npm run lint` — réussi, aucune erreur.
- `npm run build` — réussi (TypeScript + compilation Vite).
- Inspection visuelle navigateur ordinateur : accueil, Guide, Coffre, Sécurité. Pas de débordement horizontal évident à l’écran inspecté.

### Problèmes encore ouverts
- Les tailles téléphone et tablette n’ont pas pu être contrôlées visuellement de façon fiable dans cette passe : le navigateur intégré disponible ne proposait pas de réglage explicite de viewport; la fenêtre de l’émulateur n’a pas livré une capture exploitable. Reprendre ces essais avec viewport contrôlable ou appareils réels avant de déclarer ces formats validés.
- Aucune phrase secrète n’a été saisie ni aucun coffre créé. Le parcours de création/import/masquage/export reste à valider par l’utilisateur avec une phrase synthétique qu’il saisira lui-même.
- Lecteurs d’écran, appareils physiques, tests avec personnes concernées et validation indépendante restent à effectuer selon les portes documentées dans le plan.

### Attentes et décisions backend
- Aucun changement backend requis pour ce passage.
- Aucun contrat d’interface Firebase attendu; sauvegarde distante toujours non implémentée et non annoncée dans l’interface.
- Toute modification future de `src/App.tsx` liée à Firebase doit être signalée ici par la discussion backend avant édition.

### Résultats de l’inspection distante et proposition — 3 décembre 2026
- CLI global absent; `npx --yes firebase-tools@latest --version` fournit Firebase CLI `15.38.1` sans l’ajouter au projet. `firebase login:list` confirme `tleovitch2@gmail.com` comme session active (deux autres comptes sont aussi mémorisés, non sélectionnés). Cela confirme le compte demandé par son identifiant, mais pas encore l’appartenance du projet.
- `firebase projects:list --json` et la variante `--debug` n’ont renvoyé aucune sortie pendant environ 60 s; commandes interrompues. Aucun project ID réel n’est donc vérifié. Authentication, Firestore, Storage, App Check, règles, région, quotas et facturation du projet restent inconnus. Aucune ressource distante n’a été modifiée.
- Vérification des conditions Firebase actuelles dans la documentation officielle : Cloud Storage for Firebase exige le forfait Blaze depuis le 3 février 2026, y compris pour accéder aux buckets. Créer le bucket par défaut exige également Blaze. Aucun passage à Blaze ni ajout de compte de facturation ne sera fait dans cette passe.

### Proposition de contrat, à valider avant codage/intégration
- Archive : réutiliser l’export `.nbvault` existant (MIME `application/vnd.next-bouklye.vault`), limite locale actuelle 250 MiB; le contenu doit rester chiffré côté appareil. Le serveur ne peut pas prouver l’absence de contenu en clair en se fiant au MIME seul.
- Identifiant : UUID aléatoire généré sur l’appareil par sauvegarde; chemin candidat Storage `users/{uid}/backups/{backupId}.nbvault`. Le chemin isole les objets par Firebase Auth UID.
- Authentification : requête Storage avec session Firebase Auth valide; règles refusent tout accès sans `request.auth.uid` et les opérations hors du préfixe de ce UID. Le fournisseur et le parcours de création/récupération de compte restent à décider.
- Opérations : création/téléversement uniquement après action explicite; liste/téléchargement pour restauration locale avec l’archive importée par le mécanisme `.nbvault` existant; suppression explicite de l’objet par ID. Pas de synchro, tâche de fond, ni écrasement implicite; génération d’ID nouvelle à chaque sauvegarde pour éviter les conflits.
- Validations serveur proposées : règles Storage sur chemin, taille max 250 MiB, type MIME et opérations authentifiées; règles de métadonnées personnalisées à limiter. Le MIME ne valide pas le chiffrement réel. À décider si une validation serveur additionnelle est requise.
- Métadonnées : au minimum ID objet, taille réelle, date de création/modification fournie par Storage. Pas de nom de preuve, nom de fichier source, digest en clair, phrase secrète ni clé. Une base Firestore n’est pas nécessaire pour ce minimum; si l’équipe exige des champs additionnels, choisir d’abord quelles métadonnées et un modèle d’écriture serveur qui ne fait pas confiance aux tailles envoyées par le client.
- Erreurs UI/API à traduire côté frontend : non authentifié, accès refusé, objet absent/supprimé, archive trop volumineuse/type refusé, hors ligne/délai dépassé, quota ou facturation Storage indisponible, erreur serveur inconnue. Garder l’original local en cas d’échec; restauration doit passer les vérifications `.nbvault` existantes et ne remplacer les données locales qu’après validation complète.

### Blocage avant phase 2
- La consigne exige de vérifier le vrai project ID avant toute modification backend; la commande authentifiée n’a pas abouti. Les services/règles/région/budget ne peuvent donc pas être inspectés.
- Le dossier produit laisse également ouverts le fournisseur d’identité, la région, les quotas/coûts, la rétention et le modèle de récupération. En plus, le stockage Firebase nécessite Blaze, dont l’activation n’est pas autorisée par la consigne.
- Aucun fichier Firebase/backend n’a été créé et aucune dépendance n’a été ajoutée. Étapes non exécutées : configuration/tests émulateurs, tests inter-utilisateurs (lecture/suppression), restauration distante, revue de sécurité, activation de service, déploiement et modification de règles distantes.
- Pour reprendre : obtenir l’identifiant exact via `firebase projects:list` ou Firebase Console sous `tleovitch2@gmail.com`; confirmer si l’équipe accepte un bucket Storage et le forfait Blaze; puis valider le fournisseur de compte, région, quotas, rétention et récupération. Refaire l’inventaire distant avant de préparer le patch local.

## 3 décembre 2026 — vérification de kobechec et annonce du socle émulateur

### État distant vérifié en lecture seule
- Firebase CLI isolé hors du dépôt : `15.38.1`; `login:list` confirme la session active `tleovitch2@gmail.com`. `projects:list` confirme le projet `kobechec` (ID `kobechec`, numéro `35098984421`, ACTIVE), avec Hosting site `kobechec`.
- `apps:list --project=kobechec` confirme deux applications Web actives, libellées `bous` et `analitycs`.
- `firestore:databases:list --project=kobechec` confirme la base `(default)`, édition Standard, emplacement `nam5`, `freeTier: true`, PITR désactivé et protection de suppression désactivée. Base créée le 27 août 2026.
- L’utilisateur indique que le projet est au forfait pay-as-you-go/Blaze; la console locale actuellement ouverte correspond à `bouklye`/Spark sous un autre compte et n’a pas été utilisée pour les vérifications de `kobechec`. Le forfait de `kobechec` n’est donc pas indépendamment vérifié dans cette passe.
- `projects:list` ne signale pour `kobechec` que son site Hosting, sans marqueur `firebase/storage-default-bucket`; cela ne suffit pas à conclure qu’aucun bucket Cloud Storage personnalisé n’existe. La commande CLI tentative `storage:bucket:list` n’a rien retourné. L’état du bucket, son emplacement, son cycle de vie, les règles Storage/Firestore distantes, Authentication, App Check, quotas et facturation restent à confirmer.
- Aucune commande distante d’écriture n’a été exécutée; aucun service, bucket, utilisateur ou règle distante n’a été modifié. Aucun export Auth n’a été fait afin de ne pas extraire de données personnelles réelles.

### Périmètre local annoncé avant modification
- Démarrer uniquement un socle Firebase Local Emulator Suite pour Storage/Auth, avec règles Storage et tests synthétiques d’accès propriétaire/non-propriétaire, taille/type et suppression.
- Fichiers possédés pour cette étape : `firebase.json`, `storage.rules`, `tests/firebase/storage.rules.test.ts`, `package.json`, `package-lock.json` et ce journal `COORDINATION.md`. Aucun fichier `src/**`, `.firebaserc`, règle Firestore ou configuration projet live ne sera modifié.
- Le CLI local de test utilisera un project ID `demo-*` pour éviter toute commande implicite visant `kobechec`; aucun déploiement ne sera lancé.
- L’objet prévu est l’archive `.nbvault` déjà chiffrée côté appareil, MIME `application/vnd.next-bouklye.vault`, limite par objet alignée sur le plafond local existant de 250 MiB. Identité limitée au principe `request.auth.uid`; le fournisseur de connexion reste ouvert.
- Ce socle ne peut pas imposer un quota total par utilisateur ni vérifier cryptographiquement le contenu chiffré. Ces contrôles nécessiteraient une décision supplémentaire (service serveur/base, quotas) et une validation de coût/région. La région et le bucket de production ne seront pas choisis ici.

### Extension de périmètre annoncée — exclusions d’identifiants
- J’ajoute `.gitignore` au périmètre possédé pour exclure les états CLI Firebase, les journaux émulateur, les fichiers `.env` privés et les clés de compte de service. Aucun identifiant de ce type ne sera créé ou copié dans le projet.

### Implémentation émulateur et validation — 3 décembre 2026
- Fichiers créés/modifiés : `firebase.json` (Auth/Storage emulators, aucun projet par défaut), `storage.rules` (auth obligatoire, UUID v4, espace par UID, MIME `.nbvault`, taille 1..250 MiB, métadonnées personnalisées refusées, remplacement refusé, suppression/liste/téléchargement propres), `tests/firebase/storage.rules.test.ts` (octets synthétiques), `vitest.firebase.config.ts`, `package.json`, `package-lock.json`, `.gitignore`, et ce journal.
- Les tests passent sur le projet démo `demo-kobechec` uniquement : `firebase emulators:exec --project demo-kobechec --only auth,storage "npm run test:firebase"` — 8 tests réussis, dont refus non authentifié, accès/suppression inter-utilisateurs, upload/liste/téléchargement/suppression propriétaire, type, nom, métadonnées, écrasement et taille.
- Pour le test de limite, le test charge la même règle en remplaçant temporairement le plafond de 250 MiB par 5 octets, puis confirme qu’un fichier de 6 octets est refusé; aucun payload de 250 MiB n’a été généré. Le test valide donc la condition de limite, pas le transfert réel à la limite supérieure.
- Vérifications projet existant : `npm test` — 9 fichiers / 31 tests réussis; `npm run lint` — réussi sans avertissements; `npm run build` — réussi; `npm audit --audit-level=high` — 0 vulnérabilité connue après ajout d’un override gRPC maintenu. Le Firebase CLI est appelé par `npx` dans le script et n’est pas enregistré comme dépendance persistante; la dépendance SDK Firebase et la bibliothèque de tests restent en devDependencies, sans import dans `src/**`.
- `.gitignore` couvre `.firebase/`, journaux Firebase/émulateurs, `.env*` privés (avec exceptions exemples), `.runtimeconfig.json`, et les noms usuels de clés de compte de service. Aucun fichier de compte de service, token, mot de passe, config d’environnement ou clé privée n’a été ajouté. Le dossier partagé n’étant pas un checkout Git, `git status` et `git check-ignore` ne sont pas disponibles.
- Coûts/services : aucun changement ni coût distant; aucun bucket créé, aucune facturation modifiée, aucun utilisateur réel ou donnée de preuve utilisé. Aucun déploiement effectué.

### Limites et décisions restant à prendre
- Le socle local ne comporte encore aucun adaptateur client ni flux de connexion/intégration UI, conformément à la séparation frontend. Il n’implémente pas de quota total par compte, de métadonnées Firestore, de tâche serveur, d’App Check ni de restauration distante testée sur projet réel.
- Le plan Blaze est déclaré par l’utilisateur mais non revérifié dans la console `kobechec`; l’écran Chrome accessible était un autre compte/projet. Bucket Storage existant/nom/emplacement, Authentication (fournisseurs/paramètres), App Check, règles distantes, quotas, facturation réelle et rétention restent à inspecter via une console ouverte sous le bon compte ou des commandes/API de lecture autorisées.
- À valider avant une production : identité et récupération, emplacement du bucket (le Firestore existant est `nam5`), plafond individuel et quota total, rétention/suppression, rôle d’App Check et éventuel besoin de validation serveur. Les règles locales sont candidates à une revue, pas une garantie de production.
- Aucune règle ni ressource distante n’a été appliquée; l’authentification CLI n’a servi qu’aux commandes de liste/lecture. Intégration application, tests restauration, revue sécurité indépendante, vérification coûts, App Check et autorisation de déploiement restent non exécutés.

## 3 décembre 2026 — décision accountless et annonce de mise à jour

### Décision produit confirmée
- L’utilisateur valide un parcours sans compte Firebase visible ou créé, sans QR, avec un code de récupération généré par l’application, lisible à la main (lettres/chiffres groupés, à conserver sur papier) et la phrase secrète existante pour déchiffrer.
- Aucun nom réel ne sert d’identifiant. Un nom lisible peut être une étiquette facultative future, jamais la clé de recherche. La restauration demande le code papier puis la phrase secrète.
- Ce choix remplace le prototype précédent basé sur `request.auth.uid`. Il est volontairement distinct de toute authentification par compte.

### Périmètre annoncé avant modification
- Fichiers backend possédés pour cette passe : `storage.rules`, `tests/firebase/storage.rules.test.ts`, nouveaux `src/lib/recoveryCode.ts` et `src/lib/remoteBackup.ts`, `package.json`, `package-lock.json` et ce journal. Aucun écran, `src/App.tsx`, traduction ou design ne sera modifié.
- Le code est conçu comme un identifiant de capacité aléatoire à forte entropie : sa saisie localise une archive chiffrée, elle n’en permet pas le déchiffrement. Il sera transmis au service comme partie du chemin Storage; la phrase secrète et la clé de déchiffrement ne seront jamais passées au module distant.
- Les opérations seront explicitement appelées par le frontend : écrire/remplacer une archive chiffrée au chemin lié au code, restaurer par code, supprimer par code. Aucun parcours de liste ou upload en arrière-plan.
- Les règles locales seront adaptées à l’absence d’Auth : accès par connaissance du code fortement aléatoire, validation du format/UUID non applicable, validation taille/type et métadonnées, listing interdit. Le code papier est un secret de localisation; sa possession donne accès au ciphertext et peut permettre remplacement/suppression, sans donner la phrase.
- Limites inscrites avant implémentation : Firebase Storage Rules ne fournit pas de quota cumulatif ni de rate limit par code/IP. App Check peut réduire l’abus de clients non autorisés, mais ne remplace pas une limitation applicative. Le déploiement reste interdit tant que bucket/région/facturation réelle, App Check, risques d’abus/coûts et revue de sécurité n’ont pas été inspectés et validés.

## 3 décembre 2026 — correction du raccourci d’accessibilité

### Périmètre annoncé avant modification
- Travail frontend limité à l’ergonomie de déplacement du raccourci rond, à la présentation de son panneau d’options et à sa fermeture au clic/toucher à l’extérieur ou à Échap.
- Fichiers frontend pris en charge pour cette correction : `src/App.tsx`, `src/App.css`, `src/i18n.ts`, `src/App.test.tsx`.
- Le journal backend énumère des modules `src/lib/**`, `storage.rules`, configuration d’émulateur et tests associés; il réserve aussi explicitement `src/App.tsx`, traductions et design de son propre périmètre. Aucun import ou flux Firebase ne sera touché par cette correction.
- Comportement visé : déplacement plus fluide avec une cible plus confortable, panneau propre et cohérent avec le thème, fermeture lorsque l’utilisateur agit ailleurs et possibilité de fermer avec Échap.
- Tests ciblés UI après modification, puis suite de tests, lint et build.

### Mise à jour accountless implémentée et vérifiée — 3 décembre 2026
- Fichiers ajoutés/modifiés : `src/lib/recoveryCode.ts` (générateur navigateur), `src/lib/remoteBackup.ts` (upload, téléchargement, suppression explicite, métadonnées et erreurs), `storage.rules` (accès sans Firebase Auth par chemin de code), `firebase.json` (émulateur Storage seul), `tests/firebase/recoveryCode.test.ts`, `tests/firebase/storage.rules.test.ts`, `package.json`/`package-lock.json`, et ce journal. Aucun écran, `src/App.tsx`, design ni traduction n’a été changé.
- Contrat implémenté : code généré à partir de 10 octets aléatoires CSPRNG (80 bits), encodé avec un alphabet lettres/chiffres sans symboles manuscrits ambigus, 16 caractères plus caractère de contrôle, présenté en groupes `4-4-4-5`. La saisie accepte casse/espaces/tirets et substitutions manuscrites O→0, I/L→1; un caractère mal saisi est normalement détecté avant requête.
- Chemin Storage `backups/{code_sans_separateurs}.nbvault`; aucune identité Firebase Auth, aucun nom personnel, aucun parcours de liste. Le code est une capacité de localisation et passe dans le chemin de requête; il est à protéger. La phrase secrète/clé n’est pas un argument de l’API et n’est pas téléversée. L’API reçoit une archive MIME `.nbvault` déjà chiffrée par le coffre local; le MIME/les règles ne prouvent pas le chiffrement réel, donc seule l’export chiffrée existante doit être transmise.
- Les appels client permettent l’envoi explicite, la restauration et la suppression; un nouvel envoi au même code remplace la copie. Les règles limitent chaque objet à 250 MiB, imposent MIME et absence de métadonnées personnalisées, refusent le listing et tout autre chemin. La taille et les dates proviennent des métadonnées Storage.
- Limite de menace : toute personne possédant le papier peut télécharger le ciphertext et remplacer ou supprimer la copie; cela ne fournit pas la phrase secrète pour la déchiffrer. Le code doit être gardé à part et rester privé. Aucun verrouillage par nom/identité n’existe. Le remplacement/suppression par code seul est le compromis pour éviter compte/QR et conserver un seul code; l’équipe doit le tester avec les personnes concernées.
- Tests ciblés : `npm run firebase:test` (CLI 15.38.1, project ID démo) — 2 fichiers, 10 tests réussis; couvre codes, upload/restore/update/delete sans Auth, absence de listing, code erroné, taille, type et métadonnées. `npm run build` réussi; `npm run lint` réussi; `npm audit --audit-level=high` — 0 vulnérabilités connues.
- `npm test` — 8 fichiers réussis et 1 échec front-end (31 réussites / 1 échec sur 32) dans `src/App.test.tsx:100`, qui cherche le texte `/Droits, citoyenneté et violences en ligne ·/`. Ce test/UI n’est pas dans le périmètre frontend de cette discussion et n’a pas été modifié. Le build et les tests backend passent.
- Exécution réseau/facturation : seulement opérations antérieures de lecture CLI du projet `kobechec`; tests Storage uniquement sur l’émulateur `demo-kobechec`. Pas de création de bucket, passage de forfait, écriture de règle distante ou déploiement.

### Portes production actualisées
- L’utilisateur déclare `kobechec` au forfait Blaze/pay-as-you-go. Projet ID `kobechec`, Firestore existant en `nam5`; le bucket Storage cible, sa région, les règles actuelles, le forfait et App Check n’ont pas pu être vérifiés sur la bonne console dans cette session. Aucun déploiement n’a été fait.
- Le fonctionnement sans compte est incompatible avec la règle précédente « Auth obligatoire »; elle a été remplacée localement par un code-capacité aléatoire. Avant production, vérifier l’App Check sur l’application Web/Android et choisir une protection d’abus/coûts. Storage Rules ne peut pas limiter les tentatives par IP ni un quota total anonyme; aucun tel rate-limit n’est implémenté. Le code 80 bits rend la devinette impraticable en théorie, mais ne remplace pas App Check, monitoring, limites de coût ni revue de sécurité.
- Reste aussi à faire : intégrer les fonctions dans l’interface par la discussion frontend; faire relire le format du code et le texte papier en créole/français avec des personnes locales (y compris facilité d’écriture sur papier); tester la restauration sur appareils; choisir bucket/région/rétention/quotas; inspecter App Check, coûts et règles existantes; revue de sécurité indépendante et autorisation distincte avant tout déploiement.

### Résultats de la correction — 3 décembre 2026
- Fichiers modifiés : `src/App.tsx`, `src/App.css`, `src/i18n.ts`, `src/App.test.tsx`, `COORDINATION.md`.
- Raccourci visible de 56 × 56 px avec repère de glissement; seuil de déplacement abaissé, position conservée localement, déplacement clavier par pas de 32 px.
- Panneau blanc arrondi aligné au raccourci; alignement et hauteur adaptés à la place disponible; commandes conservées dans les deux langues; note raccourcie; bouton Fermer ajouté.
- Fermeture vérifiée au clic/toucher extérieur, au clic clavier hors panneau, avec Échap et avec le bouton Fermer. Les interactions intérieures (taille du texte) ne ferment pas le panneau. La fermeture par bouton/Échap rend le focus au raccourci.
- Contrôle visuel final dans le navigateur local à l’échelle mobile affichée (~539 × 893 CSS px) : panneau, fermeture et page Guide. Pas de test physique tactile; le glissement via le contrôleur PC a déplacé le bouton mais la distance reçue différait de la distance demandée au contrôleur.
- `npm test -- --run src/App.test.tsx` — 9 tests réussis lors du passage ciblé avant la dernière assertion de fermeture; `npm test` final — 9 fichiers / 32 tests réussis.
- `npm run lint` — réussi.
- `npm run build` — réussi. Une tentative précédente avait buté sur `TS1294` dans le module partagé `src/lib/remoteBackup.ts`; le build final a passé sans modifier ce module.
- Une assertion UI existante portant sur un ancien libellé de source de Sécurité a été remplacée par la vérification de la section « Sources vérifiées » actuelle.
- Aucun changement backend, aucun appel réseau, aucune modification de chiffrement ni annonce de sauvegarde distante.

### Limites encore ouvertes
- Vérifier le glissement et le panneau sur un vrai téléphone, avec clavier externe/lecteur d’écran et tailles d’écran partielles; le contrôle PC n’émule pas fidèlement le toucher.
- L’intégration distante demeure hors de ce changement frontend.

## 3 décembre 2026 — diagnostic de saccades pendant le glissement

### Diagnostic et périmètre annoncé avant modification
- Cause probable identifiée dans `src/App.tsx` : `setAccessibilityShortcutPosition` était appelé à chaque `pointermove`, ce qui redessinait le composant `App` complet et les pages lourdes pendant le geste. La position est un état transitoire du pointeur; seul son résultat final doit déclencher un rendu et une sauvegarde.
- Les docs React recommandent une ref pour la valeur mutable qui n’a pas besoin de rendu; les docs Pointer Events documentent la capture du pointeur et `touch-action: none` pour les gestes personnalisés.
- Correction frontend annoncée : mettre à jour seulement le style DOM du raccourci pendant `pointermove`, puis committer l’état/position locale au relâchement ou à l’annulation. Aucun module backend ni écran de sauvegarde ne sera modifié.
- Fichiers possédés : `src/App.tsx`, `src/App.test.tsx`, `COORDINATION.md`. `src/App.css` ne sera modifié que si nécessaire pour le glissement.

### Revalidation de l’état partagé — 3 décembre 2026
- `npm run firebase:test` a été relancé sur `demo-kobechec` : 2 fichiers / 10 tests réussis. La première tentative a échoué avant lancement de l’émulateur parce qu’un fichier `once.js` manquait dans le cache npx existant; le même script a ensuite passé avec un cache npm temporaire isolé. Aucun test n’a contacté le projet réel.
- `npm test` : 9 fichiers / 32 tests réussis.
- `npm run lint` : réussi; `npm run build` : réussi; `npm audit --audit-level=high` : zéro vulnérabilité signalée.
- Aucun nouveau changement Firebase distant ou coût de service. Le parcours UI n’est pas encore branché aux modules backend; cette intégration et le texte de conservation du code restent au périmètre de la discussion frontend. Le backend local fournit le contrat callable, mais n’est pas déclaré prêt à la production.

### Résultats du diagnostic de fluidité — 3 décembre 2026
- `src/App.tsx` met maintenant à jour seulement `transform: translate3d(...)` et `will-change` via le ref DOM pendant `pointermove`; aucun `setState` ni rendu React à chaque point du geste. Un `useLayoutEffect` retire la transformation après le commit unique de position finale, avant peinture. La position locale est persistée une seule fois à la fin.
- La capture du pointeur et `touch-action: none` étaient déjà en place; le problème de fluidité venait surtout du `setState` déclenché à chaque mouvement sur le composant racine, et non d’un seuil de déplacement.
- Preuve automatisée : test `Profiler` dans `src/App.test.tsx`; deux mouvements successifs produisent 0 nouveau rendu, le relâchement en produit 1, et le stockage local n’est écrit qu’au relâchement.
- Contrôle réel navigateur intégré : glissement demandé de +125 px / +120 px; le DOM est passé de left 41 px / top ~28 px à left 166 px / top ~147 px (+125 / +119 px). La position a été replacée près de sa valeur antérieure après le test.
- Sources techniques consultées : documentation React sur [les refs et l’absence de rendu sur mutation](https://react.dev/reference/react/useRef), [la manipulation DOM par refs](https://react.dev/learn/manipulating-the-dom-with-refs), et documentation MDN sur [setPointerCapture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) et [`touch-action`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action).
- Vérifications finales : `npm test` — 9 fichiers / 33 tests réussis; `npm run lint` — réussi; `npm run build` — réussi.

### Limite
- Le geste reste à confirmer au doigt sur téléphone physique; la reproduction navigateur du contrôleur valide le flux pointer sur navigateur, pas la sensation tactile réelle.

## 3 décembre 2026 — prise en charge du glissement depuis toute la surface du cercle

### Diagnostic et périmètre annoncés avant modification
- Symptôme rapporté : le cercle ne se déplace que lorsque le geste commence sur une partie basse, mais pas depuis n’importe quel point.
- Cause à vérifier dans le navigateur : l’icône centrale est une image HTML qui peut lancer le glissement natif d’image et intercepter le geste; les événements personnalisés sont actuellement gérés par le résumé `<summary>` englobant.
- Correction frontend limitée à désactiver le glissement natif et les événements pointeur de présentation sur l’image décorative, puis à ajouter une régression couvrant un geste commencé sur l’icône. La zone interactive et le comportement du panneau ne changent pas.
- Fichiers concernés : `src/App.tsx`, `src/App.css`, `src/App.test.tsx` et ce journal. Aucun fichier backend ni interface Firebase ne sera touché; le risque de chevauchement `src/App.tsx` reste noté et le changement est strictement limité au bouton d’accessibilité.
- Vérifications prévues après correction : test ciblé, suite de tests, lint et build.

### Résultats — 3 décembre 2026
- Cause confirmée par le code : le cercle contient une image `<img>` glissable nativement par défaut. Le geste pouvait ainsi commencer le drag de l’image au lieu de déplacer le raccourci; le bord bas qui n’est pas occupé par l’icône restait déplaçable.
- `src/App.tsx` désactive le drag natif de l’image (`draggable={false}`). `src/App.css` retire aussi l’image de la cible pointeur (`pointer-events: none`) et du drag utilisateur. Le gestionnaire du cercle reçoit donc uniformément le geste commencé sur l’icône ou sur le pourtour.
- `src/App.test.tsx` vérifie que l’image n’est plus glissable et simule un déplacement démarré sur le pictogramme central.
- Vérifications : `npm test -- --run src/App.test.tsx` — 1 fichier / 10 tests réussis; `npm test` — 9 fichiers / 33 tests réussis; `npm run lint` — réussi; `npm run build` — réussi.
- Aucun fichier backend modifié. Le contrôle du geste sur téléphone physique reste à faire; l’essai synthétique confirme la délégation des événements au cercle, mais ne mesure pas le comportement tactile matériel.

## 3 décembre 2026 — refonte du parcours d’entrée du Guide

### Périmètre annoncé avant modification
- Décision produit donnée par l’utilisateur : le Guide commence par des choix décrivant des problèmes concrets, regroupés en thèmes; le choix « Autre situation / je ne sais pas » oriente vers le chatbot existant.
- L’écran actuel montre cinq conseils généraux avant tout choix. La nouvelle entrée mettra en avant l’urgence et une grille de situations, puis n’affichera de repères qu’après sélection.
- Situations prévues : violence physique, violence sexuelle, avances sexuelles non souhaitées, menaces/chantage, harcèlement ou filature, violence à la maison, harcèlement numérique, diffusion d’images intimes, piratage/usurpation/exposition d’informations, discrimination, arrestation ou mauvais traitements, expulsion/déplacement, exploitation/travail forcé, refus de services essentiels, représailles liées à une prise de parole, autre/je ne sais pas.
- L’accès aux contacts d’urgence réutilise la page Sécurité et ses données existantes; « Autre » réutilise uniquement l’URL du chatbot déjà présente dans l’application. Aucun numéro ni service ne sera inventé.
- Fichiers frontend pris en charge : `src/App.tsx`, `src/App.css`, `src/i18n.ts`, `src/App.test.tsx`, `COORDINATION.md`. Le backend réserve `src/App.tsx` pour son périmètre de modules uniquement; ce changement reste UI/traductions sans import Firebase, synchronisation, stockage distant ni modification de données.
- Revue prévue : clavier/focus, affichage mobile/ordinateur, tests UI, suite, lint et build. Les conseils de fond restent à faire valider par des partenaires locaux avant un usage réel.

### Résultats — 3 décembre 2026
- Fichiers modifiés : `src/App.tsx`, `src/App.css`, `src/i18n.ts`, `src/App.test.tsx`, `COORDINATION.md`.
- L’entrée du Guide demande maintenant quelle situation se rapproche de celle de la personne, affiche un accès séparé aux contacts déjà vérifiés, et classe 18 choix sous Violence et sécurité, Problèmes en ligne, Droits et services, et Autre situation. Les repères liés au choix apparaissent près du bouton sélectionné; ils ne sont plus affichés tous ensemble avant la sélection.
- « Je ne sais pas / autre situation » présente le chatbot déjà utilisé par l’application, avec une note qu’il n’est pas un service d’urgence et une consigne de ne pas lui envoyer de noms, photos ou preuves sensibles. Le lien n’a pas été ouvert et aucun message n’a été envoyé. Le bouton danger immédiat mène à la page Sécurité existante; aucun nouveau numéro ou contact n’a été ajouté.
- FR et HT contrôlés dans le navigateur. Tailles observées : ordinateur 1280 px; tablette 834 × 1112 (deux colonnes, largeur de document 819 px sans débordement); téléphone 390 × 844 (une colonne, cartes 343 px de large, largeur de document 375 px, pas de débordement). Le dock mobile reste fixe et le contenu inférieur reste accessible par défilement.
- Tests UI ciblés : 1 fichier / 12 tests réussis. Suite complète : 11 fichiers / 38 tests réussis. `npm run lint` réussi; `npm run build` réussi. Une première compilation concurrente avait signalé une propriété de traduction temporairement absente dans le composant partagé de sauvegarde; la compilation finale, sur état stabilisé, passe sans modification de ce composant.
- Aucun module backend, import Firebase, règle ou comportement de chiffrement modifié. Aucun contact ni transmission vers le chatbot n’a eu lieu.

### Points encore à valider
- Les conseils décrivent les situations et donnent des premiers repères, mais ne constituent pas un avis juridique, médical ou d’urgence. Faire relire les contenus français et créoles ainsi que les orientations par des partenaires haïtiens compétents en droits humains, violences et sécurité numérique avant tout usage réel.
- La liste de situations est volontairement large mais non exhaustive; la route « Autre situation » vers le chatbot existant est le recours prévu. Vérifier avec l’équipe que ce chatbot accepte bien les questions couvrant tous les thèmes affichés et que son canal est toujours adapté.
- Aucun essai avec lecteur d’écran ni personne concernée n’a été réalisé dans cette passe; le contenu caché sous la navigation fixe nécessite le défilement.

## 3 décembre 2026 — amélioration des conseils du Guide et repère d’urgence rouge

### Périmètre annoncé avant modification
- Demande utilisateur : distinguer visuellement les situations urgentes en rouge et remplacer les conseils jugés trop généraux par des actions plus utiles.
- Vérification de coordination : l’autre discussion a livré le parcours de sauvegarde UI dans `src/App.tsx`, `src/App.css` et `src/i18n.ts`. Je préserverai son panneau et ses états; seules les règles `.guide-*` et les clés `guide*` seront touchées, sans composant de sauvegarde ou flux de données.
- Sources consultées pour le ton et les garde-fous : OMS (premier soutien LIVES, choix et absence de pression), OHCHR/Istanbul Protocol (confidentialité, consentement, rôle des professionnels formés) et Access Now (sécurité numérique et compte compromis). Les conseils resteront des options, conditionnées par la sécurité de la personne; pas de diagnostic juridique, de collecte d’histoire, de procédure clinique ni de numéro nouveau.
- Fichiers pris en charge : `src/App.tsx` (rendu de la liste d’actions), `src/App.css` (couleurs urgentes et lisibilité), `src/i18n.ts` (textes FR/HT), `src/App.test.tsx`, `COORDINATION.md`.
- Vérifications prévues : tests ciblés et complets, lint, build, contrôle visuel rouge/focus aux tailles mobile et desktop. Les conseils restent soumis à la validation locale décrite au journal.
- Conflit test observé pendant l’exécution : le parcours UI backend a remplacé le libellé de navigation `Sécurité` par `SOS` dans les deux langues, tandis que deux assertions dans `src/App.test.tsx` gardent l’ancien texte. La correction de ces seuls sélecteurs est incluse pour rétablir le test sans toucher au libellé partagé.

### Résultats — 3 décembre 2026
- Fichiers modifiés : `src/App.tsx`, `src/App.css`, `src/i18n.ts`, `src/App.test.tsx`, `COORDINATION.md`.
- La carte « Danger immédiat ? » et son bouton ont maintenant un fond rouge pâle, un repère latéral et un bouton rouge foncé à texte blanc; le contraste visuel reste distinct du thème bleu-violet normal.
- Chaque situation connue affiche maintenant deux actions courtes en liste, propres au sujet, formulées comme des options conditionnées par la sécurité. Les textes rappellent l’autonomie, évitent de demander un récit ou une preuve, et incluent quand utile l’appareil sûr, les comptes, les images privées, les notes factuelles ou les contacts existants. Le choix « autre » conserve le trajet chatbot.
- Principes rédactionnels recoupés avec l’approche OMS LIVES (écouter, répondre aux besoins exprimés, valider, renforcer la sécurité, orienter sans pression), les principes de confidentialité/consentement du protocole d’Istanbul de l’OHCHR, et les ressources de sécurité numérique d’Access Now. L’application reste une interface d’information, pas un professionnel de soin ou un service d’enquête.
- Contrôle navigateur mobile 390 × 844 : bandeau rouge visible, détail d’une situation en liste de deux éléments, bouton d’aide visible dans le parcours défilable, largeur document 375 px pour viewport 390 px (aucun débordement). Le contrôle de texte FR et HT confirme deux éléments pour la violence sexuelle; HT conserve aussi le rouge à `rgb(180, 35, 47)` et une largeur sans débordement.
- Tests : `npm test -- --run src/App.test.tsx` a d’abord échoué à cause de sélecteurs du libellé `Sécurité` devenus obsolètes après le changement backend en `SOS`; les tests frontend concernés ont été alignés sans changer le libellé. `npm test` final — 11 fichiers / 38 tests réussis; `npm run lint` — réussi; `npm run build` — réussi.
- Aucun composant ou flux backup/Firebase, numéro de téléphone ou contact n’a été modifié. Aucun message chatbot n’a été envoyé.

### Limites
- Les conseils restent des premières options brèves et ne remplacent ni une aide d’urgence ni un avis juridique/médical. Leur créole et leur pertinence terrain doivent encore être relus par des partenaires haïtiens qualifiés avant usage réel.
- Un essai visuel desktop/tablette dédié n’a pas été refait dans cette passe de microcopy; le style partage la grille responsive précédente et le rouge a été vérifié sur petit écran.

## 3 décembre 2026 — prise en charge demandée du parcours de sauvegarde visible
- L’utilisateur demande explicitement d’ajouter le bouton et le parcours UI permettant de sauvegarder puis récupérer ses preuves sans compte, depuis un autre téléphone. Cela coordonne l’exception UI aux sections qui réservaient jusque-là `src/App.tsx` à l’autre discussion.
- Fichiers pris en charge pour ce raccordement : `src/App.tsx`, `src/App.css`, `src/i18n.ts`, `src/App.test.tsx`, nouveau `src/lib/firebaseClient.ts`, `.env.example`, `android/app/src/main/AndroidManifest.xml`, `scripts/verify-android-source.mjs`, `README.md`, et ce journal. Je limiterai `src/App.tsx` aux props/actions et panneaux de sauvegarde/restauration; je préserverai le travail récent sur le raccourci d’accessibilité.
- Contrat UI visé : action explicite de sauvegarde depuis le coffre ouvert, code papier à recopier/vérifier, upload uniquement de `exportVaultBackup()` déjà chiffré; récupération depuis code + phrase sur l’écran d’accès, avec remplacement local confirmé et vérification du chiffrement via la restauration existante. Aucun compte, listing, QR, upload automatique ni transfert de phrase/clé.
- Configuration client : Firebase SDK Web lit les variables `VITE_FIREBASE_*`; sans configuration le bouton est désactivé et l’interface explique que le service n’est pas configuré. Aucun secret n’est ajouté; une configuration Web est publique. Le CLI a retourné le config d’une app Web active `bous` du projet `kobechec`, mais l’app et le bucket Storage n’ont pas encore été validés comme destinés à NEXT_BOUKLYE; je ne les choisirai pas silencieusement ni ne déploierai de règle/bucket.
- Le site/PWA peut utiliser le réseau du navigateur; pour rendre la même action possible dans l’APK, l’autorisation Android `INTERNET` doit être ajoutée et le contrôle source ajusté. Aucune autre permission réseau, télémétrie ou synchronisation de fond ne sera ajoutée.

### Parcours UI de sauvegarde et restauration ajouté — 3 décembre 2026
- Fichiers ajoutés/modifiés dans le périmètre annoncé : `src/components/RemoteBackupPanel.tsx` et son test, `src/lib/firebaseClient.ts`, `.env.example`, `src/App.tsx`, `src/App.css`, `src/i18n.ts`, nouveau test d’intégration `src/App.remoteBackup.test.tsx`, `src/App.test.tsx`, `android/app/src/main/AndroidManifest.xml`, `scripts/verify-android-source.mjs`, `README.md` et ce journal.
- Dans un coffre ouvert, le bouton de sauvegarde est visible. Il crée un nouveau code papier, le montre et demande à la personne de le ressaisir avant d’envoyer l’archive chiffrée produite par `exportVaultBackup()`. Une section permet d’entrer un code précédent pour remplacer sa copie. Depuis l’écran d’accès, la restauration distante demande le code et la phrase secrète, télécharge l’archive et passe par la même validation/déchiffrement local que la restauration de fichier; la phrase n’est jamais passée au module Firebase.
- Le texte français/créole explique l’envoi facultatif, le code papier, la phrase nécessaire et les erreurs réseau. L’APK déclare `INTERNET` uniquement pour l’action réseau demandée; aucun accès réseau de fond, état réseau, compte ou stockage automatique du code n’est ajouté. La vérification des sources Android confirme qu’aucune permission réseau supplémentaire ni sauvegarde OS n’est activée.
- Tests : `npm test` — 11 fichiers / 38 tests réussis, dont un parcours simulé d’upload d’archive chiffrée, effacement du coffre local, puis restauration sur un nouveau contexte par code + phrase. `npm run firebase:test` — 2 fichiers / 10 tests Storage réussis dans `demo-kobechec`. `npm run lint`, `npm run build` et `npm run android:verify` réussis; 40 ressources Android correspondent au build.
- L’activation réelle est volontairement laissée en attente : `.env.example` contient uniquement des champs vides, aucun `.env` n’a été créé; aucun bucket/règle distant n’a été inspecté de façon concluante ou modifié. `apps:list` confirme les Web apps `bous` et `analitycs`; le CLI a livré le config public de `bous` incluant le nom de bucket, mais l’association de cette app à NEXT_BOUKLYE et l’existence/règles/App Check/coût du bucket restent inconnues. `firebase storage:bucket:list` n’est pas une commande valide de cette version CLI. Sans les cinq variables `VITE_FIREBASE_*`, le bouton reste visible et désactivé avec un message explicatif.
- Pas de déploiement, de création/modification de ressource ni d’activation de facturation; les règles de production et les risques de coût/abus restent des portes séparées avant activation publique.

## 3 décembre 2026 — adoucissement du rouge urgent (travail en cours)

- Demande : le rouge actuel du Guide est jugé trop vif et inconfortable.
- Périmètre annoncé : ajuster uniquement les couleurs .guide-emergency* dans src/App.css et consigner le résultat ici. Aucun composant, texte de conseil, fichier partagé avec le backend, flux Firebase ou chiffrement ne sera modifié.
- Vérifications prévues : contraste calculé du bouton, tests, lint et build; contrôle visuel si le navigateur de test est disponible.


### Résultats — 3 décembre 2026
- Fichier modifié : src/App.css. Le rouge saturé a été remplacé par un bordeaux sourd et un fond rosé presque neutre; le repère d’urgence reste distinct du bleu-violet du Guide.
- Contraste calculé : texte blanc/bouton 6,47:1; titre de la carte/fond 8,58:1, au-dessus du seuil WCAG AA pour le texte courant.
- Contrôles :
pm test — 11 fichiers / 38 tests réussis;
pm run lint réussi;
pm run build réussi.
- Contrôle visuel : Guide affiché dans le navigateur local à 1277×713, rendu constaté doux et lisible. L’API navigateur exposée dans cette session ne permettait pas de régler le viewport; les vues téléphone et tablette restent à revoir.
- Aucun fichier backend, texte de conseil, chiffrement ou flux Firebase modifié. Limite ouverte : confirmer le rendu aux tailles téléphone/tablette et avec les préférences système de contraste renforcé.

### Correctif lecture vocale de l’accessibilité — 3 décembre 2026
- Fichiers modifiés : `src/lib/speech.ts` (sélection par langue, locale fr-FR/ht-HT prioritaire), `src/lib/speech.test.ts`, `src/App.tsx` (voix disponibles mises à jour avec `voiceschanged`; utterance liée à une voix de même langue), `src/App.speech.test.tsx`, `src/i18n.ts` (message français/créole si aucune voix compatible) et ce journal.
- La lecture ne laisse plus le moteur choisir silencieusement sa voix anglaise par défaut. Si aucune voix de la langue sélectionnée n’est présente, aucun texte n’est prononcé; l’application affiche un message dans la langue choisie, expliquant qu’une voix adaptée manque.
- Vérifications : `npm test` — 13 fichiers / 41 tests réussis; `npm run lint` — réussi; `npm run build` — réussi; `npm run android:verify` — réussi, 40 assets Android synchronisés et identiques au build.
- Limite : l’essai vérifie la sélection logicielle des voix disponibles, pas la qualité des voix installées sur le téléphone réel. Si ce téléphone n’a pas de voix HT, la lecture créole affichera maintenant le message au lieu de passer en anglais; la page peut être écoutée en français en changeant la langue de l’application.

## 3 décembre 2026 — illustrations et pictogrammes professionnels pour le Guide (périmètre annoncé)

- Demande : le Guide paraît austère; ajouter une illustration et des pictogrammes professionnels en WebP.
- Conflit vérifié : src/App.tsx, src/App.css et src/i18n.ts sont partagés par le parcours Firebase backend; ne pas modifier src/App.tsx ni src/i18n.ts. L’intégration sera limitée aux règles de style et nouveaux assets, sans comportement ni flux distant.
- Périmètre frontend pris en charge : src/App.css, nouvelles sources SVG éditables dans design-src/, exports WEBP dans public/assets/illustrations/ et public/assets/icons/, et ce journal.
- Principes : palette bleu-violet existante, illustration de soutien non traumatisante, icônes de rubriques identifiables sans couleur seule, textes conservés et lisibles, assets légers pour téléphone peu performant. Aucun texte ou personne réelle ne sera utilisé.
- Vérifications prévues : poids/formats des fichiers, tests, lint, build et contrôle visuel desktop + tailles mobiles/tablette via navigateur si le contrôleur le permet. Aucun backend/Firebase/chiffrement modifié.
- Vérification complémentaire avant intégration : le service worker maintient une liste explicite des images mises en cache; j’ajouterai les six WEBP du Guide dans `vite.config.ts` pour préserver leur disponibilité hors ligne. Ce changement reste local au cache de l’interface.

- Mise à jour du périmètre avant édition : j’ajoute scripts/render-assets.mjs afin que les sources du Guide puissent reconstruire leurs exports WebP de façon reproductible; je vérifierai que les assets existants restent identiques ou limiterai les changements non reliés.


### Raccourci triple-tap pour lire la page — 3 décembre 2026
- Fichiers modifiés : `src/App.tsx`, `src/i18n.ts` et ce journal.
- Trois tapotements rapprochés au même endroit (≤64 px, ≤750 ms entre touches) sur une zone non interactive déclenchent la lecture de la page; un nouveau triple-tap l’arrête. Les boutons, liens, champs, menus déroulants et zones éditables gardent leur comportement normal. Une consigne est affichée dans le panneau d’accessibilité en français et en créole.
- `npm run lint` — réussi sans avertissement; `npm run android:sync` — build réussi et assets Android synchronisés. Les tests n’ont pas été relancés pour ce changement.
- Limite : le geste dépend de l’événement tactile transmis par le navigateur; les gestes système (ex. agrandissement/magnification configuré par l’utilisateur) peuvent le capter avant l’application. Le triple-tap n’a pas été essayé sur téléphone physique.

### Extension du raccourci de lecture à l’ordinateur — 3 décembre 2026
- `src/App.tsx` compte trois pressions distinctes sur Espace en moins de 750 ms lorsque le focus n’est pas dans un bouton, un lien, un champ ou une zone éditable. Le troisième appui annule le défilement de cette séquence et démarre/arrête la lecture. Les commandes interactives conservent leur activation normale par Espace.
- La consigne dans `src/i18n.ts` couvre maintenant le téléphone et l’ordinateur. `npm run lint` — réussi sans avertissement; `npm run android:sync` — build réussi et assets synchronisés. Aucun test ajouté ou exécuté pour cette extension.
- Limite : l’usage dépend du focus clavier et des événements livrés par le navigateur; le déclenchement n’a pas été essayé avec clavier, lecteur d’écran ou navigateur réel.

### Résultats — 3 décembre 2026
- Fichiers modifiés : `src/App.css`, `scripts/render-assets.mjs`, `vite.config.ts`, `design-src/illustrations/guide-support-source.png`, cinq sources SVG (`guide-safety`, `guide-online`, `guide-rights`, `guide-other`, `guide-emergency`) sous `design-src/icons/`, leurs exports sous `public/assets/icons/`, `public/assets/illustrations/guide-support.webp` et ce journal. `src/App.tsx` et `src/i18n.ts` n’ont pas été touchés; aucun code backend/Firebase/chiffrement modifié.
- Le hero du Guide affiche une illustration décorative main + bouclier + bulles sur desktop/tablette large; elle se masque sous 760 px pour préserver la place du texte au téléphone. Les rubriques Sécurité, En ligne, Droits, Autre et Danger urgent ont un pictogramme assorti, toujours accompagné du titre écrit.
- Sources iconographiques éditables conservées en SVG. L’illustration WebP conserve l’alpha véritable : 620×498, 46 562 octets. Les cinq icônes WebP sont 160×160 et pèsent entre 1 504 et 3 508 octets. Les six nouveaux WebP sont inclus dans le cache hors ligne.
- `npm run assets:build` réussi; `npm test` — 13 fichiers / 41 tests réussis; `npm run lint` réussi; `npm run build` réussi après ajout des chemins au cache hors ligne. Contrôle du `dist/sw.js` : les six nouveaux WEBP sont dans la liste de préchargement.
- Contrôle visuel réel dans le navigateur local, Guide en créole, 1277×713 : illustration et pictogrammes visibles, en accord avec la palette; aucun débordement visible à ce format. Les commandes navigateur de cette session n’offrent pas de réglage de viewport, donc téléphone et tablette restent à valider visuellement. Les libellés FR n’ont pas été capturés dans cette passe.
- Problèmes ouverts : faire la revue visuelle FR et téléphone/tablette avec un viewport contrôlable et vérifier les réglages système de contraste renforcé. Les médias restent décoratifs et les textes portent l’information.

## 3 décembre 2026 — correctif responsive du hero du Guide (périmètre annoncé)
- L’utilisateur a signalé que le hero était coupé en deux sur téléphone. Le diagnostic CSS est confirmé : la règle mobile réduisait à un seul calque `background-image` mais conservait les deux valeurs de `background-size` et `background-position`, ce qui limitait le dégradé à une bande côté droit.
- Je corrige uniquement le raccourci `background` du hero mobile dans `src/App.css` afin de réinitialiser taille, position et répétition ensemble. Aucun composant, asset, texte, code backend ou chiffrement ne sera touché.
- Validation prévue : tests, lint, build et contrôle visuel de la largeur de capture fournie si la fenêtre navigateur peut être ramenée à cette taille.

### Résultats — 3 décembre 2026
- `src/App.css` : la règle mobile du hero utilise maintenant un fond complet via le raccourci `background`, qui réinitialise aussi la taille et la position héritées des deux calques desktop. La séparation pâle/violette de la capture venait bien d’un dégradé limité à la taille de l’ancienne illustration.
- `npm run lint` réussi; `npm run build` réussi. `npm test -- --testNamePattern="Guide"` — 1 test ciblé réussi. La suite complète donne 40/41 : l’assertion d’accueil échoue en cherchant le texte `Kache yon prèv`, qui n’apparaît plus dans l’accueil courant; aucun test ni code d’accueil n’a été modifié dans ce correctif.
- Contrôle navigateur après correction sur grand écran : hero complet, dégradé et illustration visibles. La fenêtre intégrée ne permet pas de revenir au viewport étroit de la capture; le résultat mobile est donc corrigé dans la règle responsive mais non recapturé après modification.

## 3 décembre 2026 — illustration du hero visible sur téléphone (périmètre annoncé)
- L’utilisateur indique ne pas voir l’illustration dans le hero mobile. Cause : la règle mobile l’a masquée délibérément dans l’étape précédente.
- Je modifie uniquement les styles `.guide-hero` dans `src/App.css` : réafficher l’illustration en petit à droite, placer l’image au-dessus de la zone réservée au titre, conserver le fond dégradé complet. Aucun composant, texte, asset, code backend ou chiffrement ne sera touché.
- Validation : tests, lint, build, et contrôle visuel si possible.
- L’illustration est désormais un calque mobile à 64–82 px dans le coin supérieur droit; une largeur est réservée au titre pour qu’il ne passe pas dessous, et le dégradé remplit toute la surface.
- Vérifications : `npm test -- --testNamePattern="Guide"` — 1 test réussi; `npm run lint` réussi; `npm run build` réussi. Le navigateur intégré de cette passe n’a pas fourni de viewport mobile ajustable; le mobile reste à confirmer visuellement sur appareil ou avec émulation.

## 3 décembre 2026 — diagnostic de la lecture vocale en créole (périmètre annoncé)
- Les règles frontend présentes dans ce journal indiquent qu’un lecteur Web Speech doit employer une voix ht-HT exacte ou annoncer son absence; la logique actuelle bloque entièrement `speak()` dès qu’aucune voix exacte n’est listée. Vérification prévue dans le navigateur et avec la documentation primaire Web Speech.
- Conflit : `src/App.tsx` et `src/i18n.ts` contiennent aussi le parcours Firebase livré par l’autre discussion. Modification frontend circonscrite au bloc lecture audio et aux chaînes d’accessibilité; aucune logique de sauvegarde, API, règle ou donnée backend ne sera touchée.
- Fichiers frontend pris en charge : `src/App.tsx`, `src/App.speech.test.tsx`, `src/i18n.ts`, éventuellement `src/lib/speech.ts` si le diagnostic l’exige, et ce journal.
- Objectif : demander au moteur local une voix avec le tag ht-HT même si celle-ci n’est pas explicitement exposée dans `getVoices()`, sans forcer une voix anglaise; signaler clairement l’échec si l’appareil refuse cette langue. Vérifications : test ciblé, tests complets, lint, build et essai réel navigateur si une voix HT est disponible.
- Référence technique consultée : MDN indique que lorsque `SpeechSynthesisUtterance.voice` n’est pas fixé, le navigateur sélectionne la voix la plus adaptée au `lang` de la demande. Android précise que le moteur et les données vocales installables varient selon l’appareil.

### Résultats — 3 décembre 2026
- Fichiers modifiés : `src/App.tsx` (uniquement le parcours de lecture de page), `src/App.speech.test.tsx`, `src/i18n.ts` (messages d’erreur FR/HT) et ce journal. Le parcours Firebase partagé reste intact.
- La lecture ne s’arrête plus avant l’appel moteur si `getVoices()` ne liste pas de voix ht-HT : la requête part avec `lang="ht-HT"` sans forcer la voix anglaise par défaut. `innerText` est complété par `textContent` comme repli pour les environnements qui n’exposent pas `innerText`. Les erreurs vocales non dues à l’arrêt volontaire affichent maintenant une indication localisée pour vérifier les voix présentes sur l’appareil.
- Vérifications : le test ciblé `src/App.speech.test.tsx` réussit; `npm test` — 13 fichiers / 41 tests réussis; `npm run lint` réussi; `npm run build` réussi.
- Navigateur local : avant correction, un essai HT affichait le message d’absence de voix et n’entrait pas en lecture. Après correction, l’activation met l’interface sur « Kanpe lekti a » (lecture en cours) malgré l’absence d’une voix ht-HT explicite dans la liste. La qualité de prononciation n’a pas pu être écoutée/évaluée dans cette session.
- Limite : le moteur de l’appareil garde le dernier mot sur les voix disponibles et peut refuser ht-HT; dans ce cas, la notice donne une piste locale. Aucune voix distante, backend, requête réseau ou transmission du texte de page n’est ajoutée.

## 3 décembre 2026 — empêcher la synthèse dans une langue inadaptée (périmètre annoncé)
- Retour utilisateur après l’essai : l’appareil lit le créole avec une voix incompréhensible. Le choix laissé au moteur local sans voix `ht-HT` a produit une substitution de langue; le lancement apparent ne garantit donc pas une prononciation intelligible.
- Je rétablis le blocage si aucune voix exacte correspondant à la langue n’est répertoriée, et remplace le message par une explication claire (la lecture ne démarre pas; vérifier les voix installées ou choisir FR). Modification isolée du bloc parole dans `src/App.tsx`, des tests `src/App.speech.test.tsx`, des chaînes `src/i18n.ts` et de ce journal. Aucun usage d’Internet/backend/voix distante ajouté.
- Vérification prévue : tester l’absence de voix HT (aucune synthèse incorrecte), la présence de HT (requête émise), tests complets, lint et build.
- Résultat : `speak()` est à nouveau bloqué s’il n’existe aucune voix exacte; la notice dit que la lecture ne démarre pas afin d’éviter de prononcer dans une autre langue. Lorsque la voix HT est présente, le test vérifie qu’elle est choisie.
- Tests ciblés `npm test -- --run src/App.speech.test.tsx` — 1 fichier / 2 tests réussis; `npm run lint` et `npm run build` réussis. La suite complète compte 42 tests, dont 41 passent; son échec restant est l’assertion d’accueil obsolète pour `Kache yon prèv`, déjà signalée dans le précédent correctif et hors du parcours vocal.
- Aucun besoin Internet n’est ajouté à l’application et aucun texte de page n’est envoyé à un service externe. Un téléchargement initial de données vocales créoles, si le moteur du téléphone en propose, peut nécessiter Internet et se fait dans les réglages du téléphone.
- Contrôle navigateur local après le retrait du fallback : avec une liste sans voix ht-HT, la lecture ne démarre pas et l’avertissement créole s’affiche dans la zone de notification; aucune voix inadaptée n’est lancée.
