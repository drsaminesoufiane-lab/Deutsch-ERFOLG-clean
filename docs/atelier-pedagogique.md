# Atelier pédagogique

La branche ajoute le rôle exam_editor. Le propriétaire l’attribue depuis
Administration → Administrateurs. Il est exclusif des autres permissions,
sauf exam_drafts (la bibliothèque est déjà incluse). Aucun compte n’est
modifié automatiquement.

Le collaborateur travaille dans Administration → Atelier pédagogique. Il peut
créer et modifier des brouillons B1, modifier les brouillons B2 existants,
préparer les scripts Hören et utiliser DE Voice Studio. Les nouveaux sujets B2
sont désactivés. Le propriétaire demande des corrections ou publie un sujet
soumis. Les contrôles de version évitent l’écrasement d’une modification
concurrente. La publication Hören conserve le contrôle des audios approuvés.

## Installation coordonnée

1. Vérifier que les migrations V8 et Hören existantes sont installées sur le
   Supabase principal et sauvegarder les fonctions et contraintes RBAC.
2. Faire relire puis appliquer supabase/migrations/202612160001_exam_pedagogy_workspace.sql
   sur le Supabase principal uniquement. La transaction s’arrête si les
   contrats de fonctions attendus ont changé. Cette branche n’applique rien.
3. Intégrer et déployer l’application après validation de la migration.
4. Le propriétaire attribue exam_editor au compte confirmé du collaborateur.
   Vérifier avec ce compte le brouillon, la soumission et le refus des accès
   sensibles ; vérifier la publication avec le compte propriétaire.

Les tests bash tests/sql/run-exam-pedagogy.sh utilisent une instance PostgreSQL
17 locale temporaire et une fixture synthétique. Définir PG17_BIN si les
binaires ne sont pas dans le chemin Homebrew par défaut. Ils ne contactent
aucune base distante.

Pour revenir en arrière avant l’activation, ne pas appliquer la migration.
Après activation, révoquer le rôle depuis le compte propriétaire avant de
revenir à l’application précédente ; conserver les révisions et le journal.
Faire valider séparément toute restauration SQL des fonctions et contraintes
sauvegardées. Ne pas supprimer les révisions ni les résultats étudiants.
