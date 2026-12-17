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
    if (flag === 'prec30governo') {
      delete flags.precPcpNoGoverno;
      delete flags.precPcpFora;
      delete flags.precPcpTolerado;
    }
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

  if (flags.precPcpNoGoverno === true || flags.precPcpFora === true || flags.precPcpTolerado === true) {
    delete flags.prec30governo;
  }
  if (flags.autonomiaSuspensa === true) {
    delete flags.autonomiaAceite;
    delete flags.federalismo;
  }
  normalizeElevenMarchFlags(flags);
}

function normalizeElevenMarchFlags(flags: Record<string, FlagValue>): void {
  const clearScene = () => {
    delete flags.precNacionalizacao;
    delete flags.prec11MarModerado;
    delete flags.precCopconForte;
  };
  const deepen = flags.precReformaAgraria === true;
  const moderate = flags.precReformaModerada === true;
  const freeze = flags.precReformaTravada === true;
  const limitCopcon = flags.precCopconLimitado === true || flags.precCopconDissolvido === true;
  const sceneNationalise = flags.precNacionalizacao === true;
  const sceneCopcon = flags.precCopconForte === true;

  if (deepen) {
    clearScene();
    flags.precNacionalizacao = true;
    return;
  }
  if (moderate) {
    clearScene();
    flags.prec11MarModerado = true;
    return;
  }
  if (freeze) {
    clearScene();
    if (limitCopcon) flags.prec11MarModerado = true;
    else if (sceneCopcon) flags.precCopconForte = true;
    return;
  }
  if (limitCopcon && !sceneNationalise) {
    clearScene();
    flags.prec11MarModerado = true;
  }
}

export function precFlagConflictGroups(): readonly (readonly (readonly string[])[])[] {
  return PREC_FLAG_CONFLICT_GROUPS;
}
