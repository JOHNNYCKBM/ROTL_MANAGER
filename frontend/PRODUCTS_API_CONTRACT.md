# Contrat d'intégration API — Module Gestion des produits

J'ai développé le module **Gestion des produits** dans le frontend de ROTL MANAGER. Ce document présente les échanges dont mon interface a besoin pour être connectée au backend Spring Boot.

J'ai indiqué ci-dessous les routes et les données que mon frontend prévoit d'utiliser. Ce sont des propositions d'intégration : je souhaite qu'on les vérifie ensemble et qu'on les adapte si nécessaire à l'architecture et aux conventions déjà mises en place dans le backend.

## 1. Routes dont mon frontend a besoin

| Méthode | Route proposée | Utilisation dans mon interface |
|---|---|---|
| GET | `/api/v1/products` | Récupérer la liste des produits, avec pagination et filtres |
| GET | `/api/v1/products/{id}` | Consulter les détails d'un produit |
| POST | `/api/v1/products` | Ajouter un produit avec ses informations et, éventuellement, son image |
| PUT | `/api/v1/products/{id}` | Modifier les informations d'un produit |
| DELETE | `/api/v1/products/{id}` | Supprimer ou désactiver un produit, selon la règle métier |
| GET | `/api/v1/categories` | Charger les catégories disponibles dans le formulaire |
| POST | `/api/v1/products/import` | Importer une liste de produits depuis un fichier Excel |
| GET | `/api/v1/products/export` | Exporter les produits au format Excel |

## 2. Données envoyées lors de l'ajout ou de la modification

Pour le formulaire de mon frontend, voici les champs dont j'ai besoin :

- `name` : nom du produit (obligatoire) ;
- `categoryId` : identifiant de la catégorie (obligatoire) ;
- `purchasePrice` : prix d'achat ;
- `salePrice` : prix de vente ;
- `stock` : quantité en stock, selon les règles et autorisations métier ;
- `unit` : unité du produit ;
- `description` : description ;
- `status` : statut du produit ;
- `image` : image du produit (facultative).

Mon formulaire envoie ces informations en `multipart/form-data` lorsqu'une image est jointe. Si le backend utilise une autre convention, merci de me préciser le format attendu afin que je l'adapte côté frontend.

## 3. Réponse produit attendue par mon interface

Voici un exemple de structure que mon frontend sait exploiter. Les noms des champs sont à confirmer avec le backend :

```json
{
  "id": "product-id",
  "name": "Perceuse sans fil 18V",
  "reference": "QUIN-001",
  "barcode": "QUIN-001",
  "categoryId": "category-id",
  "categoryName": "Quincaillerie",
  "purchasePrice": 75000,
  "salePrice": 95000,
  "stock": 12,
  "unit": "Pièce",
  "status": "ACTIVE",
  "imageUrl": "https://..."
}
```

## 4. Référence et code-barres

Je ne génère pas la référence définitive dans le frontend. J'attends du backend qu'il attribue une référence unique au produit et qu'il me retourne cette référence dans la réponse.

Pour l'impression des étiquettes, mon interface a également besoin de connaître la valeur du code-barres et la symbologie retenue. Il faudra confirmer ensemble si nous utilisons Code 128 ou un autre format.

## 5. Points à valider ensemble

Avant de connecter définitivement mon frontend, j'aimerais qu'on confirme les éléments suivants :

1. Les routes finales à utiliser et leur correspondance avec les contrôleurs Spring Boot existants.
2. Le nom exact du champ image, le format d'envoi et la méthode de stockage.
3. Le format de pagination ainsi que les paramètres de recherche, de filtrage et de tri.
4. Les rôles autorisés à créer un produit et à initialiser ou modifier son stock.
5. Le comportement attendu lors d'une suppression : suppression réelle ou archivage/désactivation.
6. La structure de la réponse d'import Excel, notamment les lignes acceptées, rejetées et les erreurs.
7. Le format du fichier d'export Excel et son type MIME.
8. La valeur du code-barres et sa symbologie.

## 6. Mode aperçu du frontend

J'ai prévu un mode aperçu avec des produits fictifs pour tester l'interface sans connexion au backend. Les opérations effectuées dans ce mode restent locales au navigateur : elles ne créent, ne modifient et ne suppriment aucune donnée dans la base de données.

---

**Objectif :** aligner les échanges entre mon frontend React et le backend Spring Boot afin que nous puissions intégrer et tester le module Gestion des produits sans divergence sur les routes, les champs ou les formats de réponse.
