# Contribution de Maël (@mael-bourdin)

## Ce que j'ai fait

- **Environnement reproductible** : Résa démarre en 3 commandes avec Docker Compose (#4), `.env` retiré du dépôt et remplacé par `.env.example` (#3), Node 26 imposé (#2), configuration de l'éditeur partagée (#5), README réécrit (#1).
- **Git et collaboration** : commits conventionnels imposés par commitlint (#7, PR #21), `main` et `develop` protégées avec relecture obligatoire par l'autre membre (#6, PR #22), release-please et releases uniquement depuis `develop` (PR #23).
- **Sécurité** : dépendances vulnérables mises à jour et hook `pre-push` avec `npm audit` (#10, PR #25), faille XSS des titres corrigée (#12, PR #26).
- **Métier et interface** : bug de chevauchement corrigé avec des tests Jest (#14, PR #24), interface accessible, score Lighthouse de 40 à 100 (#16, PR #27).
- **Agilité** : Definition of Ready, Definition of Done et modèle de PR (#18, PR #28).
- **Revue** : relecture des PR #29 à #36 de Simon.

## Ce que j'ai appris

- Un test qui échoue avant la correction prouve que le bug est bien compris. Celui du chevauchement (#14) a montré que l'ancienne règle ratait un créneau qui en englobe un autre.
- Une règle de protection qui annule l'approbation après un nouveau push oblige à refaire la revue. C'est contraignant, mais on ne fusionne jamais du code non relu.
- Deux PR qui modifient `package-lock.json` entrent en conflit. Le plus sûr est de repartir du lockfile de `develop` et de relancer `npm install`.
- Afficher une donnée utilisateur avec `textContent` plutôt que `innerHTML` suffit à bloquer une XSS stockée.

## Liens

| Ticket  | Pull request                       |
| ------- | ---------------------------------- |
| #1 à #5 | commits directs sur `main` (Lab 1) |
| #6      | #22                                |
| #7      | #21                                |
| #10     | #25                                |
| #12     | #26                                |
| #14     | #24                                |
| #16     | #27                                |
| #18     | #28                                |
| #19     | #23 (préparation de la release)    |
