/** Fictional aides of the private office who carry each consequence back to the President of the Council. */
export const AIDES = {
  aide: { name: 'Dr. Nuno de Vasconcelos', role: 'Chefe de Gabinete' },
  secretary: { name: 'D. Helena de Sousa', role: 'Secretária particular' },
} as const;

export interface InterludeDef {
  who: 'aide' | 'secretary';
  days: string;
  line: string;
}

/** One interlude per scene: shown "some days later", before the consequence is read. */
export const INTERLUDES: Record<string, InterludeDef> = {
  p_santa_maria: {
    who: 'aide',
    days: 'Duas semanas depois',
    line: 'Senhor Presidente, o Santa Maria chegou ao Recife. Meio mundo fala do caso; as chancelarias esperam a nossa nota.',
  },
  t0_cassanje: {
    who: 'secretary',
    days: 'Alguns dias depois',
    line: 'Senhor Presidente, os relatórios da Baixa do Cassange chegaram esta manhã. A Cotonang já mandou gente a Lisboa.',
  },
  t0_marco: {
    who: 'aide',
    days: 'Três dias depois',
    line: 'Senhor Presidente, o Norte de Angola está em fogo. O Estado-Maior pede uma palavra sua antes do Conselho.',
  },
  t0_abrilada: {
    who: 'secretary',
    days: 'Na tarde seguinte',
    line: 'Senhor Presidente, esta tarde houve movimento em São Bento. Os generais reuniram-se; o País ainda não sabe de nada.',
  },
  t1_gente: {
    who: 'secretary',
    days: 'Dias depois',
    line: 'Senhor Presidente, os que vieram na semana passada já partiram. Deixaram cartas, promessas e uma fotografia que a imprensa quer publicar.',
  },
  t1_chegada: {
    who: 'aide',
    days: 'Três semanas depois',
    line: 'Senhor Presidente, os primeiros contingentes desembarcaram em Luanda. O comandante pede instruções por telegrama.',
  },
  t1_onu: {
    who: 'secretary',
    days: 'Uma semana depois',
    line: 'Senhor Presidente, Nova Iorque votou. A Resolução 163 está em cima da sua mesa.',
  },
  t2_goa: {
    who: 'aide',
    days: 'Dois dias depois',
    line: 'Senhor Presidente, as comunicações com Goa cortaram-se ao princípio da tarde. Há notícias de barcos e aviões indianos.',
  },
  t2_rostos: {
    who: 'aide',
    days: 'Dias depois',
    line: 'Senhor Presidente, quem veio esta semana já partiu. O Dr. Mbala deixou uma lista de alunos; o padre deixou uma bênção; os outros deixaram contas.',
  },
  t2_balanco: {
    who: 'secretary',
    days: 'Na véspera do Ano Novo',
    line: 'Senhor Presidente, o ano está a acabar. O País pergunta o que lhe vamos dizer no fim do ano.',
  },
  t3_estudantes: {
    who: 'aide',
    days: 'Dois dias depois',
    line: 'Senhor Presidente, a Cidade Universitária está ocupada pela Polícia de Choque. Há estudantes detidos e o reitor quer falar consigo.',
  },
  t3_o_que_o_norte_pede: {
    who: 'secretary',
    days: 'Alguns dias depois',
    line: 'Senhor Presidente, as notícias do Norte e de Coimbra estão em cima da mesa. O que se prometeu no discurso já voltou em cartas.',
  },
  t3_reformas: {
    who: 'secretary',
    days: 'Alguns dias depois',
    line: 'Senhor Presidente, o Código do Trabalho Rural está em cima da mesa. As associações de colonos pedem audiência.',
  },
  t4_guerra: {
    who: 'aide',
    days: 'Uma semana depois',
    line: 'Senhor Presidente, chegaram os relatórios de Angola. O comandante quer mais homens — ou mais asas.',
  },
  t4_recepcao: {
    who: 'secretary',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, o Palácio Foz ficou às escuras. Já vieram dois cartões de agradecimento e um pedido de explicações.',
  },
  t4_leste: {
    who: 'aide',
    days: 'Duas semanas depois',
    line: 'Senhor Presidente, a carta do capitão Mendes foi respondida. O Leste deu sinal de vida — ou ficou à espera, conforme a sua ordem.',
  },
  t4_estudos: {
    who: 'secretary',
    days: 'Alguns dias depois',
    line: 'Senhor Presidente, o decreto dos Estudos Gerais está pronto. O Ministro Moreira pede para lhe falar antes do Conselho.',
  },
  t5_conselho: {
    who: 'aide',
    days: 'Três dias depois',
    line: 'Senhor Presidente, o Conselho Ultramarino acabou de votar. O parecer segue para o seu gabinete.',
  },
  t5_natal: {
    who: 'secretary',
    days: 'Na manhã de Natal',
    line: 'Senhor Presidente, é dia de Natal. Há gente à porta do gabinete que veio de longe para o ver — e o País está a olhar.',
  },
  t6_tite: {
    who: 'aide',
    days: 'Alguns dias depois',
    line: 'Senhor Presidente, o ataque de Tite mudou o mapa da guerra. O Governador da Guiné espera instruções; o Estado-Maior pede meios.',
  },
  t7_oua: {
    who: 'secretary',
    days: 'Semanas depois',
    line: 'Senhor Presidente, de Adis Abeba só chegam más notícias. O Ministro Franco Nogueira pede para lhe falar antes da declaração.',
  },
  t7_declaracao: {
    who: 'aide',
    days: 'Na semana seguinte',
    line: 'Senhor Presidente, a declaração correu mundo. Em Nova Iorque perguntam o que significa o «acto solene e público»; em Lisboa, os generais também.',
  },
  t8_resolucao_183: {
    who: 'secretary',
    days: 'Dias depois',
    line: 'Senhor Presidente, a Resolução 183 está na sua mesa. Franco Nogueira pergunta o que havemos de responder até Junho.',
  },
  priv_t6: {
    who: 'secretary',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, o Dr. Antero deixou um recado: que Vossa Excelência não se esqueça de dormir. E que o bolo de azeite era para ser comido.',
  },
  priv_t7: {
    who: 'aide',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, o Dr. Antero telefonou. Pergunta se Vossa Excelência está com disposição para uma discussão — ou para um café.',
  },
  priv_t8: {
    who: 'secretary',
    days: 'Na manhã de Natal',
    line: 'Senhor Presidente, em São Bento há castanhas na mesa e o Dr. Antero ficou a dormir no sofá. A cidade acordou em paz.',
  },
  t9_tridente: {
    who: 'aide',
    days: 'Semanas depois',
    line: 'Senhor Presidente, o Estado-Maior espera a sua palavra sobre Tridente. O Governador da Guiné pede meios para as populações do sul.',
  },
  t10_comando_bissau: {
    who: 'aide',
    days: 'Semanas depois',
    line: 'Senhor Presidente, o Brigadeiro Schulz está em Bissau com poderes civis e militares. Pede uma linha clara para a Guiné.',
  },
  t11_chai: {
    who: 'secretary',
    days: 'Semanas depois',
    line: 'Senhor Presidente, Moçambique abriu a terceira frente. O Governador Costa Almeida pede instruções; o Estado-Maior pede meios.',
  },
  t12_delgado: {
    who: 'secretary',
    days: 'Dias depois',
    line: 'Senhor Presidente, a morte de Delgado correu mundo. A imprensa estrangeira espera uma reacção sua.',
  },
  t12_orgulhosamente: {
    who: 'aide',
    days: 'Na semana seguinte',
    line: 'Senhor Presidente, a frase «orgulhosamente sós» está em todos os jornais. O Ultramar espera o próximo orçamento.',
  },
  t13_aguia: {
    who: 'aide',
    days: 'Semanas depois',
    line: 'Senhor Presidente, a Operação Águia terminou sem batalha decisiva. O planalto dos Macondes continua por ganhar.',
  },
  t14_udi: {
    who: 'secretary',
    days: 'Dias depois',
    line: 'Senhor Presidente, a UDI da Rodésia e a Resolução 218 estão na sua mesa. Londres espera uma resposta; Salisbury também.',
  },
  priv_t9: {
    who: 'secretary',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, o Dr. Antero deixou um recado: que Vossa Excelência durma oito horas esta noite. E que o bolo era para ser comido.',
  },
  priv_t10: {
    who: 'secretary',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, D. Emília deixou a cozinha em ordem e uma lista de instruções. D. Helena pergunta se pode trazer a sopa às oito e meia.',
  },
  priv_t11: {
    who: 'secretary',
    days: 'Na manhã de Natal',
    line: 'Senhor Presidente, em São Bento há castanhas na mesa e o Dr. Antero ficou a dormir no sofá. A cidade acordou em paz.',
  },
  priv_t12: {
    who: 'aide',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, o Dr. Antero está a recuperar no Fundão. D. Emília pergunta se há notícias.',
  },
  priv_t13: {
    who: 'secretary',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, chegou uma carta do Fundão com a letra do Dr. Antero. D. Emília pôs a cadeira dele à mesa.',
  },
  priv_t14: {
    who: 'aide',
    days: 'Na manhã de Natal',
    line: 'Senhor Presidente, o primeiro dia de 1966 está em paz. Em São Bento há castanhas na mesa e o Dr. Antero ficou a dormir no sofá.',
  },
  t15_unita: { who: 'aide', days: 'Semanas depois', line: 'Senhor Presidente, a UNITA instalou-se no Moxico. O Governador de Angola pede estradas e guarnições para o Leste.' },
  t16_recrutas: { who: 'aide', days: 'Semanas depois', line: 'Senhor Presidente, o recrutamento local e o imposto das transacções estão em cima da mesa. As Finanças esperam a sua palavra.' },
  t17_226: { who: 'secretary', days: 'Dias depois', line: 'Senhor Presidente, a Resolução 226 está na sua mesa. Franco Nogueira espera instruções para Nova Iorque.' },
  t18_emigracao: { who: 'aide', days: 'Semanas depois', line: 'Senhor Presidente, as estatísticas da emigração chegaram esta manhã. Há aldeias onde já não há homens para a tropa.' },
  t19_igreja: { who: 'secretary', days: 'Semanas depois', line: 'Senhor Presidente, a hierarquia pede audiência e há cartas de missionários do Ultramar à espera de resposta.' },
  t20_tete: { who: 'aide', days: 'Semanas depois', line: 'Senhor Presidente, o despacho do Sector F está pronto. O Governador de Moçambique pergunta se pode contar com meios.' },
  t20_cheias: { who: 'secretary', days: 'Dias depois', line: 'Senhor Presidente, Lisboa está de luto. Os estudantes organizaram brigadas de socorro e a PIDE pergunta o que há-de fazer.' },
  t22_spinola: { who: 'aide', days: 'Semanas depois', line: 'Senhor Presidente, Spínola chegou a Bissau e já percorre o interior. Pede meios e tempo; os generais em Lisboa desconfiam.' },
  t22_queda: { who: 'secretary', days: 'Dias depois', line: 'Senhor Presidente, a queda no Estoril está em segredo. O Dr. Antero insistiu em vê-lo hoje.' },
  t23_cadeira_vazia: { who: 'aide', days: 'Na semana seguinte', line: 'Senhor Presidente, Belém decidiu: a 26 de Setembro o senhor foi exonerado e o sucessor foi nomeado. A 27 tomou posse.' },
  priv_t15: { who: 'secretary', days: 'Na manhã seguinte', line: 'Senhor Presidente, o Dr. Antero deixou um recado: que Vossa Excelência durma oito horas esta noite.' },
  priv_t16: { who: 'aide', days: 'Na manhã seguinte', line: 'Senhor Presidente, a mala está feita e o carro à porta. O gabinete fica nas mãos do Dr. Vasconcelos.' },
  priv_t17: { who: 'secretary', days: 'Na manhã de Natal', line: 'Senhor Presidente, em São Bento há castanhas na mesa e o Dr. Antero ficou a dormir no sofá.' },
  priv_t18: { who: 'secretary', days: 'Na manhã seguinte', line: 'Senhor Presidente, o Dr. Antero deixou um recado: que Vossa Excelência faça uma sesta.' },
  priv_t19: { who: 'aide', days: 'Na manhã seguinte', line: 'Senhor Presidente, D. Emília agradeceu. As mãos dela já não seguram os tachos como antes.' },
  priv_t20: { who: 'secretary', days: 'Na manhã de Natal', line: 'Senhor Presidente, Lisboa ainda limpa a lama. Em São Bento há castanhas na mesa e o Dr. Antero ficou a dormir no sofá.' },
  priv_t21: { who: 'secretary', days: 'Na manhã seguinte', line: 'Senhor Presidente, o Dr. Antero deixou um recado: que Vossa Excelência não pense que o País é eterno.' },
  priv_t22: { who: 'aide', days: 'Na manhã seguinte', line: 'Senhor Presidente, o Dr. Antero esteve no Estoril. D. Emília pergunta se Vossa Excelência quer ver o médico de Lisboa.' },
  priv_t23: { who: 'secretary', days: 'Na manhã seguinte', line: 'Senhor Presidente, D. Emília perguntou se quer que lhe leia o jornal outra vez.' },
  t24_primavera: { who: 'aide', days: 'Meses depois', line: 'Senhor Presidente do Conselho, as eleições de Outubro estão marcadas. A Ala Liberal fala de liberdades; os ultras falam de traição.' },
  t25_grandes_operacoes: { who: 'aide', days: 'Meses depois', line: 'Senhor Presidente do Conselho, Nó Górdio é apresentado como vitória e Mar Verde como lição. O País enterrou Salazar em Vimieiro.' },
  t26_lei_3_71: { who: 'secretary', days: 'Meses depois', line: 'Senhor Presidente do Conselho, a Lei 3/71 está publicada. A Ala Liberal saiu da Assembleia; a ONU continua a votar resoluções.' },
  t27_senghor: { who: 'aide', days: 'Meses depois', line: 'Senhor Presidente do Conselho, o plano de Senghor está em cima da mesa. Spínola aguarda uma resposta; o PAIGC espera em Conacri.' },
  t28_cerco: { who: 'aide', days: 'Meses depois', line: 'Senhor Presidente do Conselho, Cabral morreu, a Guiné declarou-se independente e os capitães reuniram-se em Alcáçovas. O petróleo disparou.' },
  t29_abril: { who: 'secretary', days: 'Depois de Abril', line: 'Senhor Presidente do Conselho, as colunas do MFA estão na rua. A Junta de Salvação Nacional espera a sua decisão.' },
  priv_t0: {
    who: 'secretary',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, a residência ficou em silêncio às tantas. O Dr. Vasconcelos pergunta se pode entrar às nove com o primeiro maço.',
  },
  priv_t1: {
    who: 'aide',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, o Dr. Antero deixou escrito que a tensão está cinquenta por cento acima do que devia. Diz que não é uma opinião médica: é uma ameaça.',
  },
  priv_t2: {
    who: 'secretary',
    days: 'Dias depois',
    line: 'Senhor Presidente, o discurso de Goa ficou em cima da mesa. D. Emília mandou dizer que a flor da jarra foi trocada.',
  },
  priv_t3: {
    who: 'aide',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, o arquivo está em ordem, com D. Helena ou sem ela. O Dr. Antero ligou a perguntar se Vossa Excelência tem dormido.',
  },
  priv_t4: {
    who: 'secretary',
    days: 'Na manhã seguinte',
    line: 'Senhor Presidente, o carro está lavado e à porta. O Sr. Rebola pergunta se o mapa ainda está na gaveta.',
  },
  priv_t5: {
    who: 'secretary',
    days: 'Na manhã de Ano Novo',
    line: 'Senhor Presidente, o primeiro dia do ano está em paz. Em São Bento há uma travessa de arroz doce na mesa e o Dr. Antero pergunta se Vossa Excelência quer jogar às cartas.',
  },
  t5_moreira: {
    who: 'secretary',
    days: 'Alguns dias depois',
    line: 'Senhor Presidente, o Ministro Moreira espera lá fora. Metade do Governo pede a sua cabeça.',
  },
};

export const DEFAULT_INTERLUDE: InterludeDef = {
  who: 'aide',
  days: 'Alguns dias depois',
  line: 'Senhor Presidente, os despachos já seguiram. O que se passou nestes dias está no relatório que lhe deixo em cima da mesa.',
};
