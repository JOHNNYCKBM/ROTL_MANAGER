# Contrat d'intégration — Gestion des stocks ROTL MANAGER

**Frontend :** React / Vite  
**Page :** `/inventory` (entrée Sidebar existante « Gestion des stocks »)  
**Alias compatible avec le cahier des charges :** `/stock`  
**Backend cible :** Java / Spring Boot / PostgreSQL

## 1. Périmètre de cette livraison frontend

- Réutilisation de `AppLayout` : Sidebar et Topbar communes, sans ajout ni renommage d'onglet de navigation.
- Tableau de bord : total de produits, quantité disponible, stock faible, ruptures et valeur du stock.
- Recherche par nom, référence, code-barres et catégorie.
- Filtres par catégorie, magasin et statut.
- Tableau des stocks par produit et magasin.
- Aperçu des alertes et des mouvements récents.
- Interfaces de saisie pour entrée, sortie, transfert, ajustement et création d'une session d'inventaire.
- Import Excel avec étape de prévisualisation avant confirmation et export Excel.
- États d'erreur, chargement, absence de données et mode aperçu.

Le mode aperçu utilise des exemples explicitement signalés. Il ne modifie aucune donnée réelle et ne simule pas une opération persistée.

## 2. Endpoints proposés à confirmer

Les chemins ci-dessous reprennent le cahier des charges. Ils sont des propositions d'API : leur présence n'est pas présumée.

| Méthode | Endpoint proposé | Usage |
|---|---|---|
| GET | `/api/v1/stocks` | Liste paginée et filtrée des stocks |
| GET | `/api/v1/stocks/summary` | Indicateurs agrégés |
| GET | `/api/v1/stocks/{id}` | Détail d'une ligne de stock |
| GET | `/api/v1/stores` | Magasins accessibles |
| GET | `/api/v1/categories` | Catégories |
| GET | `/api/v1/stock-alerts` | Alertes |
| GET | `/api/v1/stock-movements` | Historique des mouvements |
| POST | `/api/v1/stock-movements/entries` | Entrée |
| POST | `/api/v1/stock-movements/exits` | Sortie |
| POST | `/api/v1/stock-transfers` | Création d'un transfert |
| POST | `/api/v1/stock-transfers/{id}/dispatch` | Expédition d'un transfert |
| POST | `/api/v1/stock-transfers/{id}/receive` | Réception d'un transfert |
| POST | `/api/v1/stock-adjustments` | Ajustement |
| GET | `/api/v1/inventories` | Sessions d'inventaire |
| POST | `/api/v1/inventories` | Création d'une session |
| POST | `/api/v1/inventories/{id}/submit` | Soumission |
| POST | `/api/v1/inventories/{id}/validate` | Validation |
| POST | `/api/v1/stocks/import/preview` | Prévisualisation Excel — extension proposée |
| POST | `/api/v1/stocks/import` | Confirmation import — extension proposée |
| GET | `/api/v1/stocks/export` | Export Excel — extension proposée |

## 3. Paramètres de liste suggérés

`q`, `categoryId`, `storeId`, `status`, `page` (index à partir de zéro), `size`.

Le backend devrait renvoyer une page cohérente avec les métadonnées `content`, `totalElements`, `totalPages`, `number` et `size`, ou documenter son format réel.

## 4. Formes de données proposées

### Ligne de stock

```json
{
  "id": "stock-row-id",
  "productId": "product-id",
  "product": {
    "id": "product-id",
    "name": "Produit",
    "reference": "REF-001",
    "barcode": "123456789",
    "categoryId": "category-id",
    "categoryName": "Catégorie",
    "imageUrl": "https://…"
  },
  "storeId": "store-id",
  "storeName": "Magasin central",
  "availableQuantity": 45,
  "reservedQuantity": 0,
  "minimumStock": 10,
  "unit": "Pièce",
  "stockStatus": "AVAILABLE"
}
```

Le frontend accepte aussi certains alias de champs courants (`stock`, `quantity`, `photoUrl`, etc.). Le DTO réel doit être communiqué pour verrouiller le mapping.

### Résumé

```json
{
  "totalProducts": 152,
  "availableQuantity": 1380,
  "lowStockCount": 8,
  "outOfStockCount": 4,
  "stockValue": 12850500,
  "currency": "CDF",
  "updatedAt": "2026-12-22T12:00:00Z"
}
```

Ces nombres sont un exemple de structure, pas des valeurs de production.

### Entrée de stock — exemple de requête

```json
{
  "storeId": "store-id",
  "productId": "product-id",
  "quantity": 25,
  "unitCost": 25000,
  "supplier": "Fournisseur",
  "reference": "BL-001",
  "date": "2026-12-22",
  "comment": "Réception marchandises"
}
```

### Sortie de stock — exemple de requête

```json
{
  "storeId": "store-id",
  "productId": "product-id",
  "quantity": 3,
  "reason": "DAMAGED",
  "date": "2026-12-22",
  "comment": "Produits endommagés"
}
```

### Transfert — exemple de requête

```json
{
  "storeId": "source-store-id",
  "destinationStoreId": "destination-store-id",
  "productId": "product-id",
  "quantity": 10,
  "date": "2026-12-22",
  "comment": "Rééquilibrage"
}
```

### Ajustement — exemple de requête

```json
{
  "storeId": "store-id",
  "productId": "product-id",
  "physicalQuantity": 42,
  "reason": "PHYSICAL_COUNT",
  "comment": "Comptage physique"
}
```

L'écart attendu est calculé par le backend à partir du stock système et de la quantité physique, puis enregistré avec l'auteur et la justification.

## 5. Permissions attendues côté frontend

Le frontend masque les commandes d'écriture selon le rôle ou les permissions retournés par `/api/v1/auth/me`. Les codes ci-dessous sont les noms attendus par cette première version et doivent être alignés sur le RBAC réel :

- `stock.read` : consulter l'état du stock et exporter.
- `stock.entry.create` : enregistrer une entrée.
- `stock.exit.create` : enregistrer une sortie.
- `stock.transfer.create` : créer un transfert.
- `stock.adjustment.create` : effectuer un ajustement.
- `stock.inventory.create` ou `inventory.manage` : créer une session d'inventaire.
- `stock.import` : importer un fichier.

Les rôles `SUPER_ADMIN`, `ADMIN` et `MANAGER` sont autorisés dans le mode sans liste de permissions explicite. Le backend doit toujours refaire le contrôle d'accès pour chaque opération : le masquage des boutons n'est pas une protection.

## 6. Règles métier indispensables côté backend

1. Le backend contrôle le magasin, le rôle, les permissions et le périmètre d'accès.
2. Il interdit toute sortie supérieure à la quantité disponible.
3. Il garantit l'atomicité des mouvements et empêche les doubles soumissions.
4. Une vente POS est la seule source de sa sortie de stock : le frontend Stock ne crée pas une deuxième sortie pour cette vente.
5. Un transfert ne crédite le magasin de destination qu'au moment prévu par le workflow (généralement à la réception).
6. Une saisie d'inventaire ne modifie pas le stock définitif avant validation.
7. La valorisation du stock et la devise sont calculées par le backend.
8. Les mouvements validés sont immuables et auditables.
9. L'import doit présenter les erreurs par ligne et demander une confirmation explicite.
10. Les réponses d'API doivent identifier clairement produit, magasin, quantité, unité, seuil et statut.

## 6. Statut backend observé dans le dépôt

Au moment de cette livraison, le code sous `backend/rotl-api` contient les contrôleurs d'authentification et de bootstrap. Aucun contrôleur de stock, transfert ou inventaire n'a été repéré dans l'arborescence consultée.

Le développeur Spring Boot doit donc confirmer les DTO et implémenter ou exposer les endpoints nécessaires avant que les opérations réelles puissent fonctionner.

## 7. Fichiers frontend

- `src/pages/Stock.jsx`
- `src/styles/Stock.css`
- `src/services/stockService.js`
- `src/App.jsx` : branche `/inventory` et alias `/stock`

La navigation Sidebar existante `Gestion des stocks` continue d'utiliser `/inventory`. Aucun nouvel onglet de navigation n'est ajouté.
