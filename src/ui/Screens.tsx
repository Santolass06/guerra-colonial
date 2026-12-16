import type { GameState, TurnReport } from '../sim/types';
import { getBriefing, TURN_INFO } from '../content/era1961/briefings';
import { computeSuccessor, getEnding, coupRisk, SUCCESSORS, type EndingId, type SuccessorId } from '../content/era1961/endings';
import { privateEpilogue, privateStats } from '../content/era1961/private';
import { bondStats } from '../content/era1961/relations';
import { Portrait } from './Portrait';
import { RichText } from './RichText';
import { METER_KEYS, METER_LABELS } from '../sim/types';

interface StartProps {
  hasSave: boolean;
  saveNotice?: boolean;
  onNew: () => void;
  onContinue: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
}

export function StartScreen({ hasSave, saveNotice, onNew, onContinue, onOpenArchive, onOpenSettings }: StartProps) {
  return (
    <main id="main-content" tabIndex={-1} className="start-screen">
      <div className="start-vignette" aria-hidden="true" />
      <div className="start-inner">
        <p className="start-kicker">Livro I–V · 1961–1974</p>
        <h1 className="start-year" aria-label="1961">
          1961
        </h1>
        <div className="start-rule">
          <span />
          <i>✦</i>
          <span />
        </div>
        <h2 className="start-title">O Ano Horrível</h2>
        <p className="start-tagline">
          Um jogo de estratégia narrativa sobre a Guerra Colonial Portuguesa.
          <br />
          Lisboa, 1961. O Governo é seu — e o Ultramar está em chamas.
        </p>

        <div className="start-actions">
          <button type="button" className="btn-primary btn-large" onClick={onNew}>
            Novo Governo
          </button>
          {hasSave && (
            <button type="button" className="btn-secondary btn-large" onClick={onContinue}>
              Continuar
            </button>
          )}
          <button type="button" className="btn-quiet btn-large" onClick={onOpenArchive}>
            Arquivo histórico
          </button>
          <button type="button" className="btn-quiet btn-large" onClick={onOpenSettings}>
            Definições
          </button>
        </div>

        {saveNotice && (
          <p className="start-notice" role="status">
            A partida guardada estava danificada e foi descartada. Podes começar um novo governo.
          </p>
        )}

        <p className="start-note">
          Prólogo + trinta turnos (1961–1974: 24 trimestres e 6 anos) · Obra de ficção histórica baseada em factos
          documentados · Fatia vertical de demonstração.
        </p>
      </div>
    </main>
  );
}

export function PrologueIntro({ onOpen }: { onOpen: () => void }) {
  return (
    <main id="main-content" tabIndex={-1} className="prologue-screen">
      <article className="letter-sheet">
        <header className="letter-head">
          <span>Presidência do Conselho</span>
          <span>Secretaria-Geral</span>
        </header>
        <div className="letter-meta">
          <span>Lisboa</span>
          <span>janeiro de 1961</span>
        </div>
        <h1 className="letter-title">Ao Senhor Presidente do Conselho</h1>
        <div className="letter-body">
          <p>
            O ano começa com o País a mudar debaixo dos pés. Em Angola, a ordem é frágil; em Nova Iorque, a ONU
            prepara-se para dizer que o Ultramar não é Portugal; em Lisboa, os estudantes cantam, os generais murmuram e
            as famílias vêem partir os filhos para França à procura de trabalho.
          </p>
          <p>
            O Presidente da República confirma-o na chefia do Estado. O Governo é seu: cada despacho que assinar, cada
            homem que enviar para África, cada palavra que disser ao País será pesada — por amigos e por inimigos, em
            Lisboa e no Ultramar.
          </p>
          <p>
            Este caderno acompanha treze anos de governo e de guerra: de janeiro de 1961 até 1974. Até 1968, cada trimestre; depois, cada ano. As
            decisões são suas. As consequências também.
          </p>
        </div>
        <div className="letter-sign">
          <span>O Secretário-Geral</span>
          <i>— documento de trabalho · reservado —</i>
        </div>
        <div className="letter-actions">
          <button type="button" className="btn-primary btn-large" onClick={onOpen}>
            Abrir o gabinete
          </button>
        </div>
      </article>
    </main>
  );
}

interface BriefingProps {
  state: GameState;
  onOpenCouncil: () => void;
  onOpenTerm: (entryId: string) => void;
}

export function BriefingScreen({ state, onOpenCouncil, onOpenTerm }: BriefingProps) {
  const b = getBriefing(state, state.turn);
  const info = TURN_INFO[state.turn];
  const ang = state.theatres.angola;
  const gu = state.theatres.guine;
  const mo = state.theatres.mocambique;
  const risk = coupRisk(state);
  const letters = state.inbox.filter((i) => i.turn === state.turn);
  const priv = privateStats(state);
  const bonds = bondStats(state);
  const succFlag = state.flags.sucessor1968;
  const headName = typeof succFlag === 'string' && succFlag in SUCCESSORS ? SUCCESSORS[succFlag as SuccessorId].name : null;
  const climate =
    risk >= 60
      ? 'A oficialidade está à beira da ruptura: fala-se abertamente em derrubar o Governo.'
      : risk >= 50
        ? 'Há sinais claros de conspiração nos quartéis. Os comandos pedem explicações.'
        : risk >= 40
          ? 'A oficialidade observa com desconfiança. Há críticas nas messes.'
          : 'Os quartéis mantêm-se leais. Por agora.';

  return (
    <main id="main-content" tabIndex={-1} className="briefing-screen">
      <div className="briefing-heading">
        <p className="section-eyebrow">Abertura do trimestre · {info.chapter}</p>
        <h1 className="section-title">{info.period}</h1>
        <p className="section-sub">O que chega ao seu gabinete nesta manhã.</p>
        {headName && (
          <p className="briefing-head-of-gov" data-testid="head-of-government">
            Presidente do Conselho: <strong>{headName}</strong>
            {state.flags.sucessor1968 && state.flags.sucessor1968 !== 'caetano' ? ' · sucessor de Salazar desde 1968' : ' · sucessor de Salazar desde 1968'}
          </p>
        )}
      </div>

      <div className="briefing-grid">
        <div className="briefing-main">
        <section className="newspaper" aria-label="Primeira página do Diário da Nação">
          <div className="newspaper-top">
            <span>Ano XXXV · N.º 10.412</span>
            <span>Preço: 10 centavos</span>
          </div>
          <h2 className="newspaper-masthead">{b.masthead}</h2>
          <p className="newspaper-edition">{b.edition}</p>
          <div className="rule-double" />
          <h3 className="newspaper-lead">{b.lead}</h3>
          <p className="newspaper-sub">{b.sub}</p>
          <div className="rule-thin" />
          <div className="newspaper-cols">
            {b.items.map((it) => (
              <div className="newspaper-item" key={it.title}>
                <h4>{it.title}</h4>
                <p>{it.text}</p>
              </div>
            ))}
          </div>
          <p className="newspaper-foot">Certificada pela Censura · Não se responsabiliza o jornal por doutrinas subversivas</p>
        </section>
          <section className="panel agenda-card">
            <h3 className="panel-title">Agenda do Conselho</h3>
            <ol className="agenda-list">
              {b.agenda.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="briefing-side">
          <section className="memo-card" aria-label="Relatório reservado">
            <span className="stamp stamp-reservado" aria-hidden="true">
              Reservado
            </span>
            <p className="memo-role">{b.memoFrom} · {b.memoRole}</p>
            <h3 className="memo-subject">Assunto: {b.memoSubject}</h3>
            <div className="memo-body">
              {b.memoParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>


          <section className="panel situation-card">
            <h3 className="panel-title">Situação em Angola</h3>
            <div className="situation-grid">
              <div><span>Controlo</span><strong>{Math.round(ang.controlo)}%</strong></div>
              <div><span>Guerrilha</span><strong>{Math.round(ang.guerrilha)}</strong></div>
              <div><span>Apoio</span><strong>{Math.round(ang.apoio)}</strong></div>
              <div><span>Tropas</span><strong>{ang.tropas} mil</strong></div>
            </div>
            <p className="situation-caption">
              Controlo: presença do Estado (0–100%) · Guerrilha: força da insurgência · Apoio: colaboração das populações · Tropas: milhares de homens em Angola.
            </p>
            <p className={`situation-note ${risk >= 50 ? 'is-danger' : ''}`}>
              <strong>Clima nos quartéis:</strong> {climate}
            </p>
          </section>

          {state.turn >= 6 && (
            <section className="panel situation-card guine-card" aria-label="Situação na Guiné" data-testid="guine-card">
              <h3 className="panel-title">Situação na Guiné</h3>
              <div className="situation-grid">
                <div><span>Controlo</span><strong>{Math.round(gu.controlo)}%</strong></div>
                <div><span>Guerrilha</span><strong>{Math.round(gu.guerrilha)}</strong></div>
                <div><span>Apoio</span><strong>{Math.round(gu.apoio)}</strong></div>
                <div><span>Tropas</span><strong>{gu.tropas} mil</strong></div>
              </div>
              <p className="situation-caption">
                Segunda frente aberta em Tite (23 de janeiro de 1963). As bases do PAIGC em Conacri alimentam a infiltração pelas bolanhas e pelos rios.
              </p>
              <p className={`situation-note ${gu.controlo < 70 ? 'is-danger' : ''}`}>
                <strong>Bissau:</strong>{' '}
                {gu.controlo < 70
                  ? 'o controlo do território recua; as guarnições do sul pedem meios e as patrulhas fluviais fazem falta.'
                  : 'as guarnições do sul aguentam; as bolanhas e os rios continuam a ser a chave da província.'}
              </p>
            </section>
          )}

          {state.turn >= 11 && (
            <section className="panel situation-card mocambique-card" aria-label="Situação em Moçambique" data-testid="mocambique-card">
              <h3 className="panel-title">Situação em Moçambique</h3>
              <div className="situation-grid">
                <div><span>Controlo</span><strong>{Math.round(mo.controlo)}%</strong></div>
                <div><span>Guerrilha</span><strong>{Math.round(mo.guerrilha)}</strong></div>
                <div><span>Apoio</span><strong>{Math.round(mo.apoio)}</strong></div>
                <div><span>Tropas</span><strong>{mo.tropas} mil</strong></div>
              </div>
              <p className="situation-caption">
                Terceira frente aberta pela FRELIMO em Chai e Cóbue (25 de setembro de 1964). O planalto dos Macondes, em Cabo Delgado, é o principal teatro.
              </p>
              <p className={`situation-note ${mo.controlo < 74 ? 'is-danger' : ''}`}>
                <strong>Norte:</strong>{' '}
                {mo.controlo < 74
                  ? 'o controlo do planalto recua; a FRELIMO entra pelo Rovuma e pelo Niassa e a população afasta-se.'
                  : 'os principais postos aguentam; a população do planalto continua a ser a verdadeira aposta.'}
              </p>
            </section>
          )}

          <section className="panel private-card" aria-label="Vida privada: a casa de São Bento" data-testid="private-card">
            <div className="private-head">
              <Portrait id="emilia" size="sm" />
              <div>
                <h3 className="panel-title">A casa de São Bento</h3>
                <p className="private-sub">Vida privada · fora dos despachos</p>
              </div>
            </div>
            <dl className="private-stats">
              <div>
                <dt>Saúde</dt>
                <dd data-testid="private-saude">{priv.saudeLabel}</dd>
              </div>
              <div>
                <dt>Casa</dt>
                <dd data-testid="private-casa">{priv.casaLabel}</dd>
              </div>
            </dl>
            <p className="private-note">{priv.casaNote}</p>
            <p className="private-note">{priv.saudeNote}</p>
            <div className="bonds-block" data-testid="bonds" aria-label="Relações pessoais">
              <h4 className="bonds-title">Relações</h4>
              <ul className="bonds-list">
                {bonds.map((b) => (
                  <li key={b.id} className="bond-row" data-bond={b.id}>
                    <div className="bond-head">
                      <span className="bond-name">{b.name}</span>
                      <span className="bond-level">{b.level}</span>
                    </div>
                    <span className="bond-role">{b.role}</span>
                    <p className="bond-note">{b.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </aside>
      </div>

      {letters.length > 0 && (
        <section className="inbox-section" aria-label="Correspondência recebida">
          <p className="section-eyebrow">Chegou ao gabinete · resposta aos pedidos do trimestre anterior</p>
          <h2 className="inbox-heading">Cartas que chegaram</h2>
          <div className="inbox-grid">
            {letters.map((l) => (
              <article className="inbox-letter" key={l.requestId + l.title}>
                <div className="inbox-head">
                  <Portrait id={l.portrait} size="sm" />
                  <div>
                    <span className="request-from">{l.from}</span>
                    <span className="request-role">{l.role}</span>
                  </div>
                </div>
                <h3>{l.title}</h3>
                <div className="request-letter">
                  {l.paragraphs.map((p, i) => (
                    <p key={i}>
                      <RichText text={p} onTerm={onOpenTerm} />
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="briefing-cta">
        <button type="button" className="btn-primary btn-large" onClick={onOpenCouncil}>
          Abrir o Conselho de Ministros →
        </button>
      </div>
    </main>
  );
}

export function EpilogueScreen({
  state,
  onNewGame,
  onOpenArchive,
}: {
  state: GameState;
  onNewGame: () => void;
  onOpenArchive: () => void;
}) {
  const ending = getEnding((state.endingId ?? 'abril') as EndingId, state);
  const succId = (typeof state.flags.sucessor1968 === 'string' ? state.flags.sucessor1968 : computeSuccessor(state)) as SuccessorId;
  const successor = SUCCESSORS[succId] ?? SUCCESSORS.caetano;
  return (
    <main id="main-content" tabIndex={-1} className="epilogue-screen">
      <article className="epilogue-card">
        <p className="epilogue-kicker">{ending.kicker}</p>
        <h1 className="epilogue-title">{ending.title}</h1>
        <div className="start-rule">
          <span />
          <i>✦</i>
          <span />
        </div>
        <div className="epilogue-body">
          {ending.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p className="epilogue-private" data-testid="epilogue-private">{privateEpilogue(state)}</p>
        </div>

        <section className="successor-card" data-testid="successor-card" aria-label="A sucessão de 1968">
          <p className="section-eyebrow">{successor.kicker}</p>
          <div className="successor-head">
            <Portrait id={successor.portrait} size="lg" showName={false} />
            <div>
              <h2 className="successor-name" data-testid="successor-name">{successor.name}</h2>
              <p className="successor-title">{successor.title}</p>
            </div>
          </div>
          <div className="successor-body">
            {successor.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <h3 className="successor-seeds-title">O que espera o sucessor</h3>
          <ul className="successor-seeds">
            {successor.seeds.map((sd) => (
              <li key={sd}>{sd}</li>
            ))}
          </ul>
        </section>

        <section className="epilogue-seeds">
          <h2>O que fica para depois de 1974</h2>
          <ul>
            {ending.seeds.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>

        <section className="epilogue-state">
          <h2>Estado do País em 1974</h2>
          <div className="epilogue-grid">
            {METER_KEYS.map((k) => (
              <div key={k} className="epilogue-meter">
                <span>{METER_LABELS[k]}</span>
                <strong>{Math.round(state.meters[k])}</strong>
                <span className="mini-bar"><i style={{ width: `${state.meters[k]}%` }} /></span>
              </div>
            ))}
            <div className="epilogue-meter">
              <span>Reservas do Tesouro</span>
              <strong>{Math.round(state.reservas).toLocaleString('pt-PT')}</strong>
              <span className="mini-bar"><i style={{ width: `${Math.max(4, Math.min(100, (state.reservas / 4000) * 100))}%` }} /></span>
            </div>
          </div>
          <div className="epilogue-casualties">
            <div>
              <span>Militares portugueses mortos</span>
              <strong>{state.casualties.militares.toLocaleString('pt-PT')}</strong>
            </div>
            <div>
              <span>Civis mortos (estimativa)</span>
              <strong>{state.casualties.civis.toLocaleString('pt-PT')}</strong>
            </div>
            <div>
              <span>Guerrilheiros mortos (estimativa)</span>
              <strong>{state.casualties.guerrilha.toLocaleString('pt-PT')}</strong>
            </div>
          </div>
        </section>

        <section className="epilogue-history">
          <h2>As suas decisões</h2>
          <ol>
            {state.history.map((h, i) => (
              <li key={i}>
                <span>{h.title}</span>
                <em>{h.choiceLabel}</em>
              </li>
            ))}
          </ol>
        </section>

        <div className="epilogue-actions">
          <button type="button" className="btn-primary btn-large" onClick={onNewGame}>
            Novo Governo
          </button>
          <button type="button" className="btn-secondary btn-large" onClick={onOpenArchive}>
            Arquivo histórico
          </button>
        </div>
        <p className="epilogue-foot">
          Fim da era 1961–1974. Treze anos de governo, três frentes de guerra e uma revolução que mudou Portugal.
        </p>
      </article>
    </main>
  );
}

export type { TurnReport };
