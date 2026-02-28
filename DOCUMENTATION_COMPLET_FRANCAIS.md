1. Présentation de l’application

Application web interne pour l'agence Violet Vision, destinée à :

Gestion des Commandes, Devis, Factures, Services, Clients, et Équipe.

Génération automatique des Devis et Factures.

Suivi des tâches des collaborateurs.

Gestion de packs et sub-services.

Deux rôles : Admin (accès total) et Membre / Collaborateur (accès limité aux tâches assignées).

Tech Stack :

Frontend : React + Vite + TailwindCSS

Backend : Node.js + Express

Database : MongoDB Atlas

L’application comporte deux interfaces distinctes :

Interface Admin :

Créer, modifier, supprimer Commandes / Services / Clients / Membres.

Générer Devis et Factures.

Suivi des tâches par collaborateur.

Chat interne avec notifications.

Interface Membre :

Consulter les services assignés.

Mettre à jour le statut des tâches (En attente, En cours, Bloqué, Terminé).

Chat avec Admin et collègues.

2. Prérequis

Éditeur de code (VS Code recommandé)

Node.js v22.13.0, npm 11.0.0

MongoDB Atlas

3. Installation
Backend
cd backend
npm install
node server.js   # ou npx nodemon server.js

Frontend
cd frontend
npm install
npm run dev

Accès

http://localhost:5173

4. Base de données

MongoDB Atlas (NoSQL)

Backup / Restore : mongodump / mongorestore

5. Authentification et sécurité

Auth via email + mot de passe

JWT pour sécuriser les routes.

Deux rôles : Admin / Membre

Permissions :

Admin : créer / modifier / supprimer toutes données

Membre : accès aux tâches assignées

6. Flux de fonctionnement
6.1 Devis (Quotes)

Chaque client a un devis Brouillon → devient Validé quand converti en Commande.

Numérotation structurée : DEV-0100-20260127

Création : bouton Créer un devis → choix client Particulier / Entreprise

Formulaires spécifiques selon type client

Client Entreprise :

Nom, SIRET, Adresse, Téléphone, Email

Contact : Nom, Fonction, Téléphone, Email

Facturation : Mode de paiement, TVA, Adresse facturation/livraison

6.2 Commandes (Orders)

Conversion d’un devis en commande → status Devis : Brouillon → Validé

Client peut ajouter ou retirer des services

Prix mis à jour automatiquement

Étape 2 : attribution des services aux collaborateurs

Relation many-to-many (plusieurs collaborateurs pour un service et vice-versa)

6.3 Packs & Services

Packs contiennent plusieurs services / sub-services

Ajouter un service : success dialog/modal

Sub-services affichés au-dessus du Hero Slider

Bouton Créer Devis visible uniquement dans Catalogue

6.4 Factures (Invoices)

Générées depuis commandes

Numérotation structurée : FAC-079-20260127

Inclut TVA, remise, frais supplémentaires

Possibilité de suppression et régénération

7. Dashboard & Smart Dashboard

Affiche en temps réel :

Chiffre d’affaires

Nouveaux clients

Commandes actives

Devis négociés

Hero Slider dynamique : 100% width, hauteur ajustée

Buttons sous Slider : Créer Commande, Consulter Services, Générer Devis

Filtrage / recherche sur toutes les listes (clients, devis, commandes, factures, services)

8. UI / Styling

Pages : Dashboard, Commandes, Devis, Catalogue, Factures, Équipe → background blanc

Hero Slider : responsive, buttons avec hover / click effects

Listes devis = listes factures : design cohérent

Collaborateurs : afficher nom plutôt que email

Sub-services : container unique avec background personnalisable

Dark / Light Mode :

Toggle disponible sidebar / header

Sidebar, Header, Text, Hero Slider → couleurs adaptées

Buttons, dialogs et notifications s’adaptent

9. Chat & Messaging System

Envoi / réception messages Admin ↔ Membres

Derniers messages en haut (reverse order)

Notifications pour nouveaux messages

Support fichiers

Couleurs différentes pour Admin / Member

Edit / Delete messages (Moi seulement, ou Delete pour tous)

Liste des membres / conversations triée par activité

10. Backend & API

Node.js + Express

API REST :

CRUD Clients / Services / Packs / Devis / Commandes / Factures

Chat : envoyer messages, fetch conversations, update read status

Laravel (pour messaging si besoin) : table Messages avec sender_id, receiver_id, content, file_path, is_read, created_at

11. UI/UX supplémentaires

Buttons & icons : hover, click, rotation, agrandissement

Success dialogs/modal pour toutes actions (Add/Edit/Delete)

Prévisualisation et téléchargement automatique des PDF pour Devis / Factures

Hero Slider et Dashboard responsive et interactif

Dark/Light mode sur tout le site, avec gestion dynamique des couleurs

Notifications visibles dans header avec badge

