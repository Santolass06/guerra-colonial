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
];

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
}

export function precFlagConflictGroups(): readonly (readonly (readonly string[])[])[] {
  return PREC_FLAG_CONFLICT_GROUPS;
}
