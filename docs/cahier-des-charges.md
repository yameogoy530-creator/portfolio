# Cahier des charges — Portfolio full-stack de Yannick

*Version 2.0 · 4 décembre 2026 · Auteur : Yameogo Yannick · Développement assisté par GitHub Copilot dans Visual Studio Code*

## 1. Présentation du projet

Yannick Yameogo est étudiant en informatique de gestion (Bac+2) au Burkina Faso. Il souhaite développer son portfolio personnel et professionnel pour présenter :

- ses projets informatiques et numériques ;
- ses compétences techniques ;
- son parcours et sa formation ;
- ses expériences et ses réalisations ;
- éventuellement des articles ou contenus pédagogiques.

| Objectif | Description |
|---|---|
| Présenter | Montrer son travail à des recruteurs, enseignants, responsables de stage et clients potentiels |
| Apprendre | Maîtriser progressivement le développement full-stack en construisant un vrai projet |
| Faire évoluer | Disposer d'une application web complète, évolutive et administrable, pas d'une simple page statique |

## 2. Décisions techniques

**Décision prise : repartir de zéro dans Visual Studio Code avec Next.js.** La maquette générée avec Bolt.new peut servir de référence pour le design, mais ne constitue pas la base technique.

| Technologie | Rôle dans le projet |
|---|---|
| Next.js (App Router) | Framework full-stack : pages, routes, composants serveur, API |
| React | Construction de l'interface en composants réutilisables |
| TypeScript | JavaScript typé pour détecter les erreurs plus tôt |
| Tailwind CSS | Mise en forme par classes utilitaires, fidèle à la direction artistique |
| Prisma ORM | Modèles de données et migrations |
| PostgreSQL | Base de données cible |
| Auth.js | Authentification de l'administrateur |
| Git et GitHub | Versionnage et sauvegarde du code |
| Vercel | Déploiement, si adapté |
| Framer Motion | Animations, ajoutées quand les pages principales fonctionnent |

Règle : ne pas installer toutes les dépendances d'un coup. Chaque installation est expliquée avant d'être faite.

## 3. Identité visuelle et direction artistique

Design éditorial moderne, élégant, minimaliste et professionnel : aéré, avec une bonne hiérarchie visuelle, des espaces généreux, des cartes soignées et des animations discrètes. L'identité reste personnelle : on s'inspire de l'esprit de la référence sans copier exactement un autre site.

| Élément | Spécification |
|---|---|
| Fond | Beige clair, environ `#F3F0EA` |
| Violet principal | Environ `#7444C8` |
| Aubergine foncé | Environ `#24202E` |
| Couleurs secondaires | Lilas pastel, vert sauge, ocre |
| Titres | Playfair Display (ou serif élégante similaire) |
| Textes courants | DM Sans |
| Petits labels techniques | JetBrains Mono |
| Responsive | Ordinateur, tablette et téléphone |

## 4. Langue du site

**Le site est entièrement en français** : menus, titres, descriptions, boutons, formulaires, messages d'erreur et de confirmation, interface administrateur, tableaux de bord, pages de projets.

Seuls les noms officiels des technologies restent dans leur forme habituelle (JavaScript, HTML, CSS, Next.js, TypeScript, etc.). Aucun texte anglais dans l'interface destinée aux utilisateurs.

## 5. Structure du site public

| Section | Contenu |
|---|---|
| Accueil | Nom « Yannick », navigation, présentation, phrase d'accroche (« Des idées claires, des projets utiles. »), photo de profil, bouton vers les projets, bouton de contact |
| Mon approche | Manière de réfléchir, d'apprendre et de construire des solutions numériques |
| Mes projets | Cartes élégantes, page dédiée à tous les projets, page de détails pour chaque projet |
| À propos | Profil, personnalité, centres d'intérêt, motivation |
| Mon parcours | Formation, évolution, étapes importantes |
| Mes compétences | Compétences classées par catégories |
| Articles et partages | Rubrique éventuelle (notes, contenus pédagogiques), développée dans une phase ultérieure |
| Contact | Formulaire (nom, adresse e-mail, message) et liens vers les réseaux et plateformes professionnelles |
| Pied de page | Nom, année, liens utiles, informations nécessaires |

## 6. Gestion dynamique des projets

Fonctionnalité la plus importante. Yannick possède de nombreux projets et veut en ajouter autant que nécessaire sans jamais modifier le code. Chaque projet est enregistré dans PostgreSQL et géré depuis l'interface administrateur. **Aucune limite artificielle** au nombre de projets.

### 6.1 Informations d'un projet

- Titre et slug
- Description courte et description détaillée
- Catégorie
- Technologies utilisées
- Image principale et plusieurs captures d'écran
- Lien GitHub
- Lien vers la démonstration ou le site en ligne
- Date de réalisation
- Statut de publication (brouillon ou publié)
- Ordre d'affichage

### 6.2 Actions de l'administrateur

- Ajouter, modifier et supprimer un projet
- Enregistrer un brouillon
- Publier ou dépublier
- Ajouter plusieurs images
- Renseigner les technologies, le lien GitHub et le lien de démonstration
- Organiser l'ordre des projets

Les projets publiés apparaissent automatiquement sur le site public. Les brouillons ne sont jamais visibles par les visiteurs.

### 6.3 Affichage public

- Carte de projet : image, titre, description courte, technologies, accès aux détails
- Page de détails : informations complètes et liens disponibles
- Les boutons « GitHub » et « Démonstration » n'apparaissent que si le lien existe
- Filtres par catégorie et par technologie
- Pagination ou chargement progressif si nécessaire

## 7. Gestion dynamique des compétences

Yannick gère lui-même les compétences affichées. **Aucune compétence ne doit être inventée.**

| Champ | Précision |
|---|---|
| Nom | Libre |
| Catégorie | Pour le classement |
| Statut | Maîtrisé, En pratique ou En apprentissage |
| Ordre d'affichage | Réorganisable |

- Ajout, modification, suppression et réorganisation depuis l'administration.
- **Pas de pourcentages de maîtrise ni de barres de progression trompeuses.**
- Next.js sera ajouté avec le statut « En apprentissage » au début de l'apprentissage.
- La liste définitive sera communiquée ultérieurement par Yannick.

## 8. Interface administrateur

Espace protégé par authentification, accessible uniquement à l'administrateur autorisé, simple, intuitive et entièrement en français.

| Rubrique | Rôle |
|---|---|
| Tableau de bord | Statistiques : nombre total de projets, projets publiés, brouillons, compétences, messages reçus |
| Gestion des projets | Voir la section 6 |
| Gestion des compétences | Voir la section 7 |
| Gestion des articles | Créer, modifier, publier |
| Messages reçus | Consulter, marquer comme lu, supprimer |
| Gestion du profil | Informations personnelles, photo, liens |
| Paramètres du site | Réglages généraux |

## 9. Base de données et architecture

Prisma gère les modèles et les migrations ; PostgreSQL est la base cible. La base est conçue pour accompagner l'évolution du portfolio.

| Entité | Contenu |
|---|---|
| Users | Comptes administrateurs |
| Projects | Projets |
| ProjectImages | Images des projets |
| Technologies | Technologies utilisées |
| ProjectTechnologies | Association entre projets et technologies |
| Skills | Compétences |
| Categories | Catégories |
| Articles | Articles éventuels |
| Messages | Messages reçus |
| Profile | Informations personnelles |
| SocialLinks | Liens vers les réseaux et plateformes |

**Images :** elles doivent être stockées dans une solution de stockage persistante adaptée à la production, et non dans le système de fichiers temporaire de l'application. Le choix du service sera validé avec Yannick avant la phase d'administration.

## 10. Formulaire de contact

Le formulaire est réellement fonctionnel : les messages sont enregistrés dans la base de données, et l'administrateur peut les consulter, les marquer comme lus et les supprimer.

- Validation côté client et côté serveur
- Confirmation après envoi
- Gestion des erreurs
- Protection anti-spam et limitation des envois

## 11. Exigences de qualité

| Domaine | Exigences |
|---|---|
| Performance | Images optimisées, chargement rapide, bon usage des composants serveur et client, objectif Lighthouse supérieur à 90 lorsque possible |
| Sécurité | Authentification réelle, routes administrateur protégées côté serveur, validation des données, mots de passe et secrets protégés, variables d'environnement, vérification des autorisations |
| SEO | Métadonnées adaptées, titres et descriptions, Open Graph, sitemap, URLs propres |
| Accessibilité | Navigation au clavier, contrastes suffisants, textes alternatifs, HTML sémantique |
| Maintenabilité | Composants réutilisables, architecture claire, code compréhensible, README d'installation et d'utilisation |

## 12. Méthode de développement avec GitHub Copilot

Yannick est étudiant et apprend en développant. Il utilise **GitHub Copilot dans Visual Studio Code** comme assistant de développement. Il veut comprendre : le rôle des fichiers, le fonctionnement des composants, les choix techniques, la base de données, les routes et les pages, l'authentification et le déploiement.

### Règles de collaboration avec l'assistant IA

1. Ne pas construire toute l'application en une seule réponse.
2. Ne pas créer plusieurs fichiers sans expliquer leur rôle.
3. Expliquer les commandes avant de demander de les exécuter.
4. Ne pas modifier des fichiers importants sans expliquer les changements.
5. Vérifier le fonctionnement après chaque étape.
6. Ne pas inventer les projets ni les compétences.
7. Ne pas introduire inutilement des dépendances.
8. Ne pas complexifier l'architecture trop tôt.
9. Privilégier des solutions simples, propres et évolutives.
10. Demander l'accord de Yannick avant une décision technique importante.

Si une information manque, l'assistant pose une question au lieu d'inventer une réponse.

## 13. Phases de développement

| Phase | Contenu | Résultat attendu |
|---|---|---|
| 1. Préparation | Vérifier les prérequis, installer ou vérifier Node.js, créer le projet Next.js, configurer TypeScript et Tailwind CSS, organiser les dossiers, initialiser Git | Projet propre qui démarre en local |
| 2. Identité visuelle | Couleurs et polices, composants communs, en-tête, pied de page, page d'accueil, sections publiques progressives | Accueil fidèle à la direction artistique |
| 3. Pages publiques | Projets, détails d'un projet, à propos, compétences, parcours, contact | Site public complet avec contenu provisoire clairement identifié |
| 4. Base de données | Configurer PostgreSQL, installer et configurer Prisma, créer les modèles, effectuer les migrations | Base opérationnelle |
| 5. Administration | Authentification, tableau de bord, gestion des projets, des compétences, des images et des messages | Contenus gérés sans toucher au code |
| 6. Compléments | Articles, animations (Framer Motion), optimisations, SEO, accessibilité | Site abouti |
| 7. Tests et déploiement | Tester toutes les fonctionnalités, vérifier les tailles d'écran, corriger les erreurs, préparer le dépôt GitHub, déployer | Site en ligne |

## 14. Première mission

Nous repartons de zéro. On commence uniquement par créer un nouveau projet Next.js dans Visual Studio Code, en expliquant chaque choix de configuration, pour obtenir une base de projet propre.

**Hors périmètre pour cette première mission :**

- développer toutes les pages ;
- configurer PostgreSQL ;
- développer l'administration ;
- créer de fausses données personnelles ;
- construire toute l'application d'un seul coup.

## 15. Informations à fournir par Yannick

Rien ne sera inventé. Ces éléments seront ajoutés au fur et à mesure :

- [ ] Liste définitive des compétences et de leur statut
- [ ] Liste de ses projets avec descriptions, captures et liens
- [ ] Textes de présentation, de parcours et de motivation
- [ ] Liens vers ses réseaux et plateformes professionnelles
- [ ] Photo de profil
- [ ] Choix validés pour le stockage des images et l'hébergement de la base

## 16. Critères de validation

- [ ] Le site est entièrement en français, interface administrateur comprise
- [ ] Le design respecte la direction artistique (couleurs, polices, espacements) sans copier un autre site
- [ ] L'affichage est correct sur ordinateur, tablette et téléphone
- [ ] Un projet ajouté depuis l'administration apparaît sur le site public une fois publié
- [ ] Un brouillon n'est jamais visible publiquement
- [ ] Les boutons GitHub et Démonstration n'apparaissent que si le lien existe
- [ ] Les compétences utilisent des statuts, sans pourcentages
- [ ] L'espace administrateur est inaccessible sans connexion, y compris côté serveur
- [ ] Le formulaire de contact enregistre les messages et affiche une confirmation
- [ ] Les images sont conservées dans un stockage persistant
- [ ] Le score Lighthouse dépasse 90 lorsque possible
- [ ] Le dépôt GitHub contient un README clair et le site est déployé
