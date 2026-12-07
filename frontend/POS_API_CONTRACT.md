# Contrat d'intégration API — Module Vente POS

J'ai développé le frontend du module Vente POS de ROTL MANAGER. Les routes ci-dessous sont les routes indicatives utilisées par mon intégration React ; elles doivent être confirmées et alignées avec les contrôleurs et DTO Spring Boot avant la mise en production.

## Catalogue
| Méthode | Route indicative | Utilisation |
|---|---|---|
| GET | `/api/v1/products?status=ACTIVE&available=true` | Produits vendables |
| GET | `/api/v1/categories` | Catégories |
| GET | `/api/v1/products/barcode/{code}` | Recherche scanner USB (à raccorder) |

## Sessions de caisse
| Méthode | Route indicative | Utilisation |
|---|---|---|
| GET | `/api/v1/cash-sessions/current` | Vérifier la session courante |
| POST | `/api/v1/cash-sessions/open` | Ouvrir une caisse |
| POST | `/api/v1/cash-sessions/close` | Clôturer une caisse |

## Ventes
| Méthode | Route indicative | Utilisation |
|---|---|---|
| POST | `/api/v1/sales` | Enregistrer une vente |
| GET | `/api/v1/sales` | Historique |
| GET | `/api/v1/sales/{id}` | Détail d'une vente |
| GET | `/api/v1/sales/{id}/receipt` | Données du reçu |

## Exemple de création d'une vente

```json
{
  "customerId": null,
  "currency": "CDF",
  "items": [{ "productId": "ID_PRODUIT", "quantity": 2 }],
  "payments": [{
    "method": "CASH",
    "amount": 50000,
    "currency": "CDF"
  }]
}
```

Le champ `customerId` est facultatif. Lorsqu'aucun client n'est choisi, le frontend transmet `null` et la vente doit être traitée comme une vente comptoir. Le frontend ne doit jamais fabriquer un identifiant client.

## Points à confirmer ensemble
1. Les routes exactes et les DTO de requête/réponse.
2. La forme de la réponse catalogue et les champs de stock/prix.
3. Les devises autorisées et la source des taux de change.
4. Les méthodes de paiement réellement activées par magasin.
5. La confirmation asynchrone Mobile Money, carte et virement.
6. Le format des fonds initiaux et du comptage de clôture par devise.
7. Les permissions requises pour ouvrir, vendre et clôturer.
8. La réponse de vente et les données du reçu.

Le backend reste responsable de la validation finale des prix, des stocks, des autorisations, des paiements et de l'enregistrement atomique de la vente. Les données affichées en mode aperçu sont fictives et locales.
