---
name: codeur
description: Appelle directement ParlonsCyber, le codeur de l'équipe « entreprise » (code de qualité, optimisé, sûr).
argument-hint: "<tâche de code>"
disable-model-invocation: true
context: fork
agent: codeur
background: false
---

Mission confiée directement par l'utilisateur (sans le patron) :

$ARGUMENTS

Dossier de travail : le dossier courant de la session. Budget : Équilibré, sauf indication
contraire dans la mission. Rends ton rapport au format du protocole-entreprise. Toute
demande de permission ou recommandation « ultra » sera transmise à l'utilisateur.
