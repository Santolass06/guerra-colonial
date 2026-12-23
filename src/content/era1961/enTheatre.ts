import type { Lang } from '../../i18n';
import { hasText, type OpGrade, type SceneBlock } from '../../sim/types';
import type { OperationProfile, OperationSceneDef, TheatreMapDef } from '../../sim/theatre';
import { EN_THEATRE, EN_THEATRE_MAPS, EN_THEATRE_ROLES } from './theatre/en/index';
import type { EnTheatreBlock } from './theatre/en/types';

function localizedText(pt: string, en: string | undefined, flag: () => void): string {
  if (!hasText(en)) {
    flag();
    return pt;
  }
  return en;
}

function roleEn(role: string): string {
  const translated = EN_THEATRE_ROLES[role];
  return hasText(translated) ? translated : role;
}

export function theatreRoleInLang(role: string, lang: Lang): string {
  return lang === 'en' ? roleEn(role) : role;
}

function blockEntry(opId: string, sceneId: string, text: string): EnTheatreBlock | undefined {
  const profile = EN_THEATRE[opId];
  if (!profile) return undefined;
  return profile.scenes?.[sceneId]?.blocks?.[text];
}

export function theatreBlockInLang(
  opId: string,
  sceneId: string,
  block: SceneBlock,
  lang: Lang,
): { block: SceneBlock; translated: boolean; textLang?: 'pt-PT' | 'en' } {
  if (lang === 'pt') return { block, translated: true };
  const localized = block.role === undefined ? { ...block } : { ...block, role: roleEn(block.role) };
  const entry = blockEntry(opId, sceneId, block.text);
  if (entry === undefined) return { block: localized, translated: false };
  if (typeof entry === 'string') {
    if (!hasText(entry)) return { block: localized, translated: false };
    return { block: { ...localized, text: entry }, translated: true };
  }
  return { block: localized, translated: true, textLang: entry.originalLang };
}

function allSceneBlocks(scene: OperationSceneDef): SceneBlock[] {
  const lists: SceneBlock[][] = [scene.blocks];
  for (const list of Object.values(scene.blocksByGrade ?? {})) if (list) lists.push(list);
  if (scene.hiddenBlocks) lists.push(scene.hiddenBlocks);
  for (const list of Object.values(scene.hiddenBlocksByGrade ?? {})) if (list) lists.push(list);
  return lists.flat();
}

export function theatreProfileInLang(
  profile: OperationProfile,
  lang: Lang,
): { profile: OperationProfile; translated: boolean } {
  if (lang === 'pt') return { profile, translated: true };
  const en = EN_THEATRE[profile.opId];
  if (!en) return { profile, translated: false };

  let translated = true;
  const flag = (): void => {
    translated = false;
  };

  const name = localizedText(profile.name, en.name, flag);

  let coverStory: string | undefined;
  if (profile.coverStory !== undefined) {
    coverStory = localizedText(profile.coverStory, en.coverStory, flag);
  }

  const commanders = profile.commanders.map((commander) => {
    const enCommander = en.commanders?.[commander.id];
    if (!hasText(EN_THEATRE_ROLES[commander.role])) flag();
    return {
      ...commander,
      role: roleEn(commander.role),
      note: localizedText(commander.note, enCommander?.note, flag),
    };
  });

  let exposure = profile.exposure;
  if (profile.exposure !== undefined) {
    const coverOptions = profile.exposure.coverOptions.map((option) => {
      const enOption = en.coverOptions?.[option.id];
      return {
        ...option,
        label: localizedText(option.label, enOption?.label, flag),
        note: localizedText(option.note, enOption?.note, flag),
      };
    });
    exposure = { ...profile.exposure, coverOptions };
  }

  const phases = profile.phases.map((phase) => {
    const enPhase = en.phases?.[phase.id];
    const progress = { ...phase.progress };
    for (const grade of Object.keys(phase.progress) as OpGrade[]) {
      progress[grade] = localizedText(phase.progress[grade], enPhase?.progress?.[grade], flag);
    }
    let progressHidden = phase.progressHidden;
    if (phase.progressHidden !== undefined) {
      const merged = { ...phase.progressHidden };
      for (const grade of Object.keys(phase.progressHidden) as OpGrade[]) {
        merged[grade] = localizedText(phase.progressHidden[grade]!, enPhase?.progressHidden?.[grade], flag);
      }
      progressHidden = merged;
    }
    const situationEn = phase.situationPt === undefined
      ? phase.situationEn
      : localizedText(phase.situationPt, phase.situationEn, flag);
    return {
      ...phase,
      title: localizedText(phase.title, enPhase?.title, flag),
      ...(phase.situationPt !== undefined || phase.situationEn !== undefined ? { situationEn } : {}),
      ...(phase.hiddenTitle !== undefined
        ? { hiddenTitle: localizedText(phase.hiddenTitle, enPhase?.hiddenTitle, flag) }
        : {}),
      progress,
      ...(progressHidden !== undefined ? { progressHidden } : {}),
    };
  });

  const outcomes = { ...profile.outcomes };
  for (const grade of Object.keys(profile.outcomes) as OpGrade[]) {
    const outcome = profile.outcomes[grade];
    const enOutcome = en.outcomes?.[grade];
    outcomes[grade] = {
      ...outcome,
      title: localizedText(outcome.title, enOutcome?.title, flag),
      outcome: localizedText(outcome.outcome, enOutcome?.outcome, flag),
      ...(outcome.outcomeHidden !== undefined
        ? { outcomeHidden: localizedText(outcome.outcomeHidden, enOutcome?.outcomeHidden, flag) }
        : {}),
      ...(outcome.press !== undefined
        ? { press: localizedText(outcome.press, enOutcome?.press, flag) }
        : {}),
    };
  }

  const scenes: Record<string, OperationSceneDef> = {};
  for (const [sceneId, scene] of Object.entries(profile.scenes)) {
    const enScene = en.scenes?.[sceneId];
    for (const block of allSceneBlocks(scene)) {
      const entry = blockEntry(profile.opId, sceneId, block.text);
      if (entry === undefined || (typeof entry === 'string' && !hasText(entry))) flag();
      if (block.role !== undefined && !hasText(EN_THEATRE_ROLES[block.role])) flag();
    }
    scenes[sceneId] = {
      ...scene,
      eyebrow: localizedText(scene.eyebrow, enScene?.eyebrow, flag),
      dateLabel: localizedText(scene.dateLabel, enScene?.dateLabel, flag),
      title: localizedText(scene.title, enScene?.title, flag),
      ...(scene.hiddenTitle !== undefined
        ? { hiddenTitle: localizedText(scene.hiddenTitle, enScene?.hiddenTitle, flag) }
        : {}),
      ...(scene.coverStory !== undefined
        ? { coverStory: localizedText(scene.coverStory, enScene?.coverStory, flag) }
        : {}),
    };
  }

  return {
    profile: {
      ...profile,
      name,
      ...(coverStory !== undefined ? { coverStory } : {}),
      commanders,
      ...(exposure !== undefined ? { exposure } : {}),
      phases,
      outcomes,
      scenes,
    },
    translated,
  };
}

export function theatreMapInLang(
  map: TheatreMapDef,
  lang: Lang,
): { map: TheatreMapDef; translated: boolean } {
  if (lang === 'pt') return { map, translated: true };
  const en = EN_THEATRE_MAPS[map.id];
  if (!en) return { map, translated: false };

  let translated = true;
  const flag = (): void => {
    translated = false;
  };

  const title = localizedText(map.title, en.title, flag);

  let cartouche = map.cartouche;
  if (map.cartouche !== undefined) {
    const enCartouche = en.cartouche;
    cartouche = {
      ...map.cartouche,
      title: localizedText(map.cartouche.title, enCartouche?.title, flag),
      ...(map.cartouche.subtitle !== undefined
        ? { subtitle: localizedText(map.cartouche.subtitle, enCartouche?.subtitle, flag) }
        : {}),
      ...(map.cartouche.note !== undefined
        ? { note: localizedText(map.cartouche.note, enCartouche?.note, flag) }
        : {}),
    };
  }

  const points = map.points.map((point) => ({
    ...point,
    label: localizedText(point.label, en.points?.[point.id], flag),
  }));

  let annotations = map.annotations;
  if (map.annotations !== undefined) {
    annotations = map.annotations.map((annotation) => ({
      ...annotation,
      text: localizedText(annotation.text, en.annotations?.[annotation.text], flag),
    }));
  }

  let inset = map.inset;
  if (map.inset !== undefined) {
    inset = { ...map.inset, label: localizedText(map.inset.label, en.inset, flag) };
  }

  return {
    map: {
      ...map,
      title,
      ...(cartouche !== undefined ? { cartouche } : {}),
      points,
      ...(annotations !== undefined ? { annotations } : {}),
      ...(inset !== undefined ? { inset } : {}),
    },
    translated,
  };
}
