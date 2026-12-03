# Gestion des catégories — contrat API frontend

## État de vérification

Le dépôt frontend ne contient pas de contrôleur Spring Boot ni de contrat Backend permettant de confirmer les routes de catégories. Les routes du service `categoriesService.js` sont donc **proposées et à valider avec le développeur Backend** avant activation en production.

## Routes proposées

| Opération | Méthode | Route indicative |
|---|---|---|
| Liste des catégories | GET | `/api/v1/categories` |
| Statistiques | GET | `/api/v1/categories/statistics` |
| Détail | GET | `/api/v1/categories/{id}` |
| Création | POST | `/api/v1/categories` |
| Modification | PUT | `/api/v1/categories/{id}` |
| Suspension | PATCH | `/api/v1/categories/{id}/suspend` |
| Réactivation | PATCH | `/api/v1/categories/{id}/activate` |
| Suppression | DELETE | `/api/v1/categories/{id}` |

Toutes les requêtes protégées envoient `Authorization: Bearer <JWT>`.

## Payload de création proposé

```json
{
  "prefix": "ELEC",
  "name": "Électronique",
  "description": "Appareils électroniques et accessoires",
  "status": "ACTIVE"
}
```

Le Backend doit attribuer le code final, par exemple `ELEC-001`, garantir l'unicité en base et incrémenter le compteur pour le même préfixe. Le code affiché avant l'enregistrement dans le frontend est seulement un aperçu local.

## Format de réponse attendu

La liste peut être un tableau ou une réponse paginée contenant `content` ou `categories`. Chaque catégorie devrait exposer au minimum :

- `id`
- `code`
- `prefix`
- `name`
- `description`
- `status` (`ACTIVE` ou `SUSPENDED`)
- `createdAt`

## Règles métier à confirmer

1. Confirmer les routes, les DTO, les noms des statuts et les codes HTTP.
2. Confirmer si le préfixe peut être modifié après création. Par défaut, le frontend le verrouille en modification afin de préserver le code attribué.
3. Le Backend doit refuser une suppression si des produits sont associés et renvoyer un message explicatif.
4. Le Backend doit gérer les collisions de codes de façon transactionnelle ; le calcul côté frontend n'est jamais la source d'autorité.

## Mode aperçu

Lorsque `VITE_ENABLE_DASHBOARD_PREVIEW=true` et qu'aucun JWT n'est présent, les catégories de démonstration sont locales au navigateur. Elles ne sont pas envoyées à PostgreSQL et ne constituent pas des données réelles.
