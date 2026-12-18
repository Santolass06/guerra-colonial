type FlagValue = number | string | boolean;

const PREC_FLAG_CONFLICT_GROUPS: readonly (readonly (readonly string[])[])[] = [
  [
    ['precConstituicaoCompromisso'],
    ['precConstituicaoRevolucionaria'],
    ['precConstituicaoConservadora'],
  ],
  [
    ['precIntegracaoRetornados', 'precAcolhimentoRetornados'],
    ['precCamposRetornados'],
    ['precRetornadosAbandonados'],
  ],
  [
    ['precGovernoPS', 'precRespeitarEleicoes'],
    ['precPoderPartilhado', 'precPartilhaPoder'],
    ['precFrentePopular'],
  ],
  [
    ['precEleicoes1976'],
    ['precTutelaMilitar'],
    ['precPresidenteForte'],
  ],
  [
    ['precFirmezaDemocratica', 'precLegalidadeDemocratica'],
    ['precEstadoSitio', 'precEstadoEmergencia'],
    ['precMobilizacaoEsquerda'],
  ],
  [
    ['precProtecaoIgreja'],
    ['precPactoNorte'],
    ['precRepressaoNorte'],
  ],
  [
    ['precNoveVitoria'],
    ['precNoveNegociado'],
    ['precRadicaisVitoria'],
  ],
  [
    ['precSpinolaForte'],
    ['precSpinolaCaiu'],
    ['precCostaGomes'],
  ],
  [
    ['precNacionalizacao'],
    ['prec11MarModerado'],
    ['precCopconForte'],
  ],
  [
    ['precPcpNoGoverno'],
    ['precPcpFora'],
    ['precPcpTolerado'],
  ],
  [
    ['precReformaAgraria'],
    ['precReformaModerada'],
    ['precReformaTravada'],
  ],
  [
    ['precCopconApoiado'],
    ['precCopconLimitado'],
    ['precCopconDissolvido'],
  ],
];

/**
 * Pure policy keys for decisions that are narrated in both a scene and a request.
 * A key is `family:side`; options without a key are independent decisions.
 * Scene and request synonyms deliberately share a key.
 */
export const PREC_POLICY_KEY_MANIFEST: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  'scene:p30_junta': {
    governo_amplo: 't30_governo:amplo',
    governo_moderado: 't30_governo:moderado',
    governo_militar: 't30_governo:militar',
  },
  'request:req_prec_pcp': {
    incluir: 't30_pcp:incluir',
    excluir: 't30_pcp:excluir',
    tolerar: 't30_pcp:tolerar',
  },
  'scene:p31_onze_marco': {
    nacionalizar: 't31_politica:nacionalizar',
    moderar_11_marco: 't31_politica:moderar',
    militarizar_11_marco: 't31_politica:militarizar',
  },
  'request:req_prec_economia': {
    aprofundar: 't31_economia:aprofundar',
    moderar: 't31_economia:moderar',
    travar: 't31_economia:travar',
  },
  'request:req_prec_seguranca': {
    apoiar: 't31_seguranca:apoiar',
    limitar: 't31_seguranca:limitar',
    dissolver: 't31_seguranca:dissolver',
  },
  'scene:p32_constituinte': {
    respeitar_urnas: 't32_governo:ps',
    partilhar_poder: 't32_governo:partilhar',
    aprofundar_revolucao: 't32_governo:aprofundar',
  },
  'request:req_prec_resultados': {
    governar_ps: 't32_governo:ps',
    partilhar: 't32_governo:partilhar',
    frente_popular: 't32_governo:frente',
  },
  'scene:p32_descolonizacao': {
    integrar: 't32_retornados:integrar',
    aquartelar: 't32_retornados:campos',
    abandonar: 't32_retornados:abandonar',
  },
  'request:req_prec_retornados': {
    acolher: 't32_retornados:integrar',
    campos: 't32_retornados:campos',
    negar: 't32_retornados:abandonar',
  },
  'scene:p33_verao_quente': {
    defender_legalidade: 't33_verao:legalidade',
    estado_sitio: 't33_verao:emergencia',
    mobilizar_esquerda: 't33_verao:mobilizar',
  },
  'request:req_prec_verao': {
    legalidade: 't33_verao:legalidade',
    emergencia: 't33_verao:emergencia',
    mobilizar: 't33_verao:mobilizar',
  },
  'scene:p34_constituicao': {
    constituicao_compromisso: 't34_constituicao:compromisso',
    constituicao_revolucionaria: 't34_constituicao:revolucionaria',
    constituicao_revisao: 't34_constituicao:conservadora',
  },
  'request:req_prec_constituicao': {
    compromisso: 't34_constituicao:compromisso',
    revolucionaria: 't34_constituicao:revolucionaria',
    revisao: 't34_constituicao:conservadora',
  },
  'scene:p34_eleicoes_1976': {
    eleicoes_1976: 't34_presidencia:eleicoes',
    tutela_militar: 't34_presidencia:tutela',
    presidente_forte_1976: 't34_presidencia:presidente',
  },
  'request:req_prec_presidencia': {
    eleicoes: 't34_presidencia:eleicoes',
    tutela: 't34_presidencia:tutela',
    presidente: 't34_presidencia:presidente',
  },
};

const policyPair = (a: string, b: string): string => [a, b].sort().join('|');

// Different levers can coexist unless these explicit contradictions are declared.
const PREC_POLICY_CONFLICTS = new Set([
  policyPair('t30_governo:amplo', 't30_pcp:excluir'),
  policyPair('t30_governo:amplo', 't30_pcp:tolerar'),
  policyPair('t30_governo:moderado', 't30_pcp:incluir'),
  policyPair('t30_governo:militar', 't30_pcp:incluir'),
  policyPair('t31_politica:nacionalizar', 't31_economia:travar'),
  policyPair('t31_politica:moderar', 't31_economia:aprofundar'),
  policyPair('t31_politica:moderar', 't31_economia:travar'),
  policyPair('t31_politica:militarizar', 't31_seguranca:limitar'),
  policyPair('t31_politica:militarizar', 't31_seguranca:dissolver'),
]);

// Accepting the electoral mandate and accelerating reforms is compatible with a PS government.
const PREC_POLICY_COMPATIBLE_PAIRS = new Set([
  policyPair('t32_governo:aprofundar', 't32_governo:ps'),
]);

const policyFamily = (key: string): string => key.slice(0, key.indexOf(':'));

export function precPolicyKey(
  source: 'scene' | 'request',
  id: string,
  optionId: string,
): string | undefined {
  return PREC_POLICY_KEY_MANIFEST[`${source}:${id}`]?.[optionId];
}

export function precPoliciesCompatible(a: string, b: string): boolean {
  if (a === b) return true;
  if (PREC_POLICY_COMPATIBLE_PAIRS.has(policyPair(a, b))) return true;
  if (policyFamily(a) === policyFamily(b)) return false;
  return !PREC_POLICY_CONFLICTS.has(policyPair(a, b));
}

export function precSceneRequestConflict(
  sceneId: string,
  sceneChoiceId: string,
  requestId: string,
  requestChoiceId: string,
): boolean {
  const sceneKey = precPolicyKey('scene', sceneId, sceneChoiceId);
  const requestKey = precPolicyKey('request', requestId, requestChoiceId);
  return Boolean(sceneKey && requestKey && !precPoliciesCompatible(sceneKey, requestKey));
}

const FLAG_SIDE = new Map<string, { group: readonly (readonly string[])[]; side: number }>();
for (const group of PREC_FLAG_CONFLICT_GROUPS) {
  group.forEach((side, index) => {
    for (const flag of side) FLAG_SIDE.set(flag, { group, side: index });
  });
}

export function applyFlagsResolvingPrecConflicts(
  flags: Record<string, FlagValue>,
  incoming: Record<string, FlagValue>,
): void {
  for (const [flag, value] of Object.entries(incoming)) {
    if (value === true) {
      const meta = FLAG_SIDE.get(flag);
      if (meta) {
        meta.group.forEach((side, index) => {
          if (index === meta.side) return;
          for (const other of side) delete flags[other];
        });
      }
    }
    flags[flag] = value;
  }

  if (flags.autonomiaSuspensa === true) {
    delete flags.autonomiaAceite;
    delete flags.federalismo;
  }
}

export function precFlagConflictGroups(): readonly (readonly (readonly string[])[])[] {
  return PREC_FLAG_CONFLICT_GROUPS;
}
