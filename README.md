# Wraeclast Survivors

Um jogo no estilo *Vampire Survivors* ambientado em Wraeclast (Path of Exile). Escolha entre 6 classes (Witch, Marauder, Ranger, Duelist, Templar e Shadow) e sobreviva a hordas de monstros, cinco chefes com duas fases e ciclos infinitos.

Destaques: ascendências no nível 20, gemas de suporte ligadas a cada skill, evoluções Vaal, itens com crafting por Orbs, Atlas de mapas, eventos (santuários, Brechas, caravanas), árvore de passivas permanente, conquistas com títulos, placar top 10, e suporte a controle e celular.

Tudo é gerado por código, em um único `index.html`: arte em pixel art, efeitos, música e sons. A única dependência é o three.js, carregado pela internet.

## Como jogar

| Tecla | Ação |
|---|---|
| WASD / setas | mover (as magias disparam sozinhas) |
| 1, 2, 3 | escolher carta no level up |
| Q | Life Flask |
| R | Vaal Storm Call |
| I | inventário (não pausa) |
| Tab (segurar) | mapa |
| Esc / P | pausa, árvore de passivas e configurações |
| T | árvore de passivas |
| M | som |
| G | efeitos de tela |
| Botão direito num item | crafting com Orbs e desmanchar |

**Controle:** analógico move, A confirma, B volta, X frasco, Y Vaal, RB inventário, LB (segurar) mapa, Start pausa, Select árvore.
**Celular:** joystick na metade esquerda da tela e botões nos cantos; toque num item abre o crafting.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie esta pasta (`index.html`, `README.md`, `supabase.sql`).
2. No repositório, abra **Settings → Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`.
3. Em um ou dois minutos o jogo fica disponível em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Placar global (opcional, gratuito)

O GitHub Pages só hospeda arquivos: ele não consegue gravar recordes enviados pelos jogadores. Sem configuração, o top 10 fica salvo no navegador de cada jogador. Para um top 10 compartilhado por todos:

1. Crie uma conta e um projeto em [supabase.com](https://supabase.com).
2. Abra **SQL Editor**, cole o conteúdo de `supabase.sql` e clique em **Run**. Isso cria a tabela, as permissões e a regra que mantém só os 10 melhores.
3. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.
4. No `index.html`, procure `const LB={url:'',key:''};` e preencha:
   ```js
   const LB={url:'https://xxxx.supabase.co',key:'SUA-CHAVE-ANON'};
   ```
5. Envie o `index.html` atualizado para o GitHub.

A chave *anon* é pública por natureza e pode ficar no código. As regras do `supabase.sql` só permitem ler e inserir recordes, nunca apagar ou editar.

Como a pontuação é calculada no navegador, alguém com conhecimento técnico consegue enviar um recorde falso. Para um jogo casual entre amigos isso costuma bastar.

## Instalar como app (celular e PC)

O jogo é um PWA: depois de publicado no GitHub Pages (HTTPS), ele pode ser instalado.

- **Android (Chrome):** abra o site e toque em **Instalar app** no menu do jogo (ou ⋮ → *Instalar app*). Ele abre em tela cheia, deitado, com ícone próprio.
- **iPhone (Safari):** toque em **Compartilhar** → **Adicionar à Tela de Início**.
- **PC (Chrome/Edge):** ícone de instalação na barra de endereço.

O jogo continua precisando de internet: o service worker (`sw.js`) não guarda nada em cache, então sempre carrega a versão mais nova.

## Celular

- Arraste a metade esquerda da tela para andar (joystick flutuante).
- Botões à direita: frasco, Vaal, mapa (toque abre e fecha), itens e zoom **+ / −**. Dois dedos fazem pinça para o zoom.
- Botão **Tela cheia** no menu. Melhor jogar deitado.
- Para testar a interface de toque no PC, abra o jogo com `?touch=1` no fim do endereço.
