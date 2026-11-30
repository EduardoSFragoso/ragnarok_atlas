/* ===== Ragnarök Atlas — js/i18n.js =====
   Idioma da interface (pt/en): estado, dicionário e troca com persistência.
   O CONTEÚDO de jogo não vem daqui: loadData() busca os JSONs de data/en/ quando
   o idioma é "en", com fallback arquivo a arquivo para data/ — assim um arquivo
   ainda não traduzido aparece em pt-BR sem quebrar a carga (nenhum banner falso).
   Ordem de carga: depois de base.js, antes de dados.js/telas.js/ui.js (handoff §3.4). */

const ATLAS_LANG_KEY = "ro-atlas-lang";
let lang = "pt";
try {
    if (localStorage.getItem(ATLAS_LANG_KEY) === "en") lang = "en";
} catch {}

/* Dicionário da interface. O pt é a fonte da verdade: chave ausente em "en" cai
   no pt; chave ausente nos dois, no próprio parâmetro. Cobre a "casca" do site
   (navegação, topbar, visão geral e fontes); as demais views migram por view. */
const UI = {
    pt: {
        "nav.inicio": "Visão geral",
        "nav.guia": "Guia de Episódio",
        "nav.diarias": "Missões diárias",
        "nav.equipamentos": "Equipamentos",
        "nav.encantamentos": "Encantamentos",
        "nav.custos": "Custos & materiais",
        "nav.reformas": "Reforma de armas",
        "nav.grau": "Grau & Refinamento",
        "nav.reciclagem": "Reciclagem e Globos",
        "nav.calculadoras": "Calculadoras",
        "nav.fontes": "Fontes & referências",
        "crumb.inicio": "VISÃO GERAL",
        "crumb.guia": "GUIA DE EPISÓDIO",
        "crumb.diarias": "MISSÕES DIÁRIAS DE EPISÓDIO",
        "crumb.equipamentos": "EQUIPAMENTOS",
        "crumb.encantamentos": "ENCANTAMENTOS",
        "crumb.custos": "CUSTOS & MATERIAIS",
        "crumb.reformas": "REFORMA DE ARMAS",
        "crumb.grau": "GRAU & REFINAMENTO",
        "crumb.reciclagem": "RECICLAGEM (EP. 19)",
        "crumb.calculadoras": "CALCULADORAS",
        "crumb.fontes": "FONTES & REFERÊNCIAS",
        "topbar.busca": "Buscar equipamento, material ou episódio…",
        "topbar.buscaAria": "Busca global",
        "topbar.modoEscuro": "Modo escuro",
        "topbar.modoClaro": "Modo claro",
        "topbar.abrirMenu": "Abrir menu",
        "topbar.fecharMenu": "Fechar menu",
        "topbar.idiomaAria": "Mudar o idioma do site",
        "topbar.idiomaTitulo": "Mudar para o inglês",
        carregando: "Carregando a biblioteca…",
        "inicio.eyebrow": "Guia comunitário · Ragnarok Online LATAM",
        "inicio.titulo": "O que você procura?",
        "inicio.subtitulo": "Acesse uma seção ou use a busca no topo para encontrar qualquer dado.",
        "inicio.card.guia.t": "Guia de Episódio",
        "inicio.card.guia.d": "Passo a passo da história e secundárias com /navi copiável.",
        "inicio.card.diarias.t": "Missões diárias",
        "inicio.card.diarias.d": "Tarefas diárias do episódio com itens e recompensas.",
        "inicio.card.equipamentos.t": "Equipamentos",
        "inicio.card.equipamentos.d": "Veja peças por episódio, categoria e NPC.",
        "inicio.card.encantamentos.t": "Encantamentos",
        "inicio.card.encantamentos.d": "Compare efeitos disponíveis por slot.",
        "inicio.card.custos.t": "Custos & materiais",
        "inicio.card.custos.d": "Veja requisitos, NPCs e materiais de encanto.",
        "inicio.card.reformas.t": "Reforma de armas",
        "inicio.card.reformas.d": "Consulte conversões, materiais e perda de refino.",
        "inicio.card.grau.t": "Grau & Refinamento",
        "inicio.card.grau.d": "Consulte regras, chances e materiais de melhoria.",
        "inicio.card.reciclagem.t": "Reciclagem e Globos",
        "inicio.card.reciclagem.d":
            "O que o Incinerador devolve pelas armas Vil Invernais e as trocas de Globos do Hoyoyo.",
        "inicio.card.calculadoras.t": "Calculadoras",
        "inicio.card.calculadoras.d": "Estime chances e resultados de criação.",
        "inicio.card.fontes.t": "Fontes e referências",
        "inicio.card.fontes.d": "Consulte as páginas de apoio e as observações dos dados.",
        "fontes.eyebrow": "CONSULTA E RASTREABILIDADE",
        "fontes.titulo": "Fontes & referências",
        "fontes.subtitulo": "Páginas consultadas como apoio e referências indicadas para expandir a base.",
        "fontes.links": "LINKS",
        "fontes.nota":
            "Os dados estruturados ficam em arquivos JSON na pasta <code>data/</code>, reunindo informações da bROWiki e da API do Divine Pride, com apoio do Hazy Forest e do iRO Wiki como fontes complementares. A permissão para redistribuir os dados e textos do Divine Pride foi confirmada pelo mantenedor.",
        "fontes.aviso":
            "<b>Aviso:</b> os links de itens abrem no Divine Pride, que mostra o servidor escolhido no próprio site. Para ver os dados do LATAM, selecione LATAM no seletor de servidor do Divine Pride (a escolha fica salva).",
        "fontes.fan":
            "<i>Ragnarök Online © Gravity Co., Ltd. Projeto de fãs, sem afiliação com a Gravity Co., Ltd. ou com seus publicadores; todas as marcas pertencem aos respectivos detentores.</i>",
        "fontes.bases.h": "Bases de dados e licenças",
        "fontes.divine.h": "API do Divine Pride",
        "fontes.divine.doc": "Documentação da API ↗",
        "fontes.divine.d": "Fonte consultada para IDs, ícones e parte dos dados dos itens catalogados.",
        "fontes.termos.h": "Termos de uso do Divine",
        "fontes.termos.ler": "Ler os termos ↗",
        "fontes.termos.d":
            "Dados, textos e ícones da API são conteúdo de terceiros, fora da licença do código do projeto.",
        "fontes.automatron.h": "Fontes de refino Automatron",
        "fontes.automatron.p": "Referências do refinador +7 utilizado na seção de equipamentos.",
        "fontes.autoRef.h": "Refinador de Automatron",
        "fontes.autoRef.l": "RagnaPlace · registro LATAM ↗",
        "fontes.autoRef.d": "Dados de refino e equipamentos compatíveis.",
        "fontes.hazyGlacier.h": "Hazy Forest · Enchants: Glacier Weapons",
        "fontes.hazyGlacier.l": "Hazy Forest (wiki do kRO) ↗",
        "fontes.hazyGlacier.d":
            "Detalhamento dos encantos de habilidade de classe 3 das Armas Invernais (custos e drops não confirmados na bROWiki/iROWiki). Os rótulos entre parênteses, como <code>Cristal Invernal (Kagerou)</code>, seguem os nomes oficiais das pedras de encantamento no LATAM.",
        "fontes.browiki.l": "Abrir página no bROWiki ↗",
        "fontes.hazy.h": "Hazy Forest (fonte complementar)",
        "fontes.hazy.p": "Páginas dos episódios usadas nas missões diárias e nos consumos (wiki do kRO).",
        "fontes.hazy.l": "Abrir página no Hazy Forest ↗",
        "fontes.irowiki.h": "iRO Wiki (fonte complementar)",
        "fontes.irowiki.p": "Conferência dos passos dos episódios 19, 18, 17.2 e 17.1 e das missões diárias.",
        "fontes.irowiki.l": "Abrir página no iRO Wiki ↗",
        "fontes.notas.h": "Notas da base",
        "fontes.notas.p": "Os arquivos de dados em JSON podem ser editados para manter o conteúdo atualizado.",
        "fontes.notas.estruturados":
            "<b>Dados estruturados:</b> equipamentos, custos de encantamento, encantamentos disponíveis, fontes de obtenção e reformas de armas.",
        "fontes.notas.receitas":
            "<b>Receitas e calculadoras:</b> oito arquivos por habilidade na pasta <code>data/</code>. O site lê esses JSONs diretamente, sem etapa de build.",
        "fontes.notas.mapas":
            "<b>Mapas de IDs (referência de busca):</b> <code>tools/itens_hazy_kr.json</code> (drops do Hazy Forest: kRO → id/nome PT), <code>tools/skills_hazy_ids.json</code> (habilidades e pedras de encantamento do Hazy Forest: kRO → id/handle/PT) e <code>tools/skills_pt_ids.json</code> (nome PT → id) registram os IDs já consultados no Divine Pride para evitar buscas repetidas.",
        "fontes.notas.licencas":
            "<b>Licenças:</b> a página arquivada “bROWiki” declara CC BY 3.0 para contribuições; o código original está sob MIT; conteúdos de terceiros são regidos por seus respectivos direitos.",
        "tabelas.eyebrow": "BIBLIOTECA DE DADOS",
        "tabelas.registros": "REGISTROS",
        "tabelas.filtrarAria": "Filtrar a tabela",
        "tabelas.filtrarEpAria": "Filtrar por episódio",
        "tabelas.filtrarPlaceholder": "Filtrar por nome, material ou observação…",
        "tabelas.todosEp": "Todos os episódios",
        "tabelas.limpar": "Limpar filtros",
        "tabelas.vazio": "Nenhum resultado para esse filtro.",
        "tabelas.col.ep": "Episódio",
        "tabelas.col.cat": "Categoria",
        "tabelas.col.equip": "Equipamento",
        "tabelas.equip.coluna": "Equipamentos",
        "tabelas.col.npc": "NPC",
        "tabelas.col.mat1": "Material",
        "tabelas.col.qtd1": "Qtd.",
        "tabelas.col.mat2": "Material 2",
        "tabelas.col.qtd2": "Qtd. 2",
        "tabelas.col.obs": "Observação",
        "tabelas.col.alvo": "Equipamento-alvo",
        "tabelas.col.slot": "Slot",
        "tabelas.col.efeito": "Tipo de efeito",
        "tabelas.col.encanto": "Encantamento",
        "tabelas.col.valor": "Efeito",
        "tabelas.col.consumido": "Item consumido",
        "tabelas.col.chance": "Chance (%)",
        "tabelas.col.npcOrigem": "NPC / origem",
        "tabelas.equip.title": "Equipamentos de episódio",
        "tabelas.equip.desc": "Peças disponíveis, NPCs, materiais de troca e observações.",
        "tabelas.equip.contagem": "equipamentos",
        "tabelas.equip.custo": "Preço por equipamento",
        "tabelas.equip.refino.h": "Automatron · refinamento",
        "tabelas.equip.refino.contagem": "1 refinador",
        "tabelas.equip.refino.item": "Item",
        "tabelas.equip.refino.exigido": "Refino exigido",
        "tabelas.equip.refino.resultado": "Resultado",
        "tabelas.equip.refino.custo": "Custo",
        "tabelas.equip.refino.compativeis": "Equipamentos compatíveis",
        "tabelas.equip.refino.de4a6": "+4 a +6",
        "tabelas.equip.refino.para7": "+7",
        "tabelas.equip.refino.zeny": "30.000.000 Zeny",
        "tabelas.equip.refino.compativeisLista": "Colete, Perna e Motor Automatron A/B",
        "tabelas.enc.title": "Encantamentos disponíveis",
        "tabelas.enc.desc": "Efeitos listados por episódio, equipamento-alvo e slot.",
        "tabelas.enc.slots": "Slot(s)",
        "tabelas.enc.opcoes": "opções",
        "tabelas.enc.valor11": "Efeito (+11 quando aplicável)",
        "tabelas.enc.nota":
            "Os valores são os publicados para o equipamento em +11 quando aplicável; nos acessórios, mantive o efeito normal indicado pela referência.",
        "tabelas.custos.title": "Custos de encantamento",
        "tabelas.custos.desc": "Materiais, quantidades, NPCs e observações para preparar cada encantamento.",
        "tabelas.custos.materiais": "Materiais por tentativa",
        "tabelas.custos.custoEnc": "custo de encantamento",
        "tabelas.custos.custoPor": "custo por encantamento",
        "tabelas.custos.mesmoCusto": "peças com o mesmo custo",
        "tabelas.custos.armaduras":
            "<b>Armaduras e acessórios:</b> 35 × {{petala}} em Vellgunde ({{navi}}). A troca entrega <b>1 Peça de Flor Invernal aleatória</b>. Os custos dos encantamentos de armas variam por slot e estão na tabela.",
        "tabelas.custos.classe3":
            "* Encantamentos de habilidade de classe 3: valores confirmados somente no Hazy Forest (kRO); não constam na bROWiki ou iROWiki.",
        "tabelas.custos.encSlot": "Encantamento {slot} · {efeito}",
        "reforma.nota":
            "Armas Adulter Fides (+9 ou mais) viram Vivatus Fides com o {npc} {{navi}}. Os três métodos têm o mesmo custo fixo para todas as classes e armas; o Esboço de Arma deve corresponder à arma desejada.",
        "reforma.rituais.h": "Materiais dos rituais",
        "reforma.rituais.nota": "Iguais para todas as classes e armas · dropam no modo difícil da Mansão da Desilusão",
        "reforma.col.classe": "Classe",
        "reforma.col.aderivatus": "Adulter \u2192 Vivatus",
    },
    en: {
        "nav.inicio": "Overview",
        "nav.guia": "Episode Guide",
        "nav.diarias": "Daily quests",
        "nav.equipamentos": "Equipment",
        "nav.encantamentos": "Enchants",
        "nav.custos": "Costs & materials",
        "nav.reformas": "Weapon reform",
        "nav.grau": "Grade & Refinement",
        "nav.reciclagem": "Recycling and Globes",
        "nav.calculadoras": "Calculators",
        "nav.fontes": "Sources & references",
        "crumb.inicio": "OVERVIEW",
        "crumb.guia": "EPISODE GUIDE",
        "crumb.diarias": "EPISODE DAILY QUESTS",
        "crumb.equipamentos": "EQUIPMENT",
        "crumb.encantamentos": "ENCHANTS",
        "crumb.custos": "COSTS & MATERIALS",
        "crumb.reformas": "WEAPON REFORM",
        "crumb.grau": "GRADE & REFINEMENT",
        "crumb.reciclagem": "RECYCLING (EP. 19)",
        "crumb.calculadoras": "CALCULATORS",
        "crumb.fontes": "SOURCES & REFERENCES",
        "topbar.busca": "Search equipment, material or episode…",
        "topbar.buscaAria": "Global search",
        "topbar.modoEscuro": "Dark mode",
        "topbar.modoClaro": "Light mode",
        "topbar.abrirMenu": "Open menu",
        "topbar.fecharMenu": "Close menu",
        "topbar.idiomaAria": "Change the site language",
        "topbar.idiomaTitulo": "Mudar para o português",
        carregando: "Loading the library…",
        "inicio.eyebrow": "Community guide · Ragnarok Online LATAM",
        "inicio.titulo": "What are you looking for?",
        "inicio.subtitulo": "Open a section or use the search bar up top to find any data.",
        "inicio.card.guia.t": "Episode Guide",
        "inicio.card.guia.d": "Story and side quests step by step with copyable /navi.",
        "inicio.card.diarias.t": "Daily quests",
        "inicio.card.diarias.d": "Episode daily tasks with items and rewards.",
        "inicio.card.equipamentos.t": "Equipment",
        "inicio.card.equipamentos.d": "Browse gear by episode, category and NPC.",
        "inicio.card.encantamentos.t": "Enchants",
        "inicio.card.encantamentos.d": "Compare available effects per slot.",
        "inicio.card.custos.t": "Costs & materials",
        "inicio.card.custos.d": "See enchant requirements, NPCs and materials.",
        "inicio.card.reformas.t": "Weapon reform",
        "inicio.card.reformas.d": "Look up conversions, materials and refine loss.",
        "inicio.card.grau.t": "Grade & Refinement",
        "inicio.card.grau.d": "Look up upgrade rules, chances and materials.",
        "inicio.card.reciclagem.t": "Recycling and Globes",
        "inicio.card.reciclagem.d":
            "What the Incinerator returns for Winter Villain weapons and the Hoyoyo Globe trades.",
        "inicio.card.calculadoras.t": "Calculators",
        "inicio.card.calculadoras.d": "Estimate crafting chances and results.",
        "inicio.card.fontes.t": "Sources & references",
        "inicio.card.fontes.d": "See the supporting pages and the data notes.",
        "fontes.eyebrow": "LOOKUP AND TRACEABILITY",
        "fontes.titulo": "Sources & references",
        "fontes.subtitulo": "Pages used as support and suggested references to expand the dataset.",
        "fontes.links": "LINKS",
        "fontes.nota":
            "The structured data lives in JSON files in the <code>data/</code> folder, gathering information from bROWiki and the Divine Pride API, with the Hazy Forest and iRO Wiki as complementary sources. Permission to redistribute Divine Pride data and texts was confirmed by its maintainer.",
        "fontes.aviso":
            "<b>Note:</b> item links open on Divine Pride, which shows the server selected on their site. To see LATAM data, pick LATAM in the Divine Pride server selector (the choice is remembered).",
        "fontes.fan":
            "<i>Ragnarök Online © Gravity Co., Ltd. Fan project, not affiliated with Gravity Co., Ltd. or its publishers; all trademarks belong to their respective owners.</i>",
        "fontes.bases.h": "Databases and licenses",
        "fontes.divine.h": "Divine Pride API",
        "fontes.divine.doc": "API documentation ↗",
        "fontes.divine.d": "Source used for IDs, icons and part of the data of the cataloged items.",
        "fontes.termos.h": "Divine terms of use",
        "fontes.termos.ler": "Read the terms ↗",
        "fontes.termos.d": "API data, texts and icons are third-party content, outside the project code license.",
        "fontes.automatron.h": "Automatron refine sources",
        "fontes.automatron.p": "References for the +7 refiner used in the equipment section.",
        "fontes.autoRef.h": "Automatron Refiner",
        "fontes.autoRef.l": "RagnaPlace · LATAM record ↗",
        "fontes.autoRef.d": "Refine data and compatible equipment.",
        "fontes.hazyGlacier.h": "Hazy Forest · Enchants: Glacier Weapons",
        "fontes.hazyGlacier.l": "Hazy Forest (kRO wiki) ↗",
        "fontes.hazyGlacier.d":
            "Breakdown of the class 3 skill enchants of the Glacier Weapons (costs and drops unconfirmed on bROWiki/iROWiki). Labels in parentheses, like <code>Cristal Invernal (Kagerou)</code>, follow the official enchant stone names on LATAM.",
        "fontes.browiki.l": "Open bROWiki page ↗",
        "fontes.hazy.h": "Hazy Forest (complementary source)",
        "fontes.hazy.p": "Episode pages used in the daily quests and consumables (kRO wiki).",
        "fontes.hazy.l": "Open Hazy Forest page ↗",
        "fontes.irowiki.h": "iRO Wiki (complementary source)",
        "fontes.irowiki.p": "Cross-check of the episode 19, 18, 17.2 and 17.1 steps and the daily quests.",
        "fontes.irowiki.l": "Open iRO Wiki page ↗",
        "fontes.notas.h": "Dataset notes",
        "fontes.notas.p": "The JSON data files can be edited to keep the content up to date.",
        "fontes.notas.estruturados":
            "<b>Structured data:</b> equipment, enchant costs, available enchants, acquisition sources and weapon reforms.",
        "fontes.notas.receitas":
            "<b>Recipes and calculators:</b> eight files per skill in the <code>data/</code> folder. The site reads these JSONs directly, no build step.",
        "fontes.notas.mapas":
            "<b>ID maps (search reference):</b> <code>tools/itens_hazy_kr.json</code> (Hazy Forest drops: kRO → id/PT name), <code>tools/skills_hazy_ids.json</code> (Hazy Forest skills and enchant stones: kRO → id/handle/PT) and <code>tools/skills_pt_ids.json</code> (PT name → id) record the IDs already looked up on Divine Pride to avoid repeated searches.",
        "fontes.notas.licencas":
            "<b>Licenses:</b> the archived “bROWiki” page declares CC BY 3.0 for contributions; the original code is under MIT; third-party content is governed by its respective rights.",
        "tabelas.eyebrow": "DATA LIBRARY",
        "tabelas.registros": "RECORDS",
        "tabelas.filtrarAria": "Filter the table",
        "tabelas.filtrarEpAria": "Filter by episode",
        "tabelas.filtrarPlaceholder": "Filter by name, material or note…",
        "tabelas.todosEp": "All episodes",
        "tabelas.limpar": "Clear filters",
        "tabelas.vazio": "No results for this filter.",
        "tabelas.col.ep": "Episode",
        "tabelas.col.cat": "Category",
        "tabelas.col.equip": "Equipment",
        "tabelas.equip.coluna": "Equipment",
        "tabelas.col.npc": "NPC",
        "tabelas.col.mat1": "Material",
        "tabelas.col.qtd1": "Qty.",
        "tabelas.col.mat2": "Material 2",
        "tabelas.col.qtd2": "Qty. 2",
        "tabelas.col.obs": "Note",
        "tabelas.col.alvo": "Target equipment",
        "tabelas.col.slot": "Slot",
        "tabelas.col.efeito": "Effect type",
        "tabelas.col.encanto": "Enchant",
        "tabelas.col.valor": "Effect",
        "tabelas.col.consumido": "Consumed item",
        "tabelas.col.chance": "Chance (%)",
        "tabelas.col.npcOrigem": "NPC / source",
        "tabelas.equip.title": "Episode equipment",
        "tabelas.equip.desc": "Available pieces, NPCs, trade materials and notes.",
        "tabelas.equip.contagem": "equipment",
        "tabelas.equip.custo": "Price per equipment",
        "tabelas.equip.refino.h": "Automatron · refinement",
        "tabelas.equip.refino.contagem": "1 refiner",
        "tabelas.equip.refino.item": "Item",
        "tabelas.equip.refino.exigido": "Required refine",
        "tabelas.equip.refino.resultado": "Result",
        "tabelas.equip.refino.custo": "Cost",
        "tabelas.equip.refino.compativeis": "Compatible equipment",
        "tabelas.equip.refino.de4a6": "+4 to +6",
        "tabelas.equip.refino.para7": "+7",
        "tabelas.equip.refino.zeny": "30,000,000 Zeny",
        "tabelas.equip.refino.compativeisLista": "Colete, Perna e Motor Automatron A/B",
        "tabelas.enc.title": "Available enchants",
        "tabelas.enc.desc": "Effects listed by episode, target equipment and slot.",
        "tabelas.enc.slots": "Slot(s)",
        "tabelas.enc.opcoes": "options",
        "tabelas.enc.valor11": "Effect (+11 when applicable)",
        "tabelas.enc.nota":
            "Values are the published ones for the equipment at +11 when applicable; on accessories I kept the normal effect indicated by the reference.",
        "tabelas.custos.title": "Enchant costs",
        "tabelas.custos.desc": "Materials, quantities, NPCs and notes to prepare each enchant.",
        "tabelas.custos.materiais": "Materials per attempt",
        "tabelas.custos.custoEnc": "enchant cost",
        "tabelas.custos.custoPor": "cost per enchant",
        "tabelas.custos.mesmoCusto": "pieces with the same cost",
        "tabelas.custos.armaduras":
            "<b>Armors and accessories:</b> 35 × {{petala}} with Vellgunde ({{navi}}). The trade gives <b>1 random Winter Flower Piece</b>. Weapon enchant costs vary by slot and are in the table.",
        "tabelas.custos.classe3":
            "* Class 3 skill enchants: values confirmed only on Hazy Forest (kRO); not listed on bROWiki or iROWiki.",
        "tabelas.custos.encSlot": "Enchant {slot} · {efeito}",
        "reforma.nota":
            "Adulter Fides weapons (+9 or higher) become Vivatus Fides with {npc} {{navi}}. The three methods have the same fixed cost for all classes and weapons; the Weapon Draft must match the desired weapon.",
        "reforma.rituais.h": "Ritual materials",
        "reforma.rituais.nota": "The same for all classes and weapons · drop on the Mansion of Illusion hard mode",
        "reforma.col.classe": "Class",
        "reforma.col.aderivatus": "Adulter \u2192 Vivatus",
    },
};

/** Locale do idioma atual, para Intl/toLocaleLowerCase/localeCompare. */
function localeAtual() {
    return lang === "en" ? "en-US" : "pt-BR";
}

/** Traduz com interpolação: {{x}} recebe params[x] cru (HTML já renderizado);
    {x} recebe esc(params[x]). Ex.: tf("reforma.nota", { npc: "Bamdatt", navi: naviBtn(cmd) }). */
function tf(chave, params = {}) {
    return t(chave)
        .replace(/\{\{(\w+)\}\}/g, (_, x) => String(params[x] ?? ""))
        .replace(/\{(\w+)\}/g, (_, x) => esc(params[x] ?? ""));
}

/** Traduz uma chave da interface no idioma atual (fallback: pt → própria chave). */
function t(chave) {
    return UI[lang]?.[chave] ?? UI.pt[chave] ?? chave;
}

/** Aplica os rótulos estáticos do HTML (index.html) no idioma atual. */
function aplicarLangDocumento() {
    document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
        el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
}

/** Troca o idioma: persiste, reaplica a casca, recarrega os dados (data/en/ com
    fallback) e re-renderiza a view atual. Assíncrono só por causa do fetch. */
async function setLang(novo) {
    if (novo !== "en" && novo !== "pt") return;
    lang = novo;
    try {
        localStorage.setItem(ATLAS_LANG_KEY, lang);
    } catch {}
    aplicarLangDocumento();
    aplicarRotulosTopbar();
    try {
        await loadData();
    } catch (err) {
        console.error("Falha ao recarregar os dados após trocar o idioma:", err);
    }
    render();
}

/* Rótulos do topbar que o JS controla (tema e idioma); chamado na carga e a cada troca. */
function aplicarRotulosTopbar() {
    const dark = document.body.dataset.theme === "dark";
    $("#themeToggle")?.replaceChildren(
        dark ? "☼ " : "☾ ",
        el("span", {}, t(dark ? "topbar.modoClaro" : "topbar.modoEscuro"))
    );
    $("#langToggle")?.replaceChildren("🌐 ", el("span", {}, lang === "en" ? "PT" : "EN"));
    const langToggle = $("#langToggle");
    if (langToggle) {
        langToggle.setAttribute("aria-label", t("topbar.idiomaAria"));
        langToggle.title = t("topbar.idiomaTitulo");
    }
}
