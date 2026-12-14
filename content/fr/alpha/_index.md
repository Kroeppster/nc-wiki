---
title: "Alpha – fonctions en test"
geschuetzt: true
# Kein RSS-Feed (siehe content/fr/mitglieder/_index.md).
outputs: ["html"]
---

Cette page **ne fait pas partie du site public**. On y trouve de nouvelles
fonctions tant qu'elles ne sont pas encore validées – pour les essayer, les
pousser dans leurs retranchements et les évaluer avant qu'elles n'arrivent sur
une vraie page.

Elle est protégée par le même mot de passe que l'espace membres, n'est liée
dans aucun menu, ne figure pas dans le plan du site et n'est pas trouvée par
la recherche. Les moteurs de recherche reçoivent en plus un `noindex`.

*Ce qui figure ici peut disparaître ou changer à tout moment.*

## Objets dans l'espace (générateur)

Génère de nouveaux exercices pour « Objets dans l'espace » : un cube transparent
contenant un objet, à gauche la position de départ, à droite après deux
mouvements, avec cinq combinaisons de flèches dont une seule est juste. Les
images sont créées directement dans le navigateur, chaque jeu est nouveau. Des
objets réels (marteau, chaise, tasse, clé, champignon, locomotive, avion,
cactus, clé plate), des blocs de construction, des cubes à lettres et des
billes de métal, ainsi que des formes libres (tube, cristal à pointes, anneaux
entrelacés, molécule, blocs, éclaboussure) – tout en niveaux de gris comme
dans le cahier, mais avec des surfaces variées : chrome, métal mat, bois, pierre, laque. Trois niveaux : « facile »
avec des formes bien reconnaissables et des mauvaises réponses simples,
« difficile » avec des mauvaises réponses proches de la bonne. À
l'écran avec chronomètre et évaluation, imprimé comme une série d'exercices
avec feuille de réponses et solutions.

À évaluer : **les exercices sont-ils faisables et réalistes ?** Voit-on assez
bien l'objet pour reconnaître sa position ? Les exercices sont-ils trop faciles
ou trop difficiles par rapport à nos séries ? La solution est-elle toujours
juste – et y a-t-il des exercices où deux réponses semblent identiques ?

```baustein
raum-generator
```
