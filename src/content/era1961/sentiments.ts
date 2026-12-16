import type { GameState } from '../../sim/types';
import type { EraSentimentConfig } from '../../sim/sentiments';
import { reformScore } from './endings';

export const ERA1961_SENTIMENTS: EraSentimentConfig = {
  eraId: '1961',
  title: 'Sentimentos históricos',
  titleEn: 'Historical sentiments',
  sentiments: [
    {
      id: 'nacionalistas',
      name: 'Nacionalistas e base do regime',
      nameEn: 'Nationalists and regime base',
      blurb: 'Apoiantes do Estado Novo, integralistas e beneficiários do Império.',
      blurbEn: 'Estado Novo supporters, integralists and beneficiaries of the Empire.',
      start: 58,
    },
    {
      id: 'catolicos',
      name: 'Católicos',
      nameEn: 'Catholics',
      blurb: 'Hierarquia, paróquias e missões — e os católicos que começam a duvidar da guerra.',
      blurbEn: 'Hierarchy, parishes and missions — and Catholics beginning to doubt the war.',
      start: 52,
    },
    {
      id: 'africanistas',
      name: 'Colonos e africanistas',
      nameEn: 'Settlers and imperial interest',
      blurb: 'Colonos, comerciantes e industriais que fazem do Ultramar uma pátria e um negócio.',
      blurbEn: 'Settlers, traders and industrialists whose fatherland and livelihood lie overseas.',
      start: 48,
    },
    {
      id: 'republicanos',
      name: 'Republicanos e democratas',
      nameEn: 'Republicans and democrats',
      blurb: 'Oposição liberal, estudantes e católicos progressistas que pedem liberdade e eleições.',
      blurbEn: 'Liberal opposition, students and progressive Catholics asking for freedom and elections.',
      start: 30,
    },
    {
      id: 'socialistas',
      name: 'Socialistas e comunistas',
      nameEn: 'Socialists and communists',
      blurb: 'PCP clandestino, sindicatos, estudantes radicais e quem vê na guerra uma causa justa.',
      blurbEn: 'The clandestine PCP and unions, radical students and those who see a just cause in the war.',
      start: 24,
    },
    {
      id: 'monarquicos',
      name: 'Monárquicos e Causa do Rei',
      nameEn: 'Monarchists and the Cause of the King',
      blurb: 'Restauracionistas, integralistas desencantados e elites à procura de uma saída para o impasse.',
      blurbEn: 'Restorationists, disillusioned integralists and elites looking for a way out of the impasse.',
      start: 26,
    },
  ],
};

/**
 * Quarterly drift of each historical current, read from the state after the quarter's decisions.
 * Strong, distinct dynamics keep alternative events conditional on a real political trajectory,
 * never on a dice roll.
 */
export function driftEra1961Sentiments(state: GameState): Record<string, number> {
  const m = state.meters;
  const f = state.flags;
  const t = state.turn;
  const reform = reformScore(state);
  const hardline =
    f.linhaFirme1963 === true ||
    f.linhaDura1968 === true ||
    f.orgulhosamente1965 === true ||
    f.fecho1969 === true ||
    f.recusaSenghor === true;
  const opening =
    f.autonomiaAceite === true ||
    f.abertura1968 === true ||
    f.autonomiaReal1971 === true ||
    f.negociacao1972 === true ||
    f.finalAcordo === true;

  const d: Record<string, number> = {
    nacionalistas: 0,
    catolicos: 0,
    africanistas: 0,
    republicanos: 0,
    socialistas: 0,
    monarquicos: 0,
  };

  // Nacionalistas: the party, the integralists and the empire's beneficiaries.
  d.nacionalistas += 0.1;
  if (m.autoridade >= 55) d.nacionalistas += 0.4;
  else if (m.autoridade < 40) d.nacionalistas -= 0.6;
  if (hardline) d.nacionalistas += 0.45;
  if (f.req_milicias_sim === true || f.req_pide_sim === true) d.nacionalistas += 0.15;
  d.nacionalistas -= Math.min(1.1, reform * 0.06);
  if (m.exercito >= 60) d.nacionalistas += 0.2;

  // Católicos: hierarchy and laity find their voice when watched, listened to, or tired of war.
  d.catolicos += 0.15;
  if (f.dialogoIgreja === true) d.catolicos += 0.5;
  if (f.vigiarIgreja === true) d.catolicos += 0.35;
  if (m.opiniao < 45) d.catolicos += 0.3;
  if (f.repressaoEstudantil === true) d.catolicos += 0.15;

  // Africanistas: settlers and imperial business react to autonomy, negotiation and military confidence.
  if (f.autonomiaAceite === true) d.africanistas += 0.45;
  if (f.negociacao1972 === true) d.africanistas += 0.5;
  if (f.finalAcordo === true) d.africanistas += 0.8;
  if (f.req_milicias_sim === true || f.req_pide_sim === true) d.africanistas += 0.25;
  if (f.linhaDura1968 === true || f.recusaSenghor === true) d.africanistas += 0.3;
  if (m.exercito >= 58) d.africanistas += 0.15;

  // Republicanos e democratas: grow with reforms, war weariness, economic pain and repression.
  d.republicanos += 0.15;
  d.republicanos += Math.min(1.4, reform * 0.075);
  if (m.opiniao < 48) d.republicanos += 0.35;
  if (m.economia < 45) d.republicanos += 0.3;
  if (f.repressaoEstudantil === true || f.censura1961 === true) d.republicanos += 0.2;
  if (f.linhaDura1968 === true || f.fecho1969 === true) d.republicanos -= 0.25;

  // Socialistas e comunistas: grow with repression, poverty, a long guerrilla war and isolation.
  d.socialistas += 0.15;
  if (f.repressaoEstudantil === true) d.socialistas += 0.3;
  if (f.purgas1961 === true) d.socialistas += 0.1;
  if (f.rigorDesertores === true) d.socialistas += 0.2;
  if (f.censura1961 === true) d.socialistas += 0.15;
  if (m.economia < 48) d.socialistas += 0.35;
  if (m.opiniao < 45) d.socialistas += 0.3;
  if (m.internacional < 35) d.socialistas += 0.15;
  if (state.theatres.angola.guerrilha >= 35) d.socialistas += 0.25;

  // Monárquicos: an old cause returns when authority and legitimacy crack and the succession looms.
  d.monarquicos += 0.15;
  if (m.autoridade < 50) d.monarquicos += 0.8;
  if (m.autoridade < 35) d.monarquicos += 0.4;
  if (m.opiniao < 45) d.monarquicos += 0.3;
  if (t >= 20) d.monarquicos += 0.3;
  if (t >= 23) d.monarquicos += 0.25;
  if (f.linhaDura1968 === true || f.fecho1969 === true) d.monarquicos += 0.2;
  if (opening && m.autoridade < 50) d.monarquicos += 0.25;

  return d;
}
