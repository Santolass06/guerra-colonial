import { useMemo, useState } from 'react';
import {
  ALLOC_HINTS,
  ALLOC_KEYS,
  ALLOC_LABELS,
  type AllocKey,
  type DoctrineId,
  type GameState,
  type Orders,
} from '../sim/types';
import {
  CONTINGENTE_STEP,
  CONTINGENTE_UNIT_COST,
  EXTRA_POOL,
  TROOP_UPKEEP,
  BASE_NET,
  allocationTotal,
  emptyOrders,
  estimatedReservesAfter,
  validateOrders,
} from '../sim/engine';
import { DOCTRINES, OPERATIONS, operationAvailable } from '../content/era1961/operations';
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

export function WarRoom({ state, onConfirm }: WarRoomProps) {
  const [orders, setOrders] = useState<Orders>(() => emptyOrders());
  const info = TURN_INFO[state.turn];
  const ang = state.theatres.angola;
  const total = allocationTotal(orders);
  const remaining = EXTRA_POOL - total;
  const errors = validateOrders(state, orders);
  const reservesAfter = estimatedReservesAfter(state, orders);
  const tropasAfter = ang.tropas + orders.contingente;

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
    setOrders((prev) => ({
      ...prev,
      contingente: Math.max(0, Math.min(MAX_CONTINGENTE, prev.contingente + delta)),
    }));
  };

  const setDoctrine = (d: DoctrineId) => setOrders((prev) => ({ ...prev, doutrina: d }));

  const toggleOp = (id: string) => {
    setOrders((prev) => ({ ...prev, operacao: prev.operacao === id ? null : id }));
  };

  const opCost = orders.operacao ? OPERATIONS.find((o) => o.id === orders.operacao)?.cost ?? 0 : 0;
  const contingenteCost = orders.contingente * CONTINGENTE_UNIT_COST;
  const upkeep = tropasAfter * TROOP_UPKEEP;
  const unallocated = remaining;

  return (
    <main className="warroom-screen">
      <div className="briefing-heading">
        <p className="section-eyebrow">Mesa do Conselho · {info.chapter}</p>
        <h1 className="section-title">As decisões do trimestre</h1>
        <p className="section-sub">
          {info.period} · Distribua os meios extraordinários, fixe o contingente e a doutrina para Angola e decida as
          operações a autorizar.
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
              atribuído fica nas reservas do Tesouro.
            </p>
            <div className="alloc-list">
              {ALLOC_KEYS.map((key) => (
                <div className="alloc-row" key={key}>
                  <div className="alloc-info">
                    <span className="alloc-name">{ALLOC_LABELS[key]}</span>
                    <span className="alloc-hint">{ALLOC_HINTS[key]}</span>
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
              {opCost > 0 && <div><dt>Operação autorizada</dt><dd className="neg">−{fmt(opCost)}</dd></div>}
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

            <h3 className="subhead">Doutrina de emprego</h3>
            <div className="doctrine-grid" role="group" aria-label="Doutrina">
              {(Object.keys(DOCTRINES) as DoctrineId[]).map((d) => {
                const doc = DOCTRINES[d];
                const selected = orders.doutrina === d;
                return (
                  <button
                    key={d}
                    type="button"
                    className={`doctrine-card ${selected ? 'is-selected' : ''}`}
                    onClick={() => {
                      sfx('choose');
                      setDoctrine(d);
                    }}
                    aria-pressed={selected}
                    data-doctrine={d}
                    style={{ ['--accent' as string]: doc.accent }}
                  >
                    <span className="doctrine-mark" aria-hidden="true" />
                    <strong>{doc.name}</strong>
                    <em>{doc.blurb}</em>
                    <span className="doctrine-detail">{doc.detail}</span>
                  </button>
                );
              })}
            </div>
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
                  const available = operationAvailable(op, state.turn, tropasAfter, state.flags);
                  const selected = orders.operacao === op.id;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      className={`op-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => {
                        sfx('stamp');
                        toggleOp(op.id);
                      }}
                      disabled={!available}
                      aria-pressed={selected}
                      data-op={op.id}
                    >
                      <div className="op-head">
                        <strong>{op.name}</strong>
                        <span className="op-cost">{op.cost} milhares de contos</span>
                      </div>
                      <p>{op.blurb}</p>
                      <span className="op-note">{available ? op.note : `Indisponível: ${op.note}`}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <p className="panel-foot">
              Guiné e Moçambique continuam sem luta armada aberta neste período — mas o que aqui se decide pesa lá
              também.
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
