# Portrait photographs — 2026-12-17

Research/Assets task: find freely licensed historical photographs (Public Domain, CC0, CC BY, CC BY-SA only) for the 22 real-person Archive portrait ids that still used monogram placeholders. Files were written to `public/portraits/<id>.jpg`; no source code, `portraits.ts`, tests, docs or existing portrait files were edited.

Method: Wikimedia Commons API (`action=query`, `generator=search`, `generator=categorymembers`, `prop=imageinfo&iiprop=url|extmetadata|size|mime`), file-page wikitext checked for the actual licence template on 2026-12-17, plus Wikidata P18 and pt/en Wikipedia page images as cross-checks. All photos were downloaded from Commons, cropped to a 6:7 portrait where feasible, converted to JPEG (quality 84–88) and stripped of metadata. Date accessed for every row: **2026-12-17**.

## In-game wiring decision (Lead, 2026-12-17)

All 15 downloaded files were verified; after visual review, **10 are wired as in-game photographs** (`moniz`, `nogueira`, `caetano`, `vassalo`, `deslandes`, `spinola`, `soares`, `otelo`, `calvao`, `kaulza`) with the credit lines above. Five were **replaced by original SVG illustrations** for quality/era/identity reasons and their unused JPEGs were removed from `public/portraits/` (they remain documented here as research):
- `liborio` — 1947 group-photo crop with colour cast; illustration is cleaner and era-appropriate.
- `tavares` — source only 188×255 (soft ×3.7 upscale); illustration is sharper.
- `schulz` — Commons identity/date caveat ("Schultz", dated before 1950); illustration avoids the ambiguity.
- `costagomes` — PD portrait is from the 1940s (young officer); illustration shows the general of 1974–76.
- `eanes` — 1983 White House tuxedo photo, AI-upscaled; illustration shows the 1975–76 officer.

The 7 ids with no free photo (`lopesalves`, `silvino`, `rebocho`, `almeida`, `vasco`, `goncalves`, `cavaleiro`) and all 14 fictional characters use original SVG illustrations (`public/portraits/illus_<id>.svg`, manifests `research/assets/2026-12-17-portrait-illustrations-*.md`).

## Downloaded portraits (15)

| id | Person | File | Commons file page | Author | Licence (short name + URL) | Credit line for in-game use (PT pre-1990) | Notes (era, crop) |
|---|---|---|---|---|---|---|---|
| `moniz` | Júlio Botelho Moniz | `public/portraits/moniz.jpg` | https://commons.wikimedia.org/wiki/File:Official_portrait_of_General_J%C3%BAlio_Carlos_Alves_Dias_Botelho_Moniz.jpg | Unknown author (official EMGFA portrait) | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: autor desconhecido · domínio público | Official portrait, 1955, uniform with cap and glasses. Source 1703×2207 → crop 1703×1987+0+60 → 700×817. |
| `nogueira` | Alberto Franco Nogueira | `public/portraits/nogueira.jpg` | https://commons.wikimedia.org/wiki/File:Opening_NATO_conferentie_te_Den_Haag_,_Coure_de_Murville_(links)_in_gesprek_met_,_Bestanddeelnr_916-4273.jpg | Harry Pot / Anefo (Nationaal Archief) | CC0 1.0 — https://creativecommons.org/publicdomain/zero/1.0/ | Fotografia: Harry Pot / Anefo · CC0 | 1964-05-12, NATO conference, The Hague (Nogueira between Couve de Murville and Luns). Cropped natively from the 2623×2625 original: 580×677+1035+820 → 700×817. |
| `caetano` | Marcelo Caetano | `public/portraits/caetano.jpg` | https://commons.wikimedia.org/wiki/File:Prof._Marcello_Caetano,_minister-president_van_Portugal,_Bestanddeelnr_921-7402_(cropped).jpg | Anefo / Nationaal Archief (photographer unknown) | CC0 1.0 — https://creativecommons.org/publicdomain/zero/1.0/ | Fotografia: Anefo / Nationaal Archief · CC0 | 1968-10-04, Anefo negative (Commons cropped version, 1372×1841). Crop 1372×1601+0+0 → 700×817. |
| `vassalo` | Manuel Vassalo e Silva | `public/portraits/vassalo.jpg` | https://commons.wikimedia.org/wiki/File:General_Manuel_Ant%C3%B3nio_Vassalo_e_Silva_-_O_S%C3%A9culo_(9Dez1960).png | Unknown author (*O Século*, 1960-12-09) | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: autor desconhecido · domínio público | 1960-12-09, *O Século* special supplement on Portuguese India (Hemeroteca Digital). Source 780×956 → crop 780×910+0+15 → 700×817. File is 234,590 bytes (under 250 KB, closest to cap). |
| `liborio` | General Monteiro Libório | `public/portraits/liborio.jpg` | https://commons.wikimedia.org/wiki/File:PSP_cumprimentando_o_Ministro_do_Interior_no_Ano_Novo_(31-12-1947).jpg | Unknown author (Direcção-Geral da Comunicação Social print, via Flickr) | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: autor desconhecido · domínio público | 1947-12-31, New Year greetings at the Ministry of the Interior. Cropped portrait of the centre officer, identified by the Commons description as major António Miguel Monteiro Libório (third named figure, left to right, after Cancela de Abreu and Raul Silvão Loureiro). From 4405×2905: crop 800×933+1790+620 → 700×816. Era is 1947, not the 1960s. |
| `tavares` | Álvaro da Silva Tavares | `public/portraits/tavares.jpg` | https://commons.wikimedia.org/wiki/File:%C3%81lvaro_Rodrigues_da_Silva_Tavares_(1915-2011).jpg | Unknown author (República Portuguesa, defesa.gov.pt / RPHM) | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: autor desconhecido · domínio público | c. 1960. Source is only 188×255 px; upscaled ×3.7 (Lanczos + mild unsharp) to 700×949, kept at original aspect ratio because a 6:7 crop would clip the head. Low-resolution/soft image — see caveats. |
| `deslandes` | Venâncio Deslandes | `public/portraits/deslandes.jpg` | https://commons.wikimedia.org/wiki/File:Official_portrait_of_General_Ven%C3%A2ncio_Augusto_Deslandes.jpg | Unknown author (official EMGFA portrait) | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: autor desconhecido · domínio público | Official portrait, 1968, uniform with cap. Source 1665×2225 → crop 1665×1943+0+20 → 700×817. |
| `schulz` | Arnaldo Schulz | `public/portraits/schulz.jpg` | https://commons.wikimedia.org/wiki/File:Arnaldo_Schultz.jpg | Manuel Alves de San Payo | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: Manuel Alves de San Payo · domínio público | Commons spells the surname "Schultz" and MatrizPix dates the portrait "before 1950"; used as Schulz's portrait on pt/en Wikipedia and Wikidata (Q16493929). White dress uniform with cap and medals. Source 390×544 → crop 390×455+0+5 → 700×817 (upscaled ×1.79 + mild unsharp). See caveats on identity/date. |
| `spinola` | António de Spínola | `public/portraits/spinola.jpg` | https://commons.wikimedia.org/wiki/File:General_Ant%C3%B3nio_de_Sp%C3%ADnola,_Governador-Geral_de_Guin%C3%A9-Bissau,_cumprimentos_de_Ano_Novo_1969.png | Unknown author (RTP Arquivos) | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: autor desconhecido · domínio público | 1969-01-04, Bissau, New Year reception as Governor-General of Guinea; Spínola with monocle at the microphone. Source 960×732 → crop 520×607+170+20 → 700×817. Preferred over the smaller 1974 Anefo file (CC BY-SA 3.0 nl, 375×500). |
| `costagomes` | Francisco da Costa Gomes | `public/portraits/costagomes.jpg` | https://commons.wikimedia.org/wiki/File:Francisco_da_Costa_Gomes.jpg | Unknown author (Museu da Presidência da República) | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: autor desconhecido · domínio público | 1940s, young officer in uniform (not 1960s–70s). Source 861×1288 → crop 861×1005+0+80 → 700×817. The 1975 Rome photo is excluded (Commons `{{Presidenza della Repubblica}}`/Attribution, not in the allowed licence set). |
| `soares` | Mário Soares | `public/portraits/soares.jpg` | https://commons.wikimedia.org/wiki/File:M%C3%A1rio_Soares_-_Claude_Truong-Ngoc_1978_(cropped).jpg | Claude Truong-Ngoc | CC BY-SA 3.0 — https://creativecommons.org/licenses/by-sa/3.0/ | Fotografia: Claude Truong-Ngoc · CC BY-SA 3.0 | 1978, black-and-white close portrait (Prime Minister). Source 676×1084 → crop 676×789+0+30 → 700×817. Attribution and share-alike required. |
| `otelo` | Otelo Saraiva de Carvalho | `public/portraits/otelo.jpg` | https://commons.wikimedia.org/wiki/File:Otelo_Saraiva_de_Carvalho_1976_b.tif | Manuelvbotelho (Commons user, own work) | CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0/ | Fotografia: Manuelvbotelho · CC BY-SA 4.0 | 1976, smiling portrait, TIFF converted to JPEG. Source 665×950 → crop 665×776+0+20 → 700×817. The PD file `Otelo.jpg` is a photograph of a painted wall mural, not a portrait of him, so it was not used. |
| `eanes` | António Ramalho Eanes | `public/portraits/eanes.jpg` | https://commons.wikimedia.org/wiki/File:President_Eanes_restored.jpg | White House Photographic Collection (Reagan White House Photographs); restored by Commons user Sashi Suseshi | Public domain — PD-USGov — https://commons.wikimedia.org/wiki/Template:PD-USGov | Fotografia: White House Photographic Collection · domínio público | 1983-09-15, White House state visit (NARA 75852989); within Eanes's presidency (1976–86) but outside the 1960s–70s preference. Commons "restored" file is rotated, colour-equilibrated and AI-upscaled from `Ramalho Eanes, North Portico, 1983.jpg`; source 2544×3295 → crop 2544×2968+0+60 → 700×817. See caveats. |
| `calvao` | Alpoim Calvão | `public/portraits/calvao.jpg` | https://commons.wikimedia.org/wiki/File:Primeiro_tenente_Alpoim_Calv%C3%A3o.jpg | Unknown author (*Revista da Armada* / Arquivo Histórico da Marinha) | Public domain — PD-Portugal-photo — https://commons.wikimedia.org/wiki/Template:PD-Portugal-photo | Fotografia: autor desconhecido · domínio público | Before 1965, first lieutenant with binoculars. Source 648×935 → crop 648×756+0+10 → 700×817. |
| `kaulza` | Kaúlza de Arriaga | `public/portraits/kaulza.jpg` | https://commons.wikimedia.org/wiki/File:Ka%C3%BAlza_de_Arriaga.jpg | Unknown author (self-scanned) | Public domain — PD-Portugal-URAA — https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA | Fotografia: autor desconhecido · domínio público | 1961, suit-and-tie bust portrait. Source 2223×3354 → crop 2223×2594+0+150 → 700×817. |

## No free photo found (7)

| id | Person | File | Reason |
|---|---|---|---|
| `lopesalves` | Vasco Lopes Alves | none | No Commons file; Wikidata P18 empty. The only image located is a non-free local pt.wikipedia file (`Ficheiro:Vasco Lopes Alves.jpg`, 130×153, licence "Conteúdo restrito", credited to a parlamento.pt PDF), which cannot be reused. |
| `silvino` | Silvino Silvério Marques | none | No Commons file; pt.wikipedia and en.wikipedia articles have no image; Wikidata P18 empty. |
| `rebocho` | Camilo Rebocho Vaz | none | No Commons file; pt.wikipedia article (`Camilo Augusto de Miranda Rebocho Vaz`) has no image; Wikidata P18 empty. |
| `almeida` | José Augusto da Costa Almeida | none | No Commons file; pt.wikipedia article has no image; Wikidata P18 empty. |
| `vasco` | Vasco António Martins Rodrigues | none | No Commons file, no pt/en Wikipedia article with an image, no Wikidata P18; name searches return only unrelated results. |
| `goncalves` | Vasco Gonçalves | none | Only Commons portraits are `Vasco Goncalves 1982 Henrique Matos 01 (cropped).jpg` (GFDL 1.2 — outside the allowed PD/CC0/CC BY/CC BY-SA set) and `VascoGonçalvesSpeaking (cropped).jpg` (`{{Attribution}}` with source EPHEMERA and unknown author, no explicit PD/CC licence — unclear). Both skipped rather than accept a non-allowed or unclear licence. |
| `cavaleiro` | Fernando Cavaleiro | none | No Commons file; en.wikipedia article has no image; no matching Wikidata item with P18 (only namesakes). |

## Verification

All 15 downloaded files were opened and fully decoded with ImageMagick (`magick identify -regard-warnings` and `magick <file> null:`); `file` reports JPEG image data for each. The 8 existing photos (`salazar`, `tomas`, `moreira`, `galvao`, `delgado`, `cabral`, `neto`, `roberto`) were not modified.

| id | Format / dimensions | Bytes | SHA-256 |
|---|---|---|---|
| `moniz` | JPEG 700×817 sRGB | 131,299 | `289350e4234170c0e5c89dc389dd90ef08086a3fbec93b0fa6ac0bcf91a2ced6` |
| `nogueira` | JPEG 700×817 Gray | 89,873 | `21c6a5688d0b30a495f1255e3be1be0d42da5a951618fb9976395625fa0539d1` |
| `caetano` | JPEG 700×817 Gray | 91,273 | `b1d20b6ff2c57c040774da4b495ab91517300bbe472a93443efaf62e61c1bbda` |
| `vassalo` | JPEG 700×817 sRGB | 234,590 | `ad7f456e7a863a187c823e305b35e268d649ba4e442aa04a5c172c6fe76346d3` |
| `liborio` | JPEG 700×816 sRGB | 69,215 | `c30e793757a4d03bc22db5e3f3e3ac1d3f7427e9fa87cc0e26a2c08ffd25a7b1` |
| `tavares` | JPEG 700×949 Gray | 52,925 | `a59aa9daa6bed17de230269c87437264e335cd47126d9022224df836ffe17b9b` |
| `deslandes` | JPEG 700×817 sRGB | 92,368 | `55acd558c141239757dfa50865001ada7fe71b6dfaacae37007ce48cee0fa27c` |
| `schulz` | JPEG 700×817 sRGB | 68,345 | `b795ee4b30375588bc0a50b8f94b2be0b8d97de019fa2b25acd92cd85f46c36e` |
| `spinola` | JPEG 700×817 sRGB | 66,736 | `828c1f169ac24127f16966ca4f63d2efe12254e42b05f4a203969beb9694e34f` |
| `costagomes` | JPEG 700×817 sRGB | 113,661 | `1f03bac47800b4697eb7ae0496c1c4b109502bbc65cba5b0dcb8ff871b7c3df8` |
| `soares` | JPEG 700×817 Gray | 77,623 | `c66957650d7fdf4ec2d6de4a3418bf4390dd65278bbb10476d0a76fb167c80fc` |
| `otelo` | JPEG 700×817 Gray | 72,094 | `ff925ca9a4555a0b63647654031e83541e0821630803d75e42779086e0686f84` |
| `eanes` | JPEG 700×817 sRGB | 43,703 | `6e32d407b48ea5678dca6df27b9a21b65b7fa0691e5e7d5404ce96d10159e3ad` |
| `calvao` | JPEG 700×817 sRGB | 58,047 | `89a9ebe5b5a5277c742452f71c347216624de778513f2429bed5beadb5c5bc0b` |
| `kaulza` | JPEG 700×817 Gray | 73,402 | `f5d748ed43764dccf6cd684bca96419f8f7a74735b8fbeb263f9a8bae5d8c233` |

(Sizes: 15/15 files under 250 KB; 14/15 at 700×817/816, `tavares` at 700×949 and `liborio` at 700×816 because of source/crop rounding.)

## Licence uncertainty and caveats

- **No non-free/unclear licences were used.** Every included file has an explicit Public Domain, CC0, CC BY-SA 3.0 or CC BY-SA 4.0 tag on Commons, verified in the file-page wikitext on 2026-12-17. Local pt.wikipedia files checked (Vasco Lopes Alves, Monteiro Libório, Franco Nogueira, Costa Gomes, Spínola, Soares, Junta de Salvação Nacional) are all marked "Conteúdo restrito" (non-free) and were rejected.
- **`schulz`** — identity/date caveat: the Commons file uses "Schultz" and MatrizPix dates it "before 1950", which is awkward because Arnaldo Schulz (1910–1993) was only promoted brigadier c. 1963. The file is the portrait used for Schulz on pt/en Wikipedia and Wikidata (P18) and the licence tag (PD-Portugal-URAA) is clear, but if the CEO wants zero identity ambiguity this one should be dropped or swapped for a confirmed 1965 Guinea photo (e.g. `File:LG&CD - Guine Shultz.jpg`, 1965, PD-Portugal-URAA, but only 520×590 and a low-res group scene).
- **`tavares`** — low-resolution source (188×255 px only); the 700×949 file is a ×3.7 upscale and visibly softer than the rest.
- **`liborio`** — derived crop from a 1947 group photograph (not 1960s); identity rests on the Commons description naming the three men left to right, with Libório as the centre officer. High-resolution source, but era is earlier than preferred.
- **`costagomes`** — usable PD portrait is from the 1940s; the better 1975 Rome photograph carries only an Italian Presidency attribution permission (`{{Presidenza della Repubblica}}`), not one of the allowed licences, so it was not used.
- **`eanes`** — 1983 photograph (era is his presidency, 1976–86) and the Commons file is a restored/AI-upscaled derivative of a PD-USGov White House photo (restoration by Sashi Suseshi). Licence is PD-USGov; alternative unenhanced DoD crop exists (`File:Ramalho Eanes (1983-09-14) (cropped).png`, PD-USGov, 504×774) if an unenhanced image is preferred.
- **`soares`** (CC BY-SA 3.0) and **`otelo`** (CC BY-SA 4.0) — share-alike applies to adaptations of the photograph itself; attribution credit lines are given above. `otelo` was photographed in 1976 and uploaded as own work by Commons user Manuelvbotelho (no separate real-name credit available).
- **`goncalves`** — the only two Commons portraits are GFDL 1.2 and an EPHEMERA `{{Attribution}}` file of unclear provenance; both were skipped, so this id keeps its monogram unless a clearly licensed photo is found.
- **`lopesalves`, `silvino`, `rebocho`, `almeida`, `vasco`, `cavaleiro`** — no Commons/Wikidata image exists; keep monograms.

## Final list

- **Succeeded (15):** `moniz`, `nogueira`, `caetano`, `vassalo`, `liborio`, `tavares`, `deslandes`, `schulz`, `spinola`, `costagomes`, `soares`, `otelo`, `eanes`, `calvao`, `kaulza`.
- **Failed / no free photo found (7):** `lopesalves`, `silvino`, `rebocho`, `almeida`, `vasco`, `goncalves`, `cavaleiro`.
