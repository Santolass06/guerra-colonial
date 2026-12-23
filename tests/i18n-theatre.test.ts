import { describe, expect, it, vi } from 'vitest';
import type { OpGrade, SceneBlock } from '../src/sim/types';
import type { OperationProfile, OperationSceneDef, TheatreMapDef } from '../src/sim/theatre';
import { OP_GRADES } from '../src/sim/theatre';
import { THEATRE_MAPS, THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { EN_THEATRE_ROLES } from '../src/content/era1961/theatre/en/roles';
import { EN_THEATRE, EN_THEATRE_MAPS } from '../src/content/era1961/theatre/en/index';
import {
  theatreBlockInLang,
  theatreMapInLang,
  theatreProfileInLang,
  theatreRoleInLang,
} from '../src/content/era1961/enTheatre';

vi.mock('../src/content/era1961/theatre/en/index', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/content/era1961/theatre/en/index')>();
  return {
    ...actual,
    EN_THEATRE: {
      ...actual.EN_THEATRE,
      op_synthetic_markers: {
        name: 'Synthetic marker profile',
        scenes: {
          synthetic_scene: {
            blocks: {
              'Documento histórico na íntegra.': { originalLang: 'pt-PT' as const },
              'Entire historical document.': { originalLang: 'en' as const },
              'Texto ficcional por traduzir.': 'Fictional text to translate.',
            },
          },
        },
      },
      op_synthetic_partial: { name: 'Synthetic partial profile' },
    },
  };
});

const PROFILES = Object.values(THEATRE_PROFILES);
const MAPS = Object.values(THEATRE_MAPS);

function blockVariants(scene: OperationSceneDef): { variant: string; blocks: SceneBlock[] }[] {
  const out: { variant: string; blocks: SceneBlock[] }[] = [{ variant: 'blocks', blocks: scene.blocks }];
  for (const [grade, list] of Object.entries(scene.blocksByGrade ?? {})) {
    out.push({ variant: `blocksByGrade.${grade}`, blocks: list });
  }
  if (scene.hiddenBlocks) out.push({ variant: 'hiddenBlocks', blocks: scene.hiddenBlocks });
  for (const [grade, list] of Object.entries(scene.hiddenBlocksByGrade ?? {})) {
    out.push({ variant: `hiddenBlocksByGrade.${grade}`, blocks: list });
  }
  return out;
}

function allSceneBlocks(scene: OperationSceneDef): SceneBlock[] {
  return blockVariants(scene).flatMap((v) => v.blocks);
}

function distinctRoles(): Set<string> {
  const roles = new Set<string>();
  for (const profile of PROFILES) {
    for (const commander of profile.commanders) roles.add(commander.role);
    for (const scene of Object.values(profile.scenes)) {
      for (const block of allSceneBlocks(scene)) {
        if (block.role !== undefined) roles.add(block.role);
      }
    }
  }
  return roles;
}

describe('i18n theatre roles (PT/EN)', () => {
  it('covers every distinct commander and speech-block role across all 14 profiles, with no extra keys', () => {
    const roles = distinctRoles();
    expect(PROFILES).toHaveLength(14);
    expect(roles.size).toBe(74);
    for (const role of roles) {
      const en = EN_THEATRE_ROLES[role];
      expect(en, `missing EN theatre role: ${role}`).toBeDefined();
      expect(en.trim().length, `empty EN theatre role: ${role}`).toBeGreaterThan(0);
      expect(en, `EN theatre role identical to PT: ${role}`).not.toBe(role);
    }
    const extra = Object.keys(EN_THEATRE_ROLES).filter((key) => !roles.has(key));
    expect(extra).toEqual([]);
  });

  it('theatreRoleInLang returns PT unchanged and localises centrally in EN with PT fallback', () => {
    for (const role of distinctRoles()) {
      expect(theatreRoleInLang(role, 'pt')).toBe(role);
      expect(theatreRoleInLang(role, 'en')).toBe(EN_THEATRE_ROLES[role]);
    }
    expect(theatreRoleInLang('Comandante inexistente', 'en')).toBe('Comandante inexistente');
    expect(theatreRoleInLang('Comandante inexistente', 'pt')).toBe('Comandante inexistente');
  });
});

describe('i18n theatre profiles (PT/EN)', () => {
  it('has an EN_THEATRE entry for every profile and no extra keys', () => {
    const realKeys = Object.keys(EN_THEATRE).filter((key) => !key.startsWith('op_synthetic_'));
    expect(realKeys.sort()).toEqual(Object.keys(THEATRE_PROFILES).sort());
  });

  it('localises every profile with full structural parity across all grades, hidden variants and scenes', () => {
    for (const profile of PROFILES) {
      const en = EN_THEATRE[profile.opId];
      expect(en, `missing EN theatre profile ${profile.opId}`).toBeDefined();
      const loc = theatreProfileInLang(profile, 'en');
      expect(loc.translated, `${profile.opId} translated`).toBe(true);
      const merged = loc.profile;
      expect(merged).not.toBe(profile);

      expect(merged.opId).toBe(profile.opId);
      expect(merged.theatre).toBe(profile.theatre);
      expect(merged.secrecy).toBe(profile.secrecy);
      expect(merged.mapId).toBe(profile.mapId);
      expect(merged.fundingAllowed).toEqual(profile.fundingAllowed);
      expect(merged.historicalPlan).toBe(profile.historicalPlan);
      expect(merged.baselineTurn).toBe(profile.baselineTurn);
      expect(merged.reference).toBe(profile.reference);
      expect(merged.leakTurn).toBe(profile.leakTurn);
      expect(merged.leakGrades).toEqual(profile.leakGrades);
      expect(merged.name).toBe(en.name);

      if (profile.coverStory !== undefined) {
        expect(merged.coverStory, `${profile.opId} coverStory`).toBe(en.coverStory);
      } else {
        expect(merged.coverStory).toBeUndefined();
      }

      expect(merged.commanders).toHaveLength(profile.commanders.length);
      profile.commanders.forEach((commander, i) => {
        const m = merged.commanders[i];
        expect(m.id).toBe(commander.id);
        expect(m.name).toBe(commander.name);
        expect(m.branch).toBe(commander.branch);
        expect(m.fit).toBe(commander.fit);
        expect(m.role, `${profile.opId}/${commander.id} role`).toBe(EN_THEATRE_ROLES[commander.role]);
        expect(m.note, `${profile.opId}/${commander.id} note`).toBe(en.commanders?.[commander.id]?.note);
      });

      if (profile.exposure === undefined) {
        expect(merged.exposure).toBeUndefined();
      } else {
        expect(merged.exposure?.baseRisk).toBe(profile.exposure.baseRisk);
        expect(merged.exposure?.effects).toBe(profile.exposure.effects);
        expect(merged.exposure?.coverOptions).toHaveLength(profile.exposure.coverOptions.length);
        profile.exposure.coverOptions.forEach((option, i) => {
          const m = merged.exposure!.coverOptions[i];
          const enOption = en.coverOptions?.[option.id];
          expect(m.id).toBe(option.id);
          expect(m.riskDelta).toBe(option.riskDelta);
          expect(m.scoreDelta).toBe(option.scoreDelta);
          expect(m.label, `${profile.opId}/${option.id} label`).toBe(enOption?.label);
          expect(m.note, `${profile.opId}/${option.id} note`).toBe(enOption?.note);
        });
      }

      expect(merged.phases).toHaveLength(profile.phases.length);
      profile.phases.forEach((phase, i) => {
        const m = merged.phases[i];
        const enPhase = en.phases?.[phase.id];
        expect(m.id).toBe(phase.id);
        expect(m.turnOffset).toBe(phase.turnOffset);
        expect(m.points).toEqual(phase.points);
        expect(m.routes).toEqual(phase.routes);
        expect(m.sceneId).toBe(phase.sceneId);
        expect(m.situationPt).toBe(phase.situationPt);
        expect(m.situationEn).toBe(phase.situationEn);
        expect(m.effects).toBe(phase.effects);
        expect(m.effectsByGrade).toBe(phase.effectsByGrade);
        expect(m.title, `${profile.opId}/${phase.id} title`).toBe(enPhase?.title);
        if (phase.hiddenTitle !== undefined) {
          expect(m.hiddenTitle, `${profile.opId}/${phase.id} hiddenTitle`).toBe(enPhase?.hiddenTitle);
        }
        for (const grade of OP_GRADES) {
          expect(m.progress[grade], `${profile.opId}/${phase.id} progress.${grade}`).toBe(
            enPhase?.progress?.[grade],
          );
        }
        for (const grade of Object.keys(phase.progressHidden ?? {}) as OpGrade[]) {
          expect(m.progressHidden?.[grade], `${profile.opId}/${phase.id} progressHidden.${grade}`).toBe(
            enPhase?.progressHidden?.[grade],
          );
        }
      });

      for (const grade of OP_GRADES) {
        const outcome = profile.outcomes[grade];
        const m = merged.outcomes[grade];
        const enOutcome = en.outcomes?.[grade];
        expect(m.grade).toBe(outcome.grade);
        expect(m.effects).toBe(outcome.effects);
        expect(m.title, `${profile.opId}/outcomes.${grade}.title`).toBe(enOutcome?.title);
        expect(m.outcome, `${profile.opId}/outcomes.${grade}.outcome`).toBe(enOutcome?.outcome);
        if (outcome.outcomeHidden !== undefined) {
          expect(m.outcomeHidden, `${profile.opId}/outcomes.${grade}.outcomeHidden`).toBe(enOutcome?.outcomeHidden);
        }
        if (outcome.press !== undefined) {
          expect(m.press, `${profile.opId}/outcomes.${grade}.press`).toBe(enOutcome?.press);
        }
      }

      for (const [sceneId, scene] of Object.entries(profile.scenes)) {
        const m = merged.scenes[sceneId];
        const enScene = en.scenes?.[sceneId];
        expect(m.id).toBe(scene.id);
        expect(m.opId).toBe(scene.opId);
        expect(m.phaseIndex).toBe(scene.phaseIndex);
        expect(m.kind).toBe(scene.kind);
        expect(m.mapId).toBe(scene.mapId);
        expect(m.highlightPoints).toEqual(scene.highlightPoints);
        expect(m.highlightRoutes).toEqual(scene.highlightRoutes);
        expect(m.callouts).toBe(scene.callouts);
        expect(m.calloutsByGrade).toBe(scene.calloutsByGrade);
        expect(m.blocks).toBe(scene.blocks);
        expect(m.blocksByGrade).toBe(scene.blocksByGrade);
        expect(m.hiddenBlocks).toBe(scene.hiddenBlocks);
        expect(m.hiddenBlocksByGrade).toBe(scene.hiddenBlocksByGrade);
        expect(m.eyebrow, `${profile.opId}/${sceneId} eyebrow`).toBe(enScene?.eyebrow);
        expect(m.dateLabel, `${profile.opId}/${sceneId} dateLabel`).toBe(enScene?.dateLabel);
        expect(m.title, `${profile.opId}/${sceneId} title`).toBe(enScene?.title);
        if (scene.hiddenTitle !== undefined) {
          expect(m.hiddenTitle, `${profile.opId}/${sceneId} hiddenTitle`).toBe(enScene?.hiddenTitle);
        }
        if (scene.coverStory !== undefined) {
          expect(m.coverStory, `${profile.opId}/${sceneId} coverStory`).toBe(enScene?.coverStory);
        }
      }
    }
  });

  it('localises every block of every variant with an EN entry, preserving speaker, portrait, kind and role centrally', () => {
    for (const profile of PROFILES) {
      for (const [sceneId, scene] of Object.entries(profile.scenes)) {
        for (const { variant, blocks } of blockVariants(scene)) {
          blocks.forEach((block, index) => {
            const where = `${profile.opId}/${sceneId}/${variant}[${index}]`;
            const entry = EN_THEATRE[profile.opId]?.scenes?.[sceneId]?.blocks?.[block.text];
            expect(entry, `${where} missing EN block entry`).toBeDefined();
            const loc = theatreBlockInLang(profile.opId, sceneId, block, 'en');
            expect(loc.translated, `${where} translated`).toBe(true);
            expect(loc.block).not.toBe(block);
            expect(loc.block.speaker).toBe(block.speaker);
            expect(loc.block.portrait).toBe(block.portrait);
            expect(loc.block.kind).toBe(block.kind);
            expect(loc.block.when).toBe(block.when);
            if (block.role !== undefined) {
              expect(loc.block.role, `${where} role`).toBe(EN_THEATRE_ROLES[block.role]);
            }
            if (typeof entry === 'string') {
              expect(loc.block.text, `${where} text`).toBe(entry);
              expect(loc.textLang, `${where} textLang`).toBeUndefined();
            } else {
              expect(loc.block.text, `${where} original text kept`).toBe(block.text);
              expect(loc.textLang, `${where} textLang`).toBe(entry!.originalLang);
            }
          });
        }
      }
    }
  });

  it('classifies the known historical-document blocks explicitly, whichever dictionary form they use', () => {
    const known: { opId: string; sceneId: string; prefix: string; quote: string }[] = [
      {
        opId: 'op_norte',
        sceneId: 'viriato_proclamacao',
        prefix: 'Proclamação do Governador-Geral',
        quote: 'As operações das Forças Armadas terminaram e deram lugar à actividade de policiamento militar.',
      },
      {
        opId: 'op_marosca',
        sceneId: 'marosca_represalia',
        prefix: 'Relatório inicial da operação',
        quote: '20 guerrilheiros mortos',
      },
      {
        opId: 'op_marosca',
        sceneId: 'marosca_represalia',
        prefix: 'Memorando da delegação da PIDE/DGS',
        quote: 'cerca de 100 civis mortos',
      },
      {
        opId: 'op_marosca',
        sceneId: 'marosca_exposicao',
        prefix: 'The Times (Londres)',
        quote: 'Portuguese massacre reported by priests',
      },
    ];
    for (const item of known) {
      const scene = THEATRE_PROFILES[item.opId]?.scenes[item.sceneId];
      expect(scene, `${item.opId}/${item.sceneId} scene`).toBeDefined();
      const block = allSceneBlocks(scene!).find((b) => b.text.startsWith(item.prefix));
      expect(block, `${item.opId}/${item.sceneId} block ${item.prefix}`).toBeDefined();
      const entry = EN_THEATRE[item.opId]?.scenes?.[item.sceneId]?.blocks?.[block!.text];
      expect(entry, `${item.prefix} EN entry`).toBeDefined();
      const loc = theatreBlockInLang(item.opId, item.sceneId, block!, 'en');
      expect(loc.translated, `${item.prefix} translated`).toBe(true);
      if (typeof entry === 'string') {
        expect(entry, `${item.prefix} quotation preserved`).toContain(item.quote);
        expect(loc.block.text).toBe(entry);
        expect(loc.textLang).toBeUndefined();
      } else {
        expect(loc.block.text).toBe(block!.text);
        expect(loc.textLang).toBe(entry!.originalLang);
      }
    }
  });

  it('returns the original profile object in Portuguese', () => {
    for (const profile of PROFILES) {
      const loc = theatreProfileInLang(profile, 'pt');
      expect(loc.translated).toBe(true);
      expect(loc.profile).toBe(profile);
    }
  });

  it('does not mutate source profiles when localising', () => {
    for (const profile of PROFILES) {
      const snapshot = structuredClone(profile);
      theatreProfileInLang(profile, 'en');
      for (const [sceneId, scene] of Object.entries(profile.scenes)) {
        for (const block of allSceneBlocks(scene)) {
          theatreBlockInLang(profile.opId, sceneId, block, 'en');
        }
      }
      expect(profile).toEqual(snapshot);
    }
  });

  it('falls back to PT per item and reports translated:false for a cloned profile with an unknown opId', () => {
    const clone = structuredClone(THEATRE_PROFILES.op_mar_verde);
    clone.opId = 'op_synthetic_untranslated';
    const loc = theatreProfileInLang(clone, 'en');
    expect(loc.translated).toBe(false);
    expect(loc.profile).toBe(clone);
    expect(loc.profile.name).toBe(clone.name);
  });

  it('merges what exists and falls back per item for a cloned profile with a partial EN entry', () => {
    const clone = structuredClone(THEATRE_PROFILES.op_mar_verde);
    clone.opId = 'op_synthetic_partial';
    const loc = theatreProfileInLang(clone, 'en');
    expect(loc.translated).toBe(false);
    expect(loc.profile).not.toBe(clone);
    expect(loc.profile.name).toBe('Synthetic partial profile');
    expect(loc.profile.coverStory).toBe(clone.coverStory);
    expect(loc.profile.commanders[0].note).toBe(clone.commanders[0].note);
    expect(loc.profile.commanders[0].role).toBe(EN_THEATRE_ROLES[clone.commanders[0].role]);
    expect(loc.profile.exposure?.coverOptions[0].label).toBe(clone.exposure!.coverOptions[0].label);
    expect(loc.profile.phases[0].title).toBe(clone.phases[0].title);
    expect(loc.profile.phases[0].progress.historico).toBe(clone.phases[0].progress.historico);
    expect(loc.profile.outcomes.historico.outcome).toBe(clone.outcomes.historico.outcome);
    expect(loc.profile.scenes.marverde_assalto.title).toBe(clone.scenes.marverde_assalto.title);
    expect(loc.profile.scenes.marverde_assalto.blocks).toBe(clone.scenes.marverde_assalto.blocks);
    expect(clone.opId).toBe('op_synthetic_partial');
  });

  it('falls back to PT text with translated:false for blocks without an EN entry, still localising the role centrally', () => {
    const block: SceneBlock = {
      kind: 'speech',
      speaker: 'Alferes Sintético',
      role: 'Comando da operação · Cavalaria 490',
      portrait: 'cavaleiro',
      text: 'Texto sintético sem tradução.',
    };
    const loc = theatreBlockInLang('op_tridente', 'tridente_lancamento', block, 'en');
    expect(loc.translated).toBe(false);
    expect(loc.block.text).toBe(block.text);
    expect(loc.block.role).toBe('Operation command · Cavalry 490');
    expect(loc.block.speaker).toBe('Alferes Sintético');
    expect(loc.block.portrait).toBe('cavaleiro');
    expect(loc.textLang).toBeUndefined();

    const unknown = theatreBlockInLang('op_synthetic_untranslated', 'scene', block, 'en');
    expect(unknown.translated).toBe(false);
    expect(unknown.block.text).toBe(block.text);
  });

  it('returns the original block object in Portuguese', () => {
    const profile = THEATRE_PROFILES.op_tridente;
    const scene = profile.scenes.tridente_lancamento;
    for (const block of allSceneBlocks(scene)) {
      const loc = theatreBlockInLang(profile.opId, scene.id, block, 'pt');
      expect(loc.translated).toBe(true);
      expect(loc.block).toBe(block);
      expect(loc.textLang).toBeUndefined();
    }
  });
});

describe('i18n theatre original-language block markers', () => {
  it('returns textLang and keeps the text verbatim for original-language documents', () => {
    const ptDoc: SceneBlock = { kind: 'document', text: 'Documento histórico na íntegra.' };
    const ptLoc = theatreBlockInLang('op_synthetic_markers', 'synthetic_scene', ptDoc, 'en');
    expect(ptLoc.translated).toBe(true);
    expect(ptLoc.textLang).toBe('pt-PT');
    expect(ptLoc.block.text).toBe(ptDoc.text);
    expect(ptLoc.block.kind).toBe('document');

    const enDoc: SceneBlock = { kind: 'document', text: 'Entire historical document.' };
    const enLoc = theatreBlockInLang('op_synthetic_markers', 'synthetic_scene', enDoc, 'en');
    expect(enLoc.translated).toBe(true);
    expect(enLoc.textLang).toBe('en');
    expect(enLoc.block.text).toBe(enDoc.text);

    const plain: SceneBlock = { kind: 'narrator', text: 'Texto ficcional por traduzir.' };
    const plainLoc = theatreBlockInLang('op_synthetic_markers', 'synthetic_scene', plain, 'en');
    expect(plainLoc.translated).toBe(true);
    expect(plainLoc.textLang).toBeUndefined();
    expect(plainLoc.block.text).toBe('Fictional text to translate.');
  });

  it('returns the original block in Portuguese even for original-language documents', () => {
    const ptDoc: SceneBlock = { kind: 'document', text: 'Documento histórico na íntegra.' };
    const loc = theatreBlockInLang('op_synthetic_markers', 'synthetic_scene', ptDoc, 'pt');
    expect(loc.translated).toBe(true);
    expect(loc.block).toBe(ptDoc);
    expect(loc.textLang).toBeUndefined();
  });
});

describe('i18n theatre maps (PT/EN)', () => {
  it('has an EN_THEATRE_MAPS entry for every map and no extra keys', () => {
    expect(Object.keys(EN_THEATRE_MAPS).sort()).toEqual(Object.keys(THEATRE_MAPS).sort());
    expect(MAPS).toHaveLength(6);
  });

  it('localises all six maps with full parity over title, cartouche, points, annotations and inset', () => {
    for (const map of MAPS) {
      const en = EN_THEATRE_MAPS[map.id];
      expect(en, `missing EN theatre map ${map.id}`).toBeDefined();
      const loc = theatreMapInLang(map, 'en');
      expect(loc.translated, `${map.id} translated`).toBe(true);
      const merged = loc.map;
      expect(merged).not.toBe(map);

      expect(merged.id).toBe(map.id);
      expect(merged.viewBox).toBe(map.viewBox);
      expect(merged.shapes).toBe(map.shapes);
      expect(merged.routes).toBe(map.routes);
      expect(merged.layout).toBe(map.layout);
      expect(merged.title).toBe(en.title);

      if (map.cartouche === undefined) {
        expect(merged.cartouche).toBeUndefined();
      } else {
        expect(merged.cartouche?.title).toBe(en.cartouche?.title);
        expect(merged.cartouche?.subtitle).toBe(en.cartouche?.subtitle);
        expect(merged.cartouche?.note).toBe(en.cartouche?.note);
      }

      expect(merged.points).toHaveLength(map.points.length);
      map.points.forEach((point, i) => {
        const m = merged.points[i];
        expect(m.id).toBe(point.id);
        expect(m.x).toBe(point.x);
        expect(m.y).toBe(point.y);
        expect(m.kind).toBe(point.kind);
        expect(m.labelDx).toBe(point.labelDx);
        expect(m.labelDy).toBe(point.labelDy);
        expect(m.labelAnchor).toBe(point.labelAnchor);
        expect(m.labelPriority).toBe(point.labelPriority);
        expect(m.lon).toBe(point.lon);
        expect(m.lat).toBe(point.lat);
        expect(m.label, `${map.id}/${point.id} label`).toBe(en.points?.[point.id]);
      });

      if (map.annotations === undefined) {
        expect(merged.annotations).toBeUndefined();
      } else {
        expect(merged.annotations).toHaveLength(map.annotations.length);
        map.annotations.forEach((annotation, i) => {
          const m = merged.annotations![i];
          expect(m.x).toBe(annotation.x);
          expect(m.y).toBe(annotation.y);
          expect(m.kind).toBe(annotation.kind);
          expect(m.rotate).toBe(annotation.rotate);
          expect(m.anchor).toBe(annotation.anchor);
          expect(m.size).toBe(annotation.size);
          expect(m.text, `${map.id} annotation ${annotation.text}`).toBe(en.annotations?.[annotation.text]);
        });
      }

      if (map.inset === undefined) {
        expect(merged.inset).toBeUndefined();
      } else {
        expect(merged.inset?.x).toBe(map.inset.x);
        expect(merged.inset?.y).toBe(map.inset.y);
        expect(merged.inset?.w).toBe(map.inset.w);
        expect(merged.inset?.h).toBe(map.inset.h);
        expect(merged.inset?.label, `${map.id} inset label`).toBe(en.inset);
      }
    }
  });

  it('returns the original map object in Portuguese', () => {
    for (const map of MAPS) {
      const loc = theatreMapInLang(map, 'pt');
      expect(loc.translated).toBe(true);
      expect(loc.map).toBe(map);
    }
  });

  it('falls back to the original map with translated:false for an unknown map id', () => {
    const clone: TheatreMapDef = { ...MAPS[0], id: 'map_synthetic_untranslated' };
    const loc = theatreMapInLang(clone, 'en');
    expect(loc.translated).toBe(false);
    expect(loc.map).toBe(clone);
  });

  it('does not mutate source maps when localising', () => {
    for (const map of MAPS) {
      const snapshot = structuredClone(map);
      theatreMapInLang(map, 'en');
      expect(map).toEqual(snapshot);
    }
  });
});

describe('i18n theatre profile fallback matrix', () => {
  it('reports translated:false when any required EN entry is missing from a cloned profile', () => {
    const base = structuredClone(THEATRE_PROFILES.op_tridente);
    const secretBase = structuredClone(THEATRE_PROFILES.op_mar_verde);
    const cases: { base: OperationProfile; mutate: (profile: OperationProfile) => void; label: string }[] = [
      {
        base,
        mutate: (p) => p.commanders.push({ ...p.commanders[0], id: 'synthetic_commander' }),
        label: 'commander',
      },
      {
        base,
        mutate: (p) => p.phases.push({ ...p.phases[0], id: 'synthetic_phase', sceneId: 'synthetic_scene' }),
        label: 'phase',
      },
      {
        base,
        mutate: (p) => {
          p.scenes.synthetic_scene = { ...p.scenes.tridente_lancamento, id: 'synthetic_scene' };
        },
        label: 'scene',
      },
      {
        base,
        mutate: (p) => p.scenes.tridente_lancamento.blocks.push({ kind: 'narrator', text: 'Bloco sintético.' }),
        label: 'block',
      },
      {
        base: secretBase,
        mutate: (p) =>
          p.exposure!.coverOptions.push({
            ...p.exposure!.coverOptions[0],
            id: 'synthetic_cover',
          }),
        label: 'cover option',
      },
    ];
    for (const c of cases) {
      const clone = structuredClone(c.base);
      c.mutate(clone);
      const loc = theatreProfileInLang(clone, 'en');
      expect(loc.translated, `expected translated:false when ${c.label} lacks an EN entry`).toBe(false);
    }
    const control = theatreProfileInLang(structuredClone(base), 'en');
    expect(control.translated).toBe(true);
  });
});
