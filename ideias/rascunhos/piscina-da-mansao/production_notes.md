# Notas de Produção — `piscina-da-mansao`

## 1. Metadados & CTR
- **Título principal:** "O que você tirou daquela piscina?"
- **Slug:** `piscina-da-mansao` | **ID backlog:** `PM-01`
- **Conceito de capa:** close da benzedeira em contraluz `golden` segurando o ramo de arruda + mão molhada em primeiro plano com brilho dourado pingando.
- **Série:** episódio 1 de 2 (gancho explícito para a parte dois).

## 2. Voz (Checkpoint 2 — só depois de aprovação explícita)
- **Modelo:** `eleven_v4` | **Voice ID:** `y3X5crcIDtFawPx7bcNq` | `language: "pt"` | `mp3_44100_128`
- **Parâmetros:** apenas `stability: 0.5` e `similarity_boost: 0.75` — **SEM `speed` e SEM `style`**.
- **Trava rígida:** **no máximo 1 chamada** à ElevenLabs (take único) usando exclusivamente `audio/narration_tagged.txt`.
- Obs.: a definição explícita do usuário para este projeto (v4 + y3X5…) substitui o padrão global do `GEMINI.md` (v3 + zNEs…).

## 3. Trilhas externas (fornecidas pelo usuário via Gemini — NÃO sintetizar localmente)
Colocar em `C:\Animated\short-studio\projects\piscina-da-mansao\audio\`:
1. **`bgm_sonho_tensao.wav`** — de `0 s` até o corte seco em `"silêncio"` (`stopOffset: -0.05`, `fadeOut: 0.08`).
2. **`bgm_despertar_frio.wav`** — entra no impacto de `"congela"` e corta seco no **`end`** de `"dois"`.

## 4. Mapa sonoro
| Trecho | Conteúdo |
| :--- | :--- |
| `0 s` → `"silêncio"` | Trilha 1 com ducking suave sob a voz |
| `"silêncio"` → `"acorda"` | Vazio tenso: sub-grave mínimo + `sfx_kids_footsteps.wav` (passos pequenos se aproximando) + corte abafado em `"fecham"` |
| `"acorda"` → `"congela"` | Impacto de despertar + `sfx_wake_heart_rush.wav` (batimento acelerado) acompanhando o `[rushed]` |
| `"congela"` → `end` de `"dois"` | Corte seco do batimento + `sfx_freeze_subdrop.wav` + Trilha 2 crescendo até o corte final |

**Gatilhos `atWord` (todos de ocorrência única no script, já verificado):** `abre`, `mergulha`, `portão`, `gela`, `pingando`, `pegou`, `benzedeira`, `piscar`, `some`, `girar`, `desmorona`, `silêncio`, `fecham`, `acorda`, `congela`, `molhados`, `dois` (`end`).
Normalizar a pontuação no parser do `words.json` (o `normalizeToken` do `audio-mix.mjs` já remove acentos e pontuação).

## 5. Tratamento da fala das crianças (sem segunda chamada na ElevenLabs)
- Via FFmpeg + `words.json`: micro pitch-shift **+2,5 semitons** e reverb curto **só** na fatia de *"O que você pegou?"* (do `end` de `"perguntam"` ao `end` de `"pegou"`).

## 6. Mixagem mobile-first (anti-som-murcho)
- EQ "pocket" na trilha: **−4 dB entre 1 kHz e 3,5 kHz** durante a voz, preservando graves e atmosfera.
- Sidechain suave que devolve a trilha nos respiros.
- Master: **−13 LUFS** / ≤ −1 dBTP.

> [!WARNING]
> O `tools/audio-mix.mjs` atual **não** tem: (a) parada de trilha no `end` de uma palavra (só `start`), (b) pitch-shift por fatia, (c) EQ pocket por banda. O alvo padrão dele é −14 LUFS (configurável via `master.targetI`). Tudo isso precisa ser implementado/aprovado na fase de produção.

## 7. Notas técnicas para o chat de produção
- Engine: `C:\Animated\short-studio\engine\cartoon-3d\` (composições `VasaShort` e `TenereShort` servem de base; registrar uma nova `PiscinaShort`).
- O `SubtitleOverlay` do Vasa fica em `bottom: 245` (~87% da altura): **subir para `y ≈ 68%–71%`** neste projeto.
- Novo preset de luz `night` (frio azulado) precisa ser criado em `lights.ts`/`grade.ts` (hoje só existem `day` e `golden`).
- Duração estimada **~80–88 s** (232 palavras), acima da faixa de 55–70 s da engine. `TOTAL` sai do `words.json` real.
