# Le Pupitre

Entraînement solo au jeu télé de culture générale : une émission en trois manches, avec élimination.

- `js/app.js` : déroulé de l'émission, correction des réponses, écrans.
- `js/donnees.js` : questions, associations d'idées, progression et synchronisation.
- `js/serveur.js` : session commune de l'écosystème Éclats (même code que Wikideck).
- `sql/01_pupitre.sql` : tables `pupitre_etat` et `pupitre_chaines` (déjà en place).

Les questions sont lues dans `wikideck_questions`. Aucune question ni réponse n'est dans ce dépôt.

Associations à écrire : les questions présentes dans `pupitre_etat.etat.rates` et absentes de `pupitre_chaines`.
À chaque mise à jour, changer le nom du cache dans `sw.js`.
