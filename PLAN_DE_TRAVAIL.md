# NEXT_BOUKLYE — plan de travail

## But

Construire un outil de premiers secours numériques accessible en français et en créole haïtien, utilisable hors ligne après son premier chargement, qui aide une personne à conserver localement une capture d’écran et à produire une copie expurgée. Le prototype ne collecte pas de signalements et ne remplace ni un service d’urgence ni une organisation d’accompagnement.

## État actuel — livré le 29 novembre 2026

- Application web installable (PWA), adaptée au téléphone et à l’ordinateur, avec interface française et créole haïtien.
- Guides de sécurité générale et avertissements visibles sur les limites du prototype.
- Coffre local chiffré : phrase secrète, dérivation Argon2id, chiffrement AES-GCM, stockage IndexedDB.
- Verrouillage automatique après cinq minutes sans activité et au passage de la page en arrière-plan; comportement à vérifier sur appareils cibles.
- Import JPEG/PNG avec contrôle du type, de la signature, de la taille et des dimensions.
- Copie PNG expurgée par masques noirs opaques; l’original reste intact dans le coffre.
- Export et restauration d’une sauvegarde chiffrée, avec vérification avant remplacement des données locales.
- Service worker limité aux fichiers publics de l’application; aucun envoi d’image, compte, API ou analytique distante.
- Parcours, tests automatisés et rendu mobile vérifiés. Le partenaire affiché est fictif.

## Sprint du hackathon — 30 novembre au 4 décembre 2026

Adapter l’ordre quotidien aux séances et livrables annoncés dans le programme officiel. Une personne porte le développement; les validations de sécurité, de langue et d’orientation nécessitent des personnes compétentes externes.

| Jour | Priorité | Travail et livrable |
|---|---|---|
| 30 nov. | Cadrage | Présenter la proposition déjà envoyée; confirmer le problème, le public visé et le parcours central avec les mentors. Livrable : problème et critères de réussite formulés en une phrase. |
| 1 déc. | Parcours | Faire essayer les écrans d’accueil, le guide, le coffre et la sortie; relever les incompréhensions en français et en créole. Livrable : liste priorisée des corrections UX. |
| 2 déc. | Démonstration | Parcourir l’import d’une image synthétique, le chiffrement, l’ouverture, le masquage puis l’export/restauration. Livrable : démonstration répétable, sans données réelles. |
| 3 déc. | Robustesse | Vérifier les scénarios hors ligne après chargement, erreur de phrase, image invalide, sauvegarde altérée, petites tailles d’écran et navigation clavier. Livrable : résultats et défauts connus consignés. |
| 4 déc. | Présentation | Faire la démonstration avec des images fictives, exposer les limites et les validations nécessaires, présenter les étapes post-hackathon. Livrable : prototype, courte présentation et liste des prochaines décisions. |

## Travail après le hackathon — portes de validation

Ne pas utiliser de captures réelles ni ouvrir le service au public tant que les portes ci-dessous ne sont pas franchies.

### 1. Revue du besoin et du parcours d’aide

- Confirmer avec l’équipe Fondation Avenir/HCDH le public prioritaire, le périmètre et la façon dont l’outil complète les mécanismes d’aide existants.
- Faire valider les conseils de sécurité par des personnes ayant une expérience locale en droits humains et sécurité numérique.
- Si un contact ou une orientation vers un partenaire est souhaité, obtenir son accord explicite, vérifier les modalités de réponse et publier des coordonnées validées. Aucun partenaire réel n’est encore configuré.
- Décider avec les personnes concernées si le projet doit rester un outil de conservation locale ou inclure ultérieurement un canal de signalement. Un canal réel demanderait une analyse distincte du consentement, de la sécurité, de la charge de traitement et de la conservation des données.

**Critère de sortie :** parcours d’aide et texte approuvés par les partenaires concernés; aucune fausse promesse de prise en charge.

### 2. Revue indépendante de sécurité

- Faire examiner le modèle de menace, les dépendances, Argon2id/AES-GCM, IndexedDB, la gestion de la mémoire, les sauvegardes, la restauration et le service worker.
- Tester la politique CSP et les en-têtes de sécurité sur l’hébergement retenu, la mise à jour hors ligne, la résistance aux archives malformées et la suppression des données.
- Documenter les limites restantes, le plan de correction et une décision écrite avant tout pilote.

**Critère de sortie :** revue indépendante terminée, problèmes bloquants corrigés et nouvelle compilation vérifiée. Les tests actuels ne constituent pas un audit de sécurité.

### 3. Revue linguistique, accessibilité et usage terrain

- Faire relire le créole haïtien et le français par des locuteurs/rédacteurs compétents et des personnes locales connaissant les risques liés aux violences numériques.
- Tester clavier, lecteurs d’écran, contraste, agrandissement, téléphones Android de capacités modestes et connexions lentes ou interrompues.
- Tester le parcours avec des images fictives; ne pas demander aux personnes d’apporter ou d’importer des preuves sensibles.

**Critère de sortie :** corrections prioritaires intégrées; tâches clés comprises sans assistance, sur téléphone et ordinateur.

### 4. Préparation et exécution d’un pilote limité

- Choisir un petit groupe volontaire et un protocole d’information/consentement avec les partenaires.
- Définir qui reçoit les retours, comment signaler un incident, quelles données sont collectées pour l’évaluation et quand elles sont supprimées. Par défaut, ne collecter aucune capture ni contenu de signalement.
- Déployer seulement sur un hébergement HTTPS qui applique les en-têtes de sécurité du dépôt; valider l’installation PWA, le fonctionnement hors ligne et la procédure de mise à jour.
- Commencer par un pilote avec données synthétiques. N’envisager des données réelles qu’après décision explicite des partenaires et validation du modèle de menace.

**Critère de sortie :** feu vert documenté des responsables du projet, des partenaires concernés et de la revue de sécurité; procédure de soutien et de retrait prête.

### 5. Maintenance

- À chaque version : mettre à jour les dépendances, exécuter les tests et le lint, construire l’application, revoir les changements du service worker et consigner les défauts connus.
- Revoir périodiquement les conseils, traductions, contacts partenaires et compatibilité Android/navigateurs.
- En cas d’incident de sécurité, suspendre le pilote, informer les responsables désignés et suivre le plan de réponse convenu.

## Commandes de développement

```sh
npm install
npm run dev
npm test
npm run lint
npm run build
```

Les étapes 2 à 4 dépendent de personnes, décisions et services externes qui ne sont pas encore confirmés. Le prototype est prêt à être montré au hackathon, mais n’est pas déclaré prêt pour des preuves réelles ou un déploiement public.
