# Wraeclast Survivors

Um jogo no estilo *Vampire Survivors* ambientado em Wraeclast (Path of Exile). Escolha entre 6 classes (Witch, Marauder, Ranger, Duelist, Templar e Shadow) e sobreviva a hordas de monstros, cinco chefes com duas fases e ciclos infinitos.

Destaques: gráficos em voxel 3D (toda a pixel art virou modelos de blocos), câmera orbital estilo FFXIV/WoW, personagem permanente por classe, cidade com NPCs (armeiro, orbs, bancada de crafting, baú, missões e Cartógrafo do Atlas), 15 áreas em 5 atos, checkpoints, chefes com ataques telegrafados no chão (estilo FFXIV), super horda após o chefe, itens com 10 espaços e crafting por orbs, ascendências no nível 20 e gemas ligadas (até o nível 20).

Tudo é gerado por código: arte em pixel art, efeitos, música, sons e o terreno das áreas (rochas, ruínas e muros em voxels, que bloqueiam a passagem e que a horda contorna). As únicas dependências são o three.js e o FastNoiseLite, carregados pela internet.

## Como jogar

| Tecla | Ação |
|---|---|
| WASD / setas | mover, relativo à câmera (as magias disparam sozinhas) |
| Arrastar o mouse | girar a câmera (estilo FFXIV / WoW) · duplo clique: câmera atrás do personagem · Z / C também giram |
| Roda do mouse | zoom (de bem perto até visão do alto) |
| 1, 2, 3 | escolher carta no level up |
| Q | Life Flask |
| E | Interagir (NPCs, portas, portais, checkpoints) |
| I | inventário (não pausa) |
| Tab (segurar) | mapa |
| Esc / P | pausa e configurações |
| M | som |
| G | efeitos de tela |
| F3 | painel de desempenho (FPS, tempo de lógica e de desenho, monstros, draw calls) |
| Botão direito num item | crafting com Orbs e desmanchar |

**Controle:** analógico esquerdo move, analógico direito gira a câmera, A confirma e interage, B volta, X frasco, A interagir, RB inventário, LB (segurar) mapa, Start pausa,.
**Celular:** joystick na metade esquerda da tela e botões nos cantos; toque num item abre o crafting.

## Primeira fase (praia de chegada)

Um personagem novo começa na praia, com o relógio e a mesma quantidade de monstros das áreas. Aos 2:00 chega o chefe da praia (Hillock) e, quando ele cai, abre-se um portal: é a única forma de ir para a cidade pela primeira vez (o portão da praia fica trancado, e o Esc leva ao menu principal). Morrer antes do chefe recomeça a praia; morrer depois dele, na super horda, já leva à cidade. Depois disso, o Esc volta à cidade a partir de qualquer área.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie esta pasta inteira (`index.html`, as pastas `js/` e `css/`, os ícones, `manifest.webmanifest`, `sw.js`, `README.md` e `supabase.sql`).
2. No repositório, abra **Settings → Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`.
3. Em um ou dois minutos o jogo fica disponível em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Estrutura do código

O `index.html` tem só a página (HTML) e um pequeno carregador. O estilo fica em `css/style.css` e o jogo em `js/`, em arquivos carregados nesta ordem (todos compartilham o mesmo escopo global, como se fossem um arquivo só):

| Arquivo | Conteúdo |
|---|---|
| `core.js` | utilidades, renderizador, câmera e luzes |
| `art.js` | desenho de pixel art e conversão de sprites em voxels |
| `sprites.js` | personagens, monstros e chefes |
| `scenery.js` | chão, decoração e vento |
| `audio.js` | sons e música procedurais, configurações salvas |
| `world.js` | biomas, pós-processamento e clima |
| `hud.js` | ícones, orbes, minimapa e mapa grande |
| `data.js` | classes, skills, itens, ascendências |
| `entities.js` | personagem permanente, partículas, monstros |
| `fx.js` | efeitos, marcas no chão, corpos |
| `skills.js` | as skills das 6 classes |
| `progress.js` | XP, cartas, pontuação, drops, inventário, HUD |
| `meta.js` | placar, eventos, conquistas, Atlas, controle e toque |
| `zones.js` | cidade, áreas, chefes e ataques telegrafados |
| `terrain.js` | terreno em voxels, colisão e flow field |
| `main.js` | laço principal, painéis da cidade, câmera, teclado |
| `perf.js` | painel F3 e teste de desempenho |

Como os arquivos rodam em sequência, um arquivo não pode usar *durante o carregamento* algo que só é criado num arquivo seguinte (dentro de funções chamadas depois, pode).

## Terreno das áreas

A praia de chegada, cada área e cada mapa do Atlas é uma arena com cerca de 120 unidades de diâmetro (`ARENA_R` em `js/terrain.js`), fechada por paredões de rocha, com rochas, ruínas e muros gerados com FastNoiseLite a partir de uma semente fixa: o mapa é o mesmo sempre que você volta. A cidade usa o mesmo sistema para a muralha, as casas dos NPCs (com interior e telhado que some quando você entra) e o bairro de fora; as casas ficam na lista `HOUSES` do mesmo arquivo.

- **Greedy meshing:** o mundo é dividido em chunks de 32×32 blocos, carregados em volta do personagem. Cada chunk vira uma única malha em que faces vizinhas iguais são fundidas.
- **Colisão:** você e os monstros não atravessam os blocos. Espíritos voam por cima. Pedras e muros com 2 blocos ou mais de altura bloqueiam os tiros dos monstros (servem de cobertura). As suas skills passam por cima.
- **Flow field:** algumas vezes por segundo o jogo calcula a distância de cada célula, num raio de 56 unidades, até o personagem. Monstros sem linha de visão seguem esse mapa e contornam os obstáculos. O custo não cresce com o tamanho da horda.

## Testar o desempenho

Abra o jogo com `?bench` no fim do endereço (ou digite `bench()` no console). O teste entra numa área do Ato V, enche a tela com a horda máxima (600 monstros), deixa o personagem invulnerável, anda em círculos e mede 10 segundos. O resultado aparece no painel F3 e no console. Com `?perf` o painel já abre ligado.

## Placar global (opcional, gratuito)

O GitHub Pages só hospeda arquivos: ele não consegue gravar recordes enviados pelos jogadores. Sem configuração, o top 10 fica salvo no navegador de cada jogador. Para um top 10 compartilhado por todos:

1. Crie uma conta e um projeto em [supabase.com](https://supabase.com).
2. Abra **SQL Editor**, cole o conteúdo de `supabase.sql` e clique em **Run**. Isso cria a tabela, as permissões e a regra que mantém só os 10 melhores.
3. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.
4. No arquivo `js/meta.js`, procure `const LB={url:'',key:''};` e preencha:
   ```js
   const LB={url:'https://xxxx.supabase.co',key:'SUA-CHAVE-ANON'};
   ```
5. Envie o `js/meta.js` atualizado para o GitHub.

A chave *anon* é pública por natureza e pode ficar no código. As regras do `supabase.sql` só permitem ler e inserir recordes, nunca apagar ou editar.

Como a pontuação é calculada no navegador, alguém com conhecimento técnico consegue enviar um recorde falso. Para um jogo casual entre amigos isso costuma bastar.

## Instalar como app (celular e PC)

O jogo é um PWA: depois de publicado no GitHub Pages (HTTPS), ele pode ser instalado.

- **Android (Chrome):** abra o site e toque em **Instalar app** no menu do jogo (ou ⋮ → *Instalar app*). Ele abre em tela cheia, deitado, com ícone próprio.
- **iPhone (Safari):** toque em **Compartilhar** → **Adicionar à Tela de Início**.
- **PC (Chrome/Edge):** ícone de instalação na barra de endereço.

O jogo continua precisando de internet: o service worker (`sw.js`) não guarda nada em cache, então sempre carrega a versão mais nova.

## Celular

- Arraste a metade esquerda da tela para andar (joystick flutuante) e a metade direita para girar a câmera.
- Botões à direita: frasco, interagir, mapa (toque abre e fecha), itens e zoom **+ / −**. Dois dedos fazem pinça para o zoom.
- Botão **Tela cheia** no menu. Melhor jogar deitado.
- Para testar a interface de toque no PC, abra o jogo com `?touch=1` no fim do endereço.

## Como funciona o jogo agora

1. **Praia → cidade:** o personagem novo chega à praia e anda até o portão. A cidade é zona segura.
2. **Porta de saída:** leva à área mais avançada que você liberou (ou a áreas com checkpoint ativado).
3. **Na área:** ondas infinitas que ficam mais fortes com o tempo, enquanto a XP por monstro não muda. O **guardião chega aos 2:00**; ao derrotá-lo abre-se um **portal** e começa a **super horda** (opcional).
4. **Sair:** pelo **portal** (mantém o progresso; a área reseta) ou por **Esc → Voltar à cidade** (perde o progresso da área). Morrer também perde o progresso, e tira 10% da XP do nível se o guardião ainda estava vivo.
5. **Cartógrafo:** aparece na cidade depois de derrotar Kitava e abre o Atlas.
6. **Salvamento:** fica no navegador. Use **Exportar save / Importar save** no menu para levar para outro aparelho ou guardar uma cópia.
7. A **árvore de passivas** está desativada (`TREE_ON=false` no código).
