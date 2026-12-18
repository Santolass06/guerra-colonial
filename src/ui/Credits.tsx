import { CREDITS, CREDITS_VERSION, PLACE_CREDITS, PORTRAIT_CREDITS, RTP_LINKS, type PhotoCreditRow } from '../content/credits';
import { useI18n } from '../i18n';
import { Modal } from './Modal';
import { localizedCreditText } from './creditText';

function splitRole(item: string): [string, string] {
  const i = item.indexOf(' — ');
  return i === -1 ? [item, ''] : [item.slice(0, i), item.slice(i)];
}

function CreditRow({ row }: { row: PhotoCreditRow }) {
  const { lang, t } = useI18n();
  const name = row.name[lang];
  const newTab = `(${t('credits.newTab')})`;
  return (
    <li className="credits-row" data-credit-id={row.id}>
      <strong>{name}</strong> — {localizedCreditText(row.credit[lang], lang)}
      {(row.sourceUrl || row.licenseUrl) && (
        <span className="credit-links">
          {row.sourceUrl && (
            <a
              href={row.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('credits.sourceAria')}: ${name} ${newTab}`}
            >
              {t('credits.source')} ↗
            </a>
          )}
          {row.licenseUrl && (
            <a
              href={row.licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('credits.licenceAria')}: ${name} ${newTab}`}
            >
              {t('credits.licence')} ↗
            </a>
          )}
        </span>
      )}
      {row.change && <span className="credit-change">{localizedCreditText(row.change[lang], lang)}</span>}
    </li>
  );
}

export function Credits({ onClose }: { onClose: () => void }) {
  const { lang, t } = useI18n();
  const copy = CREDITS[lang];
  const noticesHref = `${import.meta.env.BASE_URL}third-party-notices.txt`;
  const newTab = `(${t('credits.newTab')})`;

  return (
    <Modal labelledBy="credits-title" onClose={onClose} className="archive-modal credits-modal" testId="credits-modal">
      <div className="archive-head">
        <div>
          <p className="section-eyebrow">{copy.eyebrow}</p>
          <h2 className="archive-title" id="credits-title">
            {copy.title}
          </h2>
        </div>
        <button type="button" className="btn-ghost-dark" onClick={onClose} aria-label={t('credits.close')}>
          {lang === 'en' ? 'Close ✕' : 'Fechar ✕'}
        </button>
      </div>
      <div className="credits-body" data-testid="credits-body">
        <div className="credits-intro">
          <p className="credits-work-title">{copy.workTitle}</p>
          <p className="credits-working-note">{copy.workingTitle}</p>
          <p className="credits-tagline">{copy.tagline}</p>
          <p className="credits-publisher">
            <strong>{copy.publisherLabel}</strong> {copy.publisherValue}
          </p>
          <p>{copy.intro}</p>
        </div>

        <section aria-labelledby="credits-team">
          <h3 id="credits-team">{copy.teamHeading}</h3>
          <ul className="credits-list">
            {copy.team.map((item) => {
              const [role, desc] = splitRole(item);
              return (
                <li key={item}>
                  <strong>{role}</strong>
                  {desc}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="credits-photos">
          <h3 id="credits-photos">{copy.photosHeading}</h3>
          <p>{copy.photosIntro}</p>
          <ul className="credits-row-list" data-testid="credits-portrait-rows">
            {PORTRAIT_CREDITS.map((row) => (
              <CreditRow key={row.id} row={row} />
            ))}
          </ul>
        </section>

        <section aria-labelledby="credits-illustrations">
          <h3 id="credits-illustrations">{copy.illustrationsHeading}</h3>
          <p>
            {copy.illustrationsP1} <strong>{copy.illustrationsNoCredit}</strong> {copy.illustrationsP2}
          </p>
          <ul className="credits-list">
            <li>
              <strong>{copy.illustrationsFictionalLabel}</strong> {copy.illustrationsFictional}
            </li>
            <li>
              <strong>{copy.illustrationsHistoricalLabel}</strong> {copy.illustrationsHistorical}
            </li>
          </ul>
          <p>{copy.illustrationsArt}</p>
        </section>

        <section aria-labelledby="credits-maps" data-testid="credits-natural-earth">
          <h3 id="credits-maps">
            {lang === 'en' ? 'Operations and strategic map cartography' : 'Cartografia dos mapas de operações e do mapa estratégico'}
          </h3>
          {lang === 'en' ? (
            <>
              <p>
                The six maps of the Theatre of Operations are original staff-map style schematics drawn for the game. In
                five of them — Angola Norte, Guiné, Ilhas de Como, Cabo Delgado and Tete–Zambeze — coastlines, borders,
                main rivers and reservoirs derive from public-domain Natural Earth 1:10m data, simplified and projected by{' '}
                <code>scripts/build-theatre-maps.mjs</code>. The Conacri inset is a hand-drawn original schematic. The
                strategic map's four national outlines (Portugal, Angola, Guiné-Bissau, Moçambique) are projected unchanged
                from the same public-domain Natural Earth 1:10m country layer by{' '}
                <code>scripts/build-strategic-map-geo.mjs</code>. No maps were copied and none claims survey precision or
                a scale bar.
              </p>
              <ul className="credits-list">
                <li>
                  <strong>Natural Earth</strong> — public-domain cartographic data (1:10m coastline, countries, borders,
                  rivers and lakes), <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">naturalearthdata.com ↗</a>.
                  See THIRD-PARTY-NOTICES.md.
                </li>
              </ul>
            </>
          ) : (
            <>
              <p>
                Os seis mapas do Teatro de Operações são esquemas originais em estilo de carta de estado-maior, desenhados
                para o jogo. Em cinco deles — Angola Norte, Guiné, Ilhas de Como, Cabo Delgado e Tete–Zambeze — a linha de
                costa, as fronteiras, os rios principais e as albufeiras derivam de dados de domínio público do Natural
                Earth 1:10m, simplificados e projectados por <code>scripts/build-theatre-maps.mjs</code>. O mapa de Conacri
                é um esquema original desenhado à mão. Os quatro contornos nacionais do mapa estratégico (Portugal, Angola,
                Guiné-Bissau, Moçambique) são projectados sem deformação a partir da mesma camada de países do Natural Earth
                1:10m por <code>scripts/build-strategic-map-geo.mjs</code>. Não há mapas copiados nem escalas de precisão
                topográfica.
              </p>
              <ul className="credits-list">
                <li>
                  <strong>Natural Earth</strong> — dados cartográficos de domínio público (1:10m: linha de costa, países,
                  fronteiras, rios e lagos), <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">naturalearthdata.com ↗</a>.
                  Ver THIRD-PARTY-NOTICES.md.
                </li>
              </ul>
            </>
          )}
        </section>

        <section aria-labelledby="credits-places">
          <h3 id="credits-places">{copy.placesHeading}</h3>
          <p>{copy.placesIntro}</p>
          <ul className="credits-row-list" data-testid="credits-place-rows">
            {PLACE_CREDITS.map((row) => (
              <CreditRow key={row.id} row={row} />
            ))}
          </ul>
        </section>

        <section aria-labelledby="credits-fonts">
          <h3 id="credits-fonts">{copy.fontsHeading}</h3>
          <p>
            <strong>{copy.fontsLabel}</strong> {copy.fonts}
          </p>
          <p>
            <strong>{copy.librariesLabel}</strong> {copy.libraries}
          </p>
          <p>
            {copy.noticesText}{' '}
            <a
              className="credits-notices-link"
              href={noticesHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('credits.noticesLink')} ${newTab}`}
              data-testid="credits-notices-link"
            >
              {t('credits.noticesLink')} ↗
            </a>
          </p>
        </section>

        <section aria-labelledby="credits-rtp">
          <h3 id="credits-rtp">{copy.rtpHeading}</h3>
          <p>
            {copy.rtpIntroBefore} <strong>{copy.rtpNoMedia}</strong>
            {copy.rtpIntroAfter}
          </p>
          <ul className="credits-list credits-rtp-list">
            {RTP_LINKS.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${link.label[lang]} ${newTab}`}
                >
                  {link.label[lang]} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="credits-disclaimer">
          <h3 id="credits-disclaimer">{copy.disclaimerHeading}</h3>
          <p>{copy.disclaimer}</p>
        </section>

        <section aria-labelledby="credits-accessibility">
          <h3 id="credits-accessibility">{copy.accessibilityHeading}</h3>
          <ul className="credits-list">
            {copy.accessibility.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="credits-contact">
          <h3 id="credits-contact">{copy.contactHeading}</h3>
          <p>{copy.contactWebsite}</p>
          <p>{copy.contactEmail}</p>
          <p>{copy.contactFull}</p>
        </section>

        <p className="credits-version" data-testid="credits-version">
          {t('credits.version')}: {CREDITS_VERSION}
        </p>
      </div>
    </Modal>
  );
}
