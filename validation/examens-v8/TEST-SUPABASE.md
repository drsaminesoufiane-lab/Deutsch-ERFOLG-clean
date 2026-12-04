# DE Examens V8 — validation du Supabase Deutsch Erfolg

L'utilisateur a choisi de garder le Supabase actuel ; aucun second projet ne doit être créé. Aucune écriture ne doit être faite tant qu'il n'a pas explicitement autorisé l'installation.

## Étape préalable — lecture seule

1. Vérifier que le Dashboard Supabase cible bien le projet Deutsch Erfolg.
2. Exécuter `precontrole-supabase-readonly.sql`. La requête lit uniquement les catalogues PostgreSQL et les définitions des fonctions ; elle ne lit aucune ligne d'étudiant et ne modifie rien.
3. Enregistrer le résultat complet, notamment les définitions/ACL des fonctions XP et DE coin, les contraintes et index des lots, leurs déclencheurs, permissions, politiques RLS et dépendances Campus.
4. Comparer le résultat aux précontrôles de `202612030001_examens_v8.sql`. Si une incompatibilité est signalée, ne pas installer ; corriger/revoir la migration avant autorisation.

## Installation — autorisation explicite requise

Après revue des métadonnées et accord explicite de l'utilisateur, appliquer dans cet ordre :

1. `202612030001_examens_v8.sql`
2. `202612030002_examens_v8_editor.sql`

Chaque migration est transactionnelle et lève une exception en cas d'incompatibilité. Les récompenses restent désactivées. Après application, exécuter les vérifications post-installation avant le moindre test fonctionnel.

## Validation administrateur

Avec le compte administrateur de l'utilisateur, contrôler le catalogue, le brouillon/publication, les réglages (qui doivent être désactivés) et les permissions. Ne pas activer les récompenses. Les profils étudiants Free, PRO, Campus, les expirations/révocations, les tentatives concurrentes et la reprise de session requièrent des comptes dédiés ; ne pas simuler ces cas sur des comptes réels sans accord spécifique. Pr. Fadwa requiert également un compte authentifié et l'accord pour l'appel au fournisseur externe.

Aucun export/restauration de données n'est prévu. Les sauvegardes exactes des fonctions XP et d'historique DE coin sont capturées dans `de_exam_v8.rollback_artifacts` au sein de la transaction d'installation, avant leur remplacement. En cas d'abandon, conserver le schéma et les lignes ; utiliser la procédure de retour arrière non destructive.
