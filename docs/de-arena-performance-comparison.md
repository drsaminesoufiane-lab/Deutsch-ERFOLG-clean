# DE Arena — comparaison de consommation statique

**Méthode :** inspection des fréquences configurées dans le code. Aucun compteur Supabase/Vercel de production n'a été lu; il ne s'agit pas de mesures de facturation ni de charge réelle.

| Vue active | Intervalle configuré | Appels RPC et invocations de gateway estimés par étudiant/minute |
|---|---:|---:|
| Accueil Duel (rafraîchissement) | 1 500 ms | 40 |
| Battle pendant une manche | 1 800 ms | 33,3 |
| Campus pendant une manche | 1 000 ms | 60 |
| Tournoi pendant une manche | 1 200 ms | 50 |
| Calendrier championnat | 30 000 ms | 2 |
| Référence inactive | 60 000 ms dans l'accueil global | 1 |

Les erreurs déclenchent un backoff exponentiel borné; les écrans utilisant `startVisiblePolling` cessent de sonder lorsque l'onglet est masqué puis reprennent au retour au premier plan. Les timers d'animation/horloge qui ne font pas de requête réseau ne sont pas comptés.

## Avant / après — chemin réseau

- **Avant, backend principal :** chaque RPC étudiant va directement du navigateur au Supabase principal; aucun appel de fonction Vercel pour ces RPC. En revanche, les polls et lectures Arena sollicitent le Supabase principal.
- **Après, gateway indépendante activée :** chaque RPC Arena qui passe par `arenaRpc` produit une invocation `/api/arena/rpc` de Vercel, puis un appel à Arena. Cela retire les polls du Supabase principal, sauf le renouvellement de contexte (au plus une fois par capacité de cinq minutes) et le règlement final des récompenses. La réponse transite alors par Vercel.
- **Conséquence mesurée statiquement :** pour 1 000 étudiants simultanés tous sur Campus actif, le code prévoit jusqu'à environ 60 000 appels gateway et 60 000 RPC Arena par minute avant backoff et latence. Pour 5 000 simultanés, ce serait 300 000/minute; ce scénario n'a pas été testé et ne constitue pas une capacité revendiquée. Le nombre de joueurs simultanés n'est pas déduit de 5 000 étudiants actifs mensuels.
- **Egress et logs :** aucune mesure en octets ni compte de logs n'est disponible dans le dépôt. Le proxy ajoute un trajet navigateur↔Vercel↔Arena; il réduit la charge du principal mais ne réduit pas les invocations Vercel. Les routes ne journalisent pas explicitement le contenu des requêtes.

## Ce qui réduirait les appels Vercel

Le proxy actuel est conservé pour empêcher l'exposition de la clé secrète et pour réutiliser l'authentification principale. Une future voie directe navigateur→Supabase Arena exigerait un JWT Arena utilisateur de courte durée signé côté serveur et une configuration compatible côté projet Arena; les variables actuellement présentes ne comprennent pas le secret de signature JWT. Aucun secret ni réglage Supabase n'est supposé, modifié ou activé. Ne pas basculer vers cette architecture avant validation de son modèle RLS et de révocation.

## Statut

Les taux ci-dessus sont des projections de code. Le test `tests/arena-independent/load-sim.mjs` est un modèle mémoire sans Vercel, Postgres, réseau, latence ni vraie concurrence. Pour obtenir des mesures réelles, il faudra un environnement isolé instrumenté et des compteurs de fonctions, appels RPC, octets transférés et erreurs; aucune charge ne doit être envoyée à la production.
