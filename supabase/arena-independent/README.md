# Installation DE Arena indépendante

Aucun installateur de schéma n’est inclus pour l’instant : le dépôt ne contient pas les définitions source exactes des RPC/tables Arena. Ne pas lancer de migration reconstructive avant d’avoir exporté et relu le résultat de `00-source-catalog-export.sql`.

Ordre de préparation/exécution future :

1. `00-source-catalog-export.sql` — à exécuter en lecture seule sur le projet principal et à archiver.
2. `01-target-preflight.sql` — lecture seule sur le projet Arena, avant installation.
3. `10-arena-foundation.sql` — à générer après revue du dump : schéma/tables/contraintes/receipts/outbox.
4. `20-arena-indexes.sql` — index vérifiés depuis le schéma source et les requêtes de polling.
5. `30-arena-rpcs.sql` — fonctions adaptées pour la passerelle serveur; pas de dépendance directe à `auth.uid()` du projet principal.
6. `40-arena-triggers.sql` — triggers présents dans le dump uniquement.
7. `50-arena-grants-rls.sql` — dernier script, accès client direct refusé, passerelle allowlistée.
8. `90-target-verification.sql` — lecture seule après installation.

Les scripts 10 à 50 ne sont pas des placeholders exécutables et ne doivent pas être remplacés par des DDL approximatifs. Une fois préparés, ils resteront à appliquer manuellement après validation séparée.
