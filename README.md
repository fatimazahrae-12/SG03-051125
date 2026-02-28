## 📝 Présentation de l’application

Application web de gestion interne pour l'agence Violet Vision :
- Gestion des commandes, services, membres, clients.
- Génération automatique des devis et des factures.
- Suivre les tâches des collaborateurs.
- Deux rôles : **Admin** et **Membre**
- Tech stack : React + Vite + TailwindCSS (Frontend), Node.js + Express (Backend), MongoDB Atlas (Database)


L’application comporte deux interfaces distinctes :
- Interface Admin : permet de gérer et créer des commandes (contenant des services à réaliser), gérer les membres, les services, les clients, et générer des devis et des factures, suivre l’avancement des tâches, clôturer les commandes (signaler comme livrées).

- Interface Membre (Collaborateur) : permet aux membres de consulter les services qui leur sont assignés et de marquer l’avancement de réalisation ses tâches.


## Prérequis

- Un éditeur de code 
- Node.js [ Version utilisé par l'autheur => node version : v22.13.0  - npm version : 11.0.0 ]
- MongoDB Atlas


## Installation du backend

- cd backend
- npm install
- node server.js || npx nodemon server.js


## Installation du frontend

- cd frontend
- npm install
- npm run dev


## Accés à l'application

- http://localhost:5173


## Frontend (Interface utilisateur)

- Développé avec React (via Vite pour un démarrage rapide et des performances optimisées).

- TailwindCSS est utilisé pour la mise en page et le design.

- Remixicon est utilisé pour les icônes.

- L'application est 100% web.


## Backend (Serveur et API)

Développé avec Node.js et Express.

L’architecture est basée sur une API REST qui communique avec la base de données MongoDB.


## Base de données

Base de données NoSQL MongoDB, hébergée sur MongoDB Atlas (connexion via URI sécurisé).

## Backup

🧰 Sauvegarde et restauration de la base MongoDB avec mongodump / mongorestore

🔹 1. Installation de MongoDB Database Tools

MongoDB fournit des outils en ligne de commande pour exporter et importer des bases de données.

📦 Télécharger les outils :

➡️ https://www.mongodb.com/try/download/database-tools

Choisir votre système d’exploitation (Windows, macOS, Linux)

Télécharger le fichier .zip

Extraire le contenu dans un dossier, par exemple : C:\MongoDBTools\

🔹 2. Ajout des outils au PATH (Windows)

Pour utiliser les commandes dans n'importe quel terminal :

Ouvrir "Modifier les variables d’environnement système" via le menu Démarrer

Cliquer sur "Variables d’environnement"

Modifier la variable Path dans "Variables système"

Ajouter un nouveau chemin :

C:\MongoDBTools\bin

Valider avec OK sur toutes les fenêtres

Fermer et rouvrir le terminal

🔹 3. Vérification de l’installation

Ouvrir un terminal (CMD ou PowerShell) et taper :

mongodump --version
mongorestore --version

Si la version s’affiche, l’installation est correcte ✅

🔄 4. Exporter une base MongoDB avec mongodump

Permet de sauvegarder une base de données complète (collections + documents).

📌 Syntaxe :
mongodump --uri="mongodb+srv://<user>:<password>@cluster0.mongodb.net/..." --out=./backup/

<user> et <password> : identifiants MongoDB

--out=./backup/ : dossier de sortie pour la sauvegarde

🔁 5. Restaurer une base MongoDB avec mongorestore

Permet de restaurer une base sauvegardée avec mongodump.

📌 Syntaxe :
mongorestore --uri="mongodb+srv://<user>:<password>@cluster0.mongodb.net/" ./backup/

Le dossier ./backup/ doit contenir la structure générée par mongodump

## Authentification et sécurité

Système d’authentification via email et mot de passe, sécurisé par JWT (JSON Web Tokens).

Deux rôles utilisateurs :
- Admin : accès total
- Membre : accès restreint aux tâches assignées


## Flux de fonctionnement

🔹 Étape 1 : Création d’une commande (par l'admin)

L’admin sélectionne un client existant ou en ajoute un nouveau.

Il sélectionne les services à inclure dans la commande.

Il assigne chaque service à un ou plusieurs membres (et un membre peut être affecté à plusieurs services).

Il saisit les informations comptables : TVA, remise, frais supplémentaires.

En cliquant sur "Terminer", la commande est créée et un devis est automatiquement généré.

🔹 Étape 2 : Gestion des données

L’admin peut ajouter, modifier ou supprimer des :

- clients

- services

- membres

!! Attention : la suppression d’un client entraîne la suppression de toutes ses commandes.

🔹 Étape 3 : Facturation

Une facture peut être générée à partir d’une commande.

Elle inclut également TVA, remise et frais supplémentaires.

Une facture peut être supprimée et regénérée à tout moment.

🔹 Étape 4 : Espace membre

Le membre peut consulter la liste de services (tâches) qui lui sont assignés.

Il peut mettre à jour le statut d’avancement de chaque tâche :

- En attente
- En cours
- Bloqué
- Terminé