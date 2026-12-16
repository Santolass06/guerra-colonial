import { createContext, useContext, type ReactNode } from 'react';

export type Lang = 'pt' | 'en';

type Entry = { pt: string; en: string };

const STRINGS: Record<string, Entry> = {
  'tb.kicker': { pt: 'Presidência do Conselho', en: 'Presidency of the Council' },
  'tb.prec': { pt: 'Governo Provisório', en: 'Provisional Government' },
  'tb.chief': { pt: 'Chefe do Governo', en: 'Head of Government' },
  'tb.save': { pt: 'Guardar', en: 'Save' },
  'tb.menu': { pt: 'Menu', en: 'Menu' },
  'tb.archive': { pt: 'Arquivo', en: 'Archive' },
  'tb.help': { pt: 'Ajuda: como ler os indicadores', en: 'Help: how to read the indicators' },
  'tb.settings': { pt: 'Definições', en: 'Settings' },
  'm.economia': { pt: 'Economia', en: 'Economy' },
  'm.autoridade': { pt: 'Autoridade', en: 'Authority' },
  'm.exercito': { pt: 'Exército', en: 'Army' },
  'm.opiniao': { pt: 'Opinião', en: 'Opinion' },
  'm.internacional': { pt: 'Internacional', en: 'International' },
  'm.ordem': { pt: 'Ordem interna', en: 'Internal order' },

  'st.kicker': { pt: 'Livro I–VI · 1961–1976', en: 'Books I–VI · 1961–1976' },
  'st.title': { pt: 'O Ano Horrível', en: 'The Dreadful Year' },
  'st.tag1': { pt: 'Um jogo de estratégia narrativa sobre a Guerra Colonial Portuguesa.', en: 'A narrative strategy game about the Portuguese Colonial War.' },
  'st.tag2': { pt: 'Lisboa, 1961. O Governo é seu — e o Ultramar está em chamas.', en: 'Lisbon, 1961. The Government is yours — and the Overseas territories are on fire.' },
  'st.new': { pt: 'Novo Governo', en: 'New Government' },
  'st.cont': { pt: 'Continuar', en: 'Continue' },
  'st.archive': { pt: 'Arquivo histórico', en: 'Historical archive' },
  'st.settings': { pt: 'Definições', en: 'Settings' },
  'st.notice': { pt: 'A partida guardada estava danificada e foi descartada. Podes começar um novo governo.', en: 'The saved game was damaged and discarded. You can start a new government.' },
  'st.note': { pt: 'Prólogo + trinta e cinco turnos (1961–1974 e PREC 1974–1976: 24 trimestres, 6 anos e 5 períodos) · Obra de ficção histórica baseada em factos documentados · Fatia vertical de demonstração.', en: 'Prologue + thirty-five turns (1961–1974 and PREC 1974–1976: 24 quarters, 6 years and 5 periods) · Historical fiction based on documented facts · Vertical slice build.' },

  'pr.head1': { pt: 'Presidência do Conselho', en: 'Presidency of the Council' },
  'pr.head2': { pt: 'Secretaria-Geral', en: 'Secretariat-General' },
  'pr.place': { pt: 'Lisboa', en: 'Lisbon' },
  'pr.date': { pt: 'janeiro de 1961', en: 'January 1961' },
  'pr.title': { pt: 'Ao Senhor Presidente do Conselho', en: 'To the President of the Council' },
  'pr.p1': { pt: 'O ano começa com o País a mudar debaixo dos pés. Em Angola, a ordem é frágil; em Nova Iorque, a ONU prepara-se para dizer que o Ultramar não é Portugal; em Lisboa, os estudantes cantam, os generais murmuram e as famílias vêem partir os filhos para França à procura de trabalho.', en: 'The year begins with the country shifting underfoot. In Angola, order is fragile; in New York, the UN is preparing to say that the Overseas territories are not Portugal; in Lisbon, students sing, generals murmur and families watch their sons leave for France in search of work.' },
  'pr.p2': { pt: 'O Presidente da República confirma-o na chefia do Estado. O Governo é seu: cada despacho que assinar, cada homem que enviar para África, cada palavra que disser ao País será pesada — por amigos e por inimigos, em Lisboa e no Ultramar.', en: 'The President of the Republic confirms you as head of government. The Government is yours: every dispatch you sign, every man you send to Africa, every word you say to the country will be weighed — by friends and by enemies, in Lisbon and overseas.' },
  'pr.p3': { pt: 'Este caderno acompanha quinze anos de governo, de guerra e de revolução: de janeiro de 1961 até 1976. Até 1968, cada trimestre; depois, cada ano; depois do 25 de Abril de 1974, o PREC em cinco períodos. As decisões são suas. As consequências também.', en: 'This notebook follows fifteen years of government, war and revolution: from January 1961 to 1976. Until 1968, quarter by quarter; after that, year by year; after 25 April 1974, the PREC in five periods. The decisions are yours. So are the consequences.' },
  'pr.sign': { pt: 'O Secretário-Geral', en: 'The Secretary-General' },
  'pr.stamp': { pt: '— documento de trabalho · reservado —', en: '— working document · confidential —' },
  'pr.open': { pt: 'Abrir o gabinete', en: 'Open the office' },

  'set.title': { pt: 'Definições', en: 'Settings' },
  'set.reading': { pt: 'Leitura', en: 'Reading' },
  'set.textSize': { pt: 'Tamanho do texto', en: 'Text size' },
  'set.dec': { pt: 'Diminuir texto', en: 'Decrease text' },
  'set.inc': { pt: 'Aumentar texto', en: 'Increase text' },
  'set.reduce': { pt: 'Reduzir animações', en: 'Reduce motion' },
  'set.on': { pt: 'Ligado', en: 'On' },
  'set.off': { pt: 'Desligado', en: 'Off' },
  'set.lang': { pt: 'Idioma', en: 'Language' },
  'set.langPt': { pt: 'Português', en: 'Português' },
  'set.langEn': { pt: 'English', en: 'English' },
  'set.sound': { pt: 'Som', en: 'Sound' },
  'set.mute': { pt: 'Sem som', en: 'Mute' },
  'set.muteHint': { pt: '(tecla M)', en: '(key M)' },
  'set.music': { pt: 'Música', en: 'Music' },
  'set.musicVol': { pt: 'Volume da música', en: 'Music volume' },
  'set.effects': { pt: 'Efeitos', en: 'Effects' },
  'set.effectsVol': { pt: 'Volume dos efeitos', en: 'Effects volume' },
  'set.reduced': { pt: 'Sons reduzidos', en: 'Reduced sound' },
  'set.reducedHint': { pt: '(música e papéis mais discretos)', en: '(quieter music and paper sounds)' },
  'set.game': { pt: 'Partida', en: 'Game' },
  'set.current': { pt: 'Partida em curso', en: 'Current game' },
  'set.restart': { pt: 'Recomeçar do prólogo', en: 'Restart from the prologue' },
  'set.note': { pt: 'O progresso é guardado automaticamente neste navegador. Atalhos: Esc fecha janelas; M liga ou desliga o som. A música é original e gerada em tempo real pelo próprio jogo.', en: 'Progress is saved automatically in this browser. Shortcuts: Esc closes dialogs; M mutes or unmutes sound. The score is original and generated live by the game.' },
  'set.close': { pt: 'Fechar', en: 'Close' },

  'help.title': { pt: 'Como ler o gabinete', en: 'How to read the cabinet' },
  'help.meters': { pt: 'Indicadores nacionais (0–100)', en: 'National indicators (0–100)' },
  'help.tesouro': { pt: 'Tesouro — reservas em milhares de contos. Se ficarem negativas, há crédito e cortes.', en: 'Treasury — reserves in thousands of contos. If they go negative, credit and cuts follow.' },
  'help.economia': { pt: 'Economia — crescimento, investimento e confiança.', en: 'Economy — growth, investment and confidence.' },
  'help.autoridade': { pt: 'Autoridade — capacidade do Governo para impor as suas decisões às elites e ao aparelho do Estado.', en: 'Authority — the Government’s ability to impose its decisions on elites and the state apparatus.' },
  'help.exercito': { pt: 'Exército — coesão e lealdade das Forças Armadas; cai com purgas, baixas e cansaço.', en: 'Army — cohesion and loyalty of the Armed Forces; falls with purges, casualties and fatigue.' },
  'help.opiniao': { pt: 'Opinião — moral do País e cansaço da guerra.', en: 'Opinion — public morale and war weariness.' },
  'help.internacional': { pt: 'Internacional — prestígio de Portugal na ONU e junto dos aliados.', en: 'International — Portugal’s standing at the UN and with its allies.' },
  'help.ordem': { pt: 'Ordem interna — controlo da dissidência pela PIDE, censura e polícia.', en: 'Internal order — control of dissent through PIDE, censorship and police.' },
  'help.climate': { pt: 'O clima nos quartéis não tem número: lê-se nos relatórios, nas notícias e nas cenas. Quando o risco de golpe sobe, os avisos aparecem nos relatórios e nas falas dos ministros.', en: 'The mood in the barracks has no number: it is read in reports, newspapers and scenes. When coup risk rises, warnings appear in reports and in ministers’ words.' },
  'help.angola': { pt: 'Angola', en: 'Angola' },
  'help.controlo': { pt: 'Controlo — presença efectiva do Estado no território (0–100%).', en: 'Control — effective state presence in the territory (0–100%).' },
  'help.guerrilha': { pt: 'Guerrilha — força da insurgência: homens, armas e redes (0–100).', en: 'Guerrilla — insurgent strength: men, weapons and networks (0–100).' },
  'help.apoio': { pt: 'Apoio — colaboração das populações com a administração (0–100).', en: 'Support — population cooperation with the administration (0–100).' },
  'help.equipamento': { pt: 'Equipamento — material, aviação de transporte, comunicações e logística (0–100).', en: 'Equipment — materiel, transport aircraft, communications and logistics (0–100).' },
  'help.tropas': { pt: 'Tropas — milhares de homens em campanha.', en: 'Troops — thousands of men in the field.' },
  'help.texts': { pt: 'Dois tipos de texto', en: 'Two kinds of text' },
  'help.textsP': { pt: 'As caixas em letra de máquina de escrever são documentos e jornais da época (relatórios reservados, decretos, telegramas). A prosa normal é narração e drama: as cenas e os diálogos são ficção histórica construída sobre factos documentados.', en: 'Typewriter-style boxes are period documents and newspapers (confidential reports, decrees, telegrams). Regular prose is narration and drama: scenes and dialogue are historical fiction built on documented facts.' },
  'help.portraits': { pt: 'Retratos', en: 'Portraits' },
  'help.portraitsP': { pt: 'As fotografias históricas trazem o crédito do fotógrafo por baixo. As ilustrações — personagens ficcionais ou figuras sem fotografia livre — não têm crédito de fotógrafo. Clica nas palavras sublinhadas (Cotonang, UPA, sanzalas…) para abrir o Arquivo.', en: 'Historical photographs carry the photographer’s credit underneath. Illustrations — fictional characters or figures without a free photograph — carry no photographer credit. Click underlined words (Cotonang, UPA, sanzalas…) to open the Archive.' },
  'help.ok': { pt: 'Entendido', en: 'Got it' },

  'br.eyebrow': { pt: 'Abertura do trimestre', en: 'Quarter opening' },
  'br.sub': { pt: 'O que chega ao seu gabinete nesta manhã.', en: 'What reaches your office this morning.' },
  'br.head': { pt: 'Presidente do Conselho', en: 'President of the Council' },
  'br.succ': { pt: 'sucessor de Salazar desde 1968', en: 'Salazar’s successor since 1968' },
  'br.agenda': { pt: 'Agenda do Conselho', en: 'Council agenda' },
  'br.reserved': { pt: 'Reservado', en: 'Confidential' },
  'br.angola': { pt: 'Situação em Angola', en: 'Situation in Angola' },
  'br.guine': { pt: 'Situação na Guiné', en: 'Situation in Guinea' },
  'br.moz': { pt: 'Situação em Moçambique', en: 'Situation in Mozambique' },
  'br.controlo': { pt: 'Controlo', en: 'Control' },
  'br.guerrilha': { pt: 'Guerrilha', en: 'Guerrilla' },
  'br.apoio': { pt: 'Apoio', en: 'Support' },
  'br.tropas': { pt: 'Tropas', en: 'Troops' },
  'br.climate': { pt: 'Clima nos quartéis:', en: 'Mood in the barracks:' },
  'br.climate0': { pt: 'Os quartéis mantêm-se leais. Por agora.', en: 'The barracks remain loyal. For now.' },
  'br.climate1': { pt: 'A oficialidade observa com desconfiança. Há críticas nas messes.', en: 'Officers watch with suspicion. There is criticism in the messes.' },
  'br.climate2': { pt: 'Há sinais claros de conspiração nos quartéis. Os comandos pedem explicações.', en: 'There are clear signs of conspiracy in the barracks. Commanders demand explanations.' },
  'br.climate3': { pt: 'A oficialidade está à beira da ruptura: fala-se abertamente em derrubar o Governo.', en: 'The officer corps is on the brink: there is open talk of bringing down the Government.' },
  'br.casa': { pt: 'A casa de São Bento', en: 'The house of São Bento' },
  'br.casaSub': { pt: 'Vida privada · fora dos despachos', en: 'Private life · off the dispatch desk' },
  'br.saude': { pt: 'Saúde', en: 'Health' },
  'br.casaStat': { pt: 'Casa', en: 'Home' },
  'br.relacoes': { pt: 'Relações', en: 'Relationships' },
  'br.sentiments': { pt: 'Sentimentos históricos', en: 'Historical sentiments' },
  'br.sentimentsNote': { pt: 'Correntes do País que crescem ou recuam com as suas decisões — e que podem abrir acontecimentos alternativos.', en: 'Currents across the country that rise or fall with your decisions — and can open alternative events.' },
  'br.inboxEyebrow': { pt: 'Chegou ao gabinete · resposta aos pedidos do trimestre anterior', en: 'Arrived at the office · answers to last quarter’s requests' },
  'br.inbox': { pt: 'Cartas que chegaram', en: 'Letters received' },
  'br.open': { pt: 'Abrir o Conselho de Ministros →', en: 'Open the Council of Ministers →' },
  'br.openPrec': { pt: 'Abrir o período revolucionário →', en: 'Open the revolutionary period →' },
  'br.precEyebrow': { pt: 'Abertura do período', en: 'Period opening' },
  'br.enNote': { pt: 'O texto narrativo (jornal, cartas, cenas, arquivo) mantém-se em português nesta versão.', en: 'Story text (newspaper, letters, scenes, archive) remains in Portuguese in this build. Interface: English.' },

  'sc.next': { pt: 'Continuar ▸', en: 'Continue ▸' },
  'sc.hint': { pt: 'Clique para ouvir o resto', en: 'Click to reveal the rest' },
  'sc.choices': { pt: 'Decisões', en: 'Decisions' },
  'sc.decision': { pt: 'A decisão é sua', en: 'The decision is yours' },
  'sc.continue': { pt: 'Continuar →', en: 'Continue →' },
  'sc.defaultEyebrow': { pt: 'Conselho de Ministros', en: 'Council of Ministers' },
  'sc.enNote': { pt: 'O texto das cenas mantém-se em português nesta versão.', en: 'Scene text remains in Portuguese in this build. Interface: English.' },

  'wr.eyebrow': { pt: 'Mesa do Conselho', en: 'Council table' },
  'wr.title': { pt: 'As decisões do trimestre', en: 'The quarter’s decisions' },
  'wr.requests': { pt: 'Pedidos do trimestre', en: 'This quarter’s requests' },
  'wr.answered': { pt: 'Respondidos', en: 'Answered' },
  'wr.treasury': { pt: 'Tesouro', en: 'Treasury' },
  'wr.resStart': { pt: 'Reservas à entrada do trimestre', en: 'Reserves at start of quarter' },
  'wr.net': { pt: 'Saldo corrente do trimestre', en: 'Net quarterly income' },
  'wr.netIT': { pt: ' (inclui IT)', en: ' (incl. transaction tax)' },
  'wr.resAfter': { pt: 'Reservas após as decisões', en: 'Reserves after decisions' },
  'wr.angola': { pt: 'Angola · dispositivo', en: 'Angola · deployment' },
  'wr.ops': { pt: 'Operações', en: 'Operations' },
  'wr.resolve': { pt: 'Fechar o Conselho e aguardar o relatório →', en: 'Close the Council and await the report →' },
  'wr.enNote': { pt: 'Os textos ainda não traduzidos aparecem em português nesta versão.', en: 'Any narrative text not yet translated appears in Portuguese in this build. Interface: English.' },
  'wr.precEyebrow': { pt: 'Conselho da Revolução', en: 'Council of the Revolution' },
  'wr.precTitle': { pt: 'As decisões do período', en: 'The period’s decisions' },
  'wr.precRequests': { pt: 'Decisões do período', en: 'Decisions of the period' },
  'wr.precLead': { pt: 'Cada decisão pesa nas correntes do País e no rumo da revolução. Responda a todas para fechar o período.', en: 'Each decision weighs on the country’s currents and on the course of the revolution. Answer all to close the period.' },
  'wr.precResolve': { pt: 'Fechar o período e aguardar o relatório →', en: 'Close the period and await the report →' },
  'wr.political': { pt: 'Decisão política', en: 'Political decision' },

  'rp.title': { pt: 'Relatório de situação', en: 'Situation report' },
  'rp.what': { pt: 'O que se passou', en: 'What happened' },
  'rp.angolaEnd': { pt: 'Angola no fim do trimestre', en: 'Angola at quarter’s end' },
  'rp.humanCost': { pt: 'O custo humano do trimestre', en: 'The quarter’s human cost' },
  'rp.meters': { pt: 'Indicadores nacionais', en: 'National indicators' },
  'rp.press': { pt: 'Ecos na imprensa', en: 'Echoes in the press' },
  'rp.next': { pt: 'Avançar para o trimestre seguinte →', en: 'Advance to the next quarter →' },
  'rp.enNote': { pt: 'A narrativa do relatório mantém-se em português nesta versão.', en: 'Report narrative remains in Portuguese in this build. Interface: English.' },
  'rp.titlePrec': { pt: 'Relatório do período', en: 'Report of the period' },
  'rp.precNext': { pt: 'Avançar para o período seguinte →', en: 'Advance to the next period →' },
  'rp.closeBookVI': { pt: 'Fechar o Livro VI →', en: 'Close Book VI →' },

  'ep.seeds': { pt: 'O que fica para depois de 1974', en: 'What remains after 1974' },
  'ep.state': { pt: 'Estado do País em 1974', en: 'State of the country in 1974' },
  'ep.decisions': { pt: 'As suas decisões', en: 'Your decisions' },
  'ep.new': { pt: 'Novo Governo', en: 'New Government' },
  'ep.archive': { pt: 'Arquivo histórico', en: 'Historical archive' },
  'ep.enNote': { pt: 'A narrativa do epílogo e as entradas do arquivo mantêm-se em português nesta versão.', en: 'Epilogue narrative and archive entries remain in Portuguese in this build. Interface: English.' },

  'arc.title': { pt: 'Pessoas, instituições e lugares', en: 'People, institutions and places' },
  'arc.tab0': { pt: 'Pessoas', en: 'People' },
  'arc.tab1': { pt: 'Instituições e termos', en: 'Institutions & terms' },
  'arc.tab2': { pt: 'Cronologia e lugares', en: 'Timeline & places' },
  'arc.close': { pt: 'Fechar arquivo', en: 'Close archive' },
  'arc.list': { pt: 'Entradas do arquivo', en: 'Archive entries' },
  'arc.enNote': { pt: 'As entradas do arquivo mantêm-se em português nesta versão.', en: 'Archive entries remain in Portuguese in this build. Interface: English.' },

  'pv.vigor': { pt: 'Com vigor', en: 'Vigorous' },
  'pv.cansado': { pt: 'Cansado', en: 'Tired' },
  'pv.debilitado': { pt: 'Debilitado', en: 'Frail' },
  'pv.esgotado': { pt: 'Esgotado', en: 'Exhausted' },
  'pv.povoada': { pt: 'Povoada', en: 'Full of life' },
  'pv.aquecida': { pt: 'Aquecida', en: 'Warm' },
  'pv.silenciosa': { pt: 'Silenciosa', en: 'Silent' },
  'pv.vazia': { pt: 'Vazia', en: 'Empty' },
};

export type I18nKey = keyof typeof STRINGS;

interface I18nContextValue {
  lang: Lang;
  t: (key: I18nKey, vars?: Record<string, string | number>) => string;
}

export function translate(lang: Lang, key: I18nKey, vars?: Record<string, string | number>): string {
  const entry = STRINGS[key];
  let out = entry ? entry[lang] : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
  }
  return out;
}

export function dictionaryKeys(): string[] {
  return Object.keys(STRINGS);
}

export function dictionaryEntry(key: string): Entry | undefined {
  return STRINGS[key];
}

const I18nContext = createContext<I18nContextValue>({ lang: 'pt', t: (key, vars) => translate('pt', key, vars) });

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <I18nContext.Provider value={{ lang, t: (key, vars) => translate(lang, key, vars) }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
