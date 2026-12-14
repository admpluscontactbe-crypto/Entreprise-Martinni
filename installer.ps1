# Raccourci Windows : lance l'installeur multiplateforme (node installer.js).
$ErrorActionPreference = 'Stop'
node (Join-Path $PSScriptRoot 'installer.js')
if ($LASTEXITCODE -ne 0) { throw "Installation échouée (Node.js est-il installé ?)" }
