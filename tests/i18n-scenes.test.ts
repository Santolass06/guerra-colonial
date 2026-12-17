import { describe, expect, it } from 'vitest';
import { EN_SCENES, sceneInLang } from '../src/content/era1961/en';
import { SCENES } from '../src/content/era1961/scenes';
import { ALT_SCENES } from '../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../src/content/era1974/altEvents';

const LEGACY_IDS = [
  't0_cassanje',
  't0_marco',
  't0_abrilada',
  't1_gente',
  't1_chegada',
  't1_onu',
  't2_goa',
  't2_rostos',
  't2_balanco',
] as const;

function nonEmpty(value: string | undefined, label: string): string {
  expect(typeof value, `missing ${label}`).toBe('string');
  expect(value!.trim().length, `empty ${label}`).toBeGreaterThan(0);
  return value!;
}

describe('i18n legacy scenes (1961, turns 0–2)', () => {
  it('defines EN_SCENES for all nine legacy scenes', () => {
    for (const id of LEGACY_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(SCENES.find((s) => s.id === id), `missing PT scene ${id}`).toBeDefined();
    }
    expect(EN_SCENES['__untranslated__']).toBeUndefined();
  });

  it('keeps block and choice parity for all nine scenes and translates them through sceneInLang', () => {
    for (const id of LEGACY_IDS) {
      const scene = SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });

  it('falls back to Portuguese for an untranslated scene', () => {
    const base = SCENES.find((s) => s.id === 'priv_t12');
    expect(base, 'missing private scene priv_t12').toBeDefined();
    const scene = { ...base!, id: '__untranslated__' };
    const loc = sceneInLang(scene, 'en');
    expect(loc.translated).toBe(false);
    expect(loc.scene).toEqual(scene);
    expect(loc.scene.title).toBe(scene.title);
    expect(sceneInLang(scene, 'pt').translated).toBe(true);
  });
});

const TURNS_3_5_IDS = [
  't3_estudantes',
  't3_o_que_o_norte_pede',
  't3_reformas',
  't4_guerra',
  't4_recepcao',
  't4_leste',
  't4_estudos',
  't5_conselho',
  't5_moreira',
  't5_natal',
] as const;

describe('i18n legacy scenes (turns 3–5, 1962–63)', () => {
  it('defines EN_SCENES for all ten scenes', () => {
    for (const id of TURNS_3_5_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(SCENES.find((s) => s.id === id), `missing PT scene ${id}`).toBeDefined();
    }
  });

  it('keeps block and choice parity for all ten scenes and translates them through sceneInLang', () => {
    for (const id of TURNS_3_5_IDS) {
      const scene = SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });
});

const TURNS_6_13_IDS = [
  't6_tite',
  't7_oua',
  't7_declaracao',
  't8_resolucao_183',
  't9_tridente',
  't10_comando_bissau',
  't11_chai',
  't12_delgado',
  't12_orgulhosamente',
  't13_aguia',
] as const;

describe('i18n legacy scenes (turns 6–13, 1963–65)', () => {
  it('defines EN_SCENES for all ten scenes', () => {
    for (const id of TURNS_6_13_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(SCENES.find((s) => s.id === id), `missing PT scene ${id}`).toBeDefined();
    }
    expect(EN_SCENES['__untranslated__']).toBeUndefined();
  });

  it('keeps block, choice and interlude parity for all ten scenes and translates them through sceneInLang', () => {
    for (const id of TURNS_6_13_IDS) {
      const scene = SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      expect(!!e.interlude, `${id} interlude`).toBe(!!scene.daysLater);
      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );
      expect(enLoc.interlude).toEqual(e.interlude);

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });
});

const TURNS_14_22_IDS = [
  't14_udi',
  't15_unita',
  't16_recrutas',
  't17_226',
  't18_emigracao',
  't19_igreja',
  't20_tete',
  't20_cheias',
  't22_spinola',
  't22_queda',
] as const;

describe('i18n legacy scenes (turns 14–22, 1966–69)', () => {
  it('defines EN_SCENES for all ten scenes', () => {
    for (const id of TURNS_14_22_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(SCENES.find((s) => s.id === id), `missing PT scene ${id}`).toBeDefined();
    }
    expect(EN_SCENES['__untranslated__']).toBeUndefined();
  });

  it('keeps block, choice and interlude parity for all ten scenes and translates them through sceneInLang', () => {
    for (const id of TURNS_14_22_IDS) {
      const scene = SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      expect(!!e.interlude, `${id} interlude`).toBe(!!scene.daysLater);
      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );
      expect(enLoc.interlude).toEqual(e.interlude);

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });
});

const TURNS_23_29_IDS = [
  't23_cadeira_vazia',
  't24_primavera',
  't25_grandes_operacoes',
  't26_lei_3_71',
  't27_senghor',
  't28_cerco',
  't29_abril',
] as const;

describe('i18n legacy scenes (turns 23–29, 1969–74)', () => {
  it('defines EN_SCENES for all seven scenes', () => {
    for (const id of TURNS_23_29_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(SCENES.find((s) => s.id === id), `missing PT scene ${id}`).toBeDefined();
    }
    expect(EN_SCENES['__untranslated__']).toBeUndefined();
  });

  it('keeps block, choice and interlude parity for all seven scenes and translates them through sceneInLang', () => {
    for (const id of TURNS_23_29_IDS) {
      const scene = SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      expect(!!e.interlude, `${id} interlude`).toBe(!!scene.daysLater);
      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );
      expect(enLoc.interlude).toEqual(e.interlude);

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });
});


const PRIVATE_T0_T11_IDS = [
  'priv_t0',
  'priv_t1',
  'priv_t2',
  'priv_t3',
  'priv_t4',
  'priv_t5',
  'priv_t6',
  'priv_t7',
  'priv_t8',
  'priv_t9',
  'priv_t10',
  'priv_t11',
] as const;

describe('i18n private-life scenes (turns 0–11, 1961–64)', () => {
  it('defines EN_SCENES for all twelve scenes', () => {
    for (const id of PRIVATE_T0_T11_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(SCENES.find((s) => s.id === id), `missing PT scene ${id}`).toBeDefined();
    }
  });

  it('keeps block, choice and interlude parity for all twelve scenes and translates them through sceneInLang', () => {
    for (const id of PRIVATE_T0_T11_IDS) {
      const scene = SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      expect(!!e.interlude, `${id} interlude`).toBe(!!scene.daysLater);
      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );
      expect(enLoc.interlude).toEqual(e.interlude);

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });
});

const PRIVATE_T12_T23_IDS = [
  'priv_t12',
  'priv_t13',
  'priv_t14',
  'priv_t15',
  'priv_t16',
  'priv_t17',
  'priv_t18',
  'priv_t19',
  'priv_t20',
  'priv_t21',
  'priv_t22',
  'priv_t23',
] as const;

describe('i18n private-life scenes (turns 12–23, 1965–68)', () => {
  it('defines EN_SCENES for all twelve scenes', () => {
    for (const id of PRIVATE_T12_T23_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(SCENES.find((s) => s.id === id), `missing PT scene ${id}`).toBeDefined();
    }
  });

  it('keeps block, choice and interlude parity for all twelve scenes and translates them through sceneInLang', () => {
    for (const id of PRIVATE_T12_T23_IDS) {
      const scene = SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      expect(!!e.interlude, `${id} interlude`).toBe(!!scene.daysLater);
      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );
      expect(enLoc.interlude).toEqual(e.interlude);

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });
});

const ALT_SCENE_IDS = [
  'alt_causa_do_rei',
  'alt_greve_do_tejo',
  'alt_igreja_na_rua',
  'alt_colonos_levantados',
  'alt_frente_democratica',
  'alt_liga_da_nacao',
] as const;

describe('i18n alternative-event scenes (1961–74, ALT_SCENES)', () => {
  it('defines EN_SCENES for all six alternative scenes', () => {
    for (const id of ALT_SCENE_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(ALT_SCENES.find((s) => s.id === id), `missing PT alt scene ${id}`).toBeDefined();
    }
    expect(EN_SCENES['__untranslated__']).toBeUndefined();
  });

  it('keeps block, choice and interlude parity for all six alternative scenes and translates them through sceneInLang', () => {
    for (const id of ALT_SCENE_IDS) {
      const scene = ALT_SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      expect(!!e.interlude, `${id} interlude`).toBe(!!scene.daysLater);
      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );
      expect(enLoc.interlude).toEqual(e.interlude);

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });
});

const PREC_ALT_SCENE_IDS = [
  'prec_restauracao',
  'prec_ordem_conservadora',
  'prec_republica_popular',
  'prec_guerra_civil',
] as const;

describe('i18n PREC alternative-event scenes (PREC_ALT_SCENES)', () => {
  it('defines EN_SCENES for all four alternative scenes', () => {
    for (const id of PREC_ALT_SCENE_IDS) {
      expect(EN_SCENES[id], `missing EN_SCENES.${id}`).toBeDefined();
      expect(PREC_ALT_SCENES.find((s) => s.id === id), `missing PT PREC alt scene ${id}`).toBeDefined();
    }
  });

  it('keeps block, choice and interlude parity for all four alternative scenes and translates them through sceneInLang', () => {
    for (const id of PREC_ALT_SCENE_IDS) {
      const scene = PREC_ALT_SCENES.find((s) => s.id === id)!;
      const en = EN_SCENES[id];
      expect(en, `missing EN scene ${id}`).toBeDefined();
      const e = en;

      expect(e.title.trim().length, `${id} title`).toBeGreaterThan(3);
      expect(e.title, `${id} title differs from PT`).not.toBe(scene.title);
      expect(e.dateLabel.trim().length, `${id} dateLabel`).toBeGreaterThan(3);
      expect(e.eyebrow?.trim().length ?? 0, `${id} eyebrow`).toBeGreaterThan(3);
      expect(e.blocks, `${id} blocks length`).toHaveLength(scene.blocks.length);
      e.blocks.forEach((block, i) => {
        nonEmpty(block, `${id} block ${i}`);
        expect(block.trim().length, `${id} block ${i}`).toBeGreaterThan(20);
        expect(block, `${id} block ${i} differs from PT`).not.toBe(scene.blocks[i].text);
      });

      expect(Object.keys(e.choices).sort(), `${id} choice keys`).toEqual(
        scene.choices.map((c) => c.id).sort(),
      );
      for (const choice of scene.choices) {
        const ec = e.choices[choice.id];
        expect(ec, `${id}:${choice.id} choice`).toBeDefined();
        nonEmpty(ec.label, `${id}:${choice.id} label`);
        nonEmpty(ec.outcome, `${id}:${choice.id} outcome`);
        expect(ec.label.trim().length, `${id}:${choice.id} label`).toBeGreaterThan(10);
        expect(ec.label, `${id}:${choice.id} label differs from PT`).not.toBe(choice.label);
        expect(ec.outcome.trim().length, `${id}:${choice.id} outcome`).toBeGreaterThan(40);
        expect(ec.outcome, `${id}:${choice.id} outcome differs from PT`).not.toBe(choice.outcome);
      }

      expect(!!e.interlude, `${id} interlude`).toBe(!!scene.daysLater);
      if (e.interlude) {
        nonEmpty(e.interlude.days, `${id} interlude days`);
        nonEmpty(e.interlude.line, `${id} interlude line`);
      }

      const enLoc = sceneInLang(scene, 'en');
      expect(enLoc.translated, `${id} sceneInLang en`).toBe(true);
      expect(enLoc.scene.title).toBe(e.title);
      expect(enLoc.scene.title).not.toBe(scene.title);
      expect(enLoc.scene.eyebrow).toBe(e.eyebrow);
      expect(enLoc.scene.dateLabel).toBe(e.dateLabel);
      expect(enLoc.scene.blocks).toHaveLength(scene.blocks.length);
      expect(enLoc.scene.blocks.map((b) => b.text)).toEqual(e.blocks);
      expect(enLoc.scene.choices.map((c) => c.label)).toEqual(
        scene.choices.map((c) => e.choices[c.id].label),
      );
      expect(enLoc.scene.choices.map((c) => c.outcome)).toEqual(
        scene.choices.map((c) => e.choices[c.id].outcome),
      );
      expect(enLoc.interlude).toEqual(e.interlude);

      const ptLoc = sceneInLang(scene, 'pt');
      expect(ptLoc.translated, `${id} sceneInLang pt`).toBe(true);
      expect(ptLoc.scene).toEqual(scene);
    }
  });
});
