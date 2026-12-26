# Regroupement des examens V8

Cette branche prépare une intégration sélective. Aucun changement n'est intégré à main, aucune migration n'est exécutée et aucun déploiement n'est effectué.

## Sources

- Base de départ : origin/main, 827a40c.
- Parcours et simulateur : codex/hoeren-schreiben-sprechen-v8, 0188c37.
- Production Hören : codex/exam-v8-audio-prep, d3c7224.
- Brouillons telc B1 : codex/telc-b1-content, e48614c.

Les branches sources restent indépendantes. Les fichiers partagés d'ADLER, de DE Arena, de Campus, les configurations et les migrations ne sont pas repris. Les changements d'autorisation de l'atelier pédagogique sont conservés depuis main.

## Contenus et limites

- Goethe et ÖSD B1 comportent dix groupes de quatre compétences. Les textes et les évaluations ouvertes restent des brouillons.
- telc B1 propose dix groupes de Lesen, Hören, Schreiben, Sprechen et Sprachbausteine. Les 22 variantes nommées de Lesen Teil 3 sont conservées comme sources. Dix sont associées aux groupes à titre de proposition éditoriale et douze restent isolées. Les quatre parties isolées Alex und Cora restent disponibles séparément.
- Les corrections, justifications et traductions FR/EN/AR figurent dans les exports. Les variantes proches et les distracteurs doivent encore recevoir une validation pédagogique avant publication.
- Le lecteur applique les répétitions telc B1 par texte court et exige des repères liés à l’empreinte exacte du MP3. Les audios Hören telc ne sont pas générés. La production automatique Goethe/ÖSD reste dans son worktree dédié. Ne pas lancer un second producteur depuis ce regroupement. Le fichier d'autorisation local et les fichiers audio ne sont pas copiés ici.
- Les ressources Hören ne sont publiables qu'après validation de leurs références et repères de lecture. Aucun audio n'est stocké dans Supabase.
- L'analyse acoustique étudiante reste désactivée. L'évaluation orale indicative exploite les transcriptions disponibles. Les conditions de consentement et de traitement Google restent en place.
- Le suivi d'une session globale est local à l'appareil. Les scores historiques et les récompenses dépendent des mécanismes existants. Leur modification éventuelle demande une coordination SQL séparée.

## Points de coordination

Comparer les modifications de `app/api/speaking/{token,evaluate}/route.ts`, `lib/speaking/{prompt,use-gemini-live,exam-guard}.ts` et `app/espace-etudiant/speaking-training/session/page.tsx` avec les autres chantiers avant une fusion. Vérifier également les contrôles d'accès de `lib/exams/admin-access.ts`, le lecteur, l'éditeur et les routes de DE Voice Studio. Voir aussi `docs/exam-v8-coordination.md`.

## Vérification

Les contrôles TypeScript, les tests des examens, les vérifications reproductibles des exports telc et les tests hors ligne du producteur sont exécutables localement. Le build a réussi avec des valeurs publiques factices pour la compilation. Aucun accès à une base de production, à Gemini ou à Cloudinary n'a été utilisé pour ces tests. Une validation authentifiée et pédagogique reste nécessaire avant une publication.

Les associations des brouillons utilisent chaque titre, annonce ou mot une seule fois. Le choix X reste réutilisable. Les métadonnées de lecture sont exportées par `export_playback_cues.py` depuis les reçus validés.
