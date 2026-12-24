# Third-party notices / Avisos de terceiros — Quinto Império — História de Semi-Ficção Portuguesa

**Date:** 2026-12-24 · **Repo snapshot:** `core-closure-prototype`, cycle 9 (third-party assets are limited to those registered below). **Owner:** Legal, Publishing & Licensing cell. **Scope:** web and Tauri desktop builds of the game.

> **Status / licence notice (revision 6; mixed per-item product commits).** This file is **informational** and collects third-party attributions and licence texts required for distribution. It is **not a licence for the game's own original content** (code, narrative, original SVG illustrations, UI, procedural audio, maps). No root `LICENSE`/EULA exists yet; absent one, the project's original content is all rights reserved and the licence/ownership decision is pending with the CEO and counsel. Recorded source/licence tags are **not rights clearance**: `research/sources/visual-rights-register.json` separately records `provenanceStatus`, `rightsStatus`, `rightsEvidence` and `obligations` for every asset. No current asset is marked `rights-cleared`; `licence-recorded` means evidence is recorded, not that rights are cleared. Any future clearance requires a verified clearanceReference plus a clearanceReview with reviewer/date/evidenceFile and closed obligations; the repo-local JSON evidence record must match assetId/reference/reviewer/date and record clearanceVerified=true and obligationsClosed=true. Nothing here limits or supersedes the terms of any third-party licence. Revision 6 closes only OI-11, which is resolved for process/gate scope only at cycle-9 product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`; OI-08/OI-15/OI-17/OI-18/OI-19 remain resolved for process/gate scope only at legacy product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; 16 items remain open and 7 are resolved, with no external rights clearance or G6/CC-1 sign-off. This is not legal advice. [counsel/CEO to confirm before release.]

## 1. npm runtime dependencies bundled into the web app

Production dependency tree from `package-lock.json` (7 packages; verified in `node_modules` on 2026-12-17). All are bundled locally by Vite; there are no CDN or Google Fonts requests.

| Package | Version | Licence | Shipped in build |
|---|---|---|---|
| `react` | 19.3.1 | MIT | Yes (runtime JS) |
| `react-dom` | 19.3.1 | MIT | Yes (runtime JS) |
| `scheduler` | 0.28.0 | MIT | Yes (runtime JS, transitive dependency of `react-dom`) |
| `@fontsource/barlow-condensed` | 5.3.1 | OFL-1.1 (font) | Yes (latin 500/600 woff+woff2; see §2) |
| `@fontsource/eb-garamond` | 5.3.1 | OFL-1.1 (font) | Yes (latin 400/400i/600/700 woff+woff2; see §2) |
| `@fontsource/playfair-display` | 5.3.1 | OFL-1.1 (font) | Yes (latin 700/900 woff+woff2; see §2) |
| `@fontsource/special-elite` | 5.3.1 | Apache-2.0 (font) | Yes (latin 400 woff+woff2; see §2) |

**Dev-only dependencies (not distributed in the game build; build/test/QA tools):** `vite` 7.3.8 (MIT), `vitest` 3.2.7 (MIT), `typescript` 5.9.3 (Apache-2.0), `eslint` 10.17.0 (MIT), `@eslint/js` 10.0.1 (MIT), `typescript-eslint` 8.76.0 (MIT), `eslint-plugin-react-hooks` 7.1.1 (MIT), `globals` 17.15.0 (MIT), `playwright` 1.66.0 (Apache-2.0), `@vitejs/plugin-react` 5.2.0 (MIT), `@types/node` 24.19.5 (MIT), `@types/react` 19.3.4 (MIT), `@types/react-dom` 19.3.0 (MIT). They are not part of the shipped runtime; their own licence terms apply if their output is redistributed.

### MIT License (React, React DOM, Scheduler)

```text
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 2. Fonts bundled in the game

All fonts are self-hosted from `@fontsource` packages and bundled locally; no remote font service is contacted.

| Family | Use | Copyright / attribution | Licence | Reserved Font Name |
|---|---|---|---|---|
| Barlow Condensed | UI sans (`--sans`); weights 500, 600 | Copyright 2017 The Barlow Project Authors (https://github.com/jpt/barlow) | SIL Open Font License 1.1 | No |
| EB Garamond | serif body (`--serif`); weights 400, 400i, 600, 700 | Copyright 2017 The EB Garamond Project Authors (https://github.com/octaviopardo/EBGaramond12) | SIL Open Font License 1.1 | No |
| Playfair Display | display headings (`--display`); weights 700, 900 | Copyright 2017 The Playfair Display Project Authors (https://github.com/clauseggers/Playfair-Display), with Reserved Font Name "Playfair Display". | SIL Open Font License 1.1 | Yes — "Playfair Display" (not used on modified versions) |
| Special Elite | typewriter/documents (`--type`); weight 400 | Copyright (c) 2010 by Brian J. Bonislawsky DBA Astigmatic (AOETI). All rights reserved. Available under the Apache 2.0 licence. http://www.apache.org/licenses/LICENSE-2.0.html | Apache License 2.0 | Not applicable |

Fonts are shipped unmodified as distributed by `@fontsource` (format conversion/subsetting by `@fontsource` only); the Reserved Font Name "Playfair Display" is not applied to any modified font by this project.

### SIL Open Font License 1.1 (Barlow Condensed, EB Garamond, Playfair Display)

Copyright notices:
- Barlow Condensed: `Copyright 2017 The Barlow Project Authors (https://github.com/jpt/barlow)`
- EB Garamond: `Copyright 2017 The EB Garamond Project Authors (https://github.com/octaviopardo/EBGaramond12)`
- Playfair Display: `Copyright 2017 The Playfair Display Project Authors (https://github.com/clauseggers/Playfair-Display), with Reserved Font Name "Playfair Display".`

```text
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

### Apache License 2.0 (Special Elite)

Attribution notice: `Copyright (c) 2010 by Brian J. Bonislawsky DBA Astigmatic (AOETI). All rights reserved. Available under the Apache 2.0 licence. http://www.apache.org/licenses/LICENSE-2.0.html`

```text
Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright (c) 2010 by Brian J. Bonislawsky DBA Astigmatic (AOETI). All rights reserved. Available under the Apache 2.0 licence. http://www.apache.org/licenses/LICENSE-2.0.html

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
```

## 3. Historical portrait photographs (17 distributed)

All photographs are downloaded from Wikimedia Commons; repo records dated 2026-12-17 record the Commons licence-tag checks (see `research/sources/portraits-manifest.json` for the original 8 and `research/assets/2026-12-17-portrait-photos.md` for the new 10). External pages were not re-fetched for revision 4. Required credit format: `Fotografia: {author} · {licence}` (EN: `Photograph: …`). Local files are JPEG derivatives for on-screen display; change indications required by CC BY / CC BY-SA are given in the last column. Format re-check 2026-12-23: file(1) reports all 17 current JPEG files as baseline JPEG with a 700×817 (6:7) frame, and tests/portraits.test.ts enforces JPEG magic bytes and exact 700×817 dimensions for every photo-backed definition (focused run 15/15 passed). **Inventory clarification:** the heading’s “17 distributed” is the 17 current JPEG credit/files: 16 are render-referenced and neto is distributed-unwired (OI-09); it is not a count of rights-cleared assets. Source/licence tags and format checks are provenance evidence only. Rights status, evidence and attribution/share-alike/change/permission obligations are separate in the revision-4 register; OI-01…OI-07 and register-wide OI-21/OI-22 remain open, and no external clearance is inferred.

| id | Person | Credit line (PT) | Author (as credited) | Licence | Source URL (Commons file page) | Licence URL | Changes / notes |
|---|---|---|---|---|---|---|---|
| `salazar` | António de Oliveira Salazar | Fotografia: Manuel Alves de San Payo · domínio público | Manuel Alves de San Payo | Public domain | <https://commons.wikimedia.org/wiki/File:Official_portrait_of_Salazar_from_General_Directorate_of_Security_HQ_(no_watermark).jpg> | [to verify] (PD template not recorded in manifest) | PD rationale/template to archive (register OI-01) |
| `tomas` | Américo Tomás | Fotografia: Manuel Alves de San Payo · domínio público | Manuel Alves de San Payo | Public domain | <https://commons.wikimedia.org/wiki/File:Fotografia_oficial_do_Presidente_da_Rep%C3%BAblica_Am%C3%A9rico_Tom%C3%A1s.jpg> | [to verify] (PD template not recorded in manifest) | PD rationale/template to archive (register OI-02) |
| `moreira` | Adriano Moreira | Fotografia: Instituto de Estudos Avançados em Catolicismo e Globalização · CC BY 2.0 | Instituto de Estudos Avançados em Catolicismo e Globalização | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Adriano_Moreira_(Instituto_de_Estudos_Avan%C3%A7ados_em_Catolicismo_e_Globaliza%C3%A7%C3%A3o).jpg> | <https://creativecommons.org/licenses/by/2.0/> | Redimensionada / resized; credit + licence link + change indication required |
| `galvao` | Henrique Galvão | Fotografia: Vida Gallega, 1934 · domínio público | Vida Gallega, 10-8-1934, p. 17 | Public domain | <https://commons.wikimedia.org/wiki/File:Henrique_Galv%C3%A3o_1934.jpg> | [to verify] (PD template not recorded in manifest) | PD rationale/template to archive (register OI-03) |
| `delgado` | Humberto Delgado | Fotografia: autor desconhecido · domínio público | Desconhecido | Public domain | <https://commons.wikimedia.org/wiki/File:General_Humberto_Delgado.jpg> | [to verify] (PD template/rationale to verify on Commons) | PD rationale to verify on Commons (register OI-04); manifest author string cleaned to the product-credit wording «unknown author»; rights status remains open |
| `cabral` | Amílcar Cabral | Fotografia: autor anónimo · domínio público | Anónimo | Public domain | <https://commons.wikimedia.org/wiki/File:Cabral_2.png> | [to verify] (PD template/rationale to verify on Commons) | Format resolved: baseline JPEG 700×817 (file(1) re-check 2026-12-23; tests/portraits.test.ts dimension guard); PD rationale to verify on Commons (register OI-05); manifest author string cleaned to «anonymous author» |
| `neto` | Agostinho Neto | Fotografia: Rob Mieremet / Anefo · CC0 | Rob Mieremet / Anefo | CC0 1.0 | <https://commons.wikimedia.org/wiki/File:President_MPLA,_heer_Neto_door_Den_Uyl_ontvangen_premier_Den_Uyl_en_A_Neto_(r),_Bestanddeelnr_927-8518_(cropped).jpg> | <https://creativecommons.org/publicdomain/zero/1.0/> | CC0; definition + credits row ship but the definition is not render-referenced (register OI-09) |
| `roberto` | Holden Roberto | Fotografia: Rob Mieremet / Anefo · CC BY-SA 3.0 nl | Rob Mieremet / Anefo (`Mieremet, Rob / Anefo`) | CC BY-SA 3.0 NL | <https://commons.wikimedia.org/wiki/File:Holden_Roberto_(cropped).jpg> | <https://creativecommons.org/licenses/by-sa/3.0/nl/> | Redimensionada / resized; credit + licence link + change indication; adaptation under same licence |
| `moniz` | Júlio Botelho Moniz | Fotografia: autor desconhecido · domínio público | Desconhecido (official EMGFA portrait, 1955) | Public domain — PD-Portugal-URAA | <https://commons.wikimedia.org/wiki/File:Official_portrait_of_General_J%C3%BAlio_Carlos_Alves_Dias_Botelho_Moniz.jpg> | <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA> | Recortada e redimensionada / cropped and resized (700×817) |
| `nogueira` | Alberto Franco Nogueira | Fotografia: Harry Pot / Anefo · CC0 | Harry Pot / Anefo (Nationaal Archief) | CC0 1.0 | <https://commons.wikimedia.org/wiki/File:Opening_NATO_conferentie_te_Den_Haag_,_Coure_de_Murville_(links)_in_gesprek_met_,_Bestanddeelnr_916-4273.jpg> | <https://creativecommons.org/publicdomain/zero/1.0/> | Recortada e redimensionada / cropped and resized (700×817) |
| `caetano` | Marcelo Caetano | Fotografia: Anefo / Nationaal Archief · CC0 | Anefo / Nationaal Archief (photographer unknown) | CC0 1.0 | <https://commons.wikimedia.org/wiki/File:Prof._Marcello_Caetano,_minister-president_van_Portugal,_Bestanddeelnr_921-7402_(cropped).jpg> | <https://creativecommons.org/publicdomain/zero/1.0/> | Recortada e redimensionada / cropped and resized (700×817) |
| `vassalo` | Manuel Vassalo e Silva | Fotografia: autor desconhecido · domínio público | Desconhecido (*O Século*, 1960-12-09) | Public domain — PD-Portugal-URAA | <https://commons.wikimedia.org/wiki/File:General_Manuel_Ant%C3%B3nio_Vassalo_e_Silva_-_O_S%C3%A9culo_(9Dez1960).png> | <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA> | Recortada e redimensionada / cropped and resized (700×817) |
| `deslandes` | Venâncio Deslandes | Fotografia: autor desconhecido · domínio público | Desconhecido (official EMGFA portrait, 1968) | Public domain — PD-Portugal-URAA | <https://commons.wikimedia.org/wiki/File:Official_portrait_of_General_Ven%C3%A2ncio_Augusto_Deslandes.jpg> | <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA> | Recortada e redimensionada / cropped and resized (700×817) |
| `soares` | Mário Soares | Fotografia: Claude Truong-Ngoc · CC BY-SA 3.0 | Claude Truong-Ngoc | CC BY-SA 3.0 | <https://commons.wikimedia.org/wiki/File:M%C3%A1rio_Soares_-_Claude_Truong-Ngoc_1978_(cropped).jpg> | <https://creativecommons.org/licenses/by-sa/3.0/> | Recortada e redimensionada / cropped and resized (700×817); credit + licence link + change indication; adaptation under same licence |
| `otelo` | Otelo Saraiva de Carvalho | Fotografia: Manuelvbotelho · CC BY-SA 4.0 | Manuelvbotelho (Commons user, own work) | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Otelo_Saraiva_de_Carvalho_1976_b.tif> | <https://creativecommons.org/licenses/by-sa/4.0/> | Convertida de TIFF para JPEG, recortada e redimensionada / TIFF→JPEG, cropped and resized (700×817); credit + licence link + change indication; adaptation under same licence |
| `calvao` | Alpoim Calvão | Fotografia: autor desconhecido · domínio público | Desconhecido (*Revista da Armada* / Arquivo Histórico da Marinha) | Public domain — PD-Portugal-photo | <https://commons.wikimedia.org/wiki/File:Primeiro_tenente_Alpoim_Calv%C3%A3o.jpg> | <https://commons.wikimedia.org/wiki/Template:PD-Portugal-photo> | Recortada e redimensionada / cropped and resized (700×817) |
| `kaulza` | Kaúlza de Arriaga | Fotografia: autor desconhecido · domínio público | Desconhecido (self-scanned) | Public domain — PD-Portugal-URAA | <https://commons.wikimedia.org/wiki/File:Ka%C3%BAlza_de_Arriaga.jpg> | <https://commons.wikimedia.org/wiki/Template:PD-Portugal-URAA> | Recortada e redimensionada / cropped and resized (700×817) |

**Share-alike (CC BY-SA) statement.** The adapted photographs `roberto.jpg` (CC BY-SA 3.0 NL), `soares.jpg` (CC BY-SA 3.0), `otelo.jpg` (CC BY-SA 4.0) and place photo `goa.jpg` (CC BY-SA 4.0) were cropped and/or resized for this game; those adapted image files are made available under the same CC BY-SA licence as the originals. Attribution, licence links and change indications are provided above and in the in-game Credits screen. [counsel to confirm scope of share-alike and publication method before release.]

**Not distributed (research only).** Six additional Commons JPEGs are **not distributed**: `liborio`, `tavares`, `schulz`, `costagomes`, `eanes` (downloaded 2026-12-17; removed from `public/portraits/` after visual review) and `spinola` (removed 2026-12-23 under decision D25 — the Commons file page names RTP Arquivos as source and its RTP-origin/PD-Portugal-URAA provenance was never cleared under D16; replaced by the original illustration `illus_spinola.svg`). Those ids use original SVG illustrations (see §5). Seven ids with no free photo (`lopesalves`, `silvino`, `rebocho`, `almeida`, `vasco`, `goncalves`, `cavaleiro`) and all fictional characters also use original SVG illustrations.

**Open source, rights and process items (CEO/counsel/Lead).** These categories are distinct and are not added to asset totals. `delgado` and `cabral` PD rationales remain open rights items (register OI-04/OI-05); the `cabral.jpg` format item is resolved (file(1) re-check 2026-12-23: baseline JPEG 700×817; tests/portraits.test.ts enforces JPEG magic + exact dimensions), which is not PD or rights clearance. Photographs of real people do not imply endorsement by the depicted persons or their estates (register-wide rights OI-21). **Spínola (D25):** the RTP-described JPEG no longer ships in the working tree and the portrait is the original illustration `illus_spinola.svg` (§5) with **no photographer credit**, no sourceUrl, licenceUrl or changeNote — resolved by removal, not clearance; integration and the green full gate are recorded in product commit `8fad925b8e69eec1c53e4073f623544910e3a308`; register revision 6 keeps OI-08/OI-15/OI-17/OI-18/OI-19 resolved for process/gate scope only at that legacy commit and resolves only OI-11 for process/gate scope at cycle-9 product commit `eb271f445a4f02f11ea9064b02555cc4332894a7`. OI-10, OI-13/OI-21/OI-22 and all external rights/source items remain open.

## 4. Place and archival document photographs (6 distributed)

Source: `src/content/era1961/places.ts` and `research/sources/places-manifest.json`.

| id | Place | Credit line (PT) | Author | Licence | Source URL (Commons file page) | Licence URL | Changes |
|---|---|---|---|---|---|---|---|
| `lisboa` | Lisboa — Praça do Comércio e Baixa | Fotografia: Deensel · CC BY 2.0 · vista actual | Deensel | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Aerial_view_of_Pra%C3%A7a_do_Com%C3%A9rcio_and_Baixa_Pombalina_(cropped_and_retouched).jpg> | <https://creativecommons.org/licenses/by/2.0/> | Redimensionada / resized; credit + licence link + change indication |
| `luanda` | Luanda — baía e cidade | Fotografia: David Stanley · CC BY 2.0 · vista de 2015 | David Stanley from Nanaimo, Canada | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Luanda_Skyline_-_Angola_2015.jpg> | <https://creativecommons.org/licenses/by/2.0/> | Redimensionada / resized (modern 2015 view); credit + licence link + change indication |
| `goa` | Goa — Panaji (Nova Goa) | Fotografia: Fredericknoronha · CC BY-SA 4.0 · vista actual | Fredericknoronha | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Goa,_India._A_view_of_Panjim.jpg> | <https://creativecommons.org/licenses/by-sa/4.0/> | Redimensionada / resized; credit + licence link + change indication; adaptation under same licence |
| `bissau` | Bissau — cidade, junto ao rio Geba | Fotografia: VOA Português · domínio público · vista de 2014 | VOA Português | Public domain (VOA / US federal government work per Commons) | <https://commons.wikimedia.org/wiki/File:Cidade_de_Bissau,_por_altura_das_Elei%C3%A7%C3%B5es_Gerais_de_13_de_Abril_de_2014.jpg> | [to verify] (PD template URL not recorded in manifest) | Redimensionada / resized; archive Commons PD page before release |
| `maputo` | Maputo (Lourenço Marques) — baía e cidade | Fotografia: Andrew Moir · CC BY 2.0 · vista actual | Andrew Moir from Cape Town, South Africa | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Maputo_skyline_from_cruiseship_East_Africa_-_Flickr_-_moron_noodle.jpg> | <https://creativecommons.org/licenses/by/2.0/> | Redimensionada / resized; credit + licence link + change indication |
| `pide-carimbo` | PIDE — carimbo de saída, Barca d'Alva, 28 de agosto de 1968 | Fotografia: Xicodaponte · CC BY-SA 4.0 · carimbo de 28 de agosto de 1968 | Xicodaponte | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Carimbo_PIDE.png> | <https://creativecommons.org/licenses/by-sa/4.0/> | Imagem original, sem alterações; attribution + licence link + share-alike redistribution |

The `pide-carimbo.png` file is recorded in repo evidence dated 2026-12-22 as an unmodified photograph of a PIDE passport stamp at Barca d'Alva on 28 August 1968, with CC BY-SA 4.0 author, source and licence links above and in the in-game Credits screen. The external page was not re-fetched for revision 4; this is recorded licence evidence, not a new rights-clearance determination. It is a historical document image, not a claim that the stamp is an official modern logo.

## 5. Original artwork, illustrations, UI and audio (project-original; ownership/licence pending; no third-party photographer/artist credit)

- **Original SVG portrait illustrations** (`public/portraits/illus_*.svg`, 27 files): original vector artwork created for this project by the Art & Interface cell; no third-party images, fonts, `<image>`, `<text>` or external references inside. Manifests: `research/assets/2026-12-17-portrait-illustrations-fictional.md` (14 fictional/collective portraits), `research/assets/2026-12-17-portrait-illustrations-real-a.md` (11 historical figures), `research/assets/2026-12-17-portrait-illustrations-real-b.md` (11 historical figures). Files: `illus_aida`, `illus_aide`, `illus_almeida`, `illus_amelia`, `illus_anacleto`, `illus_cavaleiro`, `illus_colonos`, `illus_costagomes`, `illus_eanes`, `illus_emilia`, `illus_goncalves`, `illus_guedes`, `illus_liborio`, `illus_lobo`, `illus_lopesalves`, `illus_mbala`, `illus_mendes`, `illus_padre`, `illus_rebocho`, `illus_rebelo`, `illus_retornados`, `illus_schulz`, `illus_secretary`, `illus_silvino`, `illus_spinola`, `illus_tavares`, `illus_vasco` (27 illustration-backed definitions in `portraits.ts`, all render-referenced and shipped; 9 alternate SVGs for photographed figures are not render-referenced and are preserved byte-for-byte outside distributed assets under `research/assets/portraits-alternates/` — see its README — no longer in `public/`).
- **Rights boundary for original artwork:** the 27 wired illustration-backed definitions that ship in `public/` and the 9 alternate SVGs preserved-not-shipped under `research/assets/portraits-alternates/` are inventory classes, not rights statuses. Original artwork remains all rights reserved pending root LICENSE/EULA and ownership decisions (register-wide rights OI-22); real-person likeness review remains OI-13/OI-21. No photographer/artist credit and no third-party material inside an SVG do **not** mean rights cleared. Every asset’s obligations and clearance evidence are recorded separately in the revision-5 register; current rights-cleared count is zero.
- **Labels:** fictional characters carry «Personagem ficcional · ilustração» / "Fictional character · illustration"; other illustrated portraits carry «Ilustração» / "Illustration" — never a photographer credit.
- **Monogram portraits:** inline SVG in `src/ui/Portrait.tsx` (original project code).
- **Maps, emblem, UI icons:** original schematic SVG base maps in `src/content/era1961/theatre/maps.ts` (simplified schematics, not survey maps; no tiles, OSM or Google data), `TopBar.tsx` emblem, original UI/year icons and styles in `src/ui/`.
- **Favicon and app icons:** `public/favicon.svg` (project original) and `src-tauri/icons/*` generated from it via `cargo tauri icon`. No third-party icon set.
- **Audio:** music (12 cues) and 9 sound effects are original procedural Web Audio synthesis in `src/audio/engine.ts` + `policy.ts` (oscillators, filters, locally generated noise buffer); **no audio files, samples, recordings, lyrics or anthems** from third parties. If recorded score/voice is added later, update this notice per `plan/sound-brief.md` §6.2.

## 6. Credited external references — RTP (links only, no RTP media embedded)

Policy D16: no paid RTP licence, no RTP video/audio/still embeds, no downloads, no RTP Play hotlinks/players, no RTP logo or thumbnails. RTP pages are linked outbound only, with credit, in the Archive codex (3 entries, 5 links):

| Codex entry | Link | Credit text |
|---|---|---|
| `25-abril` | <https://ensina.rtp.pt/> | RTP · ligação externa, com crédito |
| `declaracao-1963` | <https://media.rtp.pt/descolonizacaoportuguesa/pecas/as-razoes-de-uma-politica-ultramarina-dois-discursos/> | RTP · citação e ligação externa, com crédito · sem reprodução de vídeo ou áudio sem licença |
| `rtp-arquivos` | <https://arquivos.rtp.pt/> | RTP · ligação externa, com crédito |
| `rtp-arquivos` | <https://arquivos.rtp.pt/tabela-de-precos/> | RTP · ligação externa |
| `rtp-arquivos` | <https://arquivos.rtp.pt/termos-condicoes-gerais/> | RTP · ligação externa |

Inventory bound (re-checked 2026-12-23): In the current working-tree inventory, no RTP media file/embed was found; five credited outbound RTP links remain. External pages were not re-fetched for this register, so this is not fresh external provenance clearance. All rights in RTP content remain with RTP and the respective authors. This game is not affiliated with, sponsored or endorsed by RTP. The RTP-described Spínola still no longer ships: the Commons-hosted `spinola` photograph whose description named RTP Arquivos as source was removed on 2026-12-23 under D25 (unresolved RTP-origin provenance, D16) and replaced by the original illustration `illus_spinola.svg` (§3, §5) with **no photographer credit** — resolved by removal, not clearance; integration is complete in the working tree but the full gate + exact product commit are pending (process item register OI-08, open).

## 7. Desktop build — Tauri / Rust crates

`src-tauri/Cargo.toml` direct dependencies: `tauri` 2.13.1, `tauri-build` 2.8.1, `serde` 1.0.230, `serde_json` 1.0.157 (key transitive: `wry` 0.58.2, `tao` 0.38.0, `webkit2gtk` 3.1.0, `gtk` 0.19.0, `objc2` 0.6.5, `windows-sys` 0.45.0/0.61.2/0.101.0). `src-tauri/Cargo.lock` has **378 packages** (377 crates.io crates + local `guerra-colonial`). **Each crate carries its own licence** (copyright notices and full licence texts are in the crate sources; a generated per-crate licence bundle should ship with desktop installers).

Licence summary of the 367 crates matched in the local cargo registry cache on 2026-12-17 (10 crates not matched in cache are listed below; Cargo.lock and crate metadata remain authoritative):

| Licence expression | Crates |
|---|---|
| MIT OR Apache-2.0 | 163 |
| MIT | 88 |
| Apache-2.0 OR MIT | 33 |
| Unicode-3.0 | 18 |
| Zlib OR Apache-2.0 OR MIT | 15 |
| MIT/Apache-2.0 | 10 |
| **MPL-2.0** | **5** |
| Unlicense OR MIT | 4 |
| Apache-2.0/MIT | 3 |
| Apache-2.0 WITH LLVM-exception OR Apache-2.0 OR MIT | 3 |
| BSD-3-Clause; Zlib; MIT OR Zlib OR Apache-2.0; BSD-3-Clause OR MIT OR Apache-2.0; MIT OR Apache-2.0 OR Zlib; Unlicense/MIT; Apache-2.0; MIT OR Apache-2.0 OR LGPL-2.1-or-later (`r-efi`, 2 versions) | 2 each |
| 0BSD OR MIT OR Apache-2.0; BSD-3-Clause AND MIT; BSD-3-Clause/MIT; Apache-2.0 AND MIT; CC0-1.0 OR MIT-0 OR Apache-2.0; Apache-2.0 / MIT; ISC; Apache-2.0 WITH LLVM-exception; (MIT OR Apache-2.0) AND Unicode-3.0 | 1 each |

**Non-permissive / copyleft licences (required notices):**

- **MPL-2.0 (Mozilla Public License 2.0)** — 5 unmodified dependency crates: `cssparser` 0.38.0, `cssparser-macros` 0.7.1, `dtoa-short` 0.3.5, `option-ext` 0.2.0, `selectors` 0.41.0. Licence text: <https://www.mozilla.org/en-US/MPL/2.0/>. Source for each crate is available from crates.io (`https://crates.io/crates/<name>/<version>`) with versions/checksums recorded in `src-tauri/Cargo.lock`; the MPL-2.0 is file-level and these crates are unmodified.
- **`r-efi` 5.3.0 and 7.2.0** — offered under `MIT OR Apache-2.0 OR LGPL-2.1-or-later`; this project uses them under the permissive MIT/Apache-2.0 option, not the LGPL option.
- **Unicode-3.0** — 18 crates (Unicode data/components); Unicode License v3: <https://www.unicode.org/license.txt>.
- **No GPL-only or AGPL crates** found in the cache survey.

**Crates not matched in the local cache (10 — licence to be confirmed from crates.io/Cargo.lock before release):** `combine` 4.6.10, `libredox` 0.1.25, `link-section` 0.19.5, `objc2` 0.6.5, `redox_users` 0.5.3, `tracing` 0.1.45, `wasm-bindgen-futures` 0.4.80, `windows-link` 0.101.0, `windows-sys` 0.101.0, `winreg` 0.56.0. [Engineering/Legal: generate a complete per-crate notice bundle (e.g. `cargo-about`/`cargo-licenses`) from `Cargo.lock` and bundle it with desktop packages; the summary above covers the cache-verified set.]

## 7a. Natural Earth — public-domain cartographic data (theatre + strategic maps)

Five of the six Theatre of Operations base maps (`angola_norte`, `guine`, `guine_como`, `cabo_delgado`, `tete_zambeze`) derive their coastline, land fill, international borders, major rivers and lakes/reservoirs from **Natural Earth 1:10m**, recorded in repo evidence as **public domain** (<https://www.naturalearthdata.com/about/terms-of-use/>). Natural Earth admin-0 is a modern dataset and does not prove 1961–1976 political boundaries (register OI-14); external terms were not re-fetched for revision 4. The Conacri inset remains an original hand-authored schematic. No maps were copied or traced from copyrighted sources according to the repo records; this is not a fresh external provenance clearance.

- **Upstream files (accessed 2026-12-17):** `ne_10m_admin_0_countries.geojson`, `ne_10m_coastline.geojson`, `ne_10m_admin_0_boundary_lines_land.geojson`, `ne_10m_rivers_lake_centerlines.geojson`, `ne_10m_lakes.geojson` from `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/`.
- **Vendored extract:** `research/assets/geo/ne_extract.geojson` (62 clipped, simplified pieces, ~146 KB; only the map bounding boxes). See `research/assets/geo/README.md`.
- **Build script (no runtime dependency):** `scripts/build-theatre-maps.mjs` — clips, Douglas–Peucker simplifies and projects to the 1000×640 viewBox; generates `src/content/era1961/theatre/geo.generated.ts` (≈17 KB gzip added).
- **Strategic map country outlines:** the four national silhouettes in the strategic map (Portugal, Angola, Guiné-Bissau, Moçambique) are projected unchanged-aspect from Natural Earth 1:10m admin-0 countries (Portugal mainland; Angola includes Cabinda; Guiné-Bissau includes the Bijagós islands). Vendored extract `research/assets/geo/ne_countries.geojson` (86 KB, 4 features, simplified 0.002°); build script `scripts/build-strategic-map-geo.mjs` generates `src/content/era1961/strategicMapGeo.generated.ts` (≈7 KB raw / 3.2 KB gzip).
- **Credit line:** *Base cartography: Natural Earth (public domain), naturalearthdata.com; simplified and projected for this game.* Shown in-game in `Credits.tsx` («Cartografia dos mapas de operações e do mapa estratégico»).

## 8. No other third-party assets

No copied web images, stock photos without the credits above, icon packs, CDN scripts, remote webfonts, stock audio, sample libraries, embedded video/audio or AI-generated third-party assets were found in the repository. UI icons and SVGs are original code; the operations maps and the strategic map are original layouts whose base coastlines, borders, rivers, lakes and country outlines use the public-domain Natural Earth extracts noted in §7a (credited in `Credits.tsx`). Narrative text is authored in-house from research dossiers.

## 9. Original content and licence status

Original content of the game — source code, narrative text, codex, original SVG illustrations, UI, original map overlays/illustrations, favicon/icons, procedural music and sound effects — was created for this project by the CEO-directed AI-assisted studio and is **not** licensed by this file. No root `LICENSE` file or EULA exists yet; the copyright holder line (André Santos vs a legal entity), proprietary EULA/public-source position and trademark/name clearance are pending CEO/counsel decisions (`plan/publishing-readiness.md` §2, §5). Third-party components remain under their respective licences above. **Revision-4 rights rule:** original/authorship evidence is not a licence grant or rights clearance. Original assets remain `rights-open` under OI-22 (and OI-21 where real-person likeness applies), with permission/ownership obligations open; no original asset is marked `rights-cleared` without an explicit verified licence/permission clearance reference, closed obligations and a clearanceReview whose repo-local JSON evidence record matches assetId/reference/reviewer/date and records clearanceVerified=true and obligationsClosed=true.

*Contact / website: [to be confirmed by CEO]. This file is informational, not legal advice; verify all links and licence texts before release.*
