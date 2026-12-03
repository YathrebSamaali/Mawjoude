
# Mawjoud — Marketplace Multi-Vendeurs & Recommandation IA Hybride

[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.3-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=111827)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis Stack](https://img.shields.io/badge/Redis_Stack-7.2-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/docs/about/about-stack/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python_IA-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

[Présentation](#-présentation) •
[Interfaces](#-aperçu-visuel--interfaces-de-lapplication) •
[Fonctionnalités & Workflow COD](#-fonctionnalités-clés--workflow-métier) •
[Moteur IA & Évaluation](#-moteur-ia-hybride--évaluation-expérimentale) •
[Architecture](#-architecture-du-système) •
[Stack Technique](#-stack-technique) •
[Démarrage Rapide](#-démarrage-rapide) •
[Endpoints API](#-endpoints-api-rest)

---

## 🎯 Présentation

Mawjoud est une plateforme e-commerce multi-vendeurs développée dans le cadre de mon PFE de Mastère chez Zeus Labs (2025–2026), selon la méthodologie Agile Scrum.
Elle propose une marketplace complète avec des espaces dédiés aux clients, vendeurs et administrateurs, ainsi qu'un moteur de recherche sémantique et de recommandation hybride basé sur l'IA, atteignant 70 % de Precision@10.

---

## 🖼️ Aperçu Visuel & Interfaces de l'Application


### 1. 🛍️ Vitrine Publique & Accueil 
Barre de navigation unifiée à deux niveaux avec le logo **Mawjoud** à gauche et le profil client à droite, bannière d'accueil bleue unifiée, accès par catégories harmonisé et sélection en vedette en Dinars Tunisiens (**DT**).

![Interface Vitrine Publique Mawjoud](frontend/src/assets/images/ui_vitrine_v4_1796333432185.jpg)

### 2. 🔐 Inscription & Authentification 
Écran scindé intégrant la barre de navigation unifiée **Mawjoud**, panneau de présentation du paiement à la livraison et formulaire d'inscription client avec validation des champs.

![Interface Inscription et Authentification Mawjoud](frontend/src/assets/images/ui_auth_inscription_v2_1796330096365.jpg)

### 3. 🔍 Catalogue & Recherche Sémantique
Compréhension du langage naturel (ex. *« je veux sac »*) grâce aux embeddings multilingues et filtres multi-critères en temps réel (catégorie, fourchette de prix en **DT**, note, disponibilité, promotion).

![Interface Recherche Sémantique Mawjoud](frontend/src/assets/images/ui_recherche_semantique_v2_1796329708643.jpg)

### 4. 🧩 Produits Similaires 
Carrousel de **Produits similaires** affiché sur les fiches catalogue avec présentation épurée, tarification en **DT** et ajout direct au panier ou aux favoris.

![Interface Produits Similaires Mawjoud](frontend/src/assets/images/ui_produits_similaires_v3_1796332924930.jpg)

### 5. 🎯 Recommandations Personnalisées Hybrides 
Grille à 4 produits par ligne adaptée au style, à l'historique de navigation et aux interactions de chaque acheteur, avec tarifs en **DT**, promotions et ajout rapide au panier.

![Interface Recommandations Personnalisées Mawjoud](frontend/src/assets/images/ui_reco_personnalisees_v4_1796333436542.jpg)

### 6. 🛒 Panier Intelligent & Cross-Sell 
Gestion des quantités, application de coupons (`WELCOME10`, `MAWJOUD20`), livraison gratuite dès `150 TND`, suggestions complémentaires *« Souvent achetés ensemble »* et bouton unifié **Passer la commande**.

![Interface Panier et Cross-Sell Mawjoud](frontend/src/assets/images/ui_panier_v3_1796332928123.jpg)

### 7. 🚚 Finalisation de Commande — Paiement à la Livraison
Tunnel de commande avec adresse par gouvernorat tunisien, **Paiement à la livraison (Cash on Delivery)** comme mode de règlement unique sans frais cachés, application de remise et récapitulatif en **DT**.

![Interface Passage de Commande COD Mawjoud](frontend/src/assets/images/ui_checkout_cod_v3_1796332930397.jpg)

### 8. 📬 Suivi des Commandes Client
Suivi par onglets de statut (`Toutes`, `En attente`, `Préparation`, `Expédiée`, `Livrée`, `Annulée`), numéros de suivi transporteur (`TRK-...`), montant **COD** en **DT** et téléchargement de facture PDF (`jsPDF`).

![Interface Suivi des Commandes Client Mawjoud](frontend/src/assets/images/ui_suivi_commandes_v2_1796330101555.jpg)

### 9. 🏪 Portail Vendeur — Tableau de Bord
Interface dédiée avec barre latérale **Mawjoud** (sans navigation client) et **profil boutique vendeur dédié** (`Atlas Tech`), indicateurs clés en **DT**, évolution des ventes et commandes récentes.

![Interface Portail Vendeur Mawjoud](frontend/src/assets/images/ui_vendeur_dashboard_v4_1796333436378.jpg)

### 10. 📋 Espace Vendeur 
Espace marchand sous identité **Mawjoud** avec assistant de création produit en 4 étapes (*Informations → Prix DT & Stock → Médias → Spécifications & IA*), suivi du stock et alertes de seuil critique.

![Interface Catalogue et Stock Vendeur Mawjoud](frontend/src/assets/images/ui_vendeur_catalogue_v2_1796330102166.jpg)

### 11. 🛡️ Backoffice Administrateur — Tableau de Bord
Vue d'ensemble exécutive (`Recharts`), alertes système, suivi des commandes récentes, taux de validation marchands et indicateurs globaux en **DT**.

![Interface Backoffice Admin Mawjoud](frontend/src/assets/images/ui_admin_dashboard_v2_1796329714561.jpg)

### 12. ✅ Backoffice Admin — Demandes Vendeurs & Catégories 
Workflow d'approbation ou de rejet des nouvelles boutiques (*Carthage Mode*, *Bio Nature Tunisie*, *Atlas Tech*), paramétrage du taux de commission et gestion hiérarchique des catégories et sous-catégories.

![Interface Validation Vendeurs et Catégories Admin Mawjoud](frontend/src/assets/images/ui_admin_vendors_categories_v2_1796330106337.jpg)

### 13. 💰 Backoffice Admin — Finance, Commissions & Livraisons COD 
Grand livre financier en **DT**, graphique d'évolution des revenus, carte de répartition **Commission Marketplace vs Revenus Vendeurs** selon la formule `(Sous-total − Remises) × Taux`, et suivi des expéditions COD.

![Interface Finance Commissions et Livraisons COD Mawjoud](frontend/src/assets/images/ui_admin_finance_livraisons_v2_1796330104960.jpg)

### Cartographie des 4 Espaces

| Espace | Routes principales | Public cible | Points forts |
| :--- | :--- | :--- | :--- |
| **🛍️ Vitrine Publique** | `/`, `/products`, `/products/:id`, `/vendors`, `/cart`, `/checkout`, `/wishlist` | Visiteurs & Acheteurs | Recherche sémantique, filtres multi-critères, produits similaires, panier avec coupons, tunnel COD |
| **👤 Espace Client** | `/user/for-you`, `/user/orders`, `/user/wishlist`, `/user/profile`, `/user/notifications` | Clients connectés (`USER`) | Flux personnalisé *Pour Vous*, suivi des commandes & factures PDF, favoris, notifications et profil |
| **🏪 Espace Vendeur** | `/vendor/dashboard`, `/vendor/products`, `/vendor/orders`, `/vendor/notifications`, `/vendor/profile` | Marchands (`VENDOR`) | KPIs boutique en DT, profil vendeur dédié, assistant produit 4 étapes, gestion stock & commandes |
| **🛡️ Backoffice Admin** | `/admin/login`, `/admin/dashboard`, `/admin/vendors/requests`, `/admin/categories`, `/admin/hub`, `/admin/finance`, `/admin/security` | Administrateurs (`ADMIN`) | Supervision complète : validation vendeurs, hub logistique, retours/litiges, commissions, audit |

---

## ✨ Fonctionnalités Clés & Workflow Métier

<details open>
<summary><b>1. Vitrine E-Commerce & Parcours Client</b></summary>

- **Catalogue & Fiches Produits** : filtrage par catégorie, vendeur, prix en **DT**, disponibilité et promotions, galerie multi-vues, spécifications techniques, badges dynamiques (*Nouveau*, *Stock limité*, *Populaire*, *Meilleure vente*) et avis clients modérés.
- **Panier & Checkout COD** : calcul temps réel des sous-totaux, codes promotionnels (`WELCOME10`, `MAWJOUD20`), livraison gratuite dès `150.00 DT` (frais standard `7.00 DT`), réservation de stock et création de commandes multi-vendeurs avec **Paiement à la livraison uniquement**.
- **Personnalisation & Suivi** : page `/user/for-you`, suggestions *Produits similaires* et *Souvent achetés ensemble*, liste de souhaits (`/wishlist`), historique de recherche et suivi des interactions (`UserActivity`).

</details>

<details open>
<summary><b>2. Espace Vendeur Multi-Boutiques</b></summary>

- **Cycle d'onboarding contrôlé** : demande d'ouverture de boutique avec statut initial `PENDING`, puis validation, rejet ou suspension par l'administrateur avec attribution d'un taux de commission dédié.
- **Gestion du catalogue marchand** : création guidée en 4 étapes, upload d'images (jusqu'à 10 Mo via Spring Boot), mise à jour de stock, suivi des avis et traitement des commandes boutique.

</details>

<details open>
<summary><b>3. Workflow Paiement à la Livraison (COD), Hub Logistique & Commissions</b></summary>

- **Cycle logistique & financier vérifié** : les commandes passent successivement par les états `EN_ATTENTE` → `READY_FOR_HUB` → `EN_LIVRAISON` → `PAYEE`.
- **Calcul automatique des commissions** : dès confirmation d'encaissement par le livreur (`PAYEE`), le module commission génère la ventilation financière selon la formule :
  $$\text{Commission} = (\text{Sous\_total\_produits} - \text{Remises\_vendeur}) \times \text{Taux\_commission}$$
- **Supervision & Après-Vente Admin** : réception des colis vendeurs au Hub (`/admin/hub`), réassignation de transporteurs (*Aramex Tunisia*, *RapidPost Express*, *First Delivery*), gestion des retours (`/admin/returns`), médiation des litiges (`/admin/disputes`), journal d'audit (`/admin/security`) et export PDF (`jsPDF`).

</details>

---

## 🧠 Moteur IA Hybride & Évaluation Expérimentale

### Architecture Vectorielle & Pondération des Signaux
- **Embeddings Multilingues & Indexation** : génération de vecteurs denses de **384 dimensions** (`all-MiniLM-L6-v2` / `paraphrase-multilingual-MiniLM-L12-v2`) stockés et interrogés par recherche KNN et similarité cosinus dans **Redis Stack (RediSearch)**.
- **Pondération des interactions utilisateur (`UserActivity`)** : `VIEW` (`1`), `CLICK` (`2`), `SEARCH` (`2`), `ADD_TO_CART` (`4`), `WISHLIST` (`4`), `REVIEW` (`5`), `PURCHASE` (`6`).
- **Combinaison Hybride (`hybrid.py`)** : agrégation de 5 sources complémentaires — **Filtrage Collaboratif (`0.30`)**, **Similarité Sémantique (`0.25`)**, **Content-Based (`0.20`)**, **Souvent achetés ensemble / FBT (`0.15`)** et **Popularité (`0.10`)** (avec paramètres configurables côté Spring Boot via `CONTENT_WEIGHT` / `COLLAB_WEIGHT`).

### Résultats de l'Évaluation Offline ($k = 10$)
Évaluation menée selon un découpage temporel strict **70 % entraînement / 15 % validation / 15 % test** sur **984 produits**, **514 utilisateurs** et **100 021 interactions brutes** :

| Approche | Precision@10 | Recall@10 | NDCG@10 | MAP | Couverture | Diversité |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Content-Based** | `0,188` | `0,164` | `0,175` | `0,092` | `0,245` | `0,412` |
| **Filtrage Collaboratif** | `0,512` | `0,437` | `0,566` | `0,524` | `0,127` | `0,719` |
| **Recherche Sémantique** | `0,156` | `0,134` | `0,148` | `0,078` | `0,198` | `0,365` |
| **Moteur Hybride Mawjoud** | **`0,700`** | **`0,600`** | **`0,730`** | **`0,690`** | **`0,300`** | **`0,720`** |

> Le moteur hybride obtient **+19 points de Precision@10** par rapport au filtrage collaboratif seul (`0,700` contre `0,512`) tout en améliorant la couverture catalogue (`0,300`) et la diversité (`0,720`).

---

## 🏗️ Architecture du Système

```mermaid
flowchart LR
    subgraph Client["Frontend SPA — React 18 + Vite 5"]
        UI_PUB["Vitrine & Checkout COD"]
        UI_USR["Espace Client (/user)"]
        UI_VND["Espace Vendeur (/vendor)"]
        UI_ADM["Backoffice Admin (/admin)"]
    end

    subgraph Backend["Backend Spring Boot 3.4.3 (Java 21) — Port 8080"]
        API["23 Modules Métier + Sécurité JWT + Flyway"]
    end

    subgraph DataAI["Données, Cache & Intelligence Artificielle"]
        PG[("PostgreSQL 15\nMigrations V001 → V061")]
        REDIS[("Redis Stack 7.2\nRediSearch Vector Index 384D")]
        AI["Microservice IA FastAPI\nPort 8000 — MiniLM + Hybrid Engine\n(Collab 0.30 | Sem 0.25 | Content 0.20 | FBT 0.15 | Pop 0.10)"]
    end

    Client -->|"/api/* (REST JSON + Bearer JWT)"| API
    API -->|"JPA / Hibernate + HikariCP"| PG
    API -->|"RestClient / FastApiClient"| AI
    AI -->|"Embeddings 384D & Similarité Cosinus"| REDIS
    AI -->|"Historique & Interactions"| PG
```

---

## 🔧 Stack Technique

### Frontend (`frontend/`)
| Couche | Technologies & Versions | Usage dans Mawjoud |
| :--- | :--- | :--- |
| **Core** | React `18.2.0`, Vite `5.0.0`, React Router DOM `6.20.0` | Architecture SPA multi-espaces et routage protégé par rôle |
| **État & Données** | TanStack React Query `5.100`, Zustand `4.4.5`, Axios `1.6.0` | Cache serveur, état panier/auth, intercepteurs JWT |
| **UI & Animations** | Tailwind CSS `3.3.6`, MUI `@mui/material`, Framer Motion `10.16`, Lucide React | Design system unifié vitrine + backoffice, transitions fluides |
| **Formulaires & Validation** | React Hook Form `7.53`, `@hookform/resolvers`, Zod `3.23.8` | Validation typée des formulaires auth, checkout COD et backoffice |
| **DataViz, Éditeur & Export** | Recharts `3.10`, CKEditor 5 `41.4`, jsPDF `4.2.1` | Graphiques analytiques, descriptions riches, export PDF |
| **i18n & Tests** | `i18next` + `react-i18next` (FR/EN), Vitest `2.1.8`, Testing Library | Internationalisation et tests unitaires composants |

### Backend (`backend/`)
| Couche | Technologies & Versions | Détails vérifiés |
| :--- | :--- | :--- |
| **Backend Principal** | Java `21`, Spring Boot `3.4.3`, Maven | 23 modules métier (`auth`, `product`, `order`, `vendor`, `admin`, `logistics`, `commission`, `recommendation`, etc.) |
| **Sécurité** | Spring Security, `jjwt` `0.11.5`, `jasypt-spring-boot-starter` `3.0.5` | JWT Access/Refresh tokens, séparation Auth Admin/Client/Vendeur, chiffrement, CORS & Rate Limiting |
| **Base de Données** | PostgreSQL `15-alpine`, Flyway, HikariCP | Schéma versionné avec **61 scripts de migration (`V001`–`V061`)** |
| **Documentation & Monitoring** | SpringDoc OpenAPI `2.8.4`, Spring Boot Actuator | Swagger UI (`/swagger-ui.html`), OpenAPI JSON (`/v3/api-docs`), métriques `/actuator` |
| **Orchestration (`docker-compose.yml`)** | Docker Compose, Redis Stack `7.2.0-v18`, FastAPI (`ai-service`) | Pile complète PostgreSQL + Redis Vector Search + IA + Backend Spring Boot + Frontend |

---

## 🚀 Démarrage Rapide

### 1. Configuration des variables d'environnement
Créez votre fichier `.env` à partir du modèle `.env.example` :

```bash
cp .env.example .env
```

Variables principales à renseigner : `DB_PASSWORD`, `JWT_SECRET` (minimum 256 bits), `JASYPT_ENCRYPTOR_PASSWORD`, `ADMIN_ACCESS_KEY`, `VITE_API_BASE_URL` et `VITE_AI_SERVICE_URL`.

### 2. Orchestration Docker Compose (Pile Complète)
```bash
# Démarrer PostgreSQL 15, Redis Stack, Backend Spring Boot et Frontend
docker-compose up -d

# Vérifier l'état des conteneurs
docker-compose ps
```

### 3. Exécution locale du Backend Spring Boot & du Frontend

#### Backend Spring Boot (`Java 21 + Maven`)
```bash
cd backend
./mvnw spring-boot:run
```

Une fois démarré sur le port **`8080`** :
- **Swagger UI** : `http://localhost:8080/swagger-ui.html`
- **Spécification OpenAPI** : `http://localhost:8080/v3/api-docs`
- **Actuator / Santé** : `http://localhost:8080/actuator`

#### Frontend React (`Vite`)
```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Endpoints API REST

| Domaine | Préfixes API | Fonctionnalités couvertes |
| :--- | :--- | :--- |
| **Authentification** | `/api/auth`, `/api/vendor/auth`, `/api/admin/auth` | Inscription, connexion multi-rôles, refresh token, profil courant |
| **Catalogue & Avis** | `/api/products`, `/api/categories`, `/api/reviews`, `/api/offers` | CRUD produits/catégories, images, spécifications, promotions, avis modérés |
| **Panier & Commandes COD** | `/api/cart`, `/api/wishlist`, `/api/orders`, `/api/coupons` | Panier, favoris, validation de coupons, checkout COD multi-vendeurs, annulation |
| **Recommandation & IA** | `/api/recommendations/*`, `/api/user-activity`, `/api/search-history` | Pour vous, tendances, produits similaires, recherche sémantique, tracking |
| **Espace Vendeur** | `/api/vendors/*`, `/api/vendors/products`, `/api/vendors/orders`, `/api/vendors/commission` | Boutique, catalogue vendeur, commandes, notifications, commissions |
| **Administration & Logistique** | `/api/admin/dashboard/*`, `/api/admin/analytics/*`, `/api/admin/vendors/*`, `/api/admin/finance/*`, `/api/admin/hub/*`, `/api/admin/deliveries/*`, `/api/admin/disputes`, `/api/admin/returns`, `/api/admin/security/audit`, `/api/admin/settings` | KPIs, embeddings IA, validation vendeurs, finance, réception hub, expéditions, retours/litiges, audit, paramètres |

---

## 📁 Structure du Dépôt

```text
Mawjoude/
├── backend/                                      # Backend Java 21 / Spring Boot 3.4.3
│   ├── src/main/java/com/reco/productrecommendation/
│   │   ├── common/                               # Entités de base, DTOs, enums, utilitaires
│   │   ├── config/                               # Sécurité JWT/CORS, OpenAPI, Redis, Async
│   │   ├── exceptions/                           # Gestion globale des erreurs REST
│   │   └── modules/                              # 23 modules métier (admin, auth, cart, commission,
│   │                                             # logistics, order, product, recommendation, vendor...)
│   ├── src/main/resources/
│   │   ├── application.properties                # Configuration Spring, Flyway, JWT, CORS, IA
│   │   └── db/migration/                         # 61 migrations SQL Flyway (V001 → V061)
│   ├── Dockerfile
│   └── pom.xml
├── frontend/                                     # Application SPA React 18 + Vite 5 + Tailwind
│   ├── public/assets/                            # Logo, visuels vitrine, catégories
│   ├── src/
│   │   ├── admin/                                # 26 pages backoffice, hooks, composants & services
│   │   ├── auth/                                 # Pages Login & Register
│   │   ├── public/                               # Vitrine, catalogue, fiche produit, panier, checkout
│   │   ├── user/                                 # Espace client (for-you, commandes, profil)
│   │   ├── vendor/                               # Espace vendeur (dashboard, produits, commandes)
│   │   ├── routes/                               # PublicRoutes, UserRoutes, VendorRoutes, AdminRoutes
│   │   ├── services/                             # Clients Axios & services API
│   │   ├── shared/                               # Hooks (useAuth), composants UI, layouts
│   │   └── __tests__/                            # Tests unitaires Vitest
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml                            # Orchestration PostgreSQL, Redis Stack, IA, Backend, Frontend
├── .env.example                                  # Modèle de variables d'environnement
└── README.md                                     # Documentation principale du projet
```

---

