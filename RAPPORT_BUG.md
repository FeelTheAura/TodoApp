# BUG

| Gravité | Priorité | Bug | État | Emplacement | Réglé |
|---|---|---|---|---|---|
| Critique | P0 | Les tâches peuvent encore être modifiées après la déconnexion | Assigné (David) | Accueil | ✅ Oui |
| Majeure | P1 | Après la déconnexion, la page des tâches reste affichée | Assigné (David) | Accueil | ✅ Oui |
| Majeure | P1 | Aucune demande de confirmation lors de la suppression du compte | Assigné (Latif) | Mon profil | ✅ Oui |
| Majeure | P1 | Les tâches d'un utilisateur ne sont pas supprimées de la base de données lors de la suppression de son compte | Assigné (David) | Mon profil | ✅ Oui |
| Majeure | P2 | Le champ "NPA" accepte des lettres | Assigné (Latif) | Mon profil | ✅ Oui |
| Mineure | P2 | Aucun message n'indique que les modifications ont été enregistrées après un clic sur "Modifier" dans le profil | Assigné (Latif) | Mon profil | ✅ Oui |
| Mineure | P2 | Le texte "Aucune tâche" ne s'adapte pas au thème clair/sombre | Assigné (David) | Accueil | ✅ Oui |
| Mineure | P2 | Une tâche dont le texte est trop long dépasse de l'écran | Assigné (David) | Accueil | ✅ Oui |
| Mineure | P3 | Le message d'erreur du mot de passe indique "au moins 5 caractères" alors que la règle en exige 8 | Assigné (David) | Signup | ✅ Oui |
| Mineure | P3 | "Mon Profile" : il y a un "e" en trop à la fin de "profil" et le "P" de profil ne devrait pas prendre de majuscule | Assigné (David) | Mon profil | ✅ Oui |
| Mineure | P3 | Le champ "Lieu" accepte des chiffres | Assigné (Latif) | Mon profil | ✅ Oui |
| Mineure | P3 | Les bordures latérales du site ne s'étendent pas sur toute la hauteur de la page | Assigné (Latif) | Accueil | ✅ Oui |
| Majeure | P3 | Le lien "Mot de passe oublié" ne fonctionne pas | Assigné (Latif) | Login | ❌ Non |
| Mineure | P3 | Quand l'email est déjà utilisé, le message d'erreur contient une faute : "exist déjà!" au lieu de "existe déjà" | Assigné (Latif) | Signup | ❌ Non |
| Majeure | P1 | À la connexion, le message d'erreur n'est pas le même selon que l'email existe ou non, ce qui permet de savoir si un compte existe | Assigné (Latif) | Login | ❌ Non |
| Critique | P0 | Un utilisateur connecté peut cocher ou supprimer les tâches d'un autre utilisateur | Assigné (David) | Accueil | ✅ Oui |
| Critique | P0 | En appelant directement le serveur, on peut changer le texte d'une tâche ou l'attribuer à un autre utilisateur | Assigné (David) | Accueil | ✅ Oui |
| Majeure | P2 | Sans être connecté, l'ajout d'une tâche ne reçoit jamais de réponse du serveur | Assigné (David) | Accueil | ✅ Oui |
| Majeure | P2 | La modification d'une tâche avec un identifiant invalide ne reçoit jamais de réponse du serveur | Assigné (David) | Accueil | ✅ Oui |
| Majeure | P2 | La modification d'une tâche qui n'existe pas est signalée comme réussie au lieu de renvoyer une erreur | Assigné (David) | Accueil | ✅ Oui |
| Critique | P0 | En appelant directement le serveur, on peut changer l'email et le mot de passe d'un compte sans vérification, et le nouveau mot de passe est enregistré en clair | Assigné (Latif) | Mon profil | ❌ Non |
| Majeure | P2 | Sans être connecté, la lecture, la modification et la suppression du profil ne reçoivent jamais de réponse du serveur | Assigné (Latif) | Mon profil | ❌ Non |
| Critique | P0 | La suppression d'un compte fait planter le serveur, qui devient indisponible pour tous les utilisateurs | Assigné (Latif) | Mon profil | ❌ Non |
| Mineure | P3 | Le lien de déconnexion du menu contient une faute : "Déconnection" au lieu de "Déconnexion" | Assigné (David) | Menu | ✅ Oui |
| Mineure | P3 | Après la suppression du compte, l'utilisateur arrive sur la page d'inscription au lieu de la page de connexion | Assigné (David) | Mon profil | ✅ Oui |
| Critique | P0 | Après la déconnexion, l'ancien jeton permet encore de lire, modifier et supprimer le profil | Assigné (David) | Mon profil | ✅ Oui |
