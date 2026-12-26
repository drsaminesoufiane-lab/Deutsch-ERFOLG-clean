# Coordination des examens V8 et de l’atelier pédagogique

L'atelier reste sur `codex/pedagogical-collaborator`. Les préparations V8 sont sur `codex/exam-v8-audio-prep` et les brouillons telc sur `codex/telc-b1-content`. Ne pas fusionner l'atelier ni appliquer sa migration pendant le chantier DE Campus.

## Fichiers à coordonner avant toute intégration

Les chemins suivants apparaissent dans les changements de l'atelier par rapport à son point de divergence avec main. Certains existent déjà sur main. Comparer les versions courantes avant de résoudre un conflit.

- `app/administration/examens/voice-studio/page.tsx`
- `app/api/admin/hearing/library/route.ts` et `app/api/admin/hearing/library/{audio,import,missing}/route.ts`
- `app/api/admin/hearing/monitor/route.ts`
- `components/exams/Editor.tsx`
- `lib/adminAccess.ts` et `lib/exams/admin-access.ts`
- `app/administration/layout.tsx`, `app/administration/parametres/page.tsx`
- `app/administration/pedagogie/` et `app/administration/administrateurs/page.tsx`

Les permissions, la publication, le lecteur et l'import des audios demandent une vérification conjointe. Ne pas remplacer les contrôles d'accès de l'atelier par les contrôles des brouillons. Les migrations, les variables d'environnement et les connexions restent hors de ce lot.

Pour comparer les changements, utiliser `git diff origin/main...codex/pedagogical-collaborator -- <chemin>` puis `git diff origin/main codex/pedagogical-collaborator -- <chemin>`. Actualiser origin/main avant la coordination. Les nouveaux fichiers de préparation hors ligne ne modifient aucun composant partagé.
