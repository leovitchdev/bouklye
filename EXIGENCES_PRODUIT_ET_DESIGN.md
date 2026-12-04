# NEXT_BOUKLYE — exigences produit, accessibilité et design

> Ce document est la référence produit à lire avec le [dossier du projet](DOSSIER_PROJET_ET_FEUILLE_DE_ROUTE_PRODUCTION.md). Il complète la présentation et les décisions déjà prises. En cas de conflit, ne pas transformer une hypothèse ou une maquette en fonctionnalité annoncée sans validation de l’équipe.

## 1. Promesse du produit

NEXT_BOUKLYE aide les personnes en Haïti à garder le contrôle de preuves numériques et à trouver rapidement une aide adaptée. L’application doit rendre le parcours évident, discret et utilisable avec une connexion faible ou absente.

Le produit n’est pas un service d’urgence, un cabinet juridique, un organisme d’enquête ni une plateforme de signalement. Les contacts dirigent vers des services externes; leur présence ne garantit pas leur disponibilité ni une prise en charge.

## 2. Règles impératives

1. **Compréhension immédiate :** en trois secondes, une personne doit pouvoir identifier l’action principale d’un écran. Employer des verbes courants, une action par bouton, des étapes courtes et une hiérarchie visuelle nette. Trois secondes est un objectif de conception à valider avec des personnes, pas une promesse mesurée.
2. **Design professionnel et cohérent :** conserver les couleurs, la typographie, les espacements, le header et la navigation approuvés. Chaque nouvelle page doit être vérifiée sur mobile, tablette et desktop avant d’être déclarée terminée.
3. **Iconographie soignée :** pas d’emoji ni d’illustration générique à l’apparence artificielle pour les actions importantes. Créer des pictogrammes cohérents, lisibles à petite taille, livrés en WebP avec leur source vectorielle dans `design-src`. Ne pas réutiliser une illustration décorative comme icône fonctionnelle.
4. **Peu de texte à l’écran :** retirer les répétitions et les longs paragraphes des parcours d’action. Garder les explications détaillées dans une aide dépliable. Associer les pictogrammes à des mots courts et explicites; ne jamais rendre une action importante compréhensible uniquement par une icône.
5. **Accessibilité dès la conception :** les gestes, le mouvement, la parole ou une couleur ne doivent jamais être l’unique moyen de comprendre ou d’effectuer une action. Les fonctions essentielles doivent aussi être accessibles au toucher, au clavier et aux technologies d’assistance prises en charge.
6. **Confidentialité compréhensible :** distinguer visuellement ce qui reste sur l’appareil, ce qui peut être sauvegardé ailleurs et ce qui ouvre une application ou un site externe. Aucun téléversement de preuve ne se déclenche en arrière-plan.
7. **Aucune donnée fictive présentée comme réelle :** ne pas inventer de numéros, contacts, disponibilités, comptes ou statistiques. Si une valeur n’existe pas, l’afficher vide ou à zéro selon le contexte.

## 3. Public et besoins d’accessibilité

Le produit doit être conçu et testé avec des personnes qui peuvent :

- être aveugles ou malvoyantes : libellés annoncés par lecteur d’écran, ordre de lecture logique, zoom, texte redimensionnable, contraste suffisant, focus visible et icônes décoratives ignorées par le lecteur;
- être sourdes ou malentendantes : confirmations, alertes et erreurs toujours visibles à l’écran, jamais audio seulement;
- lire difficilement ou ne pas lire : pictogrammes non ambigus, actions courtes, lecture audio disponible quand le téléphone la prend en charge, et possibilité de demander de l’aide sans parcourir de longs textes;
- avoir une mobilité ou une motricité limitée : cibles tactiles confortables, navigation clavier, actions simples, aucun geste complexe obligatoire;
- utiliser un écran tactile partiellement défectueux : permettre de déplacer le raccourci d’accessibilité et la barre de navigation vers une zone fonctionnelle, avec commandes clavier ou alternatives lorsque possible;
- avoir un téléphone ancien, lent, petit ou une connexion instable : interface légère, fonctionnement hors ligne après installation, images WebP optimisées, aucun service distant requis pour le parcours local.

Le raccourci rond d’accessibilité du header doit pouvoir être déplacé par glissement, rester ouvrable sans glisser et mémoriser sa position localement. Une commande non gestuelle doit permettre de le déplacer au clavier. La barre de navigation doit garder son option de déplacement en haut ou en bas. Ces fonctions doivent être testées avec de vraies zones tactiles défectueuses; elles ne garantissent pas à elles seules l’usage avec tout écran cassé.

## 4. Règles de design pour toute évolution

- Partir du système visuel approuvé : dégradé bleu-violet, surfaces claires, Poppins et navigation cohérente.
- Garder une seule illustration héro par page; elle doit soutenir le contenu et ne pas concurrencer les commandes.
- Utiliser les mêmes conventions d’icônes et d’états sur toutes les pages. Les icônes WebP sont exportées depuis des sources dans `design-src/icons` avec `npm run assets:build`.
- Définir pour tout nouveau bouton son libellé, son résultat, son état inactif, son état de chargement et son retour de confirmation.
- Vérifier qu’un écran reste clair avec texte agrandi, contraste renforcé, petite largeur, orientation différente et barre placée en haut.
- Ne pas ajouter une carte, un badge ou un paragraphe s’il répète une information déjà visible.

## 5. Page Sécurité — priorité de refonte

L’écran Sécurité doit permettre de trouver une action utile sans lire une page entière. Organiser les ressources par besoin, avec une action principale explicite :

1. **Danger maintenant :** appels directs vers les services d’urgence vérifiés.
2. **Parler à une personne :** associations ou services d’accompagnement, en précisant les limites de disponibilité connues.
3. **Droits et démarches :** liens de plainte, d’orientation ou d’information, séparés des appels d’urgence.
4. **Droits du travail :** contact institutionnel du MAST, informations de l’Inspection du travail et texte juridique de référence, sans présenter un standard administratif comme une ligne d’urgence ou de plainte confirmée.
5. **Aide numérique :** chatbot fourni par l’équipe (`https://wa.me/50947331212?text=Bonjour`), avec mention courte que WhatsApp est externe et que le message prérempli n’est pas envoyé automatiquement.

Chaque carte utile doit afficher le nom, le numéro ou l’action en premier, puis un bouton direct « Appeler » ou « Ouvrir ». Garder les sources, dates de vérification et précisions de disponibilité dans une section courte et dépliable. Ne pas juxtaposer plusieurs paragraphes d’avertissement avant les appels.

### Références de travail pour les droits du travail

Ces références servent à préparer l’annuaire; elles ne sont pas une certification des contacts ni un avis juridique :

- [Annuaire public MAST (servicespublics.gouv.ht)](https://www.servicespublics.gouv.ht/site/rsmo/MAST) : donne le rôle du ministère et un contact institutionnel indiqué au `+509 2940-0928`. Ce n’est pas identifié comme une ligne dédiée aux plaintes du travail; disponibilité et destination à confirmer directement avec le MAST.
- [Service public de l’emploi — contact du MAST](https://servicepublicdelemploi.ht/contact) : publie `+509 2915-7272`, `+509 5538-0707` et `mastspe@gmail.com` pour la Direction de la Main-d’Œuvre / service de l’emploi. Ne pas étiqueter ces coordonnées comme hotline de plainte.
- [Code du travail haïtien — base NATLEX de l’OIT](https://natlex.ilo.org/dyn/natlex2/natlex2/files/download/135/HTI-135.pdf) : référence documentaire sur l’Inspection du travail; le texte repéré est ancien et doit être vérifié par une personne compétente avant tout conseil juridique.
- L’[OIT — page Haïti](https://www.ilo.org/fr/regions-et-pays/ameriques/haiti) présente un bureau et des coordonnées institutionnelles; ce n’est pas un service de plainte individuelle.

Avant d’ajouter un contact réel dans l’interface, noter sa source officielle, sa date de vérification, sa couverture, ses horaires ou frais connus, sa langue, son usage (urgence, orientation, plainte) et l’accord requis de l’organisation.

## 6. Sauvegarde distante — option explicite, pas encore implémentée

L’équipe a décidé d’étudier une sauvegarde serveur facultative pour éviter la perte des fichiers quand une personne perd son téléphone. Cette orientation ne remplace pas le stockage local et ne signifie pas que le serveur existe déjà.

### Exigences de confidentialité

- Le stockage local reste disponible et constitue le choix par défaut.
- La personne choisit explicitement si elle veut envoyer une sauvegarde, pour chaque action ou sauvegarde; aucune synchronisation automatique, en arrière-plan ou activée par défaut.
- Avant confirmation, expliquer simplement ce qui sera envoyé, vers quel service, quelle taille approximative, et que la preuve quitte l’appareil.
- Chiffrer sur l’appareil avant le transfert. Le serveur ne reçoit que des données chiffrées et ne possède jamais la phrase secrète ou la clé de déchiffrement.
- Limiter les métadonnées, utiliser TLS, authentifier l’accès, journaliser le minimum, protéger les clés du serveur, définir quotas, rétention, suppression et gestion d’incident.
- Permettre de consulter, télécharger, supprimer et révoquer une sauvegarde distante; continuer à ouvrir le coffre local sans serveur.
- Présenter séparément les états « Sur cet appareil » et « Sauvegarde distante », avec date du dernier envoi et erreurs compréhensibles.
- Les liens vers WhatsApp, les organismes et les services web sont des sorties vers des tiers : l’application doit signaler le changement de destination avant de partager des informations sensibles.

### Décisions et validations obligatoires avant développement backend

Choisir avec l’équipe : fournisseur et pays d’hébergement, modèle de compte ou d’identité, coût et quotas, procédure de restauration sur un nouveau téléphone, rétention, suppression, protection contre l’accès forcé, métadonnées visibles au fournisseur, protocole/API, stratégie de disponibilité et exigences légales. La restauration d’une sauvegarde chiffrée exige toujours un secret de déchiffrement. Si la personne perd le téléphone **et** oublie sa phrase secrète, une copie chiffrée seule ne peut pas être récupérée; toute option de récupération doit être conçue et expliquée explicitement sans donner au serveur la clé.

**État actuel du dépôt :** coffre local; aucun compte, API, upload ou backend. Ne pas modifier la promesse technique de confidentialité dans le site ou le README tant que l’architecture et ses tests ne sont pas réalisés.

## 7. Annuaire de ressources — règle de qualité

Prévoir les catégories utiles aux réalités haïtiennes : urgences, violences faites aux femmes, défense des droits, protection de l’enfance, police, ambulance, santé/écoute, droits du travail, droits humains, signalement et aide numérique. Chaque entrée doit être vérifiée avec une source fiable avant publication. Si aucun contact fiable n’est disponible, fournir un lien d’information vérifié ou omettre l’entrée plutôt que d’inventer un numéro.

## 8. Critères de validation d’une fonctionnalité

Une évolution n’est « prête » que lorsque :

- sa fonction est compréhensible en quelques secondes, sans doublon;
- le design est cohérent sur mobile, tablette et desktop et les états chargement/erreur/vide sont visibles;
- son icône est professionnelle, cohérente, générée en WebP depuis une source maintenue et ne remplace pas un libellé accessible;
- les interactions fonctionnent au toucher, au clavier et avec les technologies d’assistance prévues;
- les données restent locales sauf décision explicite et consentement clair;
- les contacts externes sont sourcés, datés et libellés selon leur usage réel;
- des tests automatisés et un essai visuel/appareil approprié couvrent le comportement; les limites restantes sont écrites clairement.

## 9. Priorités de travail immédiates

1. Refaire l’icône et le déplacement du raccourci d’accessibilité.
2. Épurer et réorganiser la page Sécurité en gardant les contacts et leurs limites compréhensibles.
3. Ajouter la ressource MAST / droits du travail avec le bon niveau de prudence et vérifier les libellés créole/français.
4. Valider l’écran coffre et les principales actions avec le contrôleur PC et l’émulateur; effectuer des essais avec personnes concernées avant tout pilote.
5. Concevoir le backend facultatif après validation de l’architecture, du budget, de l’hébergement et du modèle de récupération.

Une version de démonstration avant le délai peut présenter le parcours local et l’option distante comme une décision de conception. Elle ne doit pas être appelée « prête pour la production » tant que la sécurité, le backend, les contacts, les appareils physiques et l’accessibilité ne sont pas validés.
