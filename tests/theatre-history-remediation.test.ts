import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SceneBlock } from '../src/sim/types';
import type { OperationProfile, OperationSceneDef } from '../src/sim/theatre';
import { THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { EN_THEATRE, EN_THEATRE_MAPS, EN_THEATRE_ROLES } from '../src/content/era1961/theatre/en/index';
import { createInitialState } from '../src/sim/engine';
import { buildJournal, journalTheatreName } from '../src/sim/journal';
import { deriveStrategicMap } from '../src/sim/strategicMap';
import { I18nProvider } from '../src/i18n';
import { BriefingScreen } from '../src/ui/Screens';

function blockVariants(scene: OperationSceneDef): SceneBlock[][] {
  return [
    scene.blocks,
    ...Object.values(scene.blocksByGrade ?? {}),
    ...(scene.hiddenBlocks ? [scene.hiddenBlocks] : []),
    ...Object.values(scene.hiddenBlocksByGrade ?? {}),
  ];
}

function profileBlocks(profile: OperationProfile): SceneBlock[] {
  return Object.values(profile.scenes).flatMap((scene) => blockVariants(scene).flat());
}

function stringValue(value: unknown, label: string): string {
  expect(typeof value, label).toBe('string');
  return value as string;
}

function enBlock(opId: string, sceneId: string, block: SceneBlock): string {
  const entry = EN_THEATRE[opId]?.scenes?.[sceneId]?.blocks?.[block.text];
  expect(entry, `${opId}/${sceneId} missing EN block`).toBeDefined();
  return stringValue(entry, `${opId}/${sceneId} EN block`);
}

describe('theatre history remediation', () => {
  it('labels the Marosca embassy telegram as illustrative and translates its quotation', () => {
    const scene = THEATRE_PROFILES.op_marosca.scenes.marosca_exposicao;
    const telegram = blockVariants(scene).flat().find((block) => block.text.startsWith('Telegrama da embaixada de Portugal em Londres'));
    expect(telegram).toBeDefined();
    expect(telegram!.text).toContain('(texto ilustrativo; síntese)');
    const en = enBlock('op_marosca', scene.id, telegram!);
    expect(en).toContain('(illustrative text; synthesis)');
    expect(en).toContain('The British press gives prominent coverage to the allegations of a massacre in Tete.');
    expect(en).toContain('The President of the Council’s visit is marked by protests and questions about Wiriyamu.');
    expect(en).not.toContain('A imprensa britânica');
  });

  it('preserves the Nó Górdio quotation verbatim in the EN callout', () => {
    const callout = THEATRE_PROFILES.op_no_gordio.scenes.nogordio_tete.calloutsByGrade!.historico!.find(
      (item) => item.pointId === 'tete',
    )!;
    expect(callout.textPt).toContain('«êxito momentâneo»');
    expect(callout.textEn).toContain('«êxito momentâneo»');
    expect(callout.textEn).not.toContain('momentary success');
  });

  it('uses the documented Cassuende toponym in the Tete EN callout', () => {
    const callout = THEATRE_PROFILES.op_tete.scenes.tete_frente.callouts!.find((item) => item.pointId === 'chofombo')!;
    expect(callout.textPt).toContain('Cassuende');
    expect(callout.textEn).toContain('Cassuende');
    expect(callout.textEn).not.toContain('Cassuande');
  });

  it('uses the documented Grifo time of death everywhere and removes the unsupported burial', () => {
    const profile = THEATRE_PROFILES.op_grifo;
    const en = EN_THEATRE.op_grifo;
    const narration = blockVariants(profile.scenes.grifo_emboscada).flat().find((block) => block.text.startsWith('Perto das 10:00'))!;
    const pt = [
      profile.phases[0].progress.historico,
      profile.phases[1].progress.historico,
      profile.outcomes.historico.outcome,
      profile.scenes.grifo_emboscada.callouts![0].textPt,
      narration.text,
    ].map((value, index) => stringValue(value, `Grifo PT ${index}`));
    const enTimes = [
      en.phases!.grifo_emboscada.progress!.historico,
      en.phases!.grifo_consequencias.progress!.historico,
      en.outcomes!.historico!.outcome,
      profile.scenes.grifo_emboscada.callouts![0].textEn,
      enBlock('op_grifo', 'grifo_emboscada', narration),
    ].map((value, index) => stringValue(value, `Grifo EN ${index}`));
    for (const text of pt) expect(text).toContain('perto do meio-dia');
    for (const text of enTimes) expect(text).toContain('around midday');
    expect(pt.join(' ')).not.toMatch(/antes do meio-dia|ao meio-dia|sepultado/i);
    expect(enTimes.join(' ')).not.toMatch(/before midday|near midday|buried/i);
    expect(profile.phases[1].progress.historico).toContain('três guerrilheiros');
    expect(profile.phases[1].progress.historico).toContain('nenhum crédito político');
    expect(stringValue(en.phases!.grifo_consequencias.progress!.historico, 'Grifo consequences EN')).toContain('three guerrillas');
    expect(stringValue(en.phases!.grifo_consequencias.progress!.historico, 'Grifo consequences EN')).toContain('no political credit');
  });

  it('uses the sourced Mar Verde purge figures in all six PT blocks and EN variants', () => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const prefix = 'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga:';
    const blocks = profileBlocks(profile).filter((block) => block.text.startsWith(prefix));
    expect(blocks).toHaveLength(6);
    for (const block of blocks) {
      expect(block.text).toContain('29 execuções a 25 de janeiro de 1971');
      expect(block.text).toContain('33 sentenças de morte à revelia');
      expect(block.text).toContain('68 sentenças de prisão perpétua');
      expect(block.text).not.toMatch(/prisão perpetua|dezenas de executados|centenas de condenações|centenas de sentenças/);
      const sceneId = Object.keys(profile.scenes).find((id) => blockVariants(profile.scenes[id]).flat().includes(block))!;
      const en = enBlock('op_mar_verde', sceneId, block);
      expect(en).toContain('29 executions on 25 January 1971');
      expect(en).toContain('33 death sentences in absentia');
      expect(en).toContain('68 life sentences');
      expect(en).not.toMatch(/dozens executed|hundreds of convictions|hundreds of sentences/);
    }
  });

  it('keeps the Marosca hidden partial outcome in the internal record without leaking the inquiry toll', () => {
    const outcome = THEATRE_PROFILES.op_marosca.outcomes.parcial;
    const en = EN_THEATRE.op_marosca.outcomes!.parcial!;
    expect(outcome.outcome).toContain('História alternativa');
    expect(outcome.outcome).toContain('63 mortos');
    expect(outcome.title).toBe('Marosca parcial: uma povoação, 63 mortos');
    expect(outcome.outcomeHidden).not.toMatch(/63 mortos|inquérito/);
    expect(outcome.outcomeHidden).toContain('registo interno');
    expect(outcome.outcomeHidden).toContain('cobertura reservada');
    expect(stringValue(en.outcome, 'Marosca public EN')).toContain('63 dead');
    const hidden = stringValue(en.outcomeHidden, 'Marosca hidden EN');
    expect(hidden).not.toMatch(/63 dead|inquiry/);
    expect(hidden).toContain('internal record');
    expect(hidden).toContain('reserved cover');
  });

  it('marks fictional dialogue by real speakers without marking commander roles', () => {
    const cases = [
      { opId: 'op_tridente', speaker: 'Tenente-Coronel Fernando Cavaleiro', role: 'Comando da operação · Cavalaria 490' },
      { opId: 'op_tridente', speaker: 'Tenente Alpoim Calvão', role: 'Comando dos fuzileiros · DFE 8' },
      { opId: 'op_mar_verde', speaker: 'Alpoim Calvão', role: 'Comando operacional · Fuzileiros' },
      { opId: 'op_no_gordio', speaker: 'General Kaúlza de Arriaga', role: 'Comandante-Chefe · Moçambique' },
      { opId: 'op_norte', speaker: 'General Venâncio Deslandes', role: 'Governador-Geral e Comandante-Chefe · Angola' },
    ] as const;
    for (const profile of Object.values(THEATRE_PROFILES)) {
      for (const commander of profile.commanders) expect(commander.role).not.toContain('diálogo ficcional');
    }
    for (const item of cases) {
      const speech = profileBlocks(THEATRE_PROFILES[item.opId]).filter((block) => block.speaker === item.speaker);
      expect(speech.length, `${item.speaker} speech blocks`).toBeGreaterThan(0);
      const markedRole = `${item.role} · diálogo ficcional`;
      for (const block of speech) expect(block.role, `${item.speaker} role`).toBe(markedRole);
      const baseRoleInUse = Object.values(THEATRE_PROFILES).some((profile) =>
        profile.commanders.some((commander) => commander.role === item.role) || profileBlocks(profile).some((block) => block.role === item.role),
      );
      if (baseRoleInUse) expect(EN_THEATRE_ROLES[item.role]).not.toContain('fictional dialogue');
      else expect(EN_THEATRE_ROLES[item.role]).toBeUndefined();
      expect(EN_THEATRE_ROLES[markedRole]).toMatch(/· fictional dialogue$/);
    }
  });

  it('uses period Guinea map titles and the documented Tridente chronology', () => {
    for (const mapId of ['guine', 'guine_como']) {
      const map = EN_THEATRE_MAPS[mapId];
      expect(map.title).toMatch(/^Guinea ·/);
      expect(map.title).not.toContain('Guinea-Bissau');
      expect(map.cartouche!.title).toMatch(/^Guinea ·/);
      expect(map.cartouche!.title).not.toContain('Guinea-Bissau');
    }
    const scene = THEATRE_PROFILES.op_tridente.scenes.tridente_lancamento;
    const enScene = EN_THEATRE.op_tridente.scenes!.tridente_lancamento;
    expect(scene.dateLabel).toBe('14–24 de janeiro de 1964');
    expect(enScene.dateLabel).toBe('14–24 January 1964');
    const landings = blockVariants(scene).flat().filter((block) => block.text.startsWith('14 de janeiro de 1964.'));
    expect(landings).toHaveLength(2);
    for (const block of landings) {
      expect(block.text).toContain('Por volta das 08:30, os desembarques começam nas ilhas de Caiar, Como e Catungo');
      expect(block.text).not.toContain(' Às primeiras horas da manhã');
      const en = enBlock('op_tridente', scene.id, block);
      expect(en).toContain('At around 08:30, the landings begin on the islands of Caiar, Como and Catungo');
      expect(en).not.toContain('In the early hours of the morning');
    }
  });

  it('frames the Videira note with the documented ZOT role, warning and dismissal', () => {
    const note = THEATRE_PROFILES.op_marosca.commanders.find((commander) => commander.id === 'videira')!.note;
    const en = stringValue(EN_THEATRE.op_marosca.commanders!.videira.note, 'Videira EN note');
    expect(note).toContain('Comandante da ZOT em dezembro de 1972');
    expect(note).toContain('tinha alertado para a má conduta das tropas');
    expect(note).toContain('afastado em agosto de 1973 por «negligência investigadora»');
    expect(note).not.toMatch(/não ordenou nem executou/);
    expect(en).toContain('Commander of the ZOT in December 1972');
    expect(en).toContain('had warned about misconduct by the troops');
    expect(en).toContain('removed in August 1973 for «negligência investigadora»');
    expect(en).not.toContain('neither ordered nor carried out');
  });

  it('uses period-correct Guinea names in the journal and strategic-map text alternative', () => {
    expect(journalTheatreName('guine', 'pt', 28)).toBe('Guiné');
    expect(journalTheatreName('guine', 'en', 28)).toBe('Guinea');
    expect(journalTheatreName('guine', 'pt', 29)).toBe('Guiné-Bissau');
    expect(journalTheatreName('guine', 'en', 29)).toBe('Guinea-Bissau');
    for (const turn of [28, 29]) {
      const state = { ...createInitialState(), turn };
      const expectedPt = turn >= 29 ? 'Guiné-Bissau' : 'Guiné';
      const expectedEn = turn >= 29 ? 'Guinea-Bissau' : 'Guinea';
      const pt = buildJournal(state, 'pt').standings.theatres.find((theatre) => theatre.id === 'guine')!;
      const en = buildJournal(state, 'en').standings.theatres.find((theatre) => theatre.id === 'guine')!;
      expect(pt.name).toBe(expectedPt);
      expect(en.name).toBe(expectedEn);
      const section = deriveStrategicMap(state).textAlternative.find((item) => item.id === 'guine')!;
      expect(section.headingPt).toBe(expectedPt);
      expect(section.headingEn).toBe(expectedEn);
    }
  });

  it('uses the same period Guinea name in the briefing card heading and accessible name', () => {
    for (const turn of [28, 29]) {
      const state = { ...createInitialState(), phase: 'briefing' as const, turn };
      for (const lang of ['pt', 'en'] as const) {
        const html = renderToStaticMarkup(
          createElement(I18nProvider, {
            lang,
            children: createElement(BriefingScreen, {
              state,
              onOpenCouncil: () => undefined,
              onOpenTerm: () => undefined,
            }),
          }),
        );
        const card = html.match(/<section[^>]*data-testid="guine-card"[\s\S]*?<\/section>/)?.[0] ?? '';
        const expected = lang === 'pt'
          ? turn >= 29 ? 'Situação na Guiné-Bissau' : 'Situação na Guiné'
          : turn >= 29 ? 'Situation in Guinea-Bissau' : 'Situation in Guinea';
        expect(card).toContain(`aria-label="${expected}"`);
        expect(card).toContain(`<h3 class="panel-title">${expected}</h3>`);
      }
    }
  });
});
