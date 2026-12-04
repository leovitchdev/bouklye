# NEXT_BOUKLYE — dossier projet et feuille de route production

> **Statut : prototype expérimental.** Ce document décrit l’état du dépôt au 30 novembre 2026 et le travail nécessaire avant une diffusion de production. Il ne constitue pas une certification de sécurité. N’utiliser que des images et des phrases secrètes fictives avant les validations indépendantes.

## 1. Résumé du projet

NEXT_BOUKLYE est un coffre local de preuves numériques et un outil de premiers secours numériques destiné en priorité aux journalistes, militants et défenseurs des droits humains en Haïti, notamment lorsqu’ils sont confrontés au cyberharcèlement ou à des menaces en ligne.

Le parcours central consiste à conserver sur l’appareil une capture d’écran originale chiffrée, puis à préparer une copie distincte où l’utilisateur masque des informations sensibles avant de la partager. L’application présente aussi des conseils en français et en créole haïtien. Elle ne demande pas de compte, ne reçoit pas de signalements et ne promet pas l’intervention d’un organisme.

La valeur du projet n’est pas d’inventer le coffre chiffré. Elle repose sur l’adaptation du parcours au contexte haïtien, au créole haïtien, à une utilisation hors ligne et au besoin de distinguer l’original conservé de la copie destinée au partage. Ces avantages doivent être confirmés avec les personnes concernées et les partenaires.

### Formulation courte

> NEXT_BOUKLYE est un coffre local de preuves numériques pensé pour les défenseurs et militants en Haïti. Il conserve une image originale sous forme chiffrée et aide à préparer une copie masquée avant partage, avec des conseils bilingues utilisables hors ligne.

### Référence produit à respecter

Les exigences durables de design, d’accessibilité, de ressources de Sécurité et de sauvegarde serveur facultative sont décrites dans [EXIGENCES_PRODUIT_ET_DESIGN.md](EXIGENCES_PRODUIT_ET_DESIGN.md). Le coffre actuel reste local; l’ajout d’un serveur est une décision d’évolution, pas une fonctionnalité présente.

## 2. Problème, public et scénario

### Problème visé

Les personnes exposées au cyberharcèlement, aux menaces numériques ou à la divulgation de données personnelles peuvent avoir besoin de garder une capture d’écran. La conserver sans protection ou la partager telle quelle peut exposer davantage la victime, ses proches ou des témoins. Des conseils généraux ne suffisent pas toujours à guider une personne à travers la conservation locale et la préparation d’une copie moins révélatrice.

### Public prioritaire

- Militants et défenseurs des droits humains en Haïti.
- Journalistes et personnes documentant des abus ou du harcèlement en ligne.
- Public secondaire à définir avec la Fondation Avenir, le HCDH et les partenaires locaux.

### Scénario d’usage principal

1. La personne ouvre l’application et crée une phrase secrète pour son coffre local; aucun compte n’est créé.
2. Elle importe une capture d’écran JPEG ou PNG depuis son appareil.
3. L’application chiffre et stocke l’original dans le coffre local.
4. Après déverrouillage, elle ouvre l’original et ajoute des masques noirs opaques sur les éléments qu’elle ne veut pas exposer.
5. Elle télécharge une copie PNG distincte, la vérifie elle-même puis décide si et à qui la partager.
6. Elle peut exporter une sauvegarde chiffrée pour la restaurer plus tard avec la même phrase secrète.

## 3. Périmètre du produit

### Fonctionnalités prévues et présentes dans le prototype

- Interface en français et créole haïtien.
- Guide de premiers secours numériques et avertissements sur les limites de l’outil.
- Coffre sans compte avec phrase secrète.
- Import d’images JPEG et PNG, avec vérification du type, de la signature, de la taille et des dimensions.
- Chiffrement local des originaux et de leurs métadonnées.
- Création d’une copie PNG avec masques noirs opaques; l’original chiffré demeure séparé.
- Export et restauration d’une sauvegarde chiffrée.
- Application web progressive avec cache de la coquille publique pour une utilisation hors ligne après le premier chargement.

### Hors périmètre actuel

- Détection automatique des discours de haine.
- Collecte ou transmission de plaintes et de signalements.
- Téléversement automatique ou non chiffré des preuves vers une organisation, un serveur ou un tableau de bord.

Une sauvegarde distante chiffrée, facultative et déclenchée par la personne est maintenant une évolution demandée par l’équipe; elle n’est pas encore implémentée et ne doit pas être présentée comme disponible.
- Compte utilisateur, synchronisation cloud ou partage entre comptes.
- Service d’urgence, conseil juridique ou garantie qu’un dossier sera recevable comme preuve.
- Orientation vers un partenaire réel tant qu’il n’a pas validé le parcours et accepté le rôle.

Tout ajout ultérieur d’un canal de signalement ou d’un transfert vers un partenaire devra faire l’objet d’une décision distincte : consentement, sécurité, destinataire, durée de conservation, procédure de réponse, charge de traitement et analyse des risques.

## 4. État réel du code

Cette section décrit le dépôt, pas une intention future. Elle s’appuie sur le README, le plan de travail et les sources présents dans le dépôt.

| Domaine | État constaté | Sources principales |
|---|---|---|
| Interface | React + Vite, quatre vues : accueil, guide, coffre et sécurité; français/créole; mise en page adaptative | `src/App.tsx`, `src/i18n.ts`, `src/App.css` |
| Coffre | IndexedDB; pas d’API de compte ni de synchronisation distante dans le périmètre actuel | `src/lib/vault.ts`, `src/App.tsx` |
| Dérivation de clé | Argon2id v1.3; sel aléatoire de 16 octets; paramètres actuels : 19 MiB, 2 itérations, parallélisme 1, sortie de 32 octets | `src/lib/crypto.ts` |
| Chiffrement | AES-GCM, clé 256 bits non extractible côté Web Crypto, IV aléatoire de 12 octets et tag de 128 bits; données authentifiées avec un contexte lié à l’usage | `src/lib/crypto.ts` |
| Phrase secrète | Minimum applicatif actuel de 12 caractères; la phrase n’est pas enregistrée | `src/lib/crypto.ts`, `src/App.tsx` |
| Session | Verrouillage automatique après cinq minutes sans activité et dès que la page devient masquée; les références d’interface à la clé et à l’image sont retirées, sans garantie d’effacement mémoire sécurisé | `src/lib/sessionLock.ts`, `src/App.tsx` |
| Import | JPEG/PNG; limite de 20 MiB par image et 24 mégapixels; capacité du coffre limitée dans le code | `src/lib/vault.ts`, `src/lib/redaction.ts` |
| Intégrité | Le code calcule un SHA-256 de l’original et le vérifie à l’ouverture/restauration. Cela vérifie l’intégrité des octets conservés, pas l’authenticité de la capture ni sa date d’origine. | `src/lib/vault.ts` |
| Masquage | Dessin sur Canvas avec aplats noirs opaques et export PNG; l’original stocké reste inchangé | `src/lib/redaction.ts`, `src/components/RedactionEditor.tsx` |
| Métadonnées de la copie | Contrôle navigateur réussi sur PNG synthétique dans Chrome Windows : le chunk `tEXt` injecté n’apparaît pas dans l’export Canvas. Les navigateurs et appareils cibles restent à vérifier. | `src/lib/redaction.ts`, contrôle consigné à la section 33 |
| Sauvegarde | Archive `.nbvault` contenant les contenus chiffrés; restauration contrôlant la phrase, l’intégrité et les entrées avant remplacement local | `src/lib/vault.ts` |
| PWA | Manifest, service worker produit à la compilation, mise en cache des ressources publiques; aucun fichier de coffre n’est explicitement placé dans le cache de l’application | `public/manifest.webmanifest`, `vite.config.ts`, `src/main.tsx` |
| Hébergement | En-têtes de sécurité et CSP définis pour l’hébergement statique | `public/_headers` |
| Tests | Des tests unitaires et UI existent pour chiffrement, coffre, sauvegarde, masques et changement de langue. Leur présence ne prouve pas qu’ils passent tous ni qu’ils couvrent les exigences de production. | `src/**/*.test.ts`, `src/App.test.tsx` |

### Écarts documentaires à corriger

- La proposition initiale nomme PBKDF2; le code actuel dérive la clé avec Argon2id. Mettre à jour la documentation et les supports de présentation pour décrire la version effectivement livrée.
- Le README et le plan décrivent surtout une PWA. La piste de distribution discutée ensuite est un site de distribution, un APK Android et une PWA installable sur iPhone. Cette cible doit être validée techniquement et écrite comme une décision avant de promettre une application native sans réseau.
- Le dépôt contient une cible Android Capacitor qui embarque le build web et n’utilise pas d’URL distante. L’APK debug a été compilé, installé et testé dans un émulateur Android API 37 : ouverture hors réseau, création du coffre, import d’une image, chiffrement, verrouillage/déverrouillage, conservation après arrêt forcé et réouverture, puis export de sauvegarde vers la feuille de partage système. La feuille affiche le fichier `.nbvault`; l’annulation est maintenant silencieuse au lieu d’afficher une fausse erreur. Les vérifications de source confirment l’absence de permission réseau et la désactivation des sauvegardes Android. Aucun téléphone physique n’a été testé. L’APK debug reste signé avec la clé de développement et ne constitue pas une release de diffusion.

## 5. Architecture et promesse de confidentialité

### Ce que l’architecture actuelle cherche à faire

- Les images et métadonnées du coffre sont chiffrées avant leur écriture dans IndexedDB.
- La clé est dérivée localement de la phrase secrète; la phrase elle-même n’est pas conservée.
- Le service worker met en cache la coquille de l’application, pas les enregistrements du coffre.
- La cible Android charge les ressources web embarquées par Capacitor, sans `server.url`; le manifeste source et les deux plugins d’export actuels ne déclarent aucune permission réseau. Cette vérification doit être répétée sur le manifeste fusionné du vrai APK.
- Sur Android, une action d’export écrit une copie temporaire dans le cache privé puis ouvre la feuille de partage du système. La PWA continue d’utiliser le téléchargement navigateur.
- Le code du dépôt ne met pas en place de compte, d’API de signalement, d’analytique distante ni de synchronisation cloud.
- L’application nécessite un premier chargement en ligne pour installer/télécharger les fichiers PWA; ensuite le parcours hors ligne doit être vérifié sur les appareils ciblés.

### Limites à expliquer à l’utilisateur

- Un appareil, un système, un navigateur ou une extension compromis peut exposer les données pendant qu’elles sont affichées ou déverrouillées.
- Le verrouillage automatique agit après cinq minutes sans activité et au passage de la page en arrière-plan. Cela retire les références de l’interface, mais ne garantit pas l’effacement des octets en mémoire; le comportement doit encore être confirmé sur Android et iOS.
- La phrase secrète oubliée, la perte de l’appareil ou l’effacement des données du navigateur peuvent rendre les originaux irrécupérables si aucune sauvegarde exploitable n’existe.
- Les sauvegardes exportées et les copies PNG téléchargées ne sont pas effacées par la suppression du coffre local.
- Le hash SHA-256 et le chiffrement ne prouvent pas qui a créé la capture, quand elle a été prise, ni que la plateforme source ne l’a pas altérée avant l’import.
- Un coffre chiffré n’est pas un plan de sécurité personnelle et ne convient pas à tous les modèles de menace. Les partenaires doivent valider les conseils de sécurité destinés au public.

### Sens précis de « sans requêtes réseau »

L’objectif produit discuté est que les preuves ne soient jamais envoyées par l’application. Pour l’APK Android, une absence d’autorisation réseau et une vérification du paquet final peuvent fournir une garantie technique plus forte, selon la méthode de packaging retenue. Pour la PWA iPhone, le code reste exécuté par le moteur web du système; le téléchargement initial et les mises à jour proviennent du site. Il faudra démontrer qu’aucune donnée de coffre ne part sur le réseau et documenter les requêtes nécessaires au chargement et à la mise à jour. Ne pas promettre « aucune requête » tant que la plateforme et les essais ne l’établissent pas.

## 6. Distribution cible à valider

La direction discutée est la suivante :

| Plateforme | Expérience visée | Points à résoudre |
|---|---|---|
| Android | APK installé comme application, distribué depuis le site officiel ou une boutique retenue | Choix entre application native et conteneur hybride; signature; provenance du paquet; permission réseau; processus de mise à jour et de révocation; compatibilité des appareils. |
| iPhone | PWA ajoutée à l’écran d’accueil depuis Safari, en affichage autonome | Premier chargement; fonctionnement hors ligne; différences de stockage et de mise à jour; tests des capacités et limites iOS. Une PWA n’est pas une application native iOS. |
| Site web | Site informatif et point de téléchargement, sans recevoir les preuves | HTTPS, en-têtes, distribution de versions signées/vérifiables, page de confidentialité exacte, aucun formulaire de collecte non prévu. |

**État technique au 30 novembre 2026 :** un projet Android Capacitor est généré et synchronisé. Le code source embarque 29 fichiers de l’application, vérifiés identiques au build PWA, et vérifie les manifests de l’app et des plugins d’export, les plugins enregistrés et l’exclusion des sauvegardes Android. Le SDK Android command-line a été installé dans le profil local après vérification de son empreinte officielle; le JDK 21 Microsoft a servi à `assembleDebug`. L’APK debug a été construit et installé dans un émulateur Android API 37, puis utilisé sans Wi-Fi ni données mobiles. Le coffre s’ouvre et se déverrouille hors réseau; une image synthétique importée reste listée après arrêt forcé et redémarrage. L’export de sauvegarde ouvre la feuille de partage avec un fichier `.nbvault`; l’annulation a révélé puis permis de corriger un faux message d’erreur. L’APK est signé avec le certificat Android debug par défaut. Aucun téléphone physique ni iPhone n’a été testé; les essais de sécurité, une signature release et la préparation d’un paquet distribuable restent à faire.

## 7. Risques et manques prioritaires

| Priorité | Manque ou risque | Pourquoi c’est nécessaire avant production | Critère de résolution |
|---|---|---|---|
| P0 | Modèle de menace et cible de déploiement non formalisés | La promesse « local / aucune preuve envoyée » dépend du paquet, de la plateforme, des mises à jour et des appareils visés. | Modèle de menace approuvé; décision écrite sur Android APK + PWA iPhone ou autre cible. |
| P0 | Verrouillage automatique vérifié dans Chrome Windows et sur émulateur Android API 37, pas sur appareils réels | Les événements de visibilité, les minuteries et le retour depuis un sélecteur de fichiers varient selon le navigateur et le système. | Compléter avec téléphone Android physique et Safari iOS; chronométrer l’inactivité et vérifier fermeture/reprise sur les cibles retenues. |
| P0 | Pas de revue indépendante de sécurité | Le code cryptographique et la gestion des données sensibles ne sont pas certifiés par la présence de tests internes. | Revue externe documentée, corrections bloquantes terminées, décision de sortie signée par les responsables. |
| P0 | Métadonnées de la copie vérifiées dans Chrome Windows et l’émulateur Android API 37 | Un appareil réel ou une implémentation différente peut se comporter autrement; d’autres classes de métadonnées peuvent aussi exister. | Répéter sur téléphones Android cibles et Safari iOS; ajouter une régression automatisée au parcours navigateur. |
| P1 | Précision du masquage sur téléphone | Le tracé direct réduit la saisie de coordonnées, mais la précision, le zoom et la compréhension du résultat doivent encore être testés avec des utilisateurs. | Test d’usage sur plusieurs tailles d’image et d’écran; confirmer le contrôle de couverture et l’aperçu avant partage. |
| P1 | Hors ligne non prouvé sur les cibles de livraison | Le cache de coquille seul ne prouve ni installation complète ni fonctionnement de tous les parcours. | Tests après première installation, mode avion, redémarrage, mise à jour et manque d’espace sur Android/iOS. |
| P1 | Accessibilité, créole et conseils non validés par des experts | Des erreurs de traduction ou d’accessibilité peuvent empêcher l’usage sûr du parcours. | Relecture par locuteurs qualifiés et essais clavier/lecteur d’écran/zoom/contraste/appareils modestes. |
| P1 | Conservation locale soumise aux limites du navigateur | Les navigateurs peuvent effacer des données, manquer d’espace ou appliquer des règles de quota. | Mesurer les quotas cibles; avertir clairement; tester sauvegarde/restauration et scénarios de stockage plein/effacé. |
| P2 | Distribution, signature et mise à jour non définies | Un APK non vérifiable ou une mise à jour détournée fragilise la confiance. | Processus de signature, versionnage, contrôle d’intégrité, publication et retrait documentés. |
| P2 | Supports de projet partiellement divergents du code | Un jury ou utilisateur pourrait entendre une fonction/technologie différente de celle réellement livrée. | README, proposition, pitch et page de confidentialité alignés sur l’application finale. |

## 8. Feuille de route vers une version livrable

### Étape 0 — Verrouiller la décision produit

- Confirmer le public prioritaire, les usages et le périmètre avec la Fondation Avenir/HCDH et les personnes concernées.
- Confirmer le modèle de livraison : site d’information, APK Android et PWA iPhone; décider si « application native » signifie interface Android native ou app hybride avec contenu embarqué.
- Écrire la promesse exacte : coffre local chiffré; aucune collecte ni transmission de preuve; exceptions techniques limitées au téléchargement/mise à jour de l’application, à documenter.
- Mettre à jour la proposition, le pitch et les documents : Argon2id dans l’implémentation actuelle; pas de canal de signalement; pas de partenaire réel configuré.

**Sortie :** décision de périmètre, plateformes et formulation de confidentialité approuvée.

### Étape 1 — Durcir le parcours de session

- Définir les règles d’inactivité et de passage en arrière-plan selon l’usage cible.
- Vérifier sur chaque appareil que le verrouillage automatique retire l’image affichée, les aperçus et les références de clé de l’interface autant que la plateforme le permet.
- Tester création de phrase, mauvais mot de passe, verrouillage manuel, verrouillage automatique, rafraîchissement, fermeture/réouverture et restauration.
- Avertir sur la perte définitive si la phrase est oubliée; ne pas ajouter de réinitialisation distante qui contredirait le modèle sans compte.

**Sortie :** scénario de session explicite, comportements compréhensibles et vérifiés sur les plateformes ciblées.

### Étape 2 — Finaliser l’architecture et les builds de distribution

- Produire une PWA iPhone installable avec toutes les ressources nécessaires en local, sans contenu distant chargé à l’exécution.
- Produire un prototype de paquet Android et analyser le manifeste fusionné, les permissions, les dépendances et le mécanisme de chargement des fichiers locaux.
- Éviter les SDK de télémétrie, publicité, crash-reporting distant, polices ou scripts externes.
- Ajouter un contrôle réseau dans les parcours clés : démarrage, création du coffre, import, affichage, masquage, export et restauration.
- Établir signature, versionnage, checksums publiés, canal de mise à jour et procédure de retrait d’une version vulnérable.

**Sortie :** builds installables de test, inventaire des permissions et preuve documentée du comportement réseau.

### Étape 3 — Valider le traitement des preuves

- Tester des images fictives avec des noms, dates et métadonnées variés.
- Vérifier que l’original déchiffré correspond octet pour octet à l’import et que son SHA-256 est stable.
- Examiner les pixels des masques aux bords, sur différentes résolutions et proportions; vérifier l’opacité effective.
- Inspecter les PNG exportés pour confirmer l’absence de métadonnées sensibles.
- Tester phrase incorrecte, archive malformée, archive modifiée, doublons, limites de taille, espace insuffisant et restauration interrompue.
- Vérifier que l’échec de restauration ne remplace pas le coffre existant et que la transaction est réellement atomique.

**Sortie :** résultats reproductibles, défauts connus publiés, aucun défaut bloquant d’intégrité ou de confidentialité.

### Étape 4 — Revue sécurité, langues et accessibilité

- Faire une revue de sécurité indépendante : dérivation de clé, AES-GCM/IV/AAD, IndexedDB, mémoire, verrouillage, export/restauration, service worker/PWA, APK, chaîne de dépendances, hébergement et modèle de menace.
- Vérifier HTTPS et la CSP sur l’hébergement retenu; contrôler les versions livrées et dépendances.
- Faire relire le français et le créole haïtien par des personnes compétentes, notamment les consignes à risque.
- Tester clavier, ordre de focus, lecteurs d’écran, contrastes, zoom 400 %, taille de texte, petites tailles d’écran, appareils Android modestes et réseau lent.
- Corriger les problèmes bloquants; publier les limites et la version d’audit.

**Sortie :** rapports de revue et d’accessibilité; problèmes bloquants corrigés ou décision explicite de ne pas lancer.

### Étape 5 — Pilote limité et préparation opérationnelle

- Obtenir le feu vert écrit des responsables du projet et des partenaires concernés.
- Commencer avec des données synthétiques; ne pas demander aux personnes d’apporter des captures réelles aux tests.
- Définir un protocole de pilote, le consentement, le canal pour signaler un problème de l’application et les personnes responsables.
- Par défaut, ne collecter aucune capture ni contenu du coffre. Si un retour d’usage est recueilli, limiter et documenter les données nécessaires et leur suppression.
- Préparer mises à jour, retrait d’urgence, gestion d’incident, page de statut/contact, procédure de retour à une version sûre et archivage des rapports.

**Sortie :** petit pilote autorisé, limites annoncées, données synthétiques d’abord et plan d’arrêt prêt.

### Étape 6 — Décision de lancement

Ne lancer publiquement que si tous les points suivants sont documentés :

- [ ] Périmètre, public et plateformes validés par les responsables du projet.
- [ ] APK/PWA installés et testés sur appareils réels cibles.
- [ ] Fonctionnement hors ligne vérifié après installation, y compris redémarrage et mise à jour.
- [ ] Aucun transfert de preuve observé dans les flux testés; requêtes de téléchargement/mise à jour décrites séparément.
- [ ] Revue indépendante de sécurité terminée et problèmes bloquants corrigés.
- [ ] Masques opaques et métadonnées de sortie vérifiés.
- [ ] Export/restauration, phrase incorrecte, limites et échecs couverts par des tests pertinents.
- [ ] Texte français/créole validé; accessibilité testée.
- [ ] Signature, provenance, versions, checksums, mise à jour et retrait préparés.
- [ ] Limites, modèle de menace, sauvegarde, perte de phrase, suppression et risques d’appareil compromis expliqués clairement.
- [ ] Partenaires et relais réels validés avant toute mention ou orientation vers eux.
- [ ] La décision de production est explicite; le prototype n’est pas présenté comme service d’urgence ni comme garantie d’admissibilité juridique.

## 9. Tests et maintenance

### Tests et contrôles vérifiés le 30 novembre 2026

- `src/lib/crypto.test.ts` : déverrouillage avec phrase correcte/incorrecte, clé non extractible, paramètres Argon2id, authentification des données.
- `src/lib/sessionLock.test.ts` : délai d’inactivité, remise à zéro à l’activité, verrouillage à l’arrière-plan et retrait des écouteurs.
- `src/lib/vault.test.ts` : chiffrement des enregistrements (octets stockés différents de l’image et phrase absente des paramètres), export/restauration, mauvais mot de passe et archive modifiée.
- `src/lib/redaction.test.ts` : pixels opaques et validation des dimensions.
- `src/App.test.tsx` : bascule de langue et avertissements.
- `src/lib/fileExport.test.ts` : export Android par fragments Base64 vers le cache puis ouverture de la feuille de partage; annulation propre de la feuille Android; fallback téléchargement web.
- `src/components/RedactionEditor.test.tsx` : une erreur de chargement d’image tardive après démontage ne produit plus de faux avertissement.

Résultats au 30 novembre 2026 : `npm test` — 7 fichiers et 14 tests réussis; `npm run lint` — réussi; `npm run android:debug` — build réussi; `npm run android:verify` — réussi (29 assets identiques, aucun droit réseau déclaré dans les manifests source vérifiés, sauvegardes OS désactivées). La signature v2 du nouvel APK a été vérifiée avec `apksigner`; le contrôle des permissions source passe. L’APK a été réinstallé dans l’émulateur et son interface a été revue avec le contrôleur PC. L’émulateur a lancé l’app hors réseau, conservé le coffre après redémarrage et affiché le fichier de sauvegarde dans le partage Android. L’essai de données a utilisé uniquement une image PNG et une phrase secrète synthétiques. Il ne s’agit pas d’un essai sur téléphone réel; iOS, la capture réseau complète, la métadonnée de l’export masqué et l’audit externe restent à valider.

Sur Chrome en session privée, une image PNG synthétique a été importée, chiffrée, rouverte et masquée. Le bouton d’export a ouvert « Enregistrer sous », mais le fichier n’a pas été enregistré ni inspecté : l’outil PC ne parvenait pas à cibler ce dialogue natif (coordonnées hors fenêtre). Les fenêtres de prévisualisation desktop/tablette pointaient bien vers `localhost:5178`, mais le contrôleur capturait une autre surface et aucun clic de validation n’a été tenté après ce décalage. Ce parcours ne valide ni le fonctionnement sur Android/iPhone, ni l’absence de requêtes réseau, ni l’absence de métadonnées dans la copie exportée.

### Commandes disponibles

```sh
npm test
npm run lint
npm run build
npm run android:verify
```

Un APK de test nécessite en plus Java 21 et le SDK Android configuré. `npm run android:debug` génère l’APK debug. Les parcours de base et l’export ont été exercés dans un émulateur; répéter sur un téléphone Android physique avant le pilote. L’APK debug ne doit pas être distribué au public.

Pour chaque release : installer les dépendances à partir du lockfile, exécuter tests, lint et build; vérifier les permissions et le diff du service worker; contrôler les assets et le paquet final; archiver la version, les checksums, les résultats et les défauts connus. Ces contrôles ne remplacent pas un audit indépendant.

## 10. Décisions et hypothèses à suivre

| Sujet | État | Décision ou vérification nécessaire |
|---|---|---|
| Compte utilisateur | Non prévu | Conserver le modèle sans compte sauf décision produit explicite contraire. |
| Stockage de preuve | Local et chiffré dans le prototype; sauvegarde serveur facultative demandée pour la suite | Concevoir chiffrement côté client, consentement explicite par sauvegarde, choix d’hébergement, identité, restauration, suppression, métadonnées, coûts et audits avant développement. |
| Android | APK distribué depuis un site évoqué | Valider modèle natif/hybride, manifest final, signature et absence d’accès réseau. |
| iPhone | PWA installée depuis Safari évoquée | Documenter que c’est une web app autonome, non native; prouver le comportement hors ligne et les mises à jour. |
| Partenaire et signalement | Non configurés | Aucun nom/contact réel ni promesse de prise en charge avant accord et procédure validés. |
| Chiffrement | Code actuel Argon2id + AES-GCM | Faire vérifier les paramètres par l’audit; ne pas déclarer « inviolable » ou certifié. |
| Conservation comme preuve | Le hash protège le contrôle d’intégrité après import | Ne pas prétendre à la provenance, à l’authenticité initiale ni à l’admissibilité juridique. |
| Images masquées | PNG aplati avec rectangles noirs | Vérifier les pixels et les métadonnées; rappeler à l’utilisateur d’inspecter la copie avant partage. |

## 11. Références du dépôt

- [README.md](README.md) — commandes, architecture actuelle et limites.
- [PLAN_DE_TRAVAIL.md](PLAN_DE_TRAVAIL.md) — sprint hackathon et portes de validation post-hackathon.
- `src/lib/crypto.ts` — dérivation de clé et chiffrement.
- `src/lib/vault.ts` — stockage, validation, sauvegarde et restauration.
- `src/lib/redaction.ts` et `src/components/RedactionEditor.tsx` — masquage et export PNG.
- `src/i18n.ts` — interface française et créole haïtien.
- `vite.config.ts`, `src/main.tsx`, `public/manifest.webmanifest`, `public/_headers` — PWA, service worker et politique d’hébergement.

---

**Décision de sécurité actuelle :** prototype montrable avec données fictives seulement. Toute utilisation en situation réelle reste conditionnée à la revue indépendante, à la validation locale et au feu vert des responsables du projet.

## 12. Vérifications complémentaires — 1er décembre 2026

Les contrôles suivants ont été répétés après l’ajustement du filtre MIME de restauration :

- `npm test -- --maxWorkers=1` : 7 fichiers, 14 tests réussis. Le lancement parallèle précédent avait fait échouer le démarrage de quatre workers; l’exécution en un seul worker a terminé sans erreur.
- `npm run lint` : réussi.
- `npm audit --omit=dev --audit-level=high` : aucune vulnérabilité signalée dans les dépendances de production au moment du contrôle. Cela ne couvre pas les dépendances de développement ni une revue manuelle des risques.
- `npm run android:verify` : réussi; 29 ressources embarquées identiques au build, contrôles des manifests source et exclusions de sauvegarde réussis.
- Un chevauchement Android entre la barre d’état et le sélecteur FR/HT a été reproduit, corrigé par une zone haute sûre sur les routes natives/tablette/mobile, recompilé et observé au contrôleur PC. Après activation de la mise à jour du service worker, un clic sur HT a fait passer l’accueil en créole dans l’APK API 37.
- `npm run android:debug` : réussi; nouvel APK debug généré. La vérification `apksigner` confirme la signature v2. `aapt dump permissions` sur l’APK ne montre aucune permission `INTERNET` ni `ACCESS_NETWORK_STATE`; seule une permission interne de diffusion dynamique est déclarée.
- Empreinte SHA-256 de cet APK debug : `8CBBDC568DD1D2C0F753E2194D49410613C0A1A6E789E9BA30D59C8327A7FF01` (à recalculer pour toute nouvelle compilation; ce n’est pas une signature de distribution).
- Contrôleur PC / Android API 37 : navigation observée vers Accueil, Guide et Sécurité alors que le coffre est verrouillé; le sélecteur FR/HT a été testé après correction de la zone sûre. Le test tactile/langue sur un vrai appareil reste à faire.
- La restauration d’une sauvegarde synthétique après ajout du MIME générique a été effectuée avec succès sur l’émulateur lors d’un essai précédent. Non vérifié dans cette reprise : création du masque dans l’interface, PNG effectivement exporté, métadonnées du PNG, iPhone/PWA iOS, téléphone Android physique et trace réseau complète.

Ces contrôles ne lèvent pas les conditions de la décision de sécurité ci-dessus; ils ne remplacent ni un test sur appareil physique ni la revue indépendante.

## 13. Contrôle mobile complémentaire — 2 décembre 2026

- Correction responsive : sur les routes thématiques hors accueil, l’espace réservé au contenu défilant est maintenant ajouté à `main-content` sous la barre fixe. Cela évite que la dernière note du Guide se retrouve masquée par cette barre.
- `npm test -- --maxWorkers=1` : 7 fichiers et 14 tests réussis; `npm run lint` : réussi; `npm run android:verify` : réussi (29 ressources embarquées identiques, permissions réseau et sauvegardes système toujours désactivées).
- `npm run android:debug` : réussi. APK réinstallé avec `adb install -r` sur l’émulateur API 37 sans désinstaller l’app ni effacer ses données. Signature APK v2 validée; `aapt dump permissions` ne montre ni `INTERNET` ni `ACCESS_NETWORK_STATE`.
- Contrôle PC de l’émulateur (389 × 892) : lancement après installation, activation des ressources récentes, affichage créole HT, navigation vers Guide et Sécurité, puis bascule FR et défilement jusqu’à l’avertissement français. Les notes finales du Guide et de Sécurité restent entièrement visibles au-dessus de la barre fixe. La navigation vers Coffre affiche bien le formulaire de déverrouillage après mise à jour; aucune phrase secrète n’a été saisie et aucune donnée du coffre n’a été modifiée.
- Empreinte SHA-256 de l’APK debug contrôlé : `63D49789AC19D56003F7D3361D0C102B34C42C74EDE2D49268A3980B0652EE31`. Cette empreinte concerne cette build debug seulement.
- Audit complet des dépendances : une vulnérabilité élevée a été trouvée dans `tar@7.5.24`, dépendance de développement transitive de `@capacitor/cli@9.0.0`. Après `npm audit fix`, la version résolue est `tar@7.5.21`, en dehors de la plage touchée par [GHSA-25mm-r35j-6hgm](https://github.com/isaacs/node-tar/security/advisories/GHSA-25mm-r35j-6hgm); `npm audit --audit-level=high` rapporte zéro vulnérabilité. `package.json` n’a pas été élargi ni changé; le lockfile a été actualisé.
- Après cette correction : `npm test -- --maxWorkers=1` — 7 fichiers et 14 tests réussis; `npm run lint` — réussi; `npm run android:verify` — réussi; `npm run android:debug` — BUILD SUCCESSFUL. Le nouvel APK a la même empreinte SHA-256 et la même signature v2 que la build contrôlée ci-dessus; le correctif `tar` n’ajoute pas de dépendance à l’application installée.
- Limite de ce passage : la fenêtre de dialogue système « Enregistrer sous » d’un précédent export synthétique est restée au premier plan dans Chrome; ses coordonnées ne correspondent pas à la fenêtre Chrome ciblée par le contrôleur. Aucun fichier n’a été enregistré. La capture desktop, l’export PNG réel et l’inspection de ses métadonnées restent donc non validés dans ce passage.

Cette correction de navigation et ces contrôles d’émulateur ne changent pas le statut du produit : prototype montrable avec données fictives uniquement, en attente des contrôles sur téléphones physiques, iOS/PWA, export inspecté et revue de sécurité indépendante.

## 14. Précision de positionnement et contrôle tablette — 2 décembre 2026

Le porteur précise le positionnement du produit : **NEXT_BOUKLYE est un coffre local de preuves**, inspiré des applications qui protègent des photos, mais adapté au contexte haïtien et conçu pour chiffrer les éléments. Ce cadrage doit guider les décisions produit et la communication : stockage local et protection des fichiers; ne pas laisser entendre que l’app recueille/signalise des incidents, vérifie leur authenticité initiale ou garantit leur valeur juridique. La promesse de chiffrement doit rester exacte au regard du code et faire l’objet d’une revue indépendante avant usage réel.

- Une correction responsive a été apportée à l’accueil : le contenu dispose désormais d’un espace de défilement suffisant au-dessus de la navigation fixe sur les largeurs tablette et mobile.
- Contrôle via Chrome en mode appareil iPad Mini paysage (1024 × 768), localhost, avec le contrôleur PC : les cinq étapes du Guide et sa note finale sont accessibles entièrement au-dessus de la barre fixe. Sur Sécurité, les quatre limites et les deux avertissements sont visibles au-dessus de cette barre après défilement en bas.
- Contrôle tablette en cours : l’accueil corrigé a montré le CTA « Découvrir les gestes utiles » entièrement au-dessus de la navigation après le patch. Le redémarrage complet des commandes et l’installation de la nouvelle build Android doivent encore être consignés après les commandes de vérification.

### Résultats après reconstruction

- `npm test -- --maxWorkers=1` : 7 fichiers, 14 tests réussis; `npm run lint` : réussi; `npm run android:verify` : réussi; `npm audit --audit-level=high` : zéro vulnérabilité après correction.
- Nouveaux avis de sécurité npm sur `tar` touchaient la version transitive 7.5.24. `npm audit fix` seul n’a pas suffi. La dépendance de `@capacitor/cli@9.0.0` accepte `^7.5.3`; le projet utilise désormais un override `tar@^8.0.5`. Installation et audit réussis (0 vulnérabilité); les commandes de build/synchronisation Android ont fonctionné avec cet override.
- `npm run android:debug` : BUILD SUCCESSFUL. Avertissements Gradle de dépréciation et signalement de cache de transformation modifié, mais compilation terminée avec succès. L’APK vérifié : signature v2 valide; `aapt dump permissions` : aucune permission `INTERNET`/`ACCESS_NETWORK_STATE`; `adb install -r` : succès sans désinstallation.
- Empreinte SHA-256 de l’APK de cette build : `498924CB300AA4C7DEA879E3BA0A61724380F42441725DC81FD96207BD0636D7`.
- Après installation, la capture CUA de l’émulateur a expiré; la nouvelle installation n’a donc pas reçu de validation visuelle complète par capture. Les contrôles tablette Chrome 1024 × 768 des pages Guide et Sécurité, dont leurs derniers blocs entièrement au-dessus de la barre fixe, ont bien été observés. Reprendre l’observation sur émulateur ou appareil Android au prochain passage.

Cette formulation décrit l’intention du produit; elle ne certifie pas la sécurité du build. Prototype montrable avec données fictives uniquement jusqu’aux vérifications physiques, iOS/PWA, export PNG inspecté et revue indépendante.

## 15. Vérifications complémentaires — 2 décembre 2026

- `npm test -- --run` : 7 fichiers et 15 tests réussis. `npm run lint` : réussi. `npm audit --audit-level=high` : aucune vulnérabilité signalée.
- `npm run android:verify` : réussi après synchronisation; les 29 ressources embarquées correspondent au build, les manifests contrôlés ne déclarent pas de permissions réseau et les sauvegardes Android restent désactivées.
- `npm run android:debug` : BUILD SUCCESSFUL. L’APK a été réinstallé avec succès sur l’émulateur Android API 37 (`adb install -r`). `aapt dump badging` confirme le paquet `ht.nextbouklye.app`; seule la permission interne de diffusion dynamique apparaît, sans `INTERNET` ni `ACCESS_NETWORK_STATE`.
- SHA-256 de l’APK debug présent : `6015740038C7FA50CFB0832FAFD89B2020FDEDD7FCBDBBACF5550AACA11B3EBF`. `apksigner verify --verbose --print-certs` a réussi avec le JDK 21 présent dans `C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot`; la signature v2 est valide. C’est un certificat « Android Debug » (clé de développement), pas une signature de distribution.
- Contrôle visuel avec le contrôleur PC sur l’émulateur : accueil mobile en créole, ouverture du Guide, défilement jusqu’à la note finale, puis navigation vers Sécurité. La page Sécurité revient bien à son titre après la navigation, malgré le défilement précédent. Un premier affichage juste après réinstallation montrait temporairement une mise en page desktop recadrée; un rechargement de l’app a rétabli l’affichage mobile normal. Ce comportement de premier rendu doit rester surveillé sur appareil physique.
- Contrôle visuel sur Edge InPrivate, aperçu local de production `127.0.0.1:4174`, 1920 × 1032 : accueil desktop visible avec en-tête dégradé, barre latérale, quatre cartes et CTA.
- Test PWA avec le contrôleur PC sur le build de production `127.0.0.1:4174` : après chargement initial, le préréglage Network « Offline » est activé, la page est rechargée puis Guide et Sécurité sont ouvertes. L’interface reste utilisable; le panneau réseau montre 16 ressources au rechargement et 17 après navigation, toutes en statut 200 via le service worker, avec 0 octet transféré. Cela vérifie le shell statique en cache sur ce navigateur/origine locale, pas le premier chargement, le stockage du coffre hors ligne, ni un appareil iOS.
- Recherche source ciblée dans `src`, `public`, `index.html`, la configuration Capacitor et le manifeste Android : aucun `fetch`, XHR, WebSocket, `sendBeacon` ou SDK d’analytique trouvé. C’est un indice de revue statique; cela ne remplace pas une capture réseau complète sur les appareils cibles.
- `public/_headers` définit CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` et `Cache-Control: no-cache` pour le service worker. L’aperçu courant étant local (`localhost`), ces en-têtes n’ont pas été testés à travers un hébergeur HTTPS réel; le fournisseur de déploiement reste à choisir/valider.
- Variante Android release : `assembleRelease` a réussi avec `--no-daemon --max-workers=1` et l’option de diagnostic `-Pandroid.aapt2FromMavenOverride=<SDK>\build-tools\37.0.0\aapt2.exe`. Le lancement Gradle standard avait échoué au démarrage des daemons AAPT2; le premier essai mono-worker avait ensuite signalé un exécutable AAPT2 verrouillé dans le cache Gradle. Le binaire AAPT2 du SDK a contourné le problème de cet environnement. Gradle/R8 et `lintVitalRelease` terminent avec succès.
- `app-release-unsigned.apk` : 1 450 243 octets, SHA-256 `35793B78743E829696E55314238D0D5E4D5BCAA025FECB84AE7FF51E008FF8D8`; `aapt dump badging` confirme `ht.nextbouklye.app`, version 1.0, cible API 37 et aucune permission Internet/état réseau (seule la permission interne de diffusion dynamique apparaît). Le paquet est explicitement unsigned, donc non installable/distribuable en l’état.
- Pour un smoke test seulement, une copie de ce release a été signée avec le certificat Android Debug déjà utilisé par l’émulateur (`app-release-smoke.apk`, SHA-256 `BF9556EBDDCDF00B99C756A0A04BD1C74E808F5954B37DD5514027AAEB86946D`). `apksigner` valide les signatures v2 et v3. `adb install -r` a réussi sans désinstaller l’app; le contrôleur PC a vérifié l’affichage mobile et la navigation vers Guide, Sécurité et l’écran Coffre verrouillé. Aucun mot de passe n’a été saisi, aucun fichier ni coffre n’a été ouvert ou modifié. Cette copie de test est signée avec une clé debug et ne doit pas être distribuée.
- Cette session n’a pas refait le parcours d’import/chiffrement/export avec une vraie pièce de démonstration. Aucun mot de passe n’a été saisi; le coffre n’a pas été déverrouillé ni modifié. La vérification sur téléphone Android physique, iPhone/PWA iOS, trace réseau complète, export PNG inspecté et revue de sécurité indépendante reste à faire.

Le cadrage produit reste celui d’un coffre **local et chiffré** de preuves conçu pour Haïti. Ces vérifications attestent certains contrôles du prototype; elles ne certifient ni l’absence de toute fuite ni la sécurité contre un appareil compromis.

## 15. Signature de release et vérifications — 2 décembre 2026

- La configuration Gradle de release utilise désormais quatre variables d’environnement (`NEXT_BOUKLYE_ANDROID_KEYSTORE`, `NEXT_BOUKLYE_ANDROID_KEYSTORE_PASSWORD`, `NEXT_BOUKLYE_ANDROID_KEY_ALIAS`, `NEXT_BOUKLYE_ANDROID_KEY_PASSWORD`). Les quatre valeurs sont obligatoires ensemble; sans elles la sortie est explicitement non signée, et une configuration partielle échoue.
- Validation de cette configuration avec un certificat temporaire de test : `assembleRelease` a réussi et `apksigner` a validé la signature v2. Le certificat temporaire ne constitue pas la clé de distribution du projet. La clé privée et son mot de passe ne sont pas consignés ici.
- Contrôles après modification : `npm test -- --run` (7 fichiers, 15 tests réussis), `npm run lint`, `npm run android:verify` (29 ressources embarquées synchronisées, contrôles réseau/sauvegardes réussis) et `npm audit --audit-level=high` (aucune vulnérabilité signalée) ont réussi. Une nouvelle exécution de `npm run android:debug` a terminé `BUILD SUCCESSFUL`; `apksigner` valide le schéma v2 de l’APK debug. SHA-256 de cette sortie : `6015740038C7FA50CFB0832FAFD89B2020FDEDD7FCBDBBACF5550AACA11B3EBF`.
- Contrôle via le contrôleur PC : dans l’application Android, l’en-tête mobile montre l’icône maison à la place du menu/profil; dans le site desktop, l’arbre d’accessibilité expose également un bouton « Accueil » dans le header. Le code utilise `home.webp` et le libellé accessible de navigation Accueil sur les routes thématiques. Il n’existe pas d’icône profil dans `src` à remplacer; la demande est donc déjà reflétée dans l’état actuel de l’interface. La vérification de navigation par clic sur cet en-tête n’a pas pu être conclue sur l’émulateur dans cette session.
- Les artefacts temporaires de validation de signature n’ont pas pu être supprimés : la politique d’exécution a bloqué la commande de suppression. Le fichier `android/app/build/release-signing-test.jks` est une clé temporaire, et `android/app/build/outputs/apk/release/app-release.apk` est signé avec cette clé de test. Ne les distribuez pas. La copie `android/app/build/outputs/apk/release/app-release-smoke.apk`, si elle est présente, est signée par clé debug et ne doit pas être distribuée non plus. Supprimez ces fichiers manuellement dans l’Explorateur lorsque vous êtes prêt; gardez les sorties dans `android/app/build/` hors de toute publication.
- Aucun keystore réel de production n’a été fourni, donc aucun APK installable pour distribution n’est prêt. Les tests sur Android physique, iPhone/PWA iOS, hébergement HTTPS réel avec en-têtes vérifiés, export PNG inspecté et audit indépendant restent des portes avant pilote.

Le statut reste **prototype de démonstration uniquement avec données synthétiques**. La validation de la configuration de signature ne constitue ni une certification de sécurité ni une autorisation de lancement.

## 16. Nettoyage après export Android — 2 décembre 2026

- Constat : les exports natifs étaient écrits dans `Directory.Cache`, puis passés à Android Share sans suppression explicite à la fin de l’activité de partage. Une copie choisie par une autre application peut bien sûr être conservée par cette application.
- Correction : `src/lib/fileExport.ts` essaie maintenant d’effacer le fichier d’export du cache dans un bloc `finally`, après succès, annulation ou échec du partage. La suppression est best effort; Android conserve également la politique habituelle d’effacement de son cache. Le parcours web de téléchargement est inchangé.
- Couverture : tests synthétiques vérifiant le partage en chunks et l’effacement après succès, l’annulation et une erreur du partage. `npm test -- --run` : 7 fichiers, 16 tests réussis; `npm run lint` et `npm audit --audit-level=high` réussis (zéro vulnérabilité signalée).
- Vérification de build : `npm run android:verify` réussi (29 ressources identiques au build, permissions réseau et sauvegardes système désactivées); `npm run android:debug` réussi; APK debug installé avec `adb install -r` sans désinstaller l’app. `apksigner` valide la signature v2; `aapt dump permissions` ne montre que la permission interne `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, sans `INTERNET` ni `ACCESS_NETWORK_STATE`. SHA-256 de l’APK : `8ADF03D452E4DA6A72FF9BA8C1CFD5AF92FB95ACCCA49ADAEAC5D85FBAEB9412`.
- Contrôleur PC / émulateur Android API 37 : après installation, le header mobile présente l’icône maison; la navigation vers Guide puis le retour à l’accueil via cette icône fonctionnent en créole. Aucun mot de passe, preuve ou coffre déverrouillé n’a été utilisé.
- Limite : le cycle de partage natif avec un véritable destinataire n’a pas été exécuté dans ce passage. Le test de la suppression Android est couvert par les mocks Capacitor et la compilation, pas par la sélection d’une application réceptrice sur appareil réel.

Cette amélioration réduit la durée de présence des exports dans le cache de l’application; elle ne supprime pas les copies déjà enregistrées ou conservées par l’application destinataire.

## 17. Icônes PWA et iPhone — 2 décembre 2026

- Constat : le manifeste ne proposait que l’icône SVG et `index.html` n’avait pas de lien Apple Touch Icon dédié. L’installation sur iPhone n’avait donc pas un jeu d’icônes PNG explicite.
- Correction : l’icône source SVG a été mise en cohérence avec la palette bleue/violette. `scripts/render-assets.mjs` génère `public/icons/apple-touch-icon.png` en 180×180, `icon-192.png` et `icon-512.png`; `index.html` référence l’icône Apple et les métadonnées web-app iOS; le manifeste déclare les tailles 192 et 512 plus SVG; les trois PNG sont dans la précache du service worker.
- Vérification assets : Sharp confirme les trois dimensions/formats PNG attendus. Le preview de production local `127.0.0.1:4174` renvoie 200 pour le manifeste, les trois PNG et `sw.js`; ce dernier contient les trois chemins. La route HTTP ne vérifie pas le comportement sur Safari iOS.
- Vérification projet : `npm test -- --run` (7 fichiers, 16 tests), `npm run lint`, `npm run android:verify` et `npm audit --audit-level=high` réussis; le contrôle Android constate maintenant 32 assets copiés à l’identique.
- `npm run android:debug` a terminé `BUILD SUCCESSFUL`; nouvel `adb install -r` réussi sans désinstallation. `apksigner` valide v2; `aapt dump permissions` n’affiche aucune permission réseau. SHA-256 de l’APK debug : `3730E5E6A9F57C542317998DABCE0AE3ACD94AB1091B88C70BA1F2F568A54544`.
- Contrôle PC / émulateur API 37 : ressources d’interface renouvelées après activation de la mise à jour; l’accueil mobile créole s’affiche sans erreur visible, avec l’en-tête et la barre fixe Accueil cohérents.

L’installation sur iPhone, l’icône réellement affichée sur l’écran d’accueil iOS et le parcours hors ligne restent à vérifier sur un appareil iOS. Aucune plateforme iOS native n’est produite par ce dépôt; iPhone cible la PWA.

## 18. Icône du lanceur Android — 2 décembre 2026

- Rappel du positionnement produit : BOUKLYE est un coffre local de preuves numériques, dans la catégorie des applications qui protègent des photos, adapté aux réalités haïtiennes. Sa promesse est le chiffrement local; elle doit rester formulée à partir des garanties effectivement vérifiées, sans suggérer une inviolabilité absolue.
- Constat : le lanceur Android utilisait encore l’icône Capacitor turquoise par défaut, différente de l’identité bleue et violette du site.
- Correction : `public/icons/icon.svg` devient la source de marque; `scripts/render-assets.mjs` génère les icônes PWA/Apple, les variantes Android classiques et l’icône adaptative depuis les sources vectorielles. L’arrière-plan adaptatif Android est bleu `#192BD1`.
- Contrôle avec le contrôleur PC sur émulateur Android API 37 : installation mise à jour par `adb install -r`, ouverture du tiroir d’applications, observation de la tuile BOUKLYE bleue avec le bouclier/cadenas, puis relance de l’application. L’application s’ouvre sur l’accueil créole. Aucun coffre ni secret n’a été utilisé.
- Validation : `npm run lint` réussi; `npm audit --audit-level=high` rapporte 0 vulnérabilité; `npm run android:verify` a été lancé après la correction du vérificateur des ressources. `npm run android:debug` standard a échoué au démarrage du daemon AAPT2 dans cet environnement; l’assemblage Gradle avec le binaire AAPT2 du SDK explicitement fourni a réussi (`BUILD SUCCESSFUL`). Signature APK v2 valide; seules les permissions Android internes de diffusion apparaissent, sans permission réseau. SHA-256 de l’APK contrôlé : `1C17FDFC07BF04529B804216DA63220A8B1E535FF33E36FB73CA1ABE7FA8913D`.
- Limites : l’APK est signé avec le certificat debug, donc il n’est pas distribuable. La validation visuelle ne remplace pas un téléphone Android réel; l’iPhone, l’hébergement HTTPS, la revue de sécurité indépendante et la validation des partenaires restent des étapes avant pilote.

## 19. Recontrôle du parcours sur PC — 2 décembre 2026

- Contrôle manuel par le contrôleur PC dans Edge InPrivate, aperçu de production local `http://127.0.0.1:4174`, fenêtre 932 × 1000 : navigation Accueil → Guide → Sécurité → Accueil; les titres, textes, cartes et commandes de navigation attendus étaient visibles. Le contenu Guide et Sécurité s’affiche sans erreur observée.
- Ouverture de Coffre : l’écran affiche « Créer mon coffre », les deux champs Phrase secrète / Confirmer la phrase secrète et l’avertissement de perte irrécupérable. Aucun secret n’a été saisi et aucun coffre n’a été créé dans le profil de navigation.
- À l’inspection, DevTools Edge avait encore le profil réseau « Offline » d’un test antérieur. Le contrôleur PC a choisi « Disabled: No throttling » et l’arbre d’accessibilité a confirmé la valeur; le test hors ligne antérieur a donc été refermé proprement.
- Validation locale après ce contrôle : `npm test -- --run` — 7 fichiers, 16 tests réussis; `npm run build` — TypeScript et production build réussis. `npm run lint`, `npm run android:verify` et `npm audit --audit-level=high` avaient également réussi dans ce passage; l’audit rapporte zéro vulnérabilité.
- Revue de `vite.config.ts` : le service worker met en cache les ressources publiques définies dans le shell et répond pour les navigations avec l’index local; les demandes non-GET et les origines externes sont ignorées. `public/_headers` contient CSP et plusieurs en-têtes de sécurité à appliquer par l’hébergeur. Ces constats de code ne prouvent pas que l’hébergement réel appliquera les en-têtes ni qu’aucune donnée ne fuit en toutes circonstances.
- Limite de ce contrôle : navigation et rendu seulement, sans déverrouillage/import/export dans l’UI. Les suites unitaires couvrent chiffrement, sauvegardes et intégrité avec des données synthétiques. Le profil test n’a été ni initialisé ni modifié.

Le projet demeure un coffre local de preuves chiffrées adapté au contexte haïtien, en prototype. Avant usage réel, il reste à tester sur appareils physiques, vérifier un hébergement HTTPS réel, faire une revue de sécurité indépendante et faire valider les contenus par des partenaires.

## 20. Précision sur les communications réseau — 2 décembre 2026

- La promesse produit « coffre local » concerne le contenu des preuves : aucun backend, compte, téléversement ou synchronisation n’est implémenté. Les fichiers locaux ne sont pas ajoutés au cache du service worker.
- La cible Android APK embarque le shell de l’application; le manifeste et les vérifications de source confirment l’absence de permission réseau. L’utilisateur peut néanmoins initier un partage via le système Android, qui peut transmettre une copie choisie à l’application destinataire.
- La cible iPhone est une PWA. Safari doit récupérer les ressources publiques depuis l’hôte HTTPS à l’installation initiale et aux mises à jour; le service worker permet ensuite de servir le shell mis en cache hors ligne. Il est donc inexact de dire que l’app iPhone ne fait jamais de requête.
- README clarifié pour distinguer les téléchargements des seules ressources applicatives publiques et l’absence d’envoi des preuves. L’hébergement réel et une capture réseau sur appareils restent à vérifier.

## 21. Rechargement de la PWA et navigation hors ligne — 2 décembre 2026

- Contrôle par contrôleur PC dans Edge InPrivate, aperçu de production local `http://127.0.0.1:4174`. Avant le test, l’interface était chargée et l’écran Coffre était accessible; le service worker du site était déjà installé.
- DevTools réglé explicitement sur « Offline »; rechargement complet effectué. Le shell revient sur l’Accueil, puis navigation sans réseau vers Guide et Coffre réussie. L’arbre d’accessibilité montre les titres, étapes du Guide, champs de création du coffre et action de restauration. Le panneau Network indique 0 transfert réseau après le rechargement/navigation.
- Le changement de route interne réinitialise sur Accueil au rechargement; ce comportement est cohérent avec l’application à navigation par état, et les contenus Guide/Coffre sont de nouveau accessibles en sélectionnant leur onglet.
- DevTools remis sur « Disabled: No throttling » et l’état confirmé; DevTools fermé. Edge reste sur l’Accueil. Aucun secret ni preuve n’a été créé, saisi ou transmis.
- Portée limitée : ce contrôle confirme l’accès hors ligne au shell mis en cache après un chargement préalable. Il ne vérifie pas le stockage chiffré IndexedDB, l’import réel, la persistance de preuves après redémarrage, ni le comportement Safari/iOS. Ces parcours nécessitent des validations séparées.

## 22. Réduction de la durée de vie des buffers cryptographiques — 2 décembre 2026

- Amélioration dans `src/lib/crypto.ts` : les octets temporaires de la phrase secrète et la clé brute retournée par Argon2id sont maintenant remplis de zéros dans un bloc `finally`, après dérivation/import ou en cas d’échec. La clé AES utilisée reste non extractible. Le runtime JavaScript peut conserver des copies internes; cette mesure réduit l’exposition mais ne prouve pas l’effacement mémoire physique.
- Tests et build après modification : `npm test -- --run` — 7 fichiers, 16 tests réussis, incluant création/dérivation de clé, chiffrement/déchiffrement, rejet du secret incorrect, données stockées chiffrées et sauvegarde altérée; `npm run lint` réussi; `npm run build` réussi.
- Android : `npm run android:verify` confirme 32 ressources embarquées conformes, sans permission réseau ni sauvegarde système. L’assemblage `assembleDebug` a réussi avec AAPT2 du SDK explicitement fourni (le helper standard dépend du daemon AAPT2 qui avait échoué précédemment). Installation `adb install -r` réussie sur émulateur API 37; `apksigner` valide la signature v2; `aapt dump permissions` ne montre aucune permission réseau. SHA-256 APK debug : `DE898DA2AF07B385469E52746B32704BC50EC3D1D38E24FED982375C627333FC`.
- Contrôle PC après mise à jour : l’app Android redémarre, annonce une mise à jour du shell et son action « Mete ajou » l’active; la navigation vers Guide fonctionne et son avertissement final reste visible au-dessus de la barre fixe; l’icône Accueil ramène à l’accueil créole. L’émulateur ne remplace pas un appareil Android réel.
- Le test PWA hors ligne de la section 21 a été fait avec le shell déjà en cache. Aucun mot de passe ni preuve n’a été saisi dans l’interface durant ce passage.

Cette étape améliore la protection en mémoire et confirme l’intégration Android; elle ne finalise pas la validation fonctionnelle complète du coffre. Les tests physiques Android/iOS, l’import/déverrouillage sur appareil de test, l’hébergement HTTPS et la revue indépendante restent requis avant tout usage réel.

## 23. Parcours d’intégration synthétique du coffre — 2 décembre 2026

- Positionnement confirmé : BOUKLYE est d’abord un coffre local de preuves numériques, comparable à une application de protection de photos mais adapté au contexte haïtien. Sa promesse porte sur le chiffrement des preuves stockées sur l’appareil; elle ne constitue pas une garantie absolue contre un appareil compromis, un écran déverrouillé, une copie exportée ou une faille logicielle.
- Ajout d’un test d’intégration UI dans `src/App.test.tsx` avec une phrase de test et une image PNG synthétiques : création du coffre, import et chiffrement, vérification du contenu IndexedDB, verrouillage, rejet d’une mauvaise phrase, puis réouverture et présence de la preuve dans la liste. Le test confirme également que la phrase n’est pas dans les paramètres persistés et que le nom de fichier n’est pas exposé dans les métadonnées chiffrées.
- Résultats : `npm test -- --run` — 7 fichiers et 17 tests réussis; `npm run lint` et `npm run build` réussis. Le premier essai du nouveau test a révélé une attente sur un titre absent après déverrouillage; le sélecteur a été corrigé pour vérifier le bouton de la preuve dans la liste, conformément à l’interface réelle.
- Contrôle par contrôleur PC dans Chrome sur `localhost:5178`, émulation tablette iPad Mini, 1024 × 768 : accueil visible, navigation, titre et cartes présents; la connexion ouverte n’était pas isolée et le parcours coffre n’a pas été exécuté dans ce profil.
- Limites : le test UI utilise des mocks pour les capacités d’image et ne remplace pas un essai sur appareil physique. Ce contrôle PC ne vérifie pas l’ergonomie mobile ni le stockage natif Android. Le test utilise uniquement des données synthétiques.

Le travail restant avant une version présentable comprend encore le contrôle fonctionnel du coffre sur Android et iPhone, les essais de compatibilité et de restauration sur appareils physiques, la vérification des en-têtes sur l’hébergement HTTPS réel, ainsi qu’une revue de sécurité et une validation des textes par des partenaires locaux.

## 24. Import Android, ajout de plusieurs preuves et contrôle final — 2 décembre 2026

- Le contrôle manuel avec le contrôleur PC sur émulateur Android API 37 avait révélé deux défauts : le retour du sélecteur système de fichier déclenchait le verrouillage et perdait l’image en attente; après la première preuve, l’interface ne proposait plus d’ajout.
- Correction initiale dans `src/lib/sessionLock.ts`, `src/App.tsx` et `src/App.css` : l’app est masquée dans le sélecteur d’applications pendant que le sélecteur de photo est ouvert et le minuteur d’inactivité continue durant la sélection. La correction du cas de transition Photos → DocumentsUI est consignée à la section 25. Le sélecteur d’image est désormais présent aussi dans la liste non vide du coffre.
- Parcours réel sur l’APK fraîchement reconstruit et installé : création d’un coffre de test, sélection d’une image PNG synthétique depuis Téléchargements, retour du sélecteur sans perte de session ni du fichier en attente, chiffrement, verrouillage, déverrouillage et aperçu déchiffré. Le masquage d’une partie de l’image a été vérifié dans l’aperçu; l’ouverture du partage Android a affiché la feuille système, puis elle a été annulée sans choisir de destinataire. Le cache temporaire d’export était vide après fermeture. Un second fichier synthétique a ensuite été choisi depuis la liste et chiffré; deux éléments étaient affichés dans le coffre.
- Suite de régression : `src/lib/sessionLock.test.ts` couvre le retour du sélecteur et le verrouillage repris; `src/App.test.tsx` couvre l’ajout d’une deuxième preuve et le nombre d’éléments chiffrés. `npm test -- --run` — 7 fichiers, 18 tests réussis; `npm run lint`, `npm run build`, `npm audit --audit-level=high` (0 vulnérabilité) et `npm run android:verify` réussis. La vérification Android indique 32 ressources intégrées correspondantes, aucune permission réseau, et sauvegardes OS désactivées.
- `assembleDebug` terminé avec succès; APK debug installé sur l’émulateur. La signature debug v2 est valide. SHA-256 : `20CFE776D0E90F472F36EC2063B265F61983BAC9B383E9037A4077A78B919595`. Le manifeste ne contient que la permission Android interne `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, aucune permission réseau. Après le contrôle, le coffre synthétique de l’émulateur et l’image de test dans Téléchargements ont été supprimés.
- Limites : ce test utilise l’émulateur API 37 et des données synthétiques; il ne valide pas un téléphone physique, un transfert de partage jusqu’à une application cible, ni les comportements iOS/Safari. L’APK est signé avec la clé debug et n’est pas distribuable. Une revue de sécurité indépendante, des essais sur appareils physiques et la validation locale restent nécessaires avant un usage réel.

## 25. Transition du sélecteur Android et restauration de sauvegarde — 2 décembre 2026

- Un contrôle complémentaire a révélé que l’écran Photos Android peut ouvrir une seconde activité DocumentsUI via « Browse/Parcourir ». L’app revenait brièvement au premier plan entre les deux sélecteurs; l’ancien rappel de visibilité fermait alors prématurément l’état de sélecteur et déclenchait le verrouillage au second passage en arrière-plan.
- Correction : conserver l’état « sélecteur ouvert » lors de ces transitions intermédiaires, le réinitialiser à la sélection ou à l’annulation du champ fichier, et prévoir une limite de cinq minutes pour éviter un état périmé. L’inactivité continue à être surveillée; une session restée en arrière-plan se verrouille toujours à l’expiration. Le test unitaire couvre maintenant deux passages successifs arrière-plan/retour avant la fin de sélection.
- Test réel avec le contrôleur PC, émulateur Android API 37 et image synthétique : Photos → Parcourir → Downloads → sélection du fichier; retour sur l’application avec le coffre toujours ouvert et l’image en attente. L’annulation de l’import a ramené à la liste du coffre.
- Test réel d’annulation du sélecteur sans choix de fichier : l’événement `cancel` réinitialise l’état de sélection; après retour à l’app puis passage à l’écran d’accueil Android, le coffre se verrouille bien. Ce contrôle couvre la sécurité après abandon, en plus du maintien de session pendant une transition Photos → DocumentsUI.
- Test export/restauration sur ce même APK : coffre créé dans l’interface, image synthétique chiffrée, export via la feuille de partage Android. L’archive `.nbvault` comptait 2 854 octets, contenait le manifeste et les deux fichiers chiffrés de l’enregistrement, sans le nom de la preuve en clair. Le cache `cache/shares` était vide après fermeture de la feuille. Après suppression des données de l’application, la sauvegarde a été choisie dans Downloads et restaurée avec la phrase de test; l’interface a affiché « Coffre restauré » et la preuve figurait dans la liste.
- Suite après correction : 7 fichiers de test, 18 tests réussis; lint et build réussis; `npm audit --audit-level=high` rapporte 0 vulnérabilité; `npm run android:verify` confirme 32 ressources intégrées cohérentes, sans permission réseau ni sauvegarde système. `assembleDebug` réussi; signature APK v2 vérifiée. SHA-256 de l’APK : `AECBD433AE2D95469A9003068111F4A447DE434D1F4C96CD28F11E39C9E305AB`. Le manifeste ne déclare que la permission Android interne `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. L’APK a été installée après la correction.
- Nettoyage : données de test de l’application supprimées; les fichiers identifiés comme artefacts de tests précédents et ceux de cette session ont été retirés de Downloads; le dossier Downloads de l’émulateur était vide après le contrôle. Aucun fichier réel d’utilisateur n’a été utilisé.
- Limites inchangées : appareil virtuel seulement, certificat debug, aucune application destinataire choisie dans la feuille de partage. Le test ne remplace pas une restauration sur téléphones physiques ni une validation iPhone/Safari, hébergement HTTPS, revue de sécurité indépendante ou relecture locale.

## 26. Limite globale de restauration et nouveau contrôle APK — 2 décembre 2026

- L’audit de `restoreVaultBackup` a trouvé que la restauration appliquait la limite de 20 MiB par image et de 250 MiB par archive, mais ne contrôlait pas la limite globale de 200 MiB appliquée aux ajouts normaux. Une sauvegarde valide au niveau de chaque entrée pouvait donc restaurer un coffre plus gros que prévu.
- Correction dans `src/lib/vault.ts` : après déchiffrement des métadonnées authentifiées, calculer le total avant de déchiffrer les images et avant d’ouvrir la transaction IndexedDB. Si le total dépasse 200 MiB, la restauration est refusée avec `vault_size_limit`; les données locales ne sont pas remplacées.
- Test ajouté dans `src/lib/vault.test.ts` : construit une sauvegarde avec 11 métadonnées authentifiées de 20 MiB, garde une preuve existante dans la base puis confirme que la restauration est refusée et que cette preuve demeure présente. Ce test vise le contrôle de capacité lui-même sans allouer 220 MiB de pixels de test.
- Vérifications : 7 fichiers, 19 tests passés; lint, build, `npm audit --audit-level=high` (0 vulnérabilité) et `npm run android:verify` réussis. `assembleDebug` réussi puis APK réinstallée sur l’émulateur API 37; signature v2 vérifiée, SHA-256 `539065A3C7B5CA49DA66FD692F35F9261F60C622469784C23CE664E9AAFB6DEF`. Le manifeste ne déclare aucune permission réseau; le cache d’export et Downloads étaient vides.
- Contrôle PC : l’écran d’accueil de l’APK est revenu après installation et effacement des données de test. L’essai web PWA commencé dans Edge InPrivate avait créé un coffre vide, mais l’ouverture du sélecteur de fichiers a été interrompue par le contrôleur avant import; la fenêtre InPrivate a ensuite été fermée, supprimant le profil de test. Aucun fichier synthétique n’a été importé dans ce profil.
- Limites : seul l’émulateur Android est connecté; la signature est une clé debug. La validation d’import web complète, les téléphones physiques, iPhone/Safari, l’hébergement HTTPS et l’audit indépendant restent requis.

## 27. Vérification de la build Android release — 2 décembre 2026

- Assemblage de production `assembleRelease` réussi avec R8/minification et `lintVitalRelease`. L’APK générée est volontairement non signée, car aucune clé de distribution n’est configurée. Taille : 1 478 385 octets; SHA-256 : `7DDCDBD3B109722F42E08302393BBBDD431C2436AD8429FB0DD0EE860F80A8E1`.
- Contrôles statiques : `zipalign -c -v 4` réussi; paquet `ht.nextbouklye.app`, version 1.0, min SDK 26, target SDK 37. Les permissions déclarées se limitent à `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; aucune permission réseau.
- Pour un contrôle de démarrage, une copie temporaire de l’APK non signée a été signée avec le certificat debug local (copie de test uniquement), vérifiée par apksigner et installée sur l’émulateur API 37. Le contrôleur PC a confirmé l’affichage de l’accueil puis l’ouverture de l’écran Coffre et de son formulaire « Créer mon coffre ». L’entrée de texte du contrôleur n’a pas rempli les champs de cette build; la création/déverrouillage du coffre n’est donc pas déclarée validée sur la variante minifiée.
- Nettoyage effectué : données locales de l’application effacées et dossier Downloads de l’émulateur confirmé vide. L’APK signée temporaire a été supprimée; l’APK release non signée a été conservée.
- Suite de régression relancée : 7 fichiers et 19 tests réussis. Cette vérification ne vaut pas validation sur téléphone physique. Avant distribution, il faut configurer une clé de publication protégée et vérifier l’installation/mise à jour signée sur un appareil cible; conserver la clé debug serait inadapté.

## 28. Parcours de coffre dans la PWA de production — 2 décembre 2026

- L’aperçu Vite de cette copie du dépôt a été démarré explicitement sur `http://127.0.0.1:4175/` après détection d’un service local sans rapport sur le port 4173. Le contrôleur de navigateur a confirmé le titre `NEXT_BOUKLYE — Premiers secours numériques` avant toute interaction.
- Parcours PWA avec phrase synthétique réservée au test : création du coffre réussie; état « Coffre déverrouillé » visible; verrouillage puis refus d’une phrase erronée; acceptation de la phrase correcte. Après rechargement, l’accueil est affiché et la visite du coffre demande de nouveau la phrase. Le test confirme la création, le refus et le déverrouillage au niveau de l’interface PWA buildée.
- Aucun fichier réel n’a été utilisé. Une image PNG 64 × 64 synthétique a été créée dans Temp pour l’essai d’import. Le bouton « Ajouter une preuve » n’a pas ouvert de sélecteur de fichier avec le contrôleur du navigateur; aucun import ni chiffrement de fichier n’est donc revendiqué pour cette variante PWA pendant ce contrôle. Le coffre vide a été laissé verrouillé.
- L’APK release, elle, a été ouverte sur l’émulateur et ses écrans Accueil/Coffre observés; la saisie des champs Android reste non fonctionnelle depuis le contrôleur. Le parcours complet Android minifié n’est donc pas validé par cette méthode. Des tests antérieurs documentés couvrent l’import, le chiffrement, le verrouillage, la restauration et l’intégrité sur l’APK debug et émulateur.
- Suite automatisée relancée dans cette session : 7 fichiers, 19 tests réussis. Le port 4173 occupé et les essais du contrôleur n’ont pas modifié le site local sans rapport ni aucun fichier utilisateur.

## 29. Déclenchement du verrouillage par mouvement — 2 décembre 2026

- Build debug Android reconstruite puis installée sur l’émulateur API 37. Le contrôleur PC a ouvert le coffre avec les seules données synthétiques déjà présentes, activé l’option « Verrouillage par secouement » dans les réglages d’accessibilité et vérifié que l’option passe à « Désactiver le verrouillage par secouement ».
- Le capteur d’accélération virtuel a reçu trois accélérations alternées supérieures au seuil, espacées d’environ 240 ms. L’application a affiché « Coffre verrouillé » et est revenue à l’écran demandant la phrase secrète. Le mouvement simulé valide donc le raccord capteur → détecteur → verrouillage dans cette build Android.
- La suite de tests unitaires du détecteur couvre le mouvement doux, le choc isolé, les inversions rapprochées et le délai anti-répétition. Au contrôle de cette session, `npm test -- --run` a passé 8 fichiers/24 tests; `npm run lint`, `npm run android:debug`, `npm run android:verify` et `npm audit --audit-level=high` ont réussi (0 vulnérabilité signalée). L’APK debug installée ne déclare aucune permission réseau dans son manifeste fusionné; Android désactive la sauvegarde système.
- Limites : ce test utilise le capteur virtuel, pas le mouvement d’un vrai téléphone. Le comportement des capteurs et des permissions iOS/Safari, les essais avec des personnes ayant des besoins d’accessibilité, ainsi que les revues indépendantes et le pilote restent à faire. Ce résultat ne valide pas l’application pour des preuves réelles ou une diffusion publique.

## 30. Contrôle des options de lisibilité sur Android — 2 décembre 2026

- Avec le contrôleur PC sur le même émulateur API 37, passage à « Très grande » : les textes du panneau et du formulaire grossissent; le panneau d’options reste défilable. Le déplacement de la navigation « En haut » retire le dock du bord inférieur et le rend visible juste sous l’en-tête, ce qui offre une alternative au bas d’écran.
- Le mode « Renforcer le contraste » applique des contours plus marqués aux cartes et commandes; le bouton indique « Désactiver le contraste renforcé » lorsqu’il est actif. Les réglages ont ensuite été remis à leurs valeurs de départ et le raccourci de secouement désactivé dans le coffre de test.
- Ce contrôle visuel de l’interface ne remplace pas un essai avec TalkBack, lecteur d’écran, grossissement système, commandes vocales ou utilisateurs ayant des handicaps. La très grande taille du texte rend le panneau et le formulaire plus hauts; il faut confirmer leur utilisabilité avec des personnes concernées et sur plusieurs tailles d’écran.

## 31. Tracé tactile des masques — 2 décembre 2026

- Amélioration UX : ajout du tracé direct d’un rectangle sur l’image par pointeur tactile ou souris. Les champs de pourcentage sont conservés pour la saisie au clavier et les ajustements; un tracé de moins de 1 % dans une dimension est refusé avec une consigne claire. L’aperçu du masque appliqué reste noir et opaque; l’original n’est pas modifié.
- Tests unitaires ajoutés : conversion des coordonnées du glissement en pourcentages et activation de l’export; rejet d’un tap trop court avec message. Après le changement, la suite complète est passée à 9 fichiers/26 tests et le lint a réussi. Le build web TypeScript/Vite et la build APK debug Android ont ensuite réussi.
- Contrôle PC sur l’émulateur Android API 37 : ouverture de l’image PNG bleue synthétique, glissement sur l’image et vérification visuelle du rectangle noir avec coordonnées calculées (X 7,4 %, Y 11 %, largeur 41,1 %, hauteur 59 %). « Enregistrer ou partager » a ouvert la feuille de partage Android; son aperçu montrait le PNG bleu avec le rectangle noir. La feuille a été annulée sans choisir de destinataire; le répertoire cache de partage ne contenait plus de fichier après retour.
- Limites : le masque a été contrôlé sur une image synthétique monochrome; le redimensionnement tactile, le zoom et les essais avec des personnes ayant une motricité ou une vision réduite restent à faire. La vérification du réencodage PNG est maintenant consignée à la section 33, sur Chrome Windows et l’émulateur Android API 37.

## 32. Navigation clavier et lien de saut — 2 décembre 2026

- Le contrôle manuel via le contrôleur PC dans Chrome sur `http://127.0.0.1:5173/` a montré qu’en activation du lien « Aller au contenu », le titre pouvait rester derrière la barre de navigation fixe lorsqu’elle était placée en haut.
- Correction : la cible `main` accepte maintenant le focus programmatique (`tabIndex=-1`) et reçoit un `scroll-margin-top` adapté à l’en-tête, avec un décalage plus court pour la barre fixe supérieure mobile. Un test vérifie le lien, la cible et sa possibilité de focus.
- Recontrôle clavier réel avec Chrome : après Tab puis Entrée sur le lien de saut, le titre et l’introduction restent entièrement visibles avec la barre en haut et en bas à 612 px, ainsi qu’en vue desktop maximisée; le Tab suivant place le focus sur la première action du contenu. Suite automatisée après correction : 9 fichiers, 27 tests réussis; lint et build web réussis.
- L’APK debug a été reconstruite et installée après la correction; l’écran d’accueil s’ouvre. Le vérificateur Android confirme la parité des 34 ressources et l’absence de permission réseau; l’inspection du manifeste fusionné confirme uniquement la permission interne du receiver. `npm audit --audit-level=high` n’a signalé aucune vulnérabilité.
- Limites : contrôle visuel et clavier seul; lecteur d’écran, clavier physique Android, Safari/iOS et tests avec utilisateurs restent nécessaires.

## 33. Métadonnées et pixels du PNG masqué — 2 décembre 2026

- Contrôle via le navigateur local et le contrôleur PC, sur Chrome Windows, en important le vrai `createRedactedPng` du projet. Le même contrôle a ensuite été exécuté dans la WebView de l’APK temporaire sur l’émulateur Android API 37. Dans les deux cas, le fichier d’entrée synthétique était un PNG valide auquel un chunk PNG `tEXt` contenant une chaîne privée de test avait été ajouté.
- Résultat observé dans les octets de sortie sur les deux environnements : MIME `image/png`; seuls les chunks `IHDR`, `IDAT` et `IEND` sont présents; le chunk `tEXt` et sa chaîne sont absents. Le pixel dans la zone masquée vaut `[0, 0, 0, 255]`; le pixel non masqué reste `[255, 0, 0, 255]`.
- Après ce test, le composant temporaire a été supprimé, le point d’entrée normal restauré, puis l’APK standard reconstruit, réinstallé et lancé; l’écran d’accueil normal a été vérifié dans l’émulateur. Aucun composant du test n’est resté dans `src`.
- Limites : l’image était artificielle 8 × 8 et une seule classe de métadonnée (`tEXt`) a été injectée; ce résultat ne couvre ni un téléphone Android réel, ni Safari iOS, ni les tags spécifiques à d’autres formats à l’import, ni les copies/captures d’écran ultérieures. Ces contrôles restent requis avant d’étendre la conclusion.

## 34. Cibles tactiles et navigation en créole — 2 décembre 2026

- L’audit du rendu mobile a relevé les contrôles de langue à 42 × 34 px et les libellés de navigation à 10 px en base. La feuille de style porte maintenant les boutons FR/HT à 44 × 44 px et la barre mobile à 12 px en taille normale (avec le réglage d’agrandissement conservé).
- Contrôle via le navigateur mobile du contrôleur PC à 319 × 893 px : les quatre cibles de navigation font environ 70 × 66 px; en taille « Très grande », les libellés mesurent 14–15 px et le texte des étapes du Guide 14 px. Aucun débordement horizontal n’est apparu sur l’accueil ou le Guide.
- Build Android reconstruite, installée et vérifiée dans l’émulateur API 37. Au toucher, le passage FR → Kreyòl a changé le titre, les cartes et les libellés de navigation; le retour vers FR a fonctionné. L’APK a été laissée en français. `npm test -- --run` : 9 fichiers/27 tests passés; `npm run lint`, `npm run android:debug` et `npm run android:verify` réussis.
- Limites : l’émulateur et les vues Chrome ne remplacent pas les téléphones cibles. Le paquet Android testé ne contenait ni moteur TTS ni TalkBack (seul le menu d’accessibilité système était présent); le bouton « Écouter cette page » a été actionné, mais la lecture vocale ne peut pas être certifiée dans cet environnement. TalkBack, lecteurs d’écran, commandes vocales, utilisateurs peu alphabétisés, personnes aveugles/sourdes et appareils avec zones tactiles défectueuses restent à tester avec des personnes concernées.

## 35. Verrouillage au passage en arrière-plan dans Chrome — 2 décembre 2026

- Test PC en fenêtre Chrome Incognito fraîche, sur un port local distinct (`127.0.0.1:5174`) pour isoler les données. Un coffre vide a été créé avec une phrase de test; aucune image ni preuve n’a été importée.
- Après ouverture d’un deuxième onglet, le premier a été remis au premier plan. L’interface a affiché « Coffre verrouillé automatiquement après une période d’inactivité ou lorsque l’application passe en arrière-plan » et a redemandé la phrase secrète. Le verrouillage au changement de visibilité du document est confirmé dans Chrome Windows.
- Limites : le contrôle utilise la build Vite dans Chrome Windows en largeur responsive, pas l’APK/WebView Android ni Safari iOS. Il ne mesure pas le délai de cinq minutes; les tests unitaires couvrent le minuteur et les sections 24–25 consignent des parcours du sélecteur Android. La fenêtre privée ne contenait que les onglets de ce test et a été fermée ensuite pour effacer les données de test.

## 36. Régression après contrôles UX — 2 décembre 2026

- `npm test` : 9 fichiers et 27 tests réussis; `npm run lint` réussi; `npm run android:verify` réussi. La build web TypeScript/Vite s’est terminée sans erreur. Le vérificateur confirme que les 34 ressources Android concordent avec `dist`, sans permission réseau déclarée et avec sauvegarde système désactivée.
- L’inspection du panneau d’accessibilité dans Chrome confirme la présence du réglage de taille de texte, du contraste renforcé, du déplacement de la barre de navigation, de la lecture vocale et des textes d’aide. Les préférences de l’aperçu ont été remises à « Normale », barre en bas, contraste désactivé.
- Le verrouillage par secouement n’est pas nouveau : son raccord au capteur virtuel Android API 37 et l’option accessible ont été contrôlés à la section 29; les limites capteur physique/iOS restent ouvertes. Aucun changement de code applicatif n’a été nécessaire pendant cette passe.
- Ces contrôles ne démontrent pas la qualité d’usage auprès de personnes concernées ni la compatibilité sur téléphone réel. Le test de lecture vocale précédent n’a pas pu être certifié faute de moteur TTS/TalkBack dans l’environnement; ces validations terrain restent à planifier.

## 37. Recontrôle APK debug et navigation — 2 décembre 2026

- `npm run android:debug` s’est terminé avec `BUILD SUCCESSFUL`; l’artefact `app-debug.apk` (5 382 055 octets, SHA-256 `B0E96F72E859E9A98949CC7EC5497EA1EE4490C1BB8F1CEF0D98D1DA6A36918F`) est signé debug et `apksigner` valide la signature v2. Il s’agit d’un artefact de test, pas d’un paquet de distribution.
- Avec le contrôleur PC, l’APK a été installée par mise à jour sur l’émulateur API 37. Après son écran de démarrage, l’accueil s’est affiché; Accueil → Guide, français → créole haïtien et retour au français ont été observés. L’écran a été laissé sur l’accueil français. `npm audit --audit-level=high` : zéro vulnérabilité signalée dans l’arbre actuellement installé.
- Le même contrôle a retenté la saisie dans le champ de phrase du coffre Android : le toucher PC focalise le champ, mais `typeText` n’y écrit aucun caractère. Aucun coffre n’a donc été créé et le parcours coffre sur Android n’est pas considéré revalidé par cette passe. Le contrôle antérieur de création et déverrouillage en Android minifié demeure également limité par ce problème de saisie documenté à la section 27.
- Limites de ce contrôle : émulateur API 37 seulement, aucune installation sur téléphone réel; signature debug uniquement. Gradle signale l’usage de fonctionnalités dépréciées incompatibles avec Gradle 10 à terme. L’audit npm ne remplace ni une revue de sécurité indépendante ni un audit cryptographique.

## 38. Session du coffre lors d’un changement de langue — 2 décembre 2026

- Le contrôle de l’avertissement de lecture vocale dans le Coffre a révélé une régression réelle : le changement de langue relançait la lecture des réglages IndexedDB et réinitialisait l’état visuel du coffre, alors que la clé restait en mémoire. Le correctif stabilise cet effet; changer de langue ne doit plus retirer les commandes d’accessibilité ni désynchroniser l’état de session.
- Ajout d’un avertissement contextualisé, en français et en créole haïtien, indiquant que la lecture vocale peut prononcer les noms des fichiers et recommandant un casque en présence d’autres personnes. Le bouton de lecture référence maintenant cet avertissement avec `aria-describedby`.
- Le test de régression ouvre un coffre local synthétique vide, affiche les commandes d’accessibilité, passe en créole et vérifie que l’avertissement, son association au bouton de lecture et le verrouillage par secouement restent visibles. Le test a d’abord échoué avant le correctif, puis a réussi après. Un contrôle manuel dans un profil navigateur isolé a confirmé le comportement; le coffre vide synthétique a ensuite été effacé depuis l’application.
- Vérifications après correction : `npm test` — 9 fichiers/28 tests réussis; `npm run lint`, `npm run android:verify` et `npm run android:debug` réussis. Les 34 ressources embarquées correspondent au build, aucune permission réseau n’est déclarée et la sauvegarde système reste désactivée.
- L’APK debug a été installée sur l’émulateur Android API 37; signature v2 vérifiée. Avec le contrôleur PC, l’accueil corrigé a été observé après installation, y compris le bandeau de mise à jour, le bouton d’accessibilité, les cartes et la barre fixe. Aucun parcours du coffre n’a été rejoué sur Android car la saisie de texte du contrôleur ne fonctionne pas dans les champs de l’application ni dans la recherche Android.
- Limites : l’émulateur ne valide pas un appareil physique; la lecture TTS et TalkBack ne peuvent pas être certifiés dans cet environnement dépourvu de moteur adéquat. Les essais avec personnes concernées, clavier système, téléphones à écran partiellement défectueux, appareils bas de gamme et iPhone/Safari restent ouverts. L’APK installée est signée avec la clé debug, elle n’est pas distribuable.

## 39. Lisibilité des contenus essentiels sur mobile — 3 décembre 2026

- Rectification de l’audit : les incréments de taille de texte existaient déjà plus bas dans la feuille CSS (Normal +1 px, Grande +2 px, Très grande +4 px). Le rendu navigateur et Android les a confirmés; les règles redondantes ajoutées en tête de fichier ont été retirées.
- Correction conservée : les textes d’aide et de navigation indispensables au Guide, à l’avertissement Sécurité, aux explications du Coffre et au dock mobile ont maintenant une base de 12 px, à laquelle s’ajoute le niveau d’agrandissement. Les libellés décoratifs ne sont pas tous concernés.
- Un test vérifie le passage entre les trois modes sur la classe du conteneur. Résultats avant retrait des règles CSS redondantes, qui n’étaient pas appliquées à cause de règles ultérieures plus spécifiques dans la même feuille : `npm test -- --run` — 9 fichiers et 29 tests passés; `npm run lint`, `npm run build`, `npm run android:verify` et `npm run android:debug` réussis. Le vérificateur Android confirme 34 ressources identiques au build, aucune permission réseau et sauvegardes système désactivées.
- Contrôle navigateur avec le contrôleur PC à environ 304 px : Grande et Très grande ont agrandi le texte du panneau et les contenus, le panneau est resté défilable; sur le Guide, les étapes se sont repliées sans débordement horizontal. Préférence remise à Normale ensuite.
- APK debug (5 382 055 octets) installée sur l’émulateur API 37; signature v2 valide. Après activation de la mise à jour embarquée, l’accueil est resté affiché. Le menu Android a effectivement appliqué Grande puis Très grande; le choix a été remis à Normal. L’APK est signée debug et n’est pas un livrable de distribution.
- Limites : les tailles et retours à la ligne ont été vérifiés visuellement, pas avec mesures de contraste/zoom système sur téléphone physique. Le lecteur d’écran, TalkBack, moteurs TTS, appareils dégradés et essais avec personnes concernées ne sont pas validés par cette passe.
- Rebuild après retrait des déclarations CSS redondantes : `npm test -- --run` — 9 fichiers/29 tests; `npm run lint` et `npm run android:debug` réussis. L’APK finale (5 382 055 octets, SHA-256 `657AA070E8F25CD7F4723F271EE2FE4622F12C38DED368EC8F1247B31284BA65`) a été réinstallée sur l’émulateur API 37 et la signature v2 vérifiée. Le contrôle par le contrôleur PC a réappliqué le niveau Grande après cette dernière build, puis a restauré Normal; l’accueil est resté ouvert.

## 40. Revue responsive et réinstallation Android — 3 décembre 2026

- Contrôle manuel via le navigateur intégré de Codex et le contrôleur PC, avec largeurs explicites : desktop 1440 × 900, tablette 834 × 1112, mobile 390 × 844 et petit mobile 319 px. Les pages Accueil, Guide, Coffre et Sécurité restent dans la largeur disponible. Les mesures `documentElement.scrollWidth` observées étaient 1425, 819 et 375 px respectivement (écart dû à la barre de défilement), sans débordement horizontal.
- Desktop : aside et header portent bien le dégradé bleu-violet; les quatre cartes de l’accueil tiennent dans la grille, les cartes de Sécurité restent sur deux colonnes et le formulaire du Coffre expose ses deux champs étiquetés. La capture du navigateur intégré était recadrée à l’affichage, mais les boîtes DOM mesurées restent dans le viewport.
- Tablette : accueil à deux colonnes, étapes du Guide sur une colonne et dock fixe en bas avec l’élément actif encerclé. Mobile : accueil à deux colonnes, Guide et Sécurité en une colonne; le dock bas sélectionne chaque page avec le cercle actif prévu. Les cartes qui passent sous le dock restent accessibles par défilement.
- L’aperçu avait le réglage « contraste renforcé » activé; il remplaçait les dégradés par des couleurs unies. Le réglage a été désactivé dans les préférences de l’aperçu, puis le CSS calculé et le rendu ont confirmé le retour aux dégradés normaux. « Très grande » a aussi été essayé à 319 px : le paragraphe du Guide a atteint 16 px, sans débordement; la barre déplacée en haut puis remise en bas. Préférences laissées en taille normale, contraste normal et dock en bas.
- `npm test -- --run` : 9 fichiers, 29 tests réussis; `npm run lint` réussi; `npm run android:verify` reconstruit le Web build et confirme 34 ressources identiques, sans permission réseau et sauvegardes système désactivées; `npm audit --audit-level=high` : zéro vulnérabilité connue signalée.
- `npm run android:debug` : `BUILD SUCCESSFUL`. APK debug standard `ht.nextbouklye.app`, 5 195 632 octets, SHA-256 `2964E7543B82724BC4728F6F41BF7437079DCB6CE3822BC0071479752957A1B3`; signature APK v2 vérifiée. APK réinstallée par mise à jour sur l’émulateur API 37 sans effacer les données du profil principal. Le contrôleur PC a vérifié Accueil → Guide → Sécurité → Accueil et le passage Français → Kreyòl → Français; l’accueil est resté en français. Aucun `FATAL EXCEPTION` n’a été trouvé dans les journaux sur ce lancement. Des messages de diagnostic WebView/Chromium (graine de variation absente, métriques first-paint) sont présents; ils ne correspondent pas à une exception de l’application.
- Le profil principal du coffre n’a pas été déverrouillé, modifié ni effacé. Le paquet secondaire `.test` et l’aperçu local sont des environnements de test. La création d’un coffre de test reste en attente d’une phrase synthétique saisie par l’utilisateur lui-même; aucune phrase secrète ne doit être envoyée dans le chat.
- Limites avant pilote ou diffusion : création/déverrouillage/import/export/restauration complets restent à rejouer dans ce passage après la création du coffre de test; essai sur téléphone Android physique, iPhone/Safari, lecteurs d’écran/TalkBack/TTS, personnes concernées et téléphones avec zones tactilement défaillantes non effectués ici. La clé de signature de production, l’hébergement HTTPS avec vérification des en-têtes, la revue indépendante de sécurité et la validation des conseils/traductions/partenaires restent requis. L’APK debug ne se distribue pas.

## 41. Contacts d’urgence au-dessus de la barre fixe — 3 décembre 2026

- Le rendu mobile montrait les cartes de contact sous la barre de navigation fixe. Réorganisation de la page Sécurité : bandeau, ressources d’urgence, puis explications secondaires. Les cartes d’appel PNH/ambulance sont plus compactes sur téléphone et restent lisibles avant la barre fixe.
- Comparaison réelle via le navigateur intégré du PC : téléphone 390 × 844, tablette 768 × 1024 et ordinateur 1366 × 900. Les deux cartes d’urgence et les actions d’appel sont visibles avant la barre fixe sur téléphone; les numéros 114, 116 et le secondaire PNH restent lisibles. Les vues tablette et ordinateur conservent la grille et l’aside attendus.
- Le libellé « Aide en Haïti » a reçu une couleur de premier plan contrastée sur son fond clair. Le test UI vérifie l’ordre stable bandeau → ressources d’aide → explications.
- Vérifications après modification : `npm test -- --run` — 9 fichiers, 31 tests réussis; `npm run lint` et `npm run build` réussis. `npm run android:verify` confirme 39 ressources web identiques au build, sans permission réseau ni sauvegarde Android. `npm audit --audit-level=high` ne signale aucune vulnérabilité connue. L’APK debug a été reconstruite et installée sur l’émulateur API 37.
- Contrôle source des échanges : aucune utilisation trouvée de `fetch`, `XMLHttpRequest`, `WebSocket` ou `sendBeacon` dans `src`; les destinations externes sont les liens d’appel, courriel, WhatsApp et sites d’information activés par l’utilisateur. Ce contrôle de code/manifeste ne remplace pas une capture réseau dynamique.
- Le coffre de test n’a pas été créé dans cette passe. La saisie d’une phrase de test reste à faire par l’utilisateur avant de reprendre les contrôles interactifs protégés par phrase. Aucune phrase réelle n’a été demandée dans le chat.
- Limites restantes inchangées : appareils physiques Android/iPhone, TalkBack/VoiceOver, essais avec personnes concernées et téléphones endommagés, validation des numéros/contenus avec les partenaires, hébergement HTTPS réel, backend de sauvegarde facultative, signature de diffusion et audit de sécurité indépendant.
