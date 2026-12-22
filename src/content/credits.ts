import { PORTRAITS } from './era1961/portraits';
import { PLACES } from './era1961/places';

export const CREDITS_VERSION = '2026-12-18';

export interface LocalizedText {
  pt: string;
  en: string;
}

export interface PhotoCreditRow {
  id: string;
  name: LocalizedText;
  credit: LocalizedText;
  sourceUrl?: string;
  licenseUrl?: string;
  change?: LocalizedText;
}

export interface RtpLink {
  label: LocalizedText;
  url: string;
}

const portraitCreditRow = (
  id: string,
  creditEn: string,
  extra?: { pdTemplate?: string; change?: LocalizedText },
): PhotoCreditRow => {
  const p = PORTRAITS[id];
  return {
    id,
    name: { pt: p.name, en: p.name },
    credit: {
      pt: `${p.credit ?? ''}${extra?.pdTemplate ? ` (${extra.pdTemplate})` : ''}`,
      en: creditEn,
    },
    sourceUrl: p.sourceUrl,
    licenseUrl: p.licenseUrl,
    change: extra?.change,
  };
};

const placeCreditRow = (id: string, name: LocalizedText, creditEn: string, change: LocalizedText): PhotoCreditRow => {
  const place = PLACES[id];
  return {
    id,
    name,
    credit: { pt: place.credit, en: creditEn },
    sourceUrl: place.sourceUrl,
    licenseUrl: place.licenseUrl,
    change,
  };
};

const CROPPED_RESIZED: LocalizedText = { pt: 'recortada e redimensionada', en: 'cropped and resized' };
const RESIZED: LocalizedText = { pt: 'redimensionada', en: 'resized' };

/** 18 distributed historical portrait photographs (order follows research/sources/2026-12-17-credits-final.md). */
export const PORTRAIT_CREDITS: PhotoCreditRow[] = [
  portraitCreditRow(
    'salazar',
    'Photograph: Manuel Alves de San Payo · public domain',
  ),
  portraitCreditRow(
    'tomas',
    'Photograph: Manuel Alves de San Payo · public domain',
  ),
  portraitCreditRow(
    'moreira',
    'Photograph: Instituto de Estudos Avançados em Catolicismo e Globalização · CC BY 2.0',
    { change: RESIZED },
  ),
  portraitCreditRow('galvao', 'Photograph: Vida Gallega, 1934 · public domain'),
  portraitCreditRow('delgado', 'Photograph: unknown author · public domain'),
  portraitCreditRow('cabral', 'Photograph: anonymous author · public domain'),
  portraitCreditRow('neto', 'Photograph: Rob Mieremet / Anefo · CC0'),
  portraitCreditRow(
    'roberto',
    'Photograph: Rob Mieremet / Anefo · CC BY-SA 3.0 nl',
    {
      change: {
        pt: 'redimensionada; adaptação sob a mesma licença CC BY-SA 3.0 nl',
        en: 'resized; adaptation under the same CC BY-SA 3.0 nl licence',
      },
    },
  ),
  portraitCreditRow(
    'moniz',
    'Photograph: unknown author · public domain (PD-Portugal-URAA)',
    { pdTemplate: 'PD-Portugal-URAA', change: CROPPED_RESIZED },
  ),
  portraitCreditRow(
    'nogueira',
    'Photograph: Harry Pot / Anefo · CC0',
    { change: CROPPED_RESIZED },
  ),
  portraitCreditRow(
    'caetano',
    'Photograph: Anefo / Nationaal Archief · CC0',
    { change: CROPPED_RESIZED },
  ),
  portraitCreditRow(
    'vassalo',
    'Photograph: unknown author · public domain (PD-Portugal-URAA)',
    { pdTemplate: 'PD-Portugal-URAA', change: CROPPED_RESIZED },
  ),
  portraitCreditRow(
    'deslandes',
    'Photograph: unknown author · public domain (PD-Portugal-URAA)',
    { pdTemplate: 'PD-Portugal-URAA', change: CROPPED_RESIZED },
  ),
  portraitCreditRow(
    'spinola',
    'Photograph: unknown author · public domain (PD-Portugal-URAA)',
    { pdTemplate: 'PD-Portugal-URAA', change: CROPPED_RESIZED },
  ),
  portraitCreditRow(
    'soares',
    'Photograph: Claude Truong-Ngoc · CC BY-SA 3.0',
    {
      change: {
        pt: 'recortada e redimensionada; adaptação sob a mesma licença CC BY-SA 3.0',
        en: 'cropped and resized; adaptation under the same CC BY-SA 3.0 licence',
      },
    },
  ),
  portraitCreditRow(
    'otelo',
    'Photograph: Manuelvbotelho · CC BY-SA 4.0',
    {
      change: {
        pt: 'convertida de TIFF para JPEG, recortada e redimensionada; adaptação sob a mesma licença CC BY-SA 4.0',
        en: 'converted from TIFF to JPEG, cropped and resized; adaptation under the same CC BY-SA 4.0 licence',
      },
    },
  ),
  portraitCreditRow(
    'calvao',
    'Photograph: unknown author · public domain (PD-Portugal-photo)',
    { pdTemplate: 'PD-Portugal-photo', change: CROPPED_RESIZED },
  ),
  portraitCreditRow(
    'kaulza',
    'Photograph: unknown author · public domain (PD-Portugal-URAA)',
    { pdTemplate: 'PD-Portugal-URAA', change: CROPPED_RESIZED },
  ),
];

/** Distributed place and archival document photographs. */
export const PLACE_CREDITS: PhotoCreditRow[] = [
  placeCreditRow(
    'lisboa',
    { pt: 'Lisboa — Praça do Comércio e Baixa', en: 'Lisboa — Praça do Comércio e Baixa' },
    'Photograph: Deensel · CC BY 2.0 · current view',
    RESIZED,
  ),
  placeCreditRow(
    'luanda',
    { pt: 'Luanda — baía e cidade', en: 'Luanda — bay and city' },
    'Photograph: David Stanley · CC BY 2.0 · 2015 view',
    RESIZED,
  ),
  placeCreditRow(
    'goa',
    { pt: 'Goa — Panaji (Nova Goa)', en: 'Goa — Panaji (Nova Goa)' },
    'Photograph: Fredericknoronha · CC BY-SA 4.0 · current view',
    { pt: 'redimensionada; adaptação sob a mesma licença CC BY-SA 4.0', en: 'resized; adaptation under the same CC BY-SA 4.0 licence' },
  ),
  placeCreditRow(
    'bissau',
    { pt: 'Bissau — cidade, junto ao rio Geba', en: 'Bissau — city, by the Geba river' },
    'Photograph: VOA Português · public domain · 2014 view',
    RESIZED,
  ),
  placeCreditRow(
    'maputo',
    { pt: 'Maputo (Lourenço Marques) — baía e cidade', en: 'Maputo (Lourenço Marques) — bay and city' },
    'Photograph: Andrew Moir · CC BY 2.0 · current view',
    RESIZED,
  ),
  placeCreditRow(
    'pide-carimbo',
    { pt: "PIDE — carimbo de saída, Barca d'Alva", en: "PIDE — exit stamp, Barca d'Alva" },
    'Photograph: Xicodaponte · CC BY-SA 4.0 · stamp dated 28 August 1968',
    { pt: 'imagem original, sem alterações', en: 'original image, unmodified' },
  ),
];

export const RTP_LINKS: RtpLink[] = [
  {
    label: { pt: 'RTP Ensina — 25 de Abril', en: 'RTP Ensina — 25 de Abril' },
    url: 'https://ensina.rtp.pt/',
  },
  {
    label: {
      pt: 'RTP — Descolonização Portuguesa, «As razões de uma política ultramarina: dois discursos» (Salazar, 12 de Agosto de 1963)',
      en: 'RTP — Descolonização Portuguesa, "As razões de uma política ultramarina: dois discursos" (Salazar, 12 August 1963)',
    },
    url: 'https://media.rtp.pt/descolonizacaoportuguesa/pecas/as-razoes-de-uma-politica-ultramarina-dois-discursos/',
  },
  {
    label: { pt: 'RTP Arquivos — portal', en: 'RTP Arquivos — portal' },
    url: 'https://arquivos.rtp.pt/',
  },
  {
    label: { pt: 'RTP Arquivos — tabela de preços', en: 'RTP Arquivos — price list' },
    url: 'https://arquivos.rtp.pt/tabela-de-precos/',
  },
  {
    label: { pt: 'RTP Arquivos — termos e condições gerais', en: 'RTP Arquivos — terms and conditions' },
    url: 'https://arquivos.rtp.pt/termos-condicoes-gerais/',
  },
];

export interface CreditsCopy {
  eyebrow: string;
  title: string;
  workTitle: string;
  workingTitle: string;
  tagline: string;
  publisherLabel: string;
  publisherValue: string;
  intro: string;
  teamHeading: string;
  team: string[];
  photosHeading: string;
  photosIntro: string;
  illustrationsHeading: string;
  illustrationsP1: string;
  illustrationsNoCredit: string;
  illustrationsP2: string;
  illustrationsFictionalLabel: string;
  illustrationsFictional: string;
  illustrationsHistoricalLabel: string;
  illustrationsHistorical: string;
  illustrationsArt: string;
  placesHeading: string;
  placesIntro: string;
  fontsHeading: string;
  fontsLabel: string;
  fonts: string;
  librariesLabel: string;
  libraries: string;
  noticesText: string;
  rtpHeading: string;
  rtpIntroBefore: string;
  rtpNoMedia: string;
  rtpIntroAfter: string;
  disclaimerHeading: string;
  disclaimer: string;
  accessibilityHeading: string;
  accessibility: string[];
  contactHeading: string;
  contactWebsite: string;
  contactEmail: string;
  contactFull: string;
}

export const CREDITS: Record<'pt' | 'en', CreditsCopy> = {
  pt: {
    eyebrow: 'Publicação e licenciamento',
    title: 'Créditos',
    workTitle: 'Quinto Império — História de Semi-Ficção Portuguesa',
    workingTitle: 'Livros I–VI · 1961–1976',
    tagline: 'Um jogo de estratégia narrativa sobre a Guerra Colonial Portuguesa e o PREC, 1961–1976.',
    publisherLabel: 'Publicação e propriedade:',
    publisherValue: 'André Santos (CEO).',
    intro:
      'Projecto criado e desenvolvido por uma equipa assistida por IA, organizada nas células e funções abaixo. As funções não correspondem a pessoas singulares nem a identidades de autor; não são creditados nomes privados além do editor.',
    teamHeading: 'Equipa (funções)',
    team: [
      'Design de Jogo',
      'Redacção e Narrativa (Writing Room)',
      'História (History Desk) — consultores históricos externos: nenhum',
      'Engenharia',
      'Arte e Interface',
      'Localização e LQA',
      'Som e Atmosfera — música e efeitos sonoros originais, sintetizados em tempo real (Web Audio); sem gravações, amostras ou obras de terceiros',
      'Testes de Jogo (QA e Playtest) e Testes Exaustivos de Hipóteses',
      'Experiência de Utilizador e Acessibilidade (UX & Accessibility)',
      'Produção e Lançamento',
      'Verificação e Planeamento',
      'Jurídico, Edição e Licenciamento',
      'Investigação e Recursos (Research/Assets)',
    ],
    photosHeading: 'Fotografias históricas',
    photosIntro:
      'Todas as fotografias são provenientes da Wikimedia Commons. As fotografias CC BY e CC BY-SA foram modificadas conforme indicado (redimensionamento e/ou recorte); as adaptações das fotografias CC BY-SA são disponibilizadas sob a mesma licença.',
    illustrationsHeading: 'Ilustrações originais',
    illustrationsP1:
      'Os retratos ilustrados — personagens ficcionais, vozes colectivas e figuras históricas sem fotografia livre ou ilustradas por opção editorial — são ilustrações originais criadas para este projecto pela célula Arte e Interface (SVG original; sem imagens, fontes ou referências externas).',
    illustrationsNoCredit: 'Não têm crédito de fotógrafo.',
    illustrationsP2:
      'As personagens ficcionais e as ilustrações estão assinaladas no jogo («Personagem ficcional · ilustração» / «Ilustração»).',
    illustrationsFictionalLabel: 'Personagens ficcionais e colectivas:',
    illustrationsFictional:
      'Capitão Álvaro Mendes, Dr. Joaquim Mbala, Padre Manuel Torres, Anacleto Bento, D. Aida Ramalho, Dr. Armando Lobo, D. Amélia Mucavele, D. Emília Pais, Dr. Antero Guedes, Sr. Joaquim Rebelo, Dr. Nuno de Vasconcelos, D. Helena de Sousa, Associações de colonos, Comissão Nacional dos Retornados.',
    illustrationsHistoricalLabel: 'Figuras históricas ilustradas:',
    illustrationsHistorical:
      'Monteiro Libório, Vasco Lopes Alves, Álvaro da Silva Tavares, Silvino Silvério Marques, Arnaldo Schulz, Camilo Rebocho Vaz, José Augusto da Costa Almeida, Vasco António Martins Rodrigues, Francisco da Costa Gomes, Vasco Gonçalves, António Ramalho Eanes, Fernando Cavaleiro.',
    illustrationsArt:
      'Também são arte original do projecto: os mapas esquemáticos do Teatro de Operações (esquemas simplificados, não cartas topográficas), o emblema, o ícone, a arte de interface e os monogramas.',
    placesHeading: 'Fotografias de lugares',
    placesIntro:
      'Fotografias de lugares actuais, provenientes da Wikimedia Commons. As fotografias CC BY e CC BY-SA foram redimensionadas; a adaptação CC BY-SA é disponibilizada sob a mesma licença.',
    fontsHeading: 'Tipos de letra e bibliotecas de código aberto',
    fontsLabel: 'Tipos de letra:',
    fonts:
      'Barlow Condensed (© 2017 The Barlow Project Authors, SIL OFL 1.1) · EB Garamond (© 2017 The EB Garamond Project Authors, SIL OFL 1.1) · Playfair Display (© 2017 The Playfair Display Project Authors, Reserved Font Name «Playfair Display», SIL OFL 1.1) · Special Elite (© 2010 Brian J. Bonislawsky DBA Astigmatic (AOETI), Apache License 2.0).',
    librariesLabel: 'Bibliotecas de código aberto:',
    libraries:
      'React e React DOM (MIT) · Scheduler (MIT) · Tauri, wry, tao, serde, serde_json e outras dependências Rust (MIT, Apache-2.0, BSD, ISC, Zlib, Unicode-3.0 e MPL-2.0).',
    noticesText:
      'Os textos completos das licenças, atribuições e avisos de terceiros acompanham o jogo em THIRD-PARTY-NOTICES.md.',
    rtpHeading: 'Fontes externas creditadas (RTP)',
    rtpIntroBefore: 'Referências externas creditadas, apenas como ligações externas.',
    rtpNoMedia: 'Nenhum vídeo, áudio, imagem ou logótipo da RTP é incorporado neste jogo',
    rtpIntroAfter:
      '; todos os direitos sobre esses conteúdos pertencem à RTP e aos respetivos autores. Este jogo não é afiliado, patrocinado nem aprovado pela RTP.',
    disclaimerHeading: 'Aviso histórico',
    disclaimer:
      'Este jogo é ficção histórica. Dramatiza factos documentados — datas, decretos, eleições, resoluções da ONU e posições públicas — com base em fontes históricas, mas os números do orçamento, dos efectivos e das baixas são um modelo de jogo simplificado, não uma reconstituição estatística exacta. Os diálogos, as cenas do Conselho de Ministros, a vida privada em São Bento e as decisões alternativas são ficção ou história alternativa, assinaladas no jogo; as personagens fictícias estão identificadas. O jogo retrata a Guerra Colonial (1961–1974) e a violência política do PREC (1974–1976) sem exploração gráfica; procura dar representação séria a ambos os lados — Estado português e movimentos de libertação —, sem branquear nem glorificar a violência; a atribuição de violência é feita com cautela («atribuído a…») e as mortes contestadas são apresentadas como estimativas ou intervalos. As opiniões expressas pelas personagens não são as do editor. Esta obra não é uma história oficial nem está afiliada à RTP, à Wikimedia Commons, aos fotógrafos creditados, aos herdeiros ou a qualquer instituição referida. As fotografias históricas e as ilustrações de pessoas reais não implicam aprovação ou patrocínio por parte das pessoas retratadas ou dos seus herdeiros. O jogo foi desenvolvido com assistência de IA sob a direcção do editor.',
    accessibilityHeading: 'Acessibilidade',
    accessibility: [
      'Jogo integralmente jogável com teclado, com indicadores de foco visíveis e ligação «Saltar para o conteúdo principal».',
      'Estrutura semântica para leitores de ecrã: regiões, títulos, botões e controlos rotulados, regiões vivas, diálogos modais com captura de foco, fecho com Escape e restauro do foco.',
      'Contrastes verificados segundo WCAG AA (4,5:1 para texto normal; 3:1 para texto grande) nas principais vistas.',
      'Definição de tamanho de texto; refluxo a 200% sem deslocamento horizontal; ecrãs de 390 px sem transbordo a 132%.',
      'Opção «Reduzir animações» e suporte a prefers-reduced-motion.',
      'Volumes independentes de música e efeitos, silêncio (botão e tecla M) e opção «Sons reduzidos»; nenhuma informação é transmitida apenas por som; sem voz gravada.',
      'Jogo por turnos, sem temporizadores nem eventos de resposta rápida; ajuda e legenda; gravação automática e confirmação explícita ao sair.',
      'Interface em PT-PT e EN (algum texto longo em EN pode recair em PT com aviso visível).',
      'Monojogador, sem conta nem serviços online durante o jogo. A versão web precisa de carregar a página uma vez; as versões para computador e Android podem ser jogadas sem rede após a instalação.',
      'A auditoria automática foi concluída sem falhas; a verificação manual com leitores de ecrã (NVDA/VoiceOver) e apenas por teclado por uma pessoa está ainda em curso.',
    ],
    contactHeading: 'Contacto e ligações',
    contactWebsite: 'Website e código-fonte: github.com/Santolass06/guerra-colonial',
    contactEmail: 'Contacto público: github.com/Santolass06/guerra-colonial/issues',
    contactFull: 'Créditos completos, fontes e licenças: este ecrã e THIRD-PARTY-NOTICES.md (incluído no jogo).',
  },
  en: {
    eyebrow: 'Publishing and licensing',
    title: 'Credits',
    workTitle: 'Quinto Império — A Semi-Fictional History of Portugal',
    workingTitle: 'Books I–VI · 1961–1976',
    tagline: 'A narrative strategy game about the Portuguese Colonial War and the PREC, 1961–1976.',
    publisherLabel: 'Published and owned by:',
    publisherValue: 'André Santos (CEO).',
    intro:
      'Created and developed by an AI-assisted team organised in the cells and roles below. Roles are not natural persons or author identities; no private names are credited other than the publisher.',
    teamHeading: 'Team (roles)',
    team: [
      'Game Design',
      'Writing & Narrative (Writing Room)',
      'History (History Desk) — external historical consultants: none',
      'Engineering',
      'Art & Interface',
      'Localisation & LQA',
      'Sound & Atmosphere — original music and sound effects, synthesised live (Web Audio); no third-party recordings, samples or works',
      'Game Testing (QA & Playtest) and Exhaustive Hypothesis Testing',
      'UX & Accessibility',
      'Production & Release Management',
      'Verification & Planning',
      'Legal, Publishing & Licensing',
      'Research/Assets',
    ],
    photosHeading: 'Historical photographs',
    photosIntro:
      'All photographs are from Wikimedia Commons. CC BY and CC BY-SA photographs were modified as indicated (resized and/or cropped); CC BY-SA adaptations are released under the same licence.',
    illustrationsHeading: 'Original illustrations',
    illustrationsP1:
      'The illustrated portraits — fictional characters, collective voices and historical figures without a free photograph or illustrated as an editorial choice — are original illustrations created for this project by the Art & Interface cell (original SVG; no third-party images, fonts or external references).',
    illustrationsNoCredit: 'They carry no photographer credit.',
    illustrationsP2:
      'Fictional characters and illustrations are labelled in-game ("Fictional character · illustration" / "Illustration").',
    illustrationsFictionalLabel: 'Fictional and collective characters:',
    illustrationsFictional:
      'Captain Álvaro Mendes, Dr Joaquim Mbala, Father Manuel Torres, Anacleto Bento, D. Aida Ramalho, Dr Armando Lobo, D. Amélia Mucavele, D. Emília Pais, Dr Antero Guedes, Sr Joaquim Rebelo, Dr Nuno de Vasconcelos, D. Helena de Sousa, Settler associations, National Commission of Returnees.',
    illustrationsHistoricalLabel: 'Illustrated historical figures:',
    illustrationsHistorical:
      'Monteiro Libório, Vasco Lopes Alves, Álvaro da Silva Tavares, Silvino Silvério Marques, Arnaldo Schulz, Camilo Rebocho Vaz, José Augusto da Costa Almeida, Vasco António Martins Rodrigues, Francisco da Costa Gomes, Vasco Gonçalves, António Ramalho Eanes, Fernando Cavaleiro.',
    illustrationsArt:
      'Original project artwork also includes the schematic Teatro de Operações maps (simplified schematics, not survey maps), the emblem, icon, UI art and monograms.',
    placesHeading: 'Place photographs',
    placesIntro:
      'Photographs of present-day places, from Wikimedia Commons. CC BY and CC BY-SA photographs were resized; the CC BY-SA adaptation is released under the same licence.',
    fontsHeading: 'Fonts and open-source software',
    fontsLabel: 'Fonts:',
    fonts:
      'Barlow Condensed (© 2017 The Barlow Project Authors, SIL OFL 1.1) · EB Garamond (© 2017 The EB Garamond Project Authors, SIL OFL 1.1) · Playfair Display (© 2017 The Playfair Display Project Authors, Reserved Font Name "Playfair Display", SIL OFL 1.1) · Special Elite (© 2010 Brian J. Bonislawsky DBA Astigmatic (AOETI), Apache License 2.0).',
    librariesLabel: 'Open-source software:',
    libraries:
      'React and React DOM (MIT) · Scheduler (MIT) · Tauri, wry, tao, serde, serde_json and other Rust dependencies (MIT, Apache-2.0, BSD, ISC, Zlib, Unicode-3.0 and MPL-2.0).',
    noticesText:
      'Full licence texts, attributions and third-party notices ship with the game in THIRD-PARTY-NOTICES.md.',
    rtpHeading: 'Credited external references (RTP)',
    rtpIntroBefore: 'Credited external references, as outbound links only.',
    rtpNoMedia: 'No RTP video, audio, image or logo is embedded in this game',
    rtpIntroAfter:
      '; all rights in that content remain with RTP and the respective authors. This game is not affiliated with, sponsored or endorsed by RTP.',
    disclaimerHeading: 'Historical disclaimer',
    disclaimer:
      'This game is historical fiction. It dramatises documented facts — dates, decrees, elections, UN resolutions and public positions — based on historical sources, but budget, troop and casualty figures are a simplified game model, not an exact statistical reconstruction. Dialogue, Council of Ministers scenes, private life at São Bento and alternate decisions are fiction or alternate history, flagged in-game; fictional characters are identified. The game depicts the Colonial War (1961–1974) and the political violence of the PREC (1974–1976) without graphic exploitation; it seeks to represent both sides seriously — the Portuguese State and the liberation movements — without whitewashing or glorifying violence; attribution of violence is handled carefully ("attributed to…") and contested deaths are presented as estimates or ranges. Views expressed by characters are not those of the publisher. This work is not an official history and is not affiliated with RTP, Wikimedia Commons, the credited photographers, estates or any institution mentioned. Historical photographs and illustrations of real people do not imply endorsement or sponsorship by the people depicted or their estates. The game was developed with AI assistance under the publisher’s direction.',
    accessibilityHeading: 'Accessibility',
    accessibility: [
      'Fully playable with a keyboard, with visible focus indicators and a "Skip to main content" link.',
      'Screen-reader semantics: landmarks, headings, labelled buttons and controls, live regions, modal dialogs with focus trap, Escape close and focus restore.',
      'Contrast verified to WCAG AA (4.5:1 normal text; 3:1 large text) across the main views.',
      'Text-size setting; 200% reflow without horizontal scrolling; 390 px screens at 132% with no overflow.',
      '"Reduce motion" setting and prefers-reduced-motion support.',
      'Independent music and SFX volumes, mute (button and M key) and a "Reduced sounds" option; no information is conveyed by sound alone; no recorded voice.',
      'Turn-based, no timers or quick-time events; help and legend; autosave and explicit exit confirmation.',
      'PT-PT and EN interface (some long-form EN text may fall back to PT with a visible notice).',
      'Single-player, no account and no online services during play. The web version requires loading the page once; desktop and Android builds can be played offline after installation.',
      'Automated audit passed with zero failures; manual screen-reader (NVDA/VoiceOver) and keyboard-only playthrough by a person is still in progress.',
    ],
    contactHeading: 'Contact and links',
    contactWebsite: 'Website and source code: github.com/Santolass06/guerra-colonial',
    contactEmail: 'Public contact: github.com/Santolass06/guerra-colonial/issues',
    contactFull: 'Full credits, sources and licences: this screen and THIRD-PARTY-NOTICES.md (included with the game).',
  },
};
