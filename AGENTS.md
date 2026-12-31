# MesaRPG (Anomalia) — Regras de Arquitetura e Código

Estas regras valem para **todas** as alterações futuras neste repositório (`d:\RpgOnline` e espelho `d:\RpgOnline\animamochi`).

## 1. Arquitetura Modular e Enxuta (Zero-Build)
- O projeto é **100% HTML + CSS + ES Modules nativos** (sem bundler/build) com Firebase Realtime Database `10.14.1`.
- **`board.js` é apenas o maestro** (canvas, câmera, sincronização Firebase, input de ponteiro e ligação entre módulos). **Nunca** adicione novas regras de combate, cálculos longos ou novos sistemas direto dentro do `board.js`.
- **Cada domínio tem seu próprio módulo pequeno e focado:**
  - `rules.js` — atributos, derivados, tamanho, dano, defesa, carga, condições.
  - `talent-hooks.js` — **porta única** para todos os talentos e falhas que alteram combate, movimento, ZoC, defesa ou terreno. Nunca espalhe `if (hasTalent(...))` pelo `board.js`.
  - `board-grid.js` — geometria hex/quadrado, distâncias, linhas, AoE.
  - `board-path.js` — pathfinding, custos de terreno difícil, altura, PA.
  - `board-zoc.js` — Zona de Controle, Flanqueamento, Ataque de Oportunidade e Parar Movimento.
  - `board-actions.js` — Ataque em Movimento, Empurrar, Reequilibrar e manobras de campo.
  - `board-defense.js` — Loop de Defesa, Crítico (1.5× base), dano por parte do corpo e checagem de vitalidade (`Cabeça`/`Corpo`).
  - `board-grapple.js` — lógica pura de Agarrar / Mover / Arremessar / Sufocar.
  - `board-traps.js` — lógica pura de armadilhas e triggers.
  - `board-climb.js` — lógica pura de escalada e queda.
  - `board-rolls.js` — LoS e filtros de alvo.
  - `board-combat.js` — ordem de iniciativa e turnos.

## 2. Regras de Ouro para Novos Módulos
1. **Funções puras primeiro:** se uma regra só depende de dados (ficha, mapa, tokens, células), exporte como função pura sem DOM e sem Firebase.
2. **Injeção de contexto (`ctx`):** se um módulo precisar de UI ou efeitos colaterais (salvar patch, log de combate, rolar dado, VFX), crie uma factory `createXxxController(getDeps)` que recebe apenas os callbacks mínimos necessários — nunca acesse variáveis globais soltas nem o Firebase diretamente.
3. **Alvo de tamanho:** manter novos scripts abaixo de **~400–600 linhas** cada. Se crescer além disso, divida por responsabilidade antes de continuar empilhando.
4. **Cuidado com objetos crus de `maps[id]` / `tokens[id]`:** sempre normalize `{ id, ...obj }` quando ler direto do dicionário.

## 3. Fluxo de Entrega Obrigatório
- Validar balanceamento de delimitadores (`{}`, `()`, `[]`) em todos os `.js`/`.css` alterados e `ConvertFrom-Json` em `database.rules.json`.
- Sempre incrementar a string de cache `?v=...` nos imports alterados (`index.html`, `app.js`, `board.js`, etc.).
- Sempre copiar os arquivos novos/modificados para `d:\RpgOnline\animamochi\` (nunca sobrescrever `animamochi\CNAME`).
- Nunca rodar `git push` automaticamente sem pedido explícito do usuário.
