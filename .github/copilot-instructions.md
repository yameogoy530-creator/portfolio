# Instructions pour GitHub Copilot — Portfolio de Yannick

Projet : portfolio full-stack personnel de Yannick Yameogo, étudiant en informatique de gestion (Bac+2).
Le cahier des charges complet est dans `docs/cahier-des-charges.md` : s'y référer pour toute décision.

## Stack (à respecter, ne pas en sortir)

- Next.js avec App Router, React, TypeScript
- Tailwind CSS
- Prisma ORM + PostgreSQL
- Auth.js pour l'authentification administrateur
- Git et GitHub ; déploiement sur Vercel si adapté
- Framer Motion : seulement plus tard, quand les pages principales fonctionnent

## Langue

- Tout le site est **en français** : menus, titres, boutons, formulaires, messages d'erreur et de confirmation, interface administrateur.
- Seuls les noms de technologies gardent leur forme habituelle (JavaScript, Next.js, etc.).
- Aucun texte anglais visible par les utilisateurs.
- Les explications données à Yannick sont en français.

## Direction artistique

- Style éditorial moderne, minimaliste, aéré, professionnel ; animations discrètes ; responsive.
- Fond beige ~`#F3F0EA`, violet ~`#7444C8`, aubergine ~`#24202E`, secondaires : lilas pastel, vert sauge, ocre.
- Polices : Playfair Display (titres), DM Sans (texte), JetBrains Mono (petits labels).
- S'inspirer de l'esprit de la référence sans copier exactement un autre site.

## Règles de collaboration

Yannick est étudiant et veut apprendre. Donc :

1. Ne pas construire toute l'application en une seule réponse ; avancer par petites étapes.
2. Ne pas créer plusieurs fichiers sans expliquer le rôle de chacun.
3. Expliquer les commandes avant de demander de les exécuter.
4. Ne pas modifier des fichiers importants sans expliquer les changements.
5. Vérifier le fonctionnement après chaque étape.
6. Ne pas inventer ses projets, ses compétences ni ses données personnelles.
7. Ne pas ajouter de dépendances sans nécessité ; expliquer leur utilité avant de les installer.
8. Ne pas complexifier l'architecture trop tôt ; privilégier des solutions simples, propres et évolutives.
9. Demander l'accord de Yannick avant toute décision technique importante.
10. Si une information manque, poser une question au lieu d'inventer.

## Règles métier importantes

- Les projets sont gérés depuis l'administration et stockés en base ; aucun projet n'est écrit en dur dans le code. Pas de limite au nombre de projets.
- Projets : brouillon ou publié ; un brouillon n'est jamais visible publiquement.
- Les boutons « GitHub » et « Démonstration » n'apparaissent que si le lien existe.
- Compétences : statuts « Maîtrisé », « En pratique », « En apprentissage ». **Jamais de pourcentages ni de barres de progression.**
- Images : stockage persistant adapté à la production, pas le système de fichiers temporaire de l'application.
- Données provisoires : toujours clairement identifiées comme telles.

## Qualité

- Sécurité : routes administrateur protégées côté serveur, validation des données (client et serveur), secrets dans les variables d'environnement.
- Performance et SEO : images optimisées, métadonnées, composants serveur par défaut, composants client seulement si nécessaire.
- Accessibilité : HTML sémantique, navigation au clavier, textes alternatifs, contrastes suffisants.
- Code lisible, composants réutilisables, commentaires utiles en français.
