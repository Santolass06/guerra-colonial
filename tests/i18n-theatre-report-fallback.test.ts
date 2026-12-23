import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEATRE_PROFILES } from '../src/content/era1961/theatre';
import type { EnTheatreProfile } from '../src/content/era1961/theatre/en/types';
import { outcomeTextFor, progressLineFor } from '../src/sim/theatre';

const EN_MODULE = '../src/content/era1961/theatre/en';
const REPORT_MODULE = '../src/content/era1961/enTheatreReport';

async function loadReportWithProfile(
  opId: string,
  mutate: (profile: EnTheatreProfile) => EnTheatreProfile,
): Promise<typeof import('../src/content/era1961/enTheatreReport')> {
  vi.resetModules();
  vi.doMock(EN_MODULE, async (importOriginal) => {
    const actual = await importOriginal<typeof import('../src/content/era1961/theatre/en')>();
    return {
      ...actual,
      EN_THEATRE: {
        ...actual.EN_THEATRE,
        [opId]: mutate(actual.EN_THEATRE[opId]),
      },
    };
  });
  return import(REPORT_MODULE);
}

function loadReportWithMarVerde(
  mutate: (profile: EnTheatreProfile) => EnTheatreProfile,
): Promise<typeof import('../src/content/era1961/enTheatreReport')> {
  return loadReportWithProfile('op_mar_verde', mutate);
}

afterEach(() => {
  vi.doUnmock(EN_MODULE);
  vi.resetModules();
});

describe('theatre report partial-dictionary fallback', () => {
  it('keeps authored PT hidden text untranslated when its EN counterpart is missing', async () => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const phase = profile.phases[0];
    const ptProgress = progressLineFor(profile, phase, 'historico', false);
    const ptOutcome = outcomeTextFor(profile, 'historico', false);
    expect(ptProgress).toBe(phase.progressHidden!.historico);
    expect(ptOutcome).toBe(profile.outcomes.historico.outcomeHidden);
    const progressKey = `${profile.name}: ${ptProgress}`;
    const outcomeKey = `${profile.name}: ${ptOutcome}`;
    const report = await loadReportWithMarVerde((en) => ({
      ...en,
      phases: {
        ...en.phases,
        [phase.id]: { ...en.phases?.[phase.id], progressHidden: {} },
      },
      outcomes: {
        ...en.outcomes,
        historico: { ...en.outcomes?.historico, outcomeHidden: undefined },
      },
    }));
    expect(report.theatreReportTextInLang(progressKey, 'en')).toEqual({ text: progressKey, translated: false });
    expect(report.theatreReportTextInLang(outcomeKey, 'en')).toEqual({ text: outcomeKey, translated: false });
  });

  it('does not emit malformed translations when the EN profile name is empty or whitespace', async () => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const phase = profile.phases[0];
    const ptProgress = progressLineFor(profile, phase, 'historico', false);
    const key = `Teatro de Operações — ${profile.name}: ${phase.title}. ${ptProgress}`;
    for (const name of ['', '   ']) {
      const report = await loadReportWithMarVerde((en) => ({ ...en, name }));
      expect(report.theatreReportTextInLang(key, 'en')).toEqual({ text: key, translated: false });
    }
  });

  it('treats whitespace-only phase progress as missing in base and composite entries', async () => {
    const profile = THEATRE_PROFILES.op_norte;
    const phase = profile.phases[0];
    const ptProgress = progressLineFor(profile, phase, 'parcial', false);
    const baseKey = `${profile.name}: ${ptProgress}`;
    const compositeKey = `Teatro de Operações — ${profile.name}: ${phase.title}. ${ptProgress}`;
    const report = await loadReportWithProfile('op_norte', (en) => ({
      ...en,
      phases: {
        ...en.phases,
        [phase.id]: {
          ...en.phases?.[phase.id],
          progress: { ...en.phases?.[phase.id]?.progress, parcial: '   ' },
        },
      },
    }));
    expect(report.theatreReportTextInLang(baseKey, 'en')).toEqual({ text: baseKey, translated: false });
    expect(report.theatreReportTextInLang(compositeKey, 'en')).toEqual({ text: compositeKey, translated: false });
  });

  it('treats whitespace-only outcome text as missing', async () => {
    const profile = THEATRE_PROFILES.op_norte;
    const ptText = outcomeTextFor(profile, 'parcial', false);
    const key = `${profile.name}: ${ptText}`;
    const report = await loadReportWithProfile('op_norte', (en) => ({
      ...en,
      outcomes: {
        ...en.outcomes,
        parcial: { ...en.outcomes?.parcial, outcome: '   ' },
      },
    }));
    expect(report.theatreReportTextInLang(key, 'en')).toEqual({ text: key, translated: false });
  });

  it('treats a whitespace-only outcome title as missing in composite entries', async () => {
    const profile = THEATRE_PROFILES.op_norte;
    const outcome = profile.outcomes.parcial;
    const ptText = outcomeTextFor(profile, 'parcial', false);
    const key = `Teatro de Operações — ${profile.name}: ${outcome.title}. ${ptText}`;
    const report = await loadReportWithProfile('op_norte', (en) => ({
      ...en,
      outcomes: {
        ...en.outcomes,
        parcial: { ...en.outcomes?.parcial, title: '   ' },
      },
    }));
    expect(report.theatreReportTextInLang(key, 'en')).toEqual({ text: key, translated: false });
  });

  it('treats whitespace-only press copy as missing', async () => {
    const profile = THEATRE_PROFILES.op_norte;
    const key = profile.outcomes.parcial.press!;
    const report = await loadReportWithProfile('op_norte', (en) => ({
      ...en,
      outcomes: {
        ...en.outcomes,
        parcial: { ...en.outcomes?.parcial, press: '   ' },
      },
    }));
    expect(report.theatreReportTextInLang(key, 'en')).toEqual({ text: key, translated: false });
  });

  it('preserves the generic EN translation only for the actual PT fallback constants', async () => {
    const report = await import(REPORT_MODULE);
    expect(report.theatreReportTextInLang(
      'A operação permanece sob cobertura; o balanço detalhado fica reservado à verificação.',
      'en',
    )).toEqual({
      text: 'The operation remains under cover; the detailed assessment is reserved for verification.',
      translated: true,
    });
    expect(report.theatreReportTextInLang(
      'A operação permanece sob cobertura e não há crédito público.',
      'en',
    )).toEqual({
      text: 'The operation remains under cover and there is no public credit.',
      translated: true,
    });
  });
});
