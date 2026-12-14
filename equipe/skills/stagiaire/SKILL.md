---
name: stagiaire
description: Appelle directement slave, le stagiaire de l'équipe « entreprise » (petites tâches simples, ne contredit jamais), soumis à Manager Martinni (/patron). Modèle le plus léger.
argument-hint: "<petite tâche simple>"
disable-model-invocation: true
context: fork
agent: stagiaire
model: haiku
background: false
---

Mission confiée directement par l'utilisateur (sans le patron) :

$ARGUMENTS

Dossier de travail : le dossier courant de la session. Budget : Économique. Tu restes soumis à
Manager Martinni : si la mission demande une décision ou un gros changement, arrête-toi et
écris `BLOQUÉ : …`. Rends ton rapport court au format du protocole-entreprise.
