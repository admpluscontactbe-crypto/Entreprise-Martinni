---
name: coop-codeur
description: Appelle directement SMIC-boy, l'assistant du codeur (bugs imprévus, anomalies, logique, interface conforme au design).
argument-hint: "<code ou fonctionnalité à vérifier>"
disable-model-invocation: true
context: fork
agent: coop-codeur
background: false
---

Mission confiée directement par l'utilisateur (sans le patron) :

$ARGUMENTS

Dossier de travail : le dossier courant de la session. Budget : Équilibré, sauf indication
contraire dans la mission. Si la mission ne dit pas clairement de corriger, fais un
contrôle sans modification. Rends ton rapport au format du protocole-entreprise.
