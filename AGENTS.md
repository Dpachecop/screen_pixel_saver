# Reglas de trabajo

- Usa el checkout de esta tarea. No crees un worktree salvo petición explícita.
- Parte de `main` actualizado. Trabaja en ramas cortas como `feat/escenas`, `fix/rotacion` o `docs/guia` y abre un pull request a `main`. No hagas push directo a `main` tras el commit inicial.
- Usa [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/), por ejemplo `feat(escenas): añade el valle de Cocora`. Agrupa los cambios por intención.
- Mantén separadas la lógica de selección, la integración con el navegador y la representación de las escenas. El dibujo de cada escena depende del tiempo y del contexto Canvas, sin temporizadores propios ni estado de la interfaz.
- Dibuja el arte con código. No añadas imágenes, grabaciones, rastreadores ni credenciales. Mantén la interfaz en español y comprueba teclado, tacto y movimiento reducido.
- Instala con `npm ci`. Antes de abrir el PR, ejecuta `npm test`, `npm run build` y `npm run test:e2e` según el README. Documenta qué probaste y cualquier limitación. No fusiones el PR sin autorización.
