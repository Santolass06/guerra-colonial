# RTP archive & RTP Play — licensing investigation

**Date:** 2026-12-16. **Owner:** Studio Director. **Status:** checked against RTP's published terms; not legal advice. **Question:** may the game embed RTP archive video/audio (e.g. 1961–74 newsreels, Salazar broadcasts, Emissora Nacional radio) or link/embed RTP Play?

## Sources consulted (accessed 2026-12-16)

1. RTP Arquivos — *Termos e condições gerais do serviço de licenciamento de conteúdos*: http://arquivos.rtp.pt/termos-condicoes-gerais
2. RTP Arquivos — *Dúvidas sobre o tipo de utilização*: https://arquivos.rtp.pt/duvidas-tipo-utilizacao
3. RTP Arquivos — *Tabela de preços*: https://arquivos.rtp.pt/tabela-de-precos
4. RTP Arquivos — *Serviços*: https://arquivos.rtp.pt/servicos
5. RTP — *Termos e Condições* (RGPD, 2024): https://media.rtp.pt/rgpd/termos-e-condicoes and PDF https://media.rtp.pt/rgpd/wp-content/uploads/sites/144/2024/05/termos-e-condicoes.pdf
6. RTP Play — *Ajuda*: https://media.rtp.pt/ajuda

## What the terms say

- **RTP Arquivos is a licensing service, not an open-licence repository.** Any use of archive materials requires a licence contract, a price table, and prior acceptance of the general and special licensing conditions (source 1).
- **Non-commercial licences (private, education, research, culture)** are explicitly limited to **closed-circuit/private viewing**: "É expressamente proibida a distribuição pública dos conteúdos licenciados para fins não comerciais sob qualquer forma, meio ou tecnologia, designadamente via internet" (sources 1–3). Content must be used in full and unedited. So the cheap €8–25 non-commercial licence cannot be used in a publicly distributed game.
- **Commercial licences** (Broadcasting, Internet/Webcasting, Publishing, Cinema, etc.) must be requested from `arquivo@rtp.pt`; the licence fee is added to archive service costs (research, viewing, copies). The published table lists per-minute/per-contract commercial rates (e.g. Internet/Webcasting is a separate commercial category; fees depend on territory, term and number of uses) (sources 1, 3).
- **RTP Play / RTP platforms:** all content is the exclusive property of RTP or third parties, protected by copyright and related rights; reproduction, distribution, publication, communication to the public or any other use — commercial or non-commercial — requires RTP's prior express consent. RTP only authorises personal, private use (viewing, printing, downloading where available) and quotes are permitted only under the legal citation right (source 5). The help pages confirm that availability is limited by transmission rights and that contents cannot be exported (source 6).
- **Per-item third-party rights:** archive recordings can include journalists' reports, music, performances, photographs and images of people; each item needs its own clearance even where the underlying event is historical (sources 1, 2, 5).
- **Public-domain or state-produced status alone is not enough** to embed copies obtained through RTP Arquivos or RTP Play, because the platforms' terms impose a contractual licence on access and reuse. Attribution/credit is necessary but not sufficient.

## Decision (current build)

1. **Do not embed RTP video, audio streams, downloads or frame captures** anywhere in the game, demo build, proof screenshots or promotional material until a **written commercial Internet/Webcasting licence** for each clip, covering worldwide internet distribution in a paid game, is signed with RTP (`arquivo@rtp.pt`).
2. **Do not hotlink or embed RTP Play players.** The game's radio/newspaper texture stays original and fictional (the «Diário da Nação» front pages, fictional «Jornal falado» briefing text, procedural Web Audio score). Any future outbound "ver mais" link to an RTP Arquivos catalogue page must open the catalogue page in a new tab and carry no RTP logo or player.
3. **Alternatives for the future:** (a) commission original recorded cues per `plan/sound-brief.md`; (b) per-item public-domain sources held outside RTP platforms (e.g. Arquivo Nacional da Torre do Tombo, Hemeroteca Digital, Wikimedia Commons) with documented provenance; (c) if the CEO wants RTP clips, request a written quote for the specific clips, territory (worldwide) and term (e.g. 5 years) from `arquivo@rtp.pt`, budget archive service fees + licence, and add a credit end-slate.

## Open item for CEO

Budget and appetite for a commercial RTP Internet/Webcasting licence for specific 1961–74 clips (per-item quote needed). Until that decision, no RTP material is used.
