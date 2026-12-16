import { useMemo, useState } from 'react';
import {
  ALLOC_HINTS,
  ALLOC_KEYS,
  ALLOC_LABELS,
  ALLOC_PER_100,
  BRANCH_BLURBS,
  BRANCH_KEYS,
  BRANCH_LABELS,
  DOCTRINE_AXES,
  DOCTRINE_BLURBS,
  DOCTRINE_LABELS,
  mixFit,
  type AllocKey,
  type BranchId,
  type DoctrineAxis,
  type GameState,
  type Orders,
} from '../sim/types';
import {
  BASE_NET,
  CONTINGENTE_STEP,
  CONTINGENTE_UNIT_COST,
  EXTRA_POOL,
  PERCENT_STEP,
  TROOP_UPKEEP,
  allocationEffects,
  allocationTotal,
  emptyOrders,
  estimatedReservesAfter,
  operationCosts,
  validateOrders,
} from '../sim/engine';
import { MAX_OPERATIONS, OPERATIONS, operationBlockedReason, requirementText } from '../content/era1961/operations';
import { TURN_INFO } from '../content/era1961/briefings';
import { sfx } from '../audio';

interface WarRoomProps {
  state: GameState;
  onConfirm: (orders: Orders) => void;
}

const ALLOC_STEP = 50;
const MAX_CONTINGENTE = 30;

function fmt(n: number): string {
  return Math.round(n).toLocaleString('pt-PT');
}

function fmt1(n: number): string {
  return (Math.round(n * 10) / 10).toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function adjustMix<K extends string>(rec: Record<K, number>, keys: readonly K[], key: K, delta: number): Record<K, number> {
  const cur = rec[key];
  const target = Math.max(0, Math.min(100, cur + delta));
  let diff = target - cur;
  if (diff === 0) return rec;
  const out: Record<K, number> = { ...rec };
  out[key] = target;
  const others = keys.filter((k) => k !== key);
  let guard = 0;
  while (diff !== 0 && guard < 40) {
    guard++;
    const step = Math.sign(diff) * PERCENT_STEP;
    const candidates = others.filter((k) => (diff > 0 ? out[k] >= PERCENT_STEP : out[k] <= 100 - PERCENT_STEP));
    if (candidates.length === 0) return rec;
    candidates.sort((a, b) => (diff > 0 ? out[b] - out[a] : out[a] - out[b]));
    const donor = candidates[0];
    out[donor] = out[donor] - step;
    diff -= step;
  }
  return out;
}

function effectLine(key: AllocKey, orders: Orders): string {
  const eff = allocationEffects(orders);
  const v = orders.alloc[key];
  if (v <= 0) return `Por cada 100: ${ALLOC_PER_100[key]}`;
  switch (key) {
    case 'reforcos':
      return `Com ${fmt(v)}: Equipamento +${fmt1(eff.equipamento)} (mais eficácia militar, menos baixas próprias)`;
    case 'desenvolvimento':
      return `Com ${fmt(v)}: Apoio +${fmt1(eff.apoio)} · Controlo +${fmt1(eff.controlo)} · Baixas civis −${Math.round((1 - eff.civFactor) * 100)}%`;
    case 'educacao':
      return `Com ${fmt(v)}: Apoio +${fmt1(eff.apoio)} · Economia +${fmt1(eff.economia)} · Internacional +${fmt1(eff.internacional)}`;
    case 'propaganda':
      return `Com ${fmt(v)}: Opinião +${fmt1(eff.opiniao)} · Autoridade +${fmt1(eff.autoridade)}`;
    case 'diplomacia':
      return `Com ${fmt(v)}: Internacional +${fmt1(eff.internacional)}`;
  }
}

export function WarRoom({ state, onConfirm }: WarRoomProps) {
  const [orders, setOrders] = useState<Orders>(() => emptyOrders());
  const info = TURN_INFO[state.turn];
  const ang = state.theatres.angola;
  const total = allocationTotal(orders);
  const remaining = EXTRA_POOL - total;
  const errors = validateOrders(state, orders);
  const reservesAfter = estimatedReservesAfter(state, orders);
  const tropasAfter = ang.tropas + orders.contingente;
  const fit = mixFit(orders.ramos, orders.doutrina);
  const fitLabel = fit >= 1.05 ? 'Excelente' : fit >= 0.9 ? 'Boa' : fit >= 0.75 ? 'Razoável' : 'Fraca — doutrina e forças não combinam';

  const opsThisTurn = useMemo(
    () => OPERATIONS.filter((o) => state.turn >= o.fromTurn && state.turn <= o.toTurn),
    [state.turn],
  );

  const setAlloc = (key: AllocKey, delta: number) => {
    setOrders((prev) => {
      const next = Math.max(0, prev.alloc[key] + delta);
      const others = allocationTotal(prev) - prev.alloc[key];
      if (others + next > EXTRA_POOL) return prev;
      return { ...prev, alloc: { ...prev.alloc, [key]: next } };
    });
  };

  const setContingente = (delta: number) => {
    setOrders((prev) => ({ ...prev, contingente: Math.max(0, Math.min(MAX_CONTINGENTE, prev.contingente + delta)) }));
  };

  const adjustDoctrine = (key: DoctrineAxis, delta: number) => {
    setOrders((prev) => ({ ...prev, doutrina: adjustMix(prev.doutrina, DOCTRINE_AXES, key, delta) }));
  };

  const adjustRamos = (key: BranchId, delta: number) => {
    setOrders((prev) => ({ ...prev, ramos: adjustMix(prev.ramos, BRANCH_KEYS, key, delta) }));
  };

  const toggleOp = (id: string) => {
    setOrders((prev) => {
      if (prev.operacoes.includes(id)) return { ...prev, operacoes: prev.operacoes.filter((x) => x !== id) };
      if (prev.operacoes.length >= MAX_OPERATIONS) return prev;
      return { ...prev, operacoes: [...prev.operacoes, id] };
    });
  };

  const opCostSum = operationCosts(orders);
  const contingenteCost = orders.contingente * CONTINGENTE_UNIT_COST;
  const upkeep = tropasAfter * TROOP_UPKEEP;
  const unallocated = remaining;

  return (
    <main className="warroom-screen">
      <div className="briefing-heading">
        <p className="section-eyebrow">Mesa do Conselho · {info.chapter}</p>
        <h1 className="section-title">As decisões do trimestre</h1>
        <p className="section-sub">
          {info.period} · Distribua os meios extraordinários, fixe o contingente, reparta o esforço entre ramos e
          doutrina e decida as operações a autorizar.
        </p>
      </div>

      <div className="warroom-grid">
        <div className="warroom-col">
          <section className="panel alloc-panel" aria-label="Meios extraordinários">
            <header className="panel-head">
              <h2 className="panel-title">Meios extraordinários</h2>
              <div className={`pool-counter ${remaining === 0 ? 'is-zero' : ''}`}>
                <span>Por atribuir</span>
                <strong data-testid="pool-remaining">{fmt(remaining)}</strong>
                <span>de {fmt(EXTRA_POOL)} milhares de contos</span>
              </div>
            </header>
            <p className="panel-lead">
              O envelope extraordinário deste trimestre é de {fmt(EXTRA_POOL)} milhares de contos. O que não for
              atribuído fica nas reservas do Tesouro. Cada verba tem efeito imediato e visível no relatório do trimestre.
            </p>
            <div className="alloc-list">
              {ALLOC_KEYS.map((key) => (
                <div className="alloc-row" key={key}>
                  <div className="alloc-info">
                    <span className="alloc-name">{ALLOC_LABELS[key]}</span>
                    <span className="alloc-hint">{ALLOC_HINTS[key]}</span>
                    <span className="alloc-effect">{effectLine(key, orders)}</span>
                    <span className="alloc-bar" aria-hidden="true">
                      <i style={{ width: `${Math.min(100, (orders.alloc[key] / 400) * 100)}%` }} />
                    </span>
                  </div>
                  <div className="stepper" role="group" aria-label={ALLOC_LABELS[key]}>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => {
                        sfx('tick');
                        setAlloc(key, -ALLOC_STEP);
                      }}
                      disabled={orders.alloc[key] <= 0}
                      aria-label={`Diminuir ${ALLOC_LABELS[key]}`}
                    >
                      −
                    </button>
                    <span className="stepper-value" data-alloc={key}>
                      {fmt(orders.alloc[key])}
                    </span>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => {
                        sfx('tick');
                        setAlloc(key, ALLOC_STEP);
                      }}
                      disabled={remaining < ALLOC_STEP}
                      aria-label={`Aumentar ${ALLOC_LABELS[key]}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel budget-panel" aria-label="Resumo orçamental">
            <h2 className="panel-title">Tesouro</h2>
            <dl className="budget-list">
              <div><dt>Reservas à entrada do trimestre</dt><dd>{fmt(state.reservas)}</dd></div>
              <div><dt>Saldo corrente do trimestre</dt><dd className="pos">+{fmt(BASE_NET)}</dd></div>
              <div><dt>Envelope extraordinário não atribuído</dt><dd className="pos">+{fmt(unallocated)}</dd></div>
              <div><dt>Novo contingente ({orders.contingente} mil homens × {CONTINGENTE_UNIT_COST})</dt><dd className="neg">−{fmt(contingenteCost)}</dd></div>
              <div><dt>Manutenção das tropas em Angola ({tropasAfter} mil × {TROOP_UPKEEP})</dt><dd className="neg">−{fmt(upkeep)}</dd></div>
              {opCostSum > 0 && <div><dt>Operações autorizadas ({orders.operacoes.length})</dt><dd className="neg">−{fmt(opCostSum)}</dd></div>}
              <div className={`budget-total ${reservesAfter < 0 ? 'is-negative' : ''}`}>
                <dt>Reservas após as decisões</dt>
                <dd data-testid="reserves-after">{fmt(reservesAfter)}</dd>
              </div>
            </dl>
            {reservesAfter < 0 && (
              <p className="warn-line">As reservas ficariam negativas: o Tesouro recorrerá a crédito e a cortes (Economia −6, Autoridade −2).</p>
            )}
          </section>
        </div>

        <div className="warroom-col">
          <section className="panel angola-panel" aria-label="Angola">
            <header className="panel-head">
              <h2 className="panel-title">Angola · dispositivo</h2>
              <span className="panel-tag">Teatro activo</span>
            </header>
            <div className="theatre-stats">
              <div><span>Controlo</span><strong>{Math.round(ang.controlo)}%</strong></div>
              <div><span>Guerrilha</span><strong>{Math.round(ang.guerrilha)}</strong></div>
              <div><span>Apoio</span><strong>{Math.round(ang.apoio)}</strong></div>
              <div><span>Equipamento</span><strong>{Math.round(ang.equipamento)}</strong></div>
            </div>

            <div className="contingente-row">
              <div className="contingente-info">
                <h3>Contingente a enviar este trimestre</h3>
                <p>
                  Tropas em Angola: <strong>{ang.tropas} mil</strong> → <strong>{tropasAfter} mil</strong>. Cada mil
                  homens custa {CONTINGENTE_UNIT_COST} milhares de contos no envio e {TROOP_UPKEEP} por trimestre de
                  manutenção.
                </p>
              </div>
              <div className="stepper stepper-big" role="group" aria-label="Contingente">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => {
                    sfx('tick');
                    setContingente(-CONTINGENTE_STEP);
                  }}
                  disabled={orders.contingente <= 0}
                  aria-label="Diminuir contingente"
                >
                  −
                </button>
                <span className="stepper-value" data-testid="contingente">
                  +{orders.contingente} mil
                </span>
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => {
                    sfx('tick');
                    setContingente(CONTINGENTE_STEP);
                  }}
                  disabled={orders.contingente >= MAX_CONTINGENTE}
                  aria-label="Aumentar contingente"
                >
                  +
                </button>
              </div>
            </div>

            <h3 className="subhead">Doutrina de emprego · repartição percentual</h3>
            <p className="panel-lead small">
              Todas as vertentes são praticadas; a percentagem diz qual pesa mais neste trimestre. Forças e doutrina
              devem combinar-se — a coerência do conjunto vale até +25% de eficácia (ou −20%, se falhar).
            </p>
            <div className="mix-list">
              {DOCTRINE_AXES.map((axis) => (
                <div className="mix-row" key={axis}>
                  <div className="mix-info">
                    <span className="mix-name">{DOCTRINE_LABELS[axis]}</span>
                    <span className="mix-hint">{DOCTRINE_BLURBS[axis]}</span>
                    <span className="alloc-bar" aria-hidden="true">
                      <i style={{ width: `${orders.doutrina[axis]}%` }} />
                    </span>
                  </div>
                  <div className="stepper" role="group" aria-label={DOCTRINE_LABELS[axis]}>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => {
                        sfx('tick');
                        adjustDoctrine(axis, -10);
                      }}
                      disabled={orders.doutrina[axis] <= 0}
                      aria-label={`Diminuir ${DOCTRINE_LABELS[axis]}`}
                    >
                      −
                    </button>
                    <span className="stepper-value" data-doctrine={axis}>
                      {orders.doutrina[axis]}%
                    </span>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => {
                        sfx('tick');
                        adjustDoctrine(axis, 10);
                      }}
                      disabled={orders.doutrina[axis] >= 100}
                      aria-label={`Aumentar ${DOCTRINE_LABELS[axis]}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="subhead">Ramos das Forças Armadas · repartição percentual</h3>
            <div className="mix-list">
              {BRANCH_KEYS.map((b) => (
                <div className="mix-row" key={b}>
                  <div className="mix-info">
                    <span className="mix-name">{BRANCH_LABELS[b]}</span>
                    <span className="mix-hint">{BRANCH_BLURBS[b]}</span>
                    <span className="alloc-bar" aria-hidden="true">
                      <i style={{ width: `${orders.ramos[b]}%` }} />
                    </span>
                  </div>
                  <div className="stepper" role="group" aria-label={BRANCH_LABELS[b]}>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => {
                        sfx('tick');
                        adjustRamos(b, -10);
                      }}
                      disabled={orders.ramos[b] <= 0}
                      aria-label={`Diminuir ${BRANCH_LABELS[b]}`}
                    >
                      −
                    </button>
                    <span className="stepper-value" data-branch={b}>
                      {orders.ramos[b]}%
                    </span>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => {
                        sfx('tick');
                        adjustRamos(b, 10);
                      }}
                      disabled={orders.ramos[b] >= 100}
                      aria-label={`Aumentar ${BRANCH_LABELS[b]}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p className={`fit-line ${fit >= 0.75 ? 'is-good' : 'is-bad'}`}>
              Coerência entre ramos e doutrina: <strong>{fitLabel}</strong> ({(fit * 100).toFixed(0)}%)
              {' · '}
              Exército: ocupação; Força Aérea: mobilidade e acção psicológica; Fuzileiros: golpes de mão, não fazem acção psicológica.
            </p>
          </section>

          <section className="panel ops-panel" aria-label="Operações">
            <h2 className="panel-title">Operações</h2>
            {opsThisTurn.length === 0 ? (
              <p className="panel-lead">
                O Estado-Maior não apresenta operações de grande envergadura para este trimestre. A campanha segue a
                doutrina escolhida.
              </p>
            ) : (
              <div className="ops-list">
                {opsThisTurn.map((op) => {
                  const blocked = operationBlockedReason(op, state.turn, tropasAfter, state.flags, orders);
                  const selected = orders.operacoes.includes(op.id);
                  const maxed = !selected && orders.operacoes.length >= MAX_OPERATIONS;
                  const disabled = (!selected && (blocked !== null || maxed));
                  return (
                    <button
                      key={op.id}
                      type="button"
                      className={`op-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => {
                        sfx('stamp');
                        toggleOp(op.id);
                      }}
                      disabled={disabled}
                      aria-pressed={selected}
                      data-op={op.id}
                    >
                      <div className="op-head">
                        <strong>{op.name}</strong>
                        <span className="op-cost">{op.cost} milhares de contos</span>
                      </div>
                      <p>{op.blurb}</p>
                      <span className="op-req">Requisitos: {requirementText(op)}</span>
                      <span className="op-note">
                        {selected
                          ? 'Autorizada — clique para retirar.'
                          : blocked
                            ? `Indisponível: ${blocked}.`
                            : maxed
                              ? `Limite de ${MAX_OPERATIONS} operações por trimestre atingido.`
                              : `Disponível.`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            <p className="panel-foot">
              Guiné e Moçambique continuam sem luta armada aberta neste período — mas o que aqui se decide pesa lá
              também. Máximo de {MAX_OPERATIONS} operações por trimestre.
            </p>
          </section>

          <div className="warroom-actions">
            {errors.length > 0 && <p className="warn-line">{errors[0]}</p>}
            <button
              type="button"
              className="btn-primary btn-large btn-wide"
              disabled={errors.length > 0}
              onClick={() => onConfirm(orders)}
              data-action="resolve"
            >
              Fechar o Conselho e aguardar o relatório →
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
