import { describe, expect, it } from 'vitest';
import { THEATRE_MAPS, THEATRE_PROFILES } from '../src/content/era1961/theatre';
import {
  calloutsFor,
  OP_GRADES,
  outcomeTextFor,
  progressLineFor,
  sceneBlocksFor,
} from '../src/sim/theatre';

const PUBLIC_EXPOSURE = /The Times|Resolução 290|\bOUA\b|\bONU\b|imprensa|exposta|exposição/i;
const SOURCE_REF = /^research\/history\/2026-12-16-operations-dossier\.md §(4\.\d+|5\.\d+)$/;

function hiddenPresentationText(
  profile: (typeof THEATRE_PROFILES)[string],
  phase: (typeof profile.phases)[number],
  grade: (typeof OP_GRADES)[number],
): string {
  const scene = profile.scenes[phase.sceneId];
  return [
    ...sceneBlocksFor(profile, scene, false, grade).flatMap((block) => [block.text, block.speaker ?? '', block.role ?? '']),
    ...calloutsFor(profile, scene, false, grade).flatMap((callout) => [callout.textPt, callout.textEn]),
    phase.situationPt ?? '',
    phase.situationEn ?? '',
    phase.hiddenTitle ?? '',
    scene.hiddenTitle ?? '',
    progressLineFor(profile, phase, grade, false),
    outcomeTextFor(profile, grade, false),
  ].join(' ');
}

describe('theatre narrative coherence', () => {
  it('never selects or narrates public exposure variants for hidden secret outcomes', () => {
    for (const profile of Object.values(THEATRE_PROFILES).filter((entry) => entry.secrecy === 'secreta')) {
      for (const phase of profile.phases) {
        const scene = profile.scenes[phase.sceneId];
        if (scene.kind === 'exposicao') {
          expect(scene.hiddenTitle, `${profile.opId}/${scene.id} hidden title`).toBeTruthy();
          expect(phase.hiddenTitle, `${profile.opId}/${phase.id} hidden title`).toBeTruthy();
        }
        for (const grade of OP_GRADES) {
          const hiddenBlocks = sceneBlocksFor(profile, scene, false, grade);
          const publicBlocks = scene.blocksByGrade?.[grade];
          if (publicBlocks) expect(hiddenBlocks, `${profile.opId}/${scene.id}/${grade} blocks`).not.toBe(publicBlocks);
          const hiddenCallouts = calloutsFor(profile, scene, false, grade);
          const publicCallouts = scene.calloutsByGrade?.[grade];
          if (publicCallouts) expect(hiddenCallouts, `${profile.opId}/${scene.id}/${grade} callouts`).not.toBe(publicCallouts);
          expect(hiddenPresentationText(profile, phase, grade), `${profile.opId}/${scene.id}/${grade}`)
            .not.toMatch(PUBLIC_EXPOSURE);
        }
      }
    }
  });

  it('uses neutral setup for alternate Nó Górdio and Tridente grades, preserving historical variants', () => {
    const cases = [
      {
        profile: THEATRE_PROFILES.op_no_gordio,
        historical: /22 militares|4 civis|67 a 104|encontrados abandonados|foram tomados em 6|êxito momentâneo|dura o tempo de uma estação/i,
      },
      {
        profile: THEATRE_PROFILES.op_tridente,
        historical: /71 dias|9 mortos|47 feridos|851 missões|setenta e seis mortos|Caiar cai primeiro|Como resiste semanas|Catungo é varrida/i,
      },
    ];
    for (const { profile, historical } of cases) {
      for (const phase of profile.phases) {
        const scene = profile.scenes[phase.sceneId];
        for (const grade of OP_GRADES) {
          const blocks = sceneBlocksFor(profile, scene, false, grade);
          const callouts = calloutsFor(profile, scene, false, grade);
          if (grade === 'historico') {
            expect(blocks).toBe(scene.blocksByGrade?.historico);
            expect(callouts).toBe(scene.calloutsByGrade?.historico);
            continue;
          }
          expect(blocks, `${profile.opId}/${scene.id}/${grade}`).toBe(scene.blocks);
          expect(callouts, `${profile.opId}/${scene.id}/${grade}`).toBe(scene.callouts);
          const text = [
            ...blocks.map((block) => block.text),
            ...callouts.map((callout) => callout.textPt),
            progressLineFor(profile, phase, grade, false),
            outcomeTextFor(profile, grade, false),
          ].join(' ');
          expect(text, `${profile.opId}/${scene.id}/${grade}`).not.toMatch(historical);
        }
      }
    }
  });

  it('keeps Marosca clean grades hidden and exposed grades explicitly exposed', () => {
    const profile = THEATRE_PROFILES.op_marosca;
    for (const phase of profile.phases) {
      const scene = profile.scenes[phase.sceneId];
      for (const grade of ['sucesso', 'excepcional'] as const) {
        const hidden = [
          progressLineFor(profile, phase, grade, false),
          outcomeTextFor(profile, grade, false),
          ...sceneBlocksFor(profile, scene, false, grade).map((block) => block.text),
          ...calloutsFor(profile, scene, false, grade).map((callout) => callout.textPt),
        ].join(' ');
        expect(hidden).toMatch(/cobertura/i);
        expect(hidden).not.toMatch(PUBLIC_EXPOSURE);
        const exposed = [
          progressLineFor(profile, phase, grade, true),
          outcomeTextFor(profile, grade, true),
        ].join(' ');
        expect(exposed).toMatch(/expos/i);
        expect(exposed).not.toMatch(/não chega à imprensa|nada transparece|nunca vem a público/i);
      }
    }
  });

  it('keeps Marosca setup free of historical outcome details outside the exposed historical variant', () => {
    const profile = THEATRE_PROFILES.op_marosca;
    for (const phase of profile.phases) {
      const scene = profile.scenes[phase.sceneId];
      for (const grade of OP_GRADES) {
        for (const exposed of [false, true]) {
          if (grade === 'historico' && exposed) continue;
          const blocks = sceneBlocksFor(profile, scene, exposed, grade);
          const callouts = calloutsFor(profile, scene, exposed, grade);
          expect(blocks, `${scene.id}/${grade}/${exposed}`).toBe(scene.blocks);
          expect(callouts, `${scene.id}/${grade}/${exposed}`).toBe(scene.callouts);
          const setup = [...blocks.map((block) => block.text), ...callouts.map((callout) => callout.textPt)].join(' ');
          expect(setup).not.toMatch(/20 guerrilheiros mortos|habitantes.*são mortos|The Times|\bONU\b|Resolução 3114|63 mortos|cerca de 400/i);
        }
      }
    }
  });

  it('keeps every grade-selected callout tied to its map and dossier source', () => {
    for (const profile of Object.values(THEATRE_PROFILES)) {
      const map = THEATRE_MAPS[profile.mapId];
      expect(map, profile.opId).toBeDefined();
      for (const phase of profile.phases) {
        const scene = profile.scenes[phase.sceneId];
        for (const grade of OP_GRADES) {
          const states = profile.secrecy === 'secreta' ? [false, true] : [false];
          for (const exposed of states) {
            for (const callout of calloutsFor(profile, scene, exposed, grade)) {
              const where = `${profile.opId}/${scene.id}/${grade}/${exposed}`;
              expect(callout.sourceRef, where).toMatch(SOURCE_REF);
              expect(callout.textPt.length, where).toBeGreaterThan(30);
              expect(callout.textEn.length, where).toBeGreaterThan(30);
              if (callout.pointId) {
                expect(map?.points.some((point) => point.id === callout.pointId), where).toBe(true);
                expect(scene.highlightPoints, where).toContain(callout.pointId);
              } else {
                expect(callout.routeId).toBeDefined();
                expect(map?.routes.some((route) => route.id === callout.routeId), where).toBe(true);
                expect(scene.highlightRoutes, where).toContain(callout.routeId);
              }
            }
          }
        }
      }
    }
  });

  it('does not fall back to unvarianted historical blocks or callouts for alternate grades', () => {
    for (const profile of Object.values(THEATRE_PROFILES)) {
      for (const phase of profile.phases) {
        const scene = profile.scenes[phase.sceneId];
        for (const grade of OP_GRADES.filter((entry) => entry !== 'historico')) {
          const states = profile.secrecy === 'secreta' ? [false, true] : [false];
          for (const exposed of states) {
            const hiddenVariant = profile.secrecy === 'secreta' && !exposed &&
              (scene.hiddenBlocks !== undefined || scene.hiddenBlocksByGrade !== undefined);
            if (!scene.blocksByGrade && !hiddenVariant) {
              expect(sceneBlocksFor(profile, scene, exposed, grade), `${profile.opId}/${scene.id}/${grade}`).toEqual([]);
            }
            if (!scene.calloutsByGrade && !hiddenVariant) {
              expect(calloutsFor(profile, scene, exposed, grade), `${profile.opId}/${scene.id}/${grade}`).toEqual([]);
            }
          }
        }
      }
    }
  });
});
