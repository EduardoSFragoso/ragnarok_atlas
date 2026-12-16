# Handoff — como o Ragnarok Atlas funciona agora

Documento para a IA (ou pessoa) que vai continuar mexendo no repositório. Leia inteiro antes da primeira alteração:
a estrutura do código mudou bastante em relação às versões antigas (que tinham um `app.js` único de ~2.900 linhas).
As **regras gerais de desenvolvimento** ficam no `AGENTS.md` (raiz), a **checklist de auditoria de infraestrutura**
em `docs/auditoria-infra.md` e o **checklist de configuração do repositório (ruleset, Pages, Actions)** em
`docs/configuracao-repositorio.md`; este arquivo é o manual técnico que os três referenciam.

Tudo aqui foi conferido no repositório. Quando algo daqui contradisser o código, o código vence — e corrija este arquivo.

## 1. O que é

Guia comunitário em português do **Ragnarök Online LATAM** (equipamentos por episódio, encantamentos, custos e materiais,
reforma de armas, Grau e Refinamento, missões diárias, calculadoras de criação, guia de episódio).

- Site **estático**: HTML + CSS + JS puro, **sem build**. Roda direto no navegador, mas os dados são carregados por
  `fetch`, então abra por um servidor local (`py -m http.server 8000` e `http://localhost:8000`), nunca por `file://`.
- Idioma do site, dos comentários, das docstrings e das mensagens de commit: **português do Brasil**.
- É um projeto de fãs, sem afiliação com a Gravity. **O aviso de fan project (README e página "Fontes & referências")
  não pode ser removido.**
- Quem mantém o repositório trabalha no **Windows** (comandos Python como `py ...`); a CI roda em Linux.

## 2. Como o site é montado

O `index.html` carrega estes scripts, com `defer`, **nesta ordem** (eles são scripts comuns e compartilham o escopo global):

| #   | Arquivo              | Conteúdo                                                                                                                                                                        |
| --- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `js/base.js`         | arquivos de dados (`DATA_FILES`), estado global, utilitários (`$`, `esc`, `fmt`, ícones, busca), injeção de HTML (`defineHTML`), construtor de DOM (`el`) e armazenamento local |
| 2   | `js/dados.js`        | dados carregados, normalização das tabelas (`COL`, `rowsFromJson`) e `loadData()`                                                                                               |
| 3   | `js/tabelas.js`      | tabelas de equipamentos, encantamentos, custos e reformas                                                                                                                       |
| 4   | `js/diarias.js`      | missões diárias e controle de farm                                                                                                                                              |
| 5   | `js/calculadoras.js` | calculadoras, receitas por habilidade, encantamento total                                                                                                                       |
| 6   | `js/reciclagem.js`   | reciclagem do Ep. 19                                                                                                                                                            |
| 7   | `js/refino-grau.js`  | páginas de Refinamento e Grau                                                                                                                                                   |
| 8   | `js/reforma.js`      | página de Reforma e seções recolhíveis                                                                                                                                          |
| 8b  | `js/livros.js`       | página Livros Fantásticos (VR-Books): obras, moedas, buffs, cartões, loja e minimis                                                                                             |
| 8c  | `js/booster.js`      | página Evento Booster: pedras visuais de classe, genéricas e premium, lojas e equipamentos                                                                                      |
| 9   | `js/guia.js`         | Guia de Episódio, `richText`, botão de copiar `/navi`                                                                                                                           |
| 10  | `js/telas.js`        | navegação (`setView`), `render()`, eventos do conteúdo                                                                                                                          |
| 11  | `js/ui.js`           | busca global, menu móvel, tema claro/escuro                                                                                                                                     |
| 12  | `app.js`             | ponto de entrada: guarda de carga, `loadData()` e abertura da visão geral                                                                                                       |

Fluxo de dados: `loadData()` faz `fetch` dos JSONs de `data/` → `rowsFromJson()` monta cada tabela como matriz
(1ª linha = cabeçalho) na ordem de `data/colunas.json` → `resolverColunas()` cria `COL.<tabela>.<campo>` (índices) →
as views leem as células por `r[K.campo]`, onde `K = COL.<tabela>`.

Outras pastas: `data/` (conteúdo, JSON), `assets/icons/` (PNGs de itens, nomeados pelo ID do Divine Pride),
`styles.css`, `tools/` (validação, testes e scripts de manutenção), `.github/workflows/` (CI e um fluxo manual).
A branch `legado` guarda a versão antiga (planilhas TSV) e o conversor TSV → JSON (`tools/converter_tsv_json.py`); não é usada no dia a dia.

## 3. Contratos que não podem quebrar

### 3.1 Colunas das tabelas — `data/colunas.json`

Por tabela: `arquivo`, `colunas` (layout) e `campos` (nome lógico → nome da coluna no JSON). É a **fonte única**; é usado
pelo site (`COL.custo.material`), pelas ferramentas Python (`registros("custo")[i]["material"]`) e pelo validador.

- **Nunca** leia coluna por número (`r[4]`). Use `r[K.nome]` no JS e `r["nome"]` no Python.
- A ordem das colunas dentro dos JSONs e colunas extras **não importam** (só o que está em `colunas.json` é lido).
- Para **renomear** uma coluna num JSON: atualize `colunas` e `campos` em `colunas.json` na mesma alteração.
- Para **usar uma coluna nova** no código: acrescente-a em `colunas` (no fim, para não deslocar nada) e dê um nome
  lógico em `campos`.
- Os JSONs das tabelas **não têm linha de cabeçalho** (as chaves são os nomes das colunas). No navegador a matriz
  ganha o cabeçalho na posição 0, por isso o código faz `.slice(1)`. Em `fabricar_flechas.json` o 1º registro é uma
  linha de título ("Fabricar Flechas"); o site ignora essa linha (`slice(2)`).

### 3.2 Guia de episódio — `data/guia_episodio.json`

Lista de episódios (`id` no formato `ep` + dígitos, único). Cada um tem `titulo`, `requisitos`, `recompensaTotal`,
`principal[]` (capítulos), `secundarias[]`, `diarias{aviso, grupos[]}` e, opcionais: `avisos[]`, `itensNecessarios`
(`embarque` + `nota`), `servicos`, `lojaReputacao`. Capítulos e secundárias aceitam `recompensa`, `desbloqueia`,
`itens[]`, `nota` e `aviso`. Linhas de tabela precisam ter o mesmo número de células que `colunas`.

Marcas de texto (função `richText`, em `js/guia.js`):

| No JSON                | No site                               |
| ---------------------- | ------------------------------------- |
| `{{Nome do Item}}`     | link do item (com ícone, se houver)   |
| `3 × {{Nome do Item}}` | quantidade + link                     |
| `/navi mapa 123/45`    | botão que copia o comando             |
| `!!texto!!`            | aviso crítico (vermelho e sublinhado) |
| `\n`                   | quebra de linha                       |
| `\n- texto`            | bullet (`<ul class="obs-list">`)      |

Convenções de conteúdo: observações com mais de um ponto usam bullets (`- ` no início de cada linha,
separadas por `\n`); o chip `/navi` fica preferencialmente no fim da linha e **sem parênteses** —
use travessão (`— /navi mapa 123/45`) quando o restante continuar a frase. No botão de `/navi`, ao
clicar, o rótulo vira "Copiado ✓" por 2 s (classe `.copied`, cor `--ok`).

**Campo novo no guia** exige três mudanças juntas: o validador (`tools/validar_dados.mjs`, esquema `guiaEpisodio` /
`opcionaisQuest`), o renderizador (`js/guia.js`) e, se for visual, o `styles.css`.

Um passo do guia pode ter `subpassos` (lista opcional, um só nível — subpasso não contém subpasso): cada subpasso é
`{texto, navi?}` e vira uma sublista (`ul.step-sublist`) dentro do `<li>` do passo, com botão de `/navi` próprio.
Suportado pelo validador (`subpasso`/`passo` em `validar_dados.mjs`) e pelo `stepList()` em `js/guia.js`.

Na tabela de `servicos` (e nas demais linhas de tabela do guia), o renderizador usa `linhasNomeadas(t)`
(`js/guia.js`): cada linha vira um objeto lido pelos **nomes** de `colunas` (`r["Serviço"]`, `r["NPC"]`,
`r["Onde (/navi)"]`, `r["Custos"]`, `r["Observação"]`) — nunca por índice. Novas tabelas de linhas do guia
devem seguir o mesmo padrão; reordenar colunas no JSON não pode quebrar o render.

### 3.3 Ícones

Todo ID em `data/itens_divine_pride.json` e em `referencias.json` (`itens_conhecidos`, `ep19_ids`) **precisa** ter
`assets/icons/<id>.png` — o validador reprova se faltar. Para item novo: acrescente `"Nome": ID` em
`itens_divine_pride.json` e rode `py tools/baixar_icones.py` (sem chave de API; baixa só o que falta).

### 3.4 Ordem de carga dos scripts

Um script só pode, **no momento em que carrega**, usar o que foi definido em scripts anteriores. O resto (corpo de
funções, callbacks) roda depois que tudo carregou e pode usar qualquer coisa. Na prática: constantes e código que
executa no topo de um arquivo não podem depender de arquivos posteriores.

- **Novo script**: crie em `js/`, acrescente a tag `<script src="js/x.js?v=0" defer></script>` no `index.html` na posição
  certa e rode `npm run versao`. O ESLint descobre os arquivos pelo `index.html` — não precisa configurar nada.
- Variável `let` de topo reatribuída em **outro** arquivo precisa de um bloco
  `/* eslint-disable prefer-const -- motivo */ ... /* eslint-enable prefer-const */` (o ESLint só vê um arquivo por vez).
- **Guarda de carga**: na inicialização, **antes** de `loadData()`, o `app.js` confere (`ARQUIVOS_DA_CARGA`) se os
  globais esperados de cada script existem. Se algum faltar, uma caixa de erro visível aponta o arquivo culpado em vez
  de um erro distante. A caixa é montada com DOM puro, então funciona mesmo se o `base.js` ou o `dados.js` forem os
  ausentes. Ao **renomear ou mover** uma função de topo, atualize essa lista; ao **criar um script**, acrescente a
  entrada dele. O `npm run check` falha se a lista e os `js/*.js` do `index.html` divergirem.
- **URL por guia (hash)**: `setView` grava `#<guia>` na URL (`history.pushState`) e a carga inicial de `app.js` abre
  `viewDoHash() || "inicio"` — copiar a URL de uma guia reabre nela. `popstate` (voltar/avançar do navegador) troca de
  guia quando o hash é válido; hash desconhecido é ignorado (fica na guia atual) e, na carga, cai no início.
  `viewDoHash` valida contra os `data-view` do menu; estado fino (episódio do guia, filtros) não vai para a URL.

### 3.5 Idioma (pt/en) — js/i18n.js

- Estado: `lang` (`"pt"` padrão, `"en"`), persistido cru no `localStorage` sob `ro-atlas-lang`. Botão 🌐 no topbar
  (`#langToggle`, `js/ui.js`) alterna e chama `setLang()`.
- **Interface** vem do dicionário `UI` em `js/i18n.js` via `t(chave)`/`tf(chave, params)`: pt é a fonte da verdade
  (chave ausente em `en` cai no pt). Rótulos estáticos do `index.html` usam `data-i18n` (texto),
  `data-i18n-placeholder` e `data-i18n-aria`, aplicados por `aplicarLangDocumento()`. **Todas as views já usam o
  dicionário** (guia, diárias, tabelas, reforma, grau & refinamento, reciclagem, calculadoras, erros comuns).
  Interpolação: `{x}` escapa o valor; `{{x}}` insere cru (só para HTML já confiável/escapado, como `itemLink()`).
  Nomes de itens, habilidades e textos vindos de `data/` continuam em pt-BR até existir `data/en/` — nas views, esses
  passam por `itemLink()`/colunas e ficam como estão. `tools/` tem checagens ad hoc de cobertura de chaves; o teste
  do botão de idioma (`tools/site.test.mjs`) cobre o toggle e o fallback de conteúdo.
- **Conteúdo** não passa pelo dicionário: em `lang === "en"`, `loadData()` (`js/dados.js`, `carregarJson`) tenta
  `data/en/<arquivo>` e, sem o arquivo, usa o de `data/` (fallback por arquivo, sem banner falso). A tradução é
  **incremental, por arquivo**: existir `data/en/<arquivo>` vira conteúdo EN; senão, pt-BR.
- **`data/en/colunas.json`** traduz `colunas`/`campos` de cada tabela JUNTO com o arquivo EN correspondente
  (o app lê colunas por nome): tabela com dados ainda pendentes mantém os **nomes de coluna em pt** idênticos aos
  de `data/colunas.json`, e o fallback carrega os dados pt sem quebrar. Já traduzidos (partes 1 e 2): flechas, toxina,
  veneno, runas, preparar, manipular, farmacia, culinaria, reforma + `reforma_fides.json`; equips, custo, encantos,
  fontes, `recompensas_episodio.json` e `referencias.json` (aqui, só prosa visível: links browiki/hazy/irowiki e
  itens_conhecidos/ep19_ids ficam pt). **Parte 3 (concluída)**: `guia_episodio.json` e `reforma_pagina.json`
  (nesta, só `notas`/`nota` e os nomes de método "Reforma Comum/Incomum/Inferior"; itens/NPCs/`o`/`r`/`mats`
  ficam pt).
  **Contrato do guia**: os valores dos arrays `colunas` dentro de `data/guia_episodio.json` são chaves de
  contrato em pt (`linhasNomeadas()` em `js/guia.js` indexa as linhas por eles, ex. `r["Serviço"]`) —
  **ficam pt também em `data/en/guia_episodio.json`**; o rótulo exibido vem de `colLabel()` → chaves
  `guia.col.*` do dicionário (todas as 24 colunas têm chave pt e en). As tabelas de embarque/grupos usam
  `colLabel()` desde a parte 3 (antes usavam `esc()` direto). "Legado do Sábio" (Ep. 17.2): o site usa
  **"Legacy of the Wise One"** para episódio e quest (termo mais reconhecido; é o título exibido no irowiki —
  "Sage's Legacy" é só a URL da página lá). Não usar "Sage's Legacy" no conteúdo EN. "Caminho da Oração" (Ep. 18) é **"Direction of Prayer"** no irowiki — a parte 3 corrigiu as
  210 ocorrências que diziam "Path of Prayer". Ep. 19: recompensas/fontes usam "Issgard, Land of Snow Flowers"
  (nome do episódio no irowiki); o guia mantém o subtítulo "The Land of Snow and Legends" (usado nas páginas
  de enchants do irowiki), espelhando o próprio pt. **Parte 4 (concluída)**: os nomes de item, NPC e classe dos
  arquivos EN foram trocados pelos nomes oficiais do iRO — ver a bala "Parte 4 — nomes iRO" abaixo.
  Pendente: nenhum — o `data/en/itens_divine_pride.json` da parte 4 mapeia **nome EN → ID** (ver parte 4).
- **Parte 4 — nomes iRO em `data/en/`**: todo nome de item linkável dos arquivos EN usa o nome oficial do iRO
  (extraído do Divine Pride/db.irowiki/RagnaPlace iRO; o texto clicável muda, o ID e o link continuam os mesmos).
  Suportes:
    - `data/en/itens_divine_pride.json` (NOVO): mapa **nome EN → ID** (1.085 nomes, 0 colisões). Em `lang === "en"`,
      `loadData()` (`js/dados.js`) mescla esse mapa **por cima** do pt (`data/itens_divine_pride.json`) — token
      `{{Snow Flower Petal}}` resolve o mesmo ID que `{{Pétala de Flor Invernal}}` no pt; nome sem tradução cai no
      mapa pt (fallback).
    - `js/base.js`: `itemLabel(name)` traduz pelo dicionário (`chaves item.*` do `js/i18n.js`) os poucos nomes de
      item **fixados no código** das views (reforma Fides, minerais etc.); tooltip dos links usa
      `t("comum.linkDivinePride")`. Nomes vindos de `data/en/` já chegam em EN e não passam por `item.*`.
    - Regra dos códigos de encantamento: 121 nomes curtos (`B-AGI`, `H-Canção`, `F-Astúcia`... — puros e os que têm
      "Automódulo de X" no mapa) ficam **pt**: são nomes de encantamento, não itens linkáveis. Na colisão de nome EN
      entre o módulo ("Automódulo de X") e o orbe (código X) — o Divine Pride dá o mesmo heading para os dois —, o
      mapa EN guarda o ID do **módulo** (o orbe só aparece como código).
    - 31 nomes da whitelist sem tradução nos lotes A/B foram completados depois (Eterium→Ethernium, Semijoia
      Superior de Arma→Weapon Enhancement Stone (Supreme Grade), Reformador de Fides→Adulter Weapon Reform Box,
      Turbina/Soquete/Motor/Perna/Colete Ilusión→Illusion Booster R/L, Battle Chip R/L, Engine Wing, Leg, Armor
      Type A/B etc.). Itens do Ep. 19 sem nome iRO (1000829–1000831: Isca de Flor Sino, Casca Fina e Resistente,
      Caule de Alga Brilhante) ficam pt. "Pétala(s)" avulsas (moeda do Ep. 19) viram "Snow Flower Petal(s)".
    - Itens de quest FORA da whitelist continuam pt de propósito (Medalhão de Carne, Pão de Carne Picante, Salada
      Verde, Pó de Bolor, Pérola, Estrela da Bênção, Bela Asa de Fada, Olho de Sangue, Pedra do Mar, Pedaço de
      Papel, Geleia de Poring, Limão, Laranja, Álcool, Anéis Brilhantes, Gavião Ardente, Dente-de-leão, Radar da
      Elyumina, Convite do Guardião, Cartões de Cobaia, Componentes de Máquina, Núcleos COR etc.) — o varredor usa
      fronteira de palavra, então eles precisam estar protegidos ao revarrir (nomes mantidos que contêm um nome de
      item como palavra: "Medalhão de **Carne**" contém o item "Carne"). Plurais não saem do mapa (só singular) —
      os poucos plurais em prosa ("Espadas Chanfradas"→"Broken Sword", "Líquidos Fluorescentes"→"Fluorescent
      Liquid", "Núcleo(s) de Baixa Qualidade"→"Low-quality Core(s)") foram ajustados à mão.
    - NPC: 43 nomes trocados (`tools/cache/en_npcs.json`; Vellgunde→Velgunde, Liza→Ryza, Elyumina→Eliumina,
      Doçura→Sweetie, Wolf Lugenburg→Wolf Roegenburg, Camareiro Belle→Servant Bell...); classes idem
      (`tools/cache/en_classes.json`, 35 entradas). "Mercador de Asas" não tem nome iRO → mantido.
    - Os JSONs de coleta em `tools/cache/en_*` são suporte NÃO versionado (não commitar; regeráveis).
      **Terminologia EN segue o iRO/irowiki** (Flee, HIT, After-cast delay, ATK/MATK, MDEF, CRIT, STR/DEX/LUK).
      **Atributos de talento (4th jobs)**, pt → iRO (`irowiki.org/wiki/Stats`): POD→POW, SAB→WIS, FEI→SPL,
      CRV→CRT, TEN→RES, TENM→MRES (confirmado no Divine Pride: "DEF+250, RES+50"); STA e CON são iguais.
      **Não traduzir**: nomes de item/produto/material (identificadores de link via
      `itemLink()` → `itens_divine_pride.json`), NPC, `/navi`, mapas e classes.
- **Sentinelas bilíngues no código**: onde o JS compara valores de `data/`, aceitar pt e en — `calculadoras.js`
  (`/não indicada|not listed/i` na dificuldade de Preparar Poção) e `diarias.js` (`/^(sim|yes)$/i` na coluna Incluir
  e `/^(missão diária|daily quest)$/i` nos tipos). O teste do botão de idioma (`tools/site.test.mjs`) cobre os
  totais de diárias em EN e falha se o sentinela regredir ao pt-only. O mesmo teste cobre o guia em EN
  ("The Royal Banquet") e a volta ao pt ("Banquete Real").
- **Chrome da view Reforma**: `js/reforma.js` usava strings fixas em pt no `reformView()`/`fidesBonus()`/
  `refMulti()`; desde a parte 3 tudo passa por `t()`/`tf()` (chaves `reforma.*` novas). Correção de bug
  embutida: o painel de Minerais imprimia o literal `${naviBtn(...)}` (string entre aspas simples) —
  agora interpola via `tf("reforma.mineraisP", { navi })`; base do snapshot regravada por causa disso.
- **Validação**: `npm run validar:en` (`node tools/validar_dados.mjs --sub en --opcional`) valida `data/en/` contra
  o `colunas.json` EN; arquivo ausente vira **aviso** ("tradução pendente"), não erro. `validar(dir, { sub, opcional })`
  também é exportado para os testes (`tools/validar_dados.test.mjs` cobre os dois modos). Ícones são compartilhados
  (validados por ID na raiz, não no sub).
- `fmt()` formata números com o locale do idioma (`en-US`/`pt-BR`). Novos textos de interface devem usar `t()`,
  nunca string fixa em pt-BR.

### 3.5b Página Livros Fantásticos — `data/livros_fantasticos.json` + `js/livros.js`

- Página do sistema 환상총서 (VR-Books da biblioteca de Prontera, `prt_elib`): obras 001–012 (catálogo completo —
  as collabs LAVA e Sonic ocupam 010/011 por inferência de encaixe, ver `nota` delas), moedas
  ({{Cartão de Leitura Completa (Livros Fantásticos)}} 1000925 / {{Marcador de Páginas (Livros Fantásticos)}} 1000924),
  buffs da Pedra do Viajante, cartões de buff por obra (101522–101525, 101705, 101706, 101834–101837; efeitos dos
  001–004 extraídos do Divine Pride — a 003 diverge: iRO +5% × kRO +10%), loja de souvenirs e minimis
  (fantasias 410145+). Dados de posts de update do kRO (2022–2024) + fichas do Divine Pride.
- Nome em EN: **Fantasy Books** (i18n `nav/crumb/card/livros.h`); pt mantém "Livros Fantásticos". O bloco de
  `nota`s das obras renderiza com cabeçalho próprio ("Notas de catalogação") — são ressalvas de pesquisa, não
  informação oficial.
- View `js/livros.js` (`booksView`), registrada em `DATA_FILES` (`db.livrosFantasticos`), nav `data-view="livros"`,
  card na visão geral e entrada na guarda de carga (`app.js`). Reaproveita `tbl`/`ths`/`trs`/`secH` (refino-grau),
  `richText`/`naviBtn` (guia) e `fold` (reforma) — carregada após `reforma.js`.
- **Nomes de item pt e EN desta página são traduções próprias** (conteúdo de kRO sem nome oficial no iRO/bRO);
  EN no mapa `data/en/itens_divine_pride.json` (ex.: Fantasy Bookmark, Fantasy Series 001–009, Costume Mini …).
  Souvenirs sem ficha indexada no Divine Pride ficam como texto puro (`livroItem()` no `js/livros.js` não linka
  nome sem ID — evita busca vazia no DP). Ícones dos 46 itens novos baixados com `tools/baixar_icones.py`.
- Mapeamentos de souvenirs extras dos minimis (2024–25, bloco DP 1000935+): "Chocolate de Laranja" = 1000935
  (Orange Chocolate, kRO 오랜지 초콜랫 — match exato), "Garfo-Colher" = 1000946 (Fork Spoon, lanchonete da academia
  Heart Hunter = obra 008) e "Bandagem Selada" = 1000941 (Sealing Bandage, a bandagem de "demônio selado" da Lehar
  chuunibyou da obra 005). Correções de leitura do anexo kRO: "Garfo-Dedo" → Garfo-Colher (포크 손가락 → 포크 숟가락)
  e "Envelope Selado" → Bandagem Selada (봉인 봉투 → 봉인 붕대). O souvenir da obra 006, que os anexos liam como
  "토키품 꽃반지" (série 2) e depois "도끼를 꽂은 판자/Tábua com Machado Cravado" (série 4), é na verdade o
  **Anel de Trevo** = 1000952 (Clover Ring): a ficha do DP diz "Seyren made it himself" e a data de adição é a da
  série 2 — as leituras dos anexos é que estavam erradas. Itens Fantasy do DP que a página ainda não cita (pistas
  para os souvenirs ×20 dos cartões 001–004, hoje inferidos dos extras, e para as obras 010–012): Reading Tracker
  1000927, Mini Cannon Kit 1000931, 4leaf Clover Bookmark 1000932, Knight Badge 1000934, Knight Commander Portrait
  1000942, Bloody Sword 1000943, Old Dagger 1000944, Sloppy Glasses 1000947, Nillem Handmirror 1000949, Blacktea Tin
  1000953, Candy Pile 1000954 e "A Scientist's Escape Record" (id fora da faixa 1000924–1000956, localizar pela
  busca). Extra da obra 009 mapeado (2026-12-02): a **Gelatina de Alívio de Estresse** (스트레스 완화 젤리) tem ficha
  no DP = 1001016 "Fantasy - Stress Relief Jelly" (resource VR_Stress_Jelly, adicionada em 2022-08-17, servidores
  cRO/iRO/jRO/kROM/twRO — sem seção bRO/kRO, logo o nome pt segue tradução própria); whitelists pt/EN atualizadas.
  Extra da obra 012 resolvido (2026-12-02, id achado pelo usuário): o brinde do mini Tilbi é a **Carne Seca
  Artesanal** = 1001339 "Homemade Jerky" (kRO 수제 **육포** = jerky/carne seca — a leitura anterior "욕포" (toalha)
  era erro de imagem; kROM: "Tilbi gosta muito dela", resource VR_Jerky, adicionada em 2023-10-08, servidores
  dpRO/jRO/kROM/twRO — sem seção bRO/kRO, logo o nome pt segue tradução própria). Whitelists pt/EN e ícone
  `assets/icons/1001339.png` adicionados.
- Título da obra 002 corrigido (2026-12-02): o item 101391 "Fantasy - A Scientist's Escape Record" (livro-aluguel do
  relançamento do kRO em 2026-01-14; AOSNAME VR_Books001, desc "Fantasy Series-002") traz o título oficial
  kROM 어느 과학자의 탈출 기록 / iRO "A Scientist's Escape Record". O título antigo da página, "A Borboleta de Certa
  Cientista", era tradução própria sem fonte primária; a correção está registrada na `nota` da obra.
- Formato `/navi`: o site exige `mapa x/y` — as coordenadas dos posts (`54,37`) foram convertidas (`/navi prt_elib 54/37`).
- Cartão de buff 009 (2026-12-02, **resolvido**): o post da série 3 (18/10/2022) imprimiu MDEF +300, mas o histórico
  kROM do Divine Pride (verificado pelo usuário) mostra que o item 101834 entrou no jogo em 19/10/2022 **já com
  MDEF +100** — o post nasceu com typo, não houve nerf. A tabela tem linha única com "DEF +400 e MDEF +100" e o
  bloco `notas` registra a divergência. O mecanismo de override `"serie"` em `cartoes[]`/`livroCartoes()` foi
  desfeito (não há mais uso; se alguma linha precisar de série própria no futuro, o padrão está neste histórico).
- Auditoria contra os 4 posts kRO com as imagens dos popups (2026-12-02): buffs da Pedra do Viajante batem 7/7;
  souvenirs ×20 dos cartões 001–004 hoje confirmados indiretamente pelos itens ×50 das minis (1000933, 1000926,
  1000928, 1000930); correções aplicadas: "Punheira" → **Munhequeira** (nome oficial LATAM-PT do 1000928; kRO
  손목 아대), efeito da caixa de Greed (101461 contém 1 Pergaminho de Ganância Ilimitada usável por 1 hora, item de
  aluguel — não "1 conjuração") e extras dos minimis Marlbron (스트레스 완화 젤리 = 1001016) e Tilbi
  (수제 육포 = 1001339, ver acima). Pendências da obra 012 (post da série 4, leitura de imagem com baixa confiança):
  mini "모험가 교황(?)" trocando 동화책 e o item 모험가의 모자 (peça do figurino) trocando 모험가의 가방 — não
  adicionados; existe tradução oficial LATAM-PT para vários itens (ex.: "Marcador Fantástico" 1000924, "Cartão
  Fantástico" 1000925, "Adesivo de Navi" 1000926, "Conjunto de Bule e Xícara" 1000936, "Registro de Fuga de um
  Cientista" 101391) — adotá-los ou manter as traduções próprias é decisão em aberto.
- Teste novo em `tools/site.test.mjs` cobre a página em pt e EN (títulos, link de ID e ícone).

### 3.5c Página Evento Booster — `data/encantos_booster.json` + `js/booster.js`

- Catálogo do **Booster Costume Enchant** (Evento de Evolução bRO/LATAM), design "card como principal": cada
  entrada é o **card** de classe quando ele existe (140), com a **pedra física anotada** ao lado; sem card, o ID
  principal é a própria pedra (7: só as armas de apoio). Total de 147 entradas (140 pedras de costume + 7 armas
  de apoio). Fonte: varredura exaustiva DP/RagnaPlace da faixa 29000-29790 (cards) e catálogo LATAM (pedras);
  efeitos conferidos ficha a ficha no DP. As lacunas de card (36 de classe II e 15 premium) foram preenchidas
  com o mapeamento card↔pedra do db rAthena fornecido pelo dono (`pedras-visuais-ids.md`): o ID passou a ser o
  card 310xxx/29157 e a pedra física 1000xxx/100037x/25061/100052x/25173 ficou anotada — nenhuma pedra nova foi
  adicionada. O cruzamento Propriedade/Corpo/Alcance da premium foi corrigido por esse mapeamento (os ids
  310325-330 estavam trocados entre as famílias); o arquivo do dono grafa "Arcobispo II" — o catálogo mantém
  "Arcebispo II" (typo no material). Divergência conhecida: o arquivo do dono registra 180x de Moeda de Apoio
  para os DOIS slots das armas de apoio (LATAM), a página mantém 80x/180x conforme verificação in-game anterior
  do dono.
  Os caixotes de pedras da página antiga foram removidos: não constavam no material do dono.
- Estrutura do JSON (livre, sem schema no `validar_dados.mjs`): `notas[]`,
  `secoes[] {id,titulo,subtitulo,pedras[] {nome,id,pedra?,pedraId?,efeito}}`. `id` é o ID principal
  (card, ou a pedra quando não há card); `pedra`/`pedraId` descrevem a pedra física e só existem quando `id` é
  card. Efeitos são o texto **da pedra** (os cards têm conjuntos próprios no DP que são ruído de import —
  ignorados) e usam `richText`: `[Skill]` fica em texto plano, `{{Nome}}` vira link do DP. **Diretriz do dono:
  fontes NUNCA na página — só na aba Fontes & referências** (a seção `fontes[]` e o bloco de fontes de
  `js/livros.js` que ainda existirem devem migrar para a aba).
- Seções: capa 30, topo/meio/baixo 29 cada (mescladas: as pedras de classe I e II numa tabela única por
  slot — título só "Topo"/"Meio"/"Baixo", sem "classes 3rd"/"transcendentais"; classe I/II fica no
  subtítulo), premium 23 (genéricas agrupadas por
  família na ordem Mortal 1-4, Variável -3% Topo/Meio/Baixo, Variável -10% Capa, Fixa 1, Propriedade
  T/M/B + Propriedade (Dual), Corpo a Corpo T/M/B + Corpo a Corpo (Dual), Alcance T/M/B + Alcance (Dual) e
  Absorção de HP/SP (Dual) — **cada Dual vem logo depois da sua família, porque são conjunto**, ordem
  garantida por teste em `tools/site.test.mjs`, sem legendas de família kRO, que o dono não pediu) e
  armas2/armas3 (armas de apoio, obtidas
  na Lenore do Sino por 80x/180x {{Moeda de Apoio}} — os slots são 2 e 3, não 3 e 4, conforme o dono).
  Genéricas só na premium; EXP ficou fora do catálogo.
- Particularidades confirmadas no DP: 29156/29158 ("Variável -3%" Topo/Baixo) descobertos na faixa 29000-29169
  pelos conjuntos com a touca #300713 (29157/Meio não existe); 29359 tem nome iRO duplicado do 25304
  ("Critical Stone (Upper)") — o catálogo funde os dois no card 29359 e o EN usa o título "Fatal (Upper)";
  25067 ("Casting Stone (Garment)") tem descrição trocada na DP ("increases health") — usa-se o efeito correto
  do sistema (Conjuração fixa -0,5 s); 25060 (Mortal 1) não tem conjunto no DP — efeito é só "Dano crítico +3%.".
  A Fixa da capa tem card: principal = 29056 ("Fixa 1" / iRO "Fixed Casting Decrease"), pedra 25067 anotada.
  Pedras "Músicos" 311005-07: EM STANDBY — o dono disse que são de outro
  sistema; não adicionar sem pedido. O card 310265 (Músicos II Capa) FOI preenchido (era lacuna existente).
  No EN, os nomes cruzados das lacunas (Biochemist↔Creator, Minstrel/Gypsy↔Clown Gypsy, "Arch Bishop",
  "Maestro/Wanderer") foram corrigidos para os títulos iRO verbatim do DP.
  PT = nomes LATAM verbatim; EN = iRO verbatim (espaçamentos inconsistentes preservados, ex.
  "Champion Stone (Upper)" vs "Biochemist Stone(Upper)").
- Notas da capa citam as lojas: {{Moeda de Apoio}} (1000254) e {{[Apoio] Certificado de Missão}} (1000984);
  Souvenir = loja normal, Premium = loja premium, Refiner = pedra +13. As lojas e os equipamentos
  (armas de apoio, capas e visuais de cabeça) ficam em **painéis no FIM da página** (`boosterPaineis`,
  layout `.booster-paineis` em `styles.css`), substituindo as notas corridas. `lojas[]` é uma entrada por
  loja: `[{nome, moedaId, itens[] {nome,id,custo,detalhe?}}]` — **duas lojas** do print do dono, cada uma
  com sub-tabela própria (h3 + tabela Item/Custo/Detalhe, cabeçalho `comum.item`; a coluna Custo mostra só
  o número com o **ícone da moeda** via `itemIconById(loja.moedaId)` — sem link de texto; o suporte a
  `loja.nota` permanece): "Loja de moeda" (custos em {{Moeda de Apoio}}:
  Selectable Metallic Weapon 5, Booster Weapon Exchange 5, Booster Refiner +13 15, Booster Costume
  Enchanter 10, Souvenir Box 150, Premium Souvenir Box 300) e "Loja de missão" (custos 1/7/7/20 em
  {{[Apoio] Certificado de Missão}} / EN {{[Booster] Mission Certificate}} (1000984), confirmado pelo dono;
  Selectable Resources 1 com [Choose One] de
  Episode Coins e Nv. 200, Box of 3 Blacksmith Blessings 7, Shadow Hammer Box 7 com 3x Shadow Refine
  Hammer, "Costume | Aura of Light and Darkness" 20). A terceira loja do print ("Serviço de Troca",
  moeda 101453, cupons de nível) foi **removida a pedido do dono**, junto com os cupons da whitelist
  (1002046/47, 1000991-93 + ícones). Itens das lojas têm link+ícone por ID
  (`itemLinkById`, IDs do CSV do dono/Browiki) e os detalhes usam `richText` (bullets nas listas
  [Choose One]). `equipamentos` virou `{"abas": [{id: "armas"|"capa"|"cabeca", itens[] {nome,id}}]}`,
  renderizado em **grade paralela** (`.booster-grade`, colunas `auto-fit` conforme a largura — todas
  visíveis ao mesmo tempo; rótulos
  `booster.aba.*` em `js/i18n.js`); `boosterPaineis` acrescenta à grade as colunas de **manoplas** e peças
  **Ilusión/Automatron** vindas de `db.evento` (`equipamentos_extra`). No fim da página os
  **equipamentos vêm primeiro** (grade) e as **lojas abaixo**. A página tem **sumário de âncoras** no topo (`boosterSumario`, mesmo
  padrão do guia): ids `booster-secao-<id>` nas seções, `booster-lojas` e `booster-equipamentos` nos
  painéis. As duas caixas
  de visual NÃO são exclusivas premium e entregam visuais
  diferentes (slots confirmados pelo dono: máscara é Meio, cachecol é Baixo): a Souvenir Box entrega
  Booster Mask A/B/C-type (410018-20, Meio) e a Premium
  Souvenir Box (P. Memento Box, 101457) entrega Booster Scarf A/B/C-type (420153-55, Baixo) — conforme prints
  do dono. A página se chama **Evento Booster** (nav, migalha, card do início e h1;
  EN "Booster Event") e a nota inicial não cita mais fontes — a atribuição (RagnaPlace LATAM, iRO/DP,
  verificação in-game) fica só na aba Fontes & referências (`fontes.eventos.*` em `js/i18n.js`).
- `js/booster.js` (`boosterSecao`) renderiza 3 colunas: item do ID principal (`itemLink`), pedra física
  (`itemLinkById(p.pedraId, p.pedra)` ou "—") e efeito em **bullets** (`boosterEfeitoBullets` quebra o texto em
  frases — "Conjunto/Set" abre item, continuação de conjunto entra no item dele, abreviações máx./nv./Lv. não
  fecham frase — e cada frase vira `<li>` com `richText`). O filtro por **slot foi substituído pelas abas de
  slot dentro da aba "Visuais" dos encantamentos** (§3.5d) — só resta o **filtro por classe**, em
  **dropdown** (`#boosterFiltroClasse`, dentro do painel Visuais; "Todas as classes" limpa o recorte):
  classe deriva das famílias das pedras (`boosterFamilia` tira o slot entre parênteses e a versão
  "II"/número — "Paladino II (Meio)" e "Paladino (Meio)" filtram juntas) via `data-classe` na linha; o
  dropdown lista SÓ classes de personagem (derivadas das seções capa/topo/meio/baixo — uma opção por
  classe, sem pedras genéricas nem armas de apoio);
  `filtrarBooster` (`js/telas.js`) esconde linhas fora do recorte e seções sem linhas visíveis, com estado
  vazio (`#boosterVazio`). `itemIconById`/`itemLinkById` (`js/base.js`)
  criam link/ícone por ID explícito, **bypassando a whitelist**: nomes de pedra colidem com cards no EN
  (ex. "Champion Stone (Upper)" é pedra 25409 e card 29423). Rótulos em `js/i18n.js`: `booster.colPedra`
  ("Card/Pedra" / "Card/Stone") e `booster.colPedraFisica` ("Pedra física" / "Physical stone").
- View registrada em `DATA_FILES` (`db.booster`), nav `data-view="booster"` (após Encantamentos), card na visão
  geral e entrada na guarda de carga (`app.js`). Carregada após `guia.js` (usa `richText` de lá).
- Whitelist: -153 nomes antigos de pedras/caixotes e +150 novos (140 nomes de entrada -> IDs principais,
  moeda, certificado, 7 armas de apoio, card "Fixa 1"; os 8 caixotes saíram junto) em `data/itens_divine_pride.json` /
  `data/en/itens_divine_pride.json`; 96 ícones novos via `tools/baixar_icones.py` + `25060.png` baixado à mão
  (fora da whitelist, referenciado só por `itemLinkById`); `29056.png` também baixado à mão. Com o
  preenchimento das lacunas: -51 chaves obsoletas (nomes "Pedra de …", "Corpo (…)", ids cruzados) e +51
  novas (cards 310xxx/29157/310660-67 e nomes renomeados "Corpo a Corpo (…)"); `Alcance (Topo/Meio/Baixo)`
  atualizados para os cards 310325/330/326. Ícones novos: 45 cards via `tools/baixar_icones.py` e 6 pedras à
  mão (`1000375-79.png`, `25061.png`; pedras fora da whitelist). Removidos do
  catálogo antigo: 25170, 25171, 1000520/21/22, a dup "Mortal 2" (fundida em 25304) e os ícones/nomes dos
  8 caixotes (100465, 100495-100501).
- Teste atualizado em `tools/site.test.mjs` cobre a página em pt e EN (título, entrada com card 29518 +
  pedra 25711, lacuna preenchida card 310187 + pedra 1000218, ausência de caixotes, EN via card 29423).

### 3.5d Página Evento Booster — restante do evento — `data/evento_evolucao.json` + `js/booster.js`

- A página **Evento Booster** virou a página do evento inteiro (fonte: bROWiki "Evento de Evolução", HTML
  salvo pelo dono). `boosterView` (js/booster.js) monta, na ordem (ajustada pelo dono): cabeçalho →
  **sumário de âncoras** → **Encantamentos** (`booster-encantamento`) → **Sino** (`booster-sino`) →
  **Centro** (`booster-centro`) → **Missões** (`booster-missoes`: caça, desafio em 2 faixas, marcos) →
  equipamentos/lojas (§3.5c, no FIM: equipamentos primeiro). As notas introdutórias repetitivas
  (`ev.notas` + `dados.notas`) e o card de contagem de pedras saíram da tela (as chaves continuam nos
  JSONs). Dados em `data/evento_evolucao.json` (pt) e
  `data/en/evento_evolucao.json` (en), registrados como `evento` em `DATA_FILES` (`db.evento`).
- **Sino** (`boosterSino`): o Pacote Mega Evolução lista as **15 Caixas Evolutivas completas, nv.1 a
  nv.200** (100029-100041, 100335/336; whitelist pt "Caixa Evolutiva (nv.X)" e EN "Booster Pack (Lv.X)"),
  com **5** de cada Ticket de Reset (corrigido de 10), em **colunas paralelas** (`.booster-lista-colunas`).
- **Encantamentos em 4 abas** (grupo `booster-enc`): Visuais | Ilusión | Automatron | Armas de Apoio.
    - Visuais: as seções de pedras do §3.5c vivem aqui, todas visíveis, com **dois dropdowns** na toolbar:
      slot (`#boosterFiltroSlot`: capa | topo | meio | baixo | premium | armas; "Todos os slots" limpa) e
      classe (`#boosterFiltroClasse`, linhas de evolução 2ª/3ª juntas — ver §3.5c; "Todas as classes" limpa).
      Os filtros combinam entre si (slot esconde seções, classe esconde linhas).
    - Ilusión/Automatron: notas, NPC (`sp_cor 98, 136` / `ba_maison 136, 103`) e tabela de pools por peça com
      colunas Slot 4/3/2 (células em `<ul class="booster-pool">`). Os módulos (N-DEF, H-_, B-_, P-_, F-_,
      Automatic Orb…) são TEXTO PLANO (módulos de encanto, não itens); os poucos que são itens usam `{{...}}`
      (ex.: `{{Pedra de Encantamento 5}}` 4826, `{{Anti-Atraso 4}}` 4881, `{{Fatal 4}}` 4866).
    - Armas de Apoio: custos (180x/80x {{Moeda de Apoio}}) e pools de slot. **Divergência em aberto**: a bROWiki
      lista os pools como slot 3/slot 4, mas no LATAM as armas têm slots 2 e 3 (o dono confirmou 2 e 3); a página
      transcreve a wiki e traz uma nota avisando para confirmar in-game.
- **Abas genéricas**: botões num contêiner `data-aba-grupo="<grupo>"`, painéis
  `data-aba-painel="<grupo>-<aba>"` (`boosterAbaBotoes`/`boosterAbaPainel` em js/booster.js). O listener em
  `js/telas.js` só mexe nos botões e painéis do MESMO grupo (chave `<grupo>-<aba>`); grupos usados hoje:
  `booster-enc` e `booster-slots` (o `booster-equip` saiu — equipamentos em grade). O antigo
  `data-aba-lista` saiu.
- **Missões**: a seção fica solta (h2 normal); **folds abertos por padrão** (componente `fold` de
  `js/reforma.js`) na **caça aos monstros** e em **cada faixa do desafio** (`booster-desafio-0/1`,
  âncoras listadas como **subseção no sumário**); os marcos ficam direto na seção.
- **Lojas** (`data/encantos_booster.json`): a "Loja de moeda" ganhou os 3 itens premium (Visual de Apoio
  Selecionável 30, Mochila de Apoio Selecionável 50, [Apoio] Encantador de Visual Premium 20 — detalhe
  "Exclusivo para o Premium."). A loja **"Serviço de Troca"** (moeda 101453; cupons de nível e Moeda de
  Apoio a 50) existiu mas foi **removida a pedido do dono** (§3.5c); o suporte a `loja.nota`
  (`tabelaLoja`) permanece.
- **IDs/whitelist**: caça de IDs feita com latamro.com (`idx-itens.json`, nomes pt do cliente LATAM) + tooltips
  do DP; resultado documentado em `tools/cache/ids_evento_evolucao.json` (68 itens + alternativas + 3 não
  achados). Whitelist pt/en: +~70 nomes novos (Sino 100337, Premium 101473, Caixa Evolutiva 100029/100036,
  cupons 1002046/47/1000991-93, manoplas 24589-24744, peças Ilusión/Automatron 450127-490027,
  Recompensa de Apoio 100347, Melhoria de Carga 200584 etc.). Depois: **+13 Caixas Evolutivas**
  (100030-35, 100037-41, 100335/336; EN "Booster Pack (Lv.X)", o EN antigo "Growth Support Box (Lv.1)"
  foi trocado) e **-5 cupons** (Serviço de Troca removido, §3.5c). **Sem ID (fica como link de busca)**:
  MiauMiau (6909 é outro item, Nyangvine Fruit), Recompensa de Apoio Premium, Ticket de Automatron e
  Livro de Ymir (não achados no DP/LATAM). Ícones: 56 novos via `tools/baixar_icones.py`.
- EN (`data/en/evento_evolucao.json`): prosa traduzida; nomes de itens = whitelist EN (nomes iRO/DP
  verbatim); monstros da caça traduzidos (Fabre, Spore, Worm Tail…); nomes de missões/instâncias traduzidos
  de memória iRO (Illusion of Moon/Ice/Vampire/Turtle/Twins/Luanda/Labyrinth/Sea, Old/Cursed/Infernal
  Glastheim, Biolab Edda, Palace of Sorrow, Mausoleum of Sorrow, Tower of Constellation) — **revisar contra o
  cliente antes de confiar 100%**. Guildas "T." = "G." (transcendent).
- Testes (`tools/site.test.mjs`): o teste da página cobre a nova ordem (encantamentos primeiro, sumário
  acima), as 15 caixas nv.1-200 e tickets 5x, sumário com subseções do desafio, 4 abas de encantamento +
  pools, abas de slot + dropdown de classe (filtrar e limpar), fold das missões, grade de equipamentos
  (manoplas/Ilusión/Automatron sem abas), ausência de Serviço de Troca e a troca pt→EN.

### 3.6 Injeção de HTML e API de DOM

- **Todo HTML gerado entra no site por `defineHTML(alvo, html)` (`js/base.js`)**: parseia via `<template>`, **saneia**
  e injeta com `alvo.replaceChildren()`. É o único `innerHTML` do projeto. O sanitizador (`saneiaSubarvore`):
    - remove as tags `script`, `iframe`/`frame`/`frameset`, `object`/`embed`/`applet`, `base`, `form`, `meta`, `link`,
      `style`, `template`, `noscript`, `math` e, em SVG, `use`, `set`, `animate*` e `foreignObject`;
    - remove **todo** atributo `on*`, sem exceção (não existe mais `onerror` inline);
    - em atributos de URL (`href`, `src`, `srcset`, `action`, `formaction`, `xlink:href`, `poster`, `data`...) só aceita
      `http:`, `https:`, `mailto:`, `tel:` e URLs relativas, decidido pelo parser `URL` do navegador — assim
      `java<TAB>script:` e `<controle>javascript:` também são recusados. `data:` é sempre recusado;
    - **não** filtra o atributo `style`, nem texto: o texto vindo de dados continua precisando de `esc()`/`richText`.
      O sanitizador é defesa em profundidade, não licença para interpolar dado sem escapar.
- **Ícone de item ausente** (PNG que não existe): `js/base.js` registra um ouvinte de `error` na fase de captura que
  remove `img.item-icon`. Não escreva handlers inline (`onclick="…"`, `onerror="…"`): o sanitizador os apaga.
- **Escrever HTML fora de `js/base.js` é erro de lint** (`no-restricted-syntax` no `eslint.config.js`, exceção só para
  `base.js`): `.innerHTML =`, `.outerHTML =`, `insertAdjacentHTML`, `createContextualFragment` e `document.write`.
- **Os testes ficam em `tools/site.test.mjs`** (payloads de XSS, botão `/navi`, guarda de carga). Ao mexer no
  sanitizador, acrescente o payload novo lá primeiro e veja falhar.
- **Código NOVO prefere o construtor de DOM `el(tag, atributos, ...filhos)`** a montar strings quando o conteúdo é
  estrutural: strings viram nós de texto, `Element`s entram como estão, `{ html: "…" }` injeta HTML (use só com a
  saída de `richText`/`esc`).
- As views grandes continuam no padrão existente: strings-HTML em template literal entregues por `defineHTML`.
  O snapshot (`npm run snapshot`) garante que nenhum desses refactors muda o DOM renderizado.

### 3.7 Versão de cache

O `index.html` referencia cada `.js` e o `styles.css` com `?v=<hash do conteúdo>`. **Depois de editar qualquer `js/*.js`,
`app.js` ou `styles.css`, rode `npm run versao` e inclua o `index.html` no commit.** Sem isso a CI falha, de propósito,
para ninguém ficar com arquivo velho em cache.

### 3.8 Fontes de itens — hierarquia e arquivo local de IDs

- Diretriz do dono (também em `AGENTS.md`): 1º o **arquivo local de IDs**
  `itens_completos_id_nome.csv` (na raiz, **gitignored** — o Pages publica todo arquivo versionado por URL,
  então ele não pode entrar na árvore; colunas: `id,nome,nome_pt,origem,tipo,local,slots,aegisname`);
  2º **Divine Pride** (API só aceita ID; busca por nome no site pode duplicar); 3º **Browiki**; da 4ª em
  diante, fontes são só referência (RagnaPlace, iRO wiki, prints).
- O arquivo é atualizado pelo dono; quando ele mandar uma versão nova, substituir o CSV na raiz. Nenhum
  dado dele vai direto para `data/` — os IDs entram na whitelist (`data/itens_divine_pride.json`) por
  ferramenta/PR, com validação de colisão de nome.

## 4. Comandos

| Comando                                                | O que faz                                                 | Quando rodar                                     |
| ------------------------------------------------------ | --------------------------------------------------------- | ------------------------------------------------ |
| `npm ci`                                               | instala dependências (ESLint, Prettier, jsdom)            | uma vez (e quando `package-lock.json` mudar)     |
| `npm run versao`                                       | atualiza os `?v=` do `index.html`                         | depois de editar `js/`, `app.js` ou `styles.css` |
| `npm run versao:verificar`                             | só confere (a CI usa)                                     |                                                  |
| `npm run check`                                        | sintaxe de todos os scripts; ⚠ nomes de topo nunca usados | sempre                                           |
| `npm run lint`                                         | ESLint em `app.js` e `js/`                                | sempre                                           |
| `npm run format` / `format:check`                      | Prettier (4 espaços, 120 colunas, aspas duplas, LF)       | `format` antes de commitar                       |
| `npm run validar:dados`                                | valida o esquema de todos os JSONs de `data/` e os ícones | sempre que mexer em `data/`                      |
| `npm test`                                             | testes do validador (16) e do site no jsdom (48)          | sempre                                           |
| `py -m unittest discover -s tools -p "test_*.py"`      | testes das ferramentas Python (13)                        | ao mexer em `tools/*.py` ou workflows            |
| `npm run snapshot -- --base`                           | grava a base do snapshot de renderização                  | **antes** de refatorar código                    |
| `npm run snapshot`                                     | gera o snapshot e compara com a base                      | **depois** de refatorar                          |
| `npm run snapshot -- --verificar`                      | só confere erros de renderização (a CI usa)               | sempre                                           |
| `py -m ruff check tools/` e `py -m ruff format tools/` | lint/formatação dos scripts Python                        | ao mexer em `tools/*.py`                         |

O **snapshot** roda o site num DOM simulado (jsdom; o carregamento está em `tools/_site_jsdom.mjs`, compartilhado
com os testes do site) e captura o HTML de ~330 estados (todas as telas, episódios e abas
do guia, filtros, buscas, botões e todas as opções das calculadoras). Para uma refatoração que não deve mudar nada,
ele precisa dizer "Idêntico à base". Se você mudou **conteúdo** de propósito (dados novos, texto novo), os estados
afetados mudam — isso é esperado; confira que só mudou o que devia e regrave a base. A pasta `.snapshot/` é local
(ignorada pelo Git).

## 5. CI (`.github/workflows/ci.yml`)

Em ordem: `npm ci` → `npm run check` → `versao:verificar` → `lint` → `format:check` → `validar:dados` → `npm test` →
`snapshot --verificar` → testes Python → validação de JSON. Qualquer falha deixa o push vermelho. A CI roda com `permissions: contents: read` (menor privilégio: ela só lê o
repositório; os outros workflows declaram as próprias permissões).
O workflow `deploy-pages.yml` publica a raiz do repositório no ambiente `github-pages` após cada push em `main` e
aceita execução manual. Ele envia a pasta raiz como artefato e usa somente `contents: read`, `pages: write` e
`id-token: write`; valide o deploy pela URL na execução e confira o conteúdo público após o merge.
Há também um fluxo **manual** (`puxar-efeitos-divine-pride.yml`) que consulta a API do Divine Pride com o segredo
`DP_API_KEY` e abre um PR; a chave só existe como variável de ambiente/segredo — **nunca** a coloque em arquivo, log
ou linha de comando. Por abrir PR, esse workflow precisa de `contents: write` + `pull-requests: write` — o mínimo
disponível para a função dele (o `ci.yml`, que só lê o código, fica com `contents: read`). PRs abertos pelo bot
(`github-actions[bot]`) ficam em "Action required" e só rodam CI após **Approve workflows to run** — aprovar vai.

**PRs abertos por esse fluxo** (autor `github-actions[bot]`) **não rodam a CI sozinhos**: o GitHub os deixa em _Action
required_ e o check `checks` fica em "Expected — Waiting for status to be reported" até alguém com permissão de escrita
clicar em **Approve workflows to run** (na página do PR ou da execução). Depois do clique a CI roda normalmente e o
ruleset (§5.2) libera o merge. Testado em 22/11/2026 com um workflow descartável (CI verde em 32 s; o workflow de teste
já foi removido). Não é preciso trocar o `GITHUB_TOKEN` por um PAT, e a aprovação é uma proteção do GitHub — não a
contorne.

### 5.1 Dependabot e proteção da `main`

A CI e o projeto rodam em **Node 24** (`node-version: 24` no `ci.yml`, `"engines"` no `package.json`). Atenção ao
escrever JS: _Iterator Helpers_ (`iterator.map()`, `.filter()` etc. direto num iterador de `Map`/`Set`) só existem no
Node 22+ e em navegadores recentes — materialize com `[...iter]` ou `Array.from(iter)` antes.

`.github/dependabot.yml` abre PRs semanais de atualização (npm e GitHub Actions); cada PR já sai validado pelo CI
(além de alertas e _security updates_ do Dependabot, ligados no painel). Confirmações do dono (24/11/2026):
Dependabot completo, **Enforce HTTPS** do Pages ligado, Pages servido por GitHub Actions com deploy verde,
**secret scanning com push protection ativos** (bloco "Secret Protection" em Settings → Code security). Confirmação
adicional do dono: **"Automatically delete head branches" ligado** (Settings → General → Pull Requests) — o GitHub
apaga sozinho a branch remota depois do merge; sobra apagar só a cópia local.

### 5.2 Ruleset que protege `main` e `legado` — JÁ CRIADA E ATIVA

O ruleset `protege-branches` **existe e está em Enforcement: Active** (verificado em 25/11/2026) e cobre a branch padrão `main` e `legado`. Estado atual verificado:

- **Require a pull request before merging**: ligado (push direto na `main` é recusado com GH013 — testado).
- **Require status checks to pass**: ligado, com o job **`checks`** (do `ci.yml`) como check obrigatório — PR com
  CI vermelha fica com o botão de merge travado.
- **Block force pushes** e **Require conversation resolution before merging**: ligados.
- **Require linear history**: ligado — proíbe _merge commits_ na `main`, que fica sempre uma linha reta.
- **Allowed merge methods** (fora do ruleset, em Settings → General → Pull Requests): **_merge commits_ e
  _squash_ desligados; só _Rebase and merge_ ligado** — a `main` fica uma linha reta e cada commit do PR entra
  com a mensagem própria e o hash original (Squash achataria o PR e sumiria com os commits intermediários).
- **Require branches to be up to date before merging**: ligado — um PR só mergea depois de _Update branch_ com a
  `main` atual; o check obrigatório roda sempre sobre o topo mais recente, não sobre um código velho já aprovado.

**Lição registrada** (o motivo de o status check existir hoje): um PR foi mergido com a CI **vermelha** porque o
ruleset ainda não exigia o check `checks` — o merge entrou e deixou a `main` quebrada até o PR de correção.
O fix foi exatamente marcar _Require status checks to pass → `checks`_. Se você for mexer no ruleset, não desmarque
esse item: é a rede de segurança que impede merge de código quebrado.

Reprodução do passo a passo (caso o ruleset precise ser recriado do zero; uma vez só, na interface do GitHub):

1. No repositório, **Settings → Rules → Rulesets → New ruleset → New branch ruleset**.
2. **Ruleset Name**: `protege-branches`. **Enforcement status**: Active.
3. Seção **Target branches**: adicionar `Default` (ou `main`) e `refs/heads/legado`.
4. Em **Bypass list**: deixe vazio (assim ninguém, nem você, escapa dos checks).
5. Em **Branch rules**, marque (é o estado atual descrito acima):
    - **Require a pull request before merging** — com "1 required approval" se quiser revisão (sozinho, pode deixar 0
      e apenas mudar o fluxo: tudo passa por PR mesmo que você aprove o próprio PR);
    - **Require status checks to pass** → Search: adicione o job **`checks`** (é o nome do job do `ci.yml`);
      avalie marcar também **Require branches to be up to date before merging**;
    - **Block force pushes** e **Require conversation resolution before merging**;
    - **Require linear history** — proíbe _merge commits_ na `main`, que fica sempre uma linha reta.
6. Fora do ruleset (/settings do repositório): **Settings → General → Pull Requests → Allowed merge methods** —
   desligue **Allow merge commits** e **Allow squash merging**, deixando **apenas Allow rebase merging** ligado
   (regra de casa atual: todo merge na `main` é Rebase and merge).
7. **Create changeset**. Feito isso: push direto na `main` passa a ser recusado; o CI roda **antes** do merge, no PR.
8. Exceção emergencial: Settings → Rules → o ruleset → desative temporariamente (_edit → toggle Enforcement_), resolva
   e reative. O bypass de emergência não deve ser routineiro.
9. Observação de plano: em repositório **público** é grátis; em **privado**, rulesets exigem GitHub Pro.

## 6. Checklist antes de cada commit

1. `npm run format` (não formata `data/`: lá mantenha o estilo de indentação que o arquivo já tem).
2. Se mexeu em `js/`, `app.js` ou `styles.css`: `npm run versao` — **sempre por último, depois do `format`**: o
   Prettier reformata o `js/` e invalida o hash se a versão foi calculada antes (a CI pega, mas evite o descaminho).
3. `npm run check && npm run lint && npm run format:check`.
4. Se mexeu em `data/`: `npm run validar:dados`.
5. `npm test` (e os testes Python se mexeu em `tools/`).
6. `npm run snapshot -- --verificar` (e a comparação com a base, se foi refatoração).
7. Commit com mensagem curta em português, descrevendo o que mudou e por quê. **Assunto com até 70
   caracteres** (o título do PR corta além disso); detalhes, passo a passo e justificativas vão no corpo
   da mensagem, não no assunto.

## 7. Receitas para tarefas comuns

**Editar texto ou conteúdo do guia** — só `data/guia_episodio.json` (+ `npm run validar:dados`). Campos desconhecidos
geram ⚠ (provável erro de digitação), não erro.

**Adicionar linhas a uma tabela existente** (equipamentos, encantamentos, custos...) — acrescente objetos com as mesmas
chaves das demais linhas do JSON; valores sempre **texto**. O validador exige as colunas de `colunas.json` em todas as
linhas. Itens novos com ícone: veja 3.3.

**Adicionar uma tela nova** — (1) função da view no arquivo de `js/` mais adequado (ou um script novo, ver 3.4);
(2) botão `data-view="x"` no menu do `index.html`; (3) nome no objeto `names` de `setView()` e um ramo em `render()`,
ambos em `js/telas.js`; (4) `npm run versao`. Use `seguro(...)` (já usado em `render()`) para que um erro vire uma caixa
de erro e não derrube o site.

**Escrever HTML em template strings** — não quebre linha nem adicione espaços _dentro_ do HTML do template: isso muda o
DOM. Para strings longas, concatene pedaços (`` `...` + `...` ``), como o código existente faz. Sempre `esc()` em dado
que vem de JSON; `richText()` já escapa.

**Mudar o formato de um JSON** — atualize juntos: o JSON, o `colunas.json` (se for tabela), o esquema em
`tools/validar_dados.mjs`, o código que lê e os testes. O validador é a rede de proteção: se ele passar e o snapshot
estiver limpo, a chance de quebrar o site é pequena.

## 8. Ferramentas Python (`tools/`)

| Script                          | Uso                                                                                            | Rede/chave                |
| ------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------- |
| `baixar_icones.py`              | baixa os PNGs que faltam em `assets/icons/` (`--dry-run` só lista)                             | rede, sem chave           |
| `puxar_efeitos_divine_pride.py` | busca na API do Divine Pride os efeitos pendentes                                              | rede + `DP_API_KEY` (env) |
| `agregar_efeitos.py`            | agrega efeitos "com refino +X ou mais" em `encantamentos_disponiveis.json`                     | local                     |
| `montar_reforma_fides.py`       | gera `data/reforma_fides.json` a partir da bROWiki (HTML)                                      | rede, sem chave           |
| `_comum.py`                     | utilitários: `registros(tabela)`, `carregar_contrato()`, escrita atômica em LF, HTTP com retry | —                         |

As que leem tabelas de `data/` usam o contrato por **nome de campo** (`registros("custo")`; `agregar_efeitos.py` pega o
nome da coluna em `colunas.json`), nunca por posição. Escritas de JSON usam
`salvar_json_atomico` (arquivo temporário + rename, LF). Estilo: Ruff, `line-length = 120`, Python 3.12.

## 9. Armadilhas que já apareceram (não repita)

- Ler coluna por índice: foi a principal fonte de fragilidade. Hoje é proibido (3.1).
- Tratar `[1:]` como "pular o cabeçalho" em dados vindos de `registros()`: não há cabeçalho, o primeiro registro é dado
  (isso já fez ferramentas ignorarem o 1º registro de cada tabela).
- Esquecer `npm run versao`: a CI reprova e, pior, o navegador pode servir arquivo velho.
- Rodar Prettier em `data/`: ele fica fora do Prettier (`.prettierignore`) de propósito. Reformataria os 20 JSONs
  (~33 mil linhas de diff) e brigaria com os scripts Python, que gravam com `indent=1`. Cada arquivo tem o seu estilo
  de indentação (1, 2 ou 4 espaços); ao editar à mão, **preserve o estilo do arquivo** e não reformate o resto.
- Mudar fim de linha: o repositório é **LF** (`.gitattributes`); no Windows, não converta para CRLF.
- Dependência de carregamento para frente (3.4): funciona em um arquivo só e quebra quando o código está dividido.
- Deixar uma alteração de teste (mutação "só para ver se quebra") no código: sempre desfaça antes de commitar e rode a
  bateria do checklist; prefira testar em cópia descartável.

## 10. Estado atual e pontos em aberto

- Concluído: validador de esquema com testes; colunas lidas por nome (site e Python); índices numéricos substituídos por
  nomes lógicos; `app.js` dividido em `js/`; versão de cache automática; snapshot de renderização; ESLint multi-arquivo;
  injeção de HTML centralizada e saneada (`defineHTML`, §3.6) com guarda de carga no `app.js`, sanitizador endurecido e 48 testes do site
  (`tools/site.test.mjs`); Dependabot e proteção da `main` (§5.1); CI cobrindo tudo isso.
- Sem pendências conhecidas de legibilidade: as expressões longas de HTML foram extraídas para constantes nomeadas e
  os índices numéricos de colunas/tuplas viraram nomes ou desestruturação. Os `[0]` que restam são "primeiro elemento"
  de listas, o que é legítimo.
- Em `js/tabelas.js`, a renderização de custos separa as regras de Episódio 19 das regras dos demais episódios; o
  snapshot confirmou que os 331 estados visuais permaneceram iguais nessa refatoração.
- TODO (ideia adiada): estender o hash da URL ao estado interno das guias (ex. `#guia/ep19`, filtros de tabela) —
  hoje o hash guarda só a guia (§3.4). Definir o formato antes de implementar para não pintar num cantinho só.
- Se mudar algo estrutural (ordem dos scripts, contrato de colunas, fluxo de CI), **atualize este arquivo** e o README
  na mesma alteração.
