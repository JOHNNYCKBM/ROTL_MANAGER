# Contrat API — Module Produits (Frontend)

Ce document décrit les appels envisagés par le frontend. Les routes et champs restent à confirmer avec le développeur Spring Boot avant connexion à la production.

## Routes proposées

| Méthode | Route | Usage |
|---|---|---|
| GET | /api/v1/products | Liste paginée des produits |
| GET | /api/v1/products/{id} | Détail d'un produit |
| POST | /api/v1/products | Création multipart/form-data |
| PUT | /api/v1/products/{id} | Modification multipart/form-data |
| DELETE | /api/v1/products/{id} | Suppression ou archivage |
| GET | /api/v1/categories | Catégories disponibles |
| POST | /api/v1/products/import | Import Excel multipart/form-data |
| GET | /api/v1/products/export | Export Excel binaire |

## Champs de création attendus

- name (obligatoire)
- categoryId (obligatoire)
- purchasePrice (obligatoire)
- salePrice (obligatoire)
- stock (selon autorisation métier)
- unit
- description
- status
- image (fichier facultatif)

Le frontend ne génère pas la référence définitive. Le backend doit attribuer une référence unique et retourner le code-barres associé.

## Réponse produit indicative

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

## Points à confirmer

1. Le nom exact du champ image et la stratégie de stockage.
2. Le format de pagination et les paramètres de recherche/tri.
3. Les droits de création et d'initialisation du stock.
4. La réponse de l'import (lignes acceptées, rejetées et erreurs).
5. Le type MIME et le format du fichier exporté.
6. La route de récupération du code-barres et sa symbologie (Code 128 ou autre).

Les exemples de produits du mode aperçu sont fictifs et ne sont jamais envoyés à l'API.
