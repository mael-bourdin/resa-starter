# Contribution de Simon (@Simon-grd)

## Ce que j'ai fait

- **Sécurité applicative** : correction de l'injection SQL de la recherche (#11, PR #32) avec une requête paramétrée et une démonstration de la faille ; durcissement HTTP avec helmet/CSP, CORS limité et erreurs 500 sans pile d'appels (#13, PR #33).
- **Robustesse** : validation de `POST /api/bookings`, avec des 400 explicites au lieu de 500 (#15, PR #30).
- **Interface** : rendu utilisable sur mobile (#17, PR #31).
- **Outillage** : ESLint, Prettier et lint-staged (#8, branche `chore/8-lint-format`) ; mise à jour de `cross-spawn` pour débloquer le hook `pre-push` (PR #29).
- **Revue** : relecture des PR #21 à #28 de Maël, dont les 7 passages de revue sur le chevauchement de créneaux (#24).

## Ce que j'ai appris

- Une requête paramétrée ne suffit pas toujours : les jokers `LIKE` saisis par l'utilisateur doivent aussi être échappés.
- Le hook `pre-push` (`npm audit`) peut bloquer toute l'équipe à cause d'une dépendance transitive. Il vaut mieux corriger cela dans une PR séparée.
- Écrire d'abord la démonstration de la faille rend la PR plus facile à relire.

## Liens

| Ticket | Pull request |
| --- | --- |
| #8 | branche `chore/8-lint-format` (PR à ouvrir) |
| #11 | #32 |
| #13 | #33 |
| #15 | #30 |
| #17 | #31 |
| — | #29 |
