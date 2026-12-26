# Accès étudiant aux examens V8

## Diagnostic en lecture seule

Le catalogue principal conditionnait toutes les cartes sauf Lesen à un état fixe. Le correctif consulte le RPC par compétence et certification et affiche l'état réel. Les liens n'imposent pas le niveau du profil.

Dans le projet principal, les révisions V8 publiées observées sont 10 Goethe B1 Lesen et 10 ÖSD B1 Lesen. Une seule révision Goethe est gratuite, aucune ÖSD ne l'est. Aucun contenu B2 ou Hören n'était publié dans ce catalogue au moment du contrôle. Les brouillons restent privés.

La fonction de droits existante refuse les comptes professionnels Campus, conformément au middleware qui les redirige vers Campus. Les étudiants Campus ordinaires et les abonnés PRO ont obtenu les dix révisions B1 de Goethe et ÖSD dans les tests SQL en lecture seule. Les comptes Free ont obtenu les mêmes listes, avec seulement les révisions explicitement gratuites déverrouillées. Un profil B2 peut consulter B1. Les essais utilisent des identités SQL de profils existants, sans connexion réelle ni modification des comptes. Un test de connexion avec une session étudiante réelle reste nécessaire pour confirmer le chemin navigateur et JWT.

## Sécurité et validation

Aucune modification des RPC, RLS, abonnements, données ou permissions. Les RPC exigent une session authentifiée. Une requête anonyme a renvoyé HTTP 401 / 42501, comme prévu. Le catalogue affiche les erreurs réseau séparément des listes vides et permet de réessayer.

TypeScript, les six tests ciblés et le build Next.js ont été vérifiés localement. Aucune migration ni publication n'a été exécutée.
