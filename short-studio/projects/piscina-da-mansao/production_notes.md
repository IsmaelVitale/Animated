# Notas de Produção — `piscina-da-mansao`

## 1. Metadados & CTR
- **Título principal:** "O que você tirou daquela piscina?"
- **Slug:** `piscina-da-mansao` | **ID backlog:** `PM-01`
- **Conceito de capa:** close da benzedeira em contraluz `golden` segurando o ramo de arruda + mão molhada em primeiro plano com brilho dourado pingando.
- **Série:** episódio 1 de 2 (gancho explícito para a parte dois).

## 2. Voz (Checkpoint 2 — APROVADA E TRAVADA)
- **Modelo:** `eleven_v4` | **Voice ID:** `y3X5crcIDtFawPx7bcNq` | `language: "pt"` | `mp3_44100_128`
- **Parâmetros:** apenas `stability: 0.5` e `similarity_boost: 0.75` — **SEM `speed` e SEM `style`**.
- **Trava rígida:** take único gerado e travado em `audio/narration.mp3` (**`84.000 s`** reais) + alinhamento travado em `audio/words.json` (**`233` palavras**, `90` cues). **NÃO** regerar voz nem alterar `script.md`, `narration_tagged.txt`, `narration.mp3` ou `words.json`.
- Obs.: a definição explícita do usuário para este projeto (v4 + y3X5…) substitui o padrão global do `GEMINI.md` (v3 + zNEs…).

## 3. Trilhas e SFX (sintetizados localmente na pasta `audio\` — 48 kHz estéreo)
Todos os 5 arquivos WAV de trilha e SFX são gerados/sintetizados localmente via Python/FFmpeg em `C:\Animated\short-studio\projects\piscina-da-mansao\audio\` (sem entrega manual externa):
1. **`bgm_sonho_tensao.wav`** (~56 s) — toca de `0.00 s` até o corte seco em `"silêncio,"` (`start: 54.58 s`, `stopOffset: -0.05`, `fadeOut: 0.08`).
2. **`bgm_despertar_frio.wav`** (~12 s) — entra no impacto de `"congela."` (`start: 73.92 s`) e corta seco no **`end`** de `"dois."` (`83.54 s`, `stopAt: "end"`).
3. **`sfx_kids_footsteps.wav`** — passos leves e pequenos na janela `"silêncio,"` (`54.58 s`) → `"fecham."` (`58.80 s`), com corte abafado em `"fecham."`.
4. **`sfx_wake_heart_rush.wav`** — despertar ofegante + batimento acelerado de `"acorda"` (`69.82 s`) até corte seco em `"congela."` (`73.92 s`).
5. **`sfx_freeze_subdrop.wav`** — impacto sub-grave seco e gelado disparado em `"congela."` (`73.92 s`).

## 4. Mapa sonoro e janela visual crítica (timestamps reais travados)
| Trecho | Conteúdo |
| :--- | :--- |
| `0.00 s` → `54.58 s` (`"silêncio,"`) | `bgm_sonho_tensao.wav` com EQ pocket (`-4 dB`, `1–3,5 kHz`) e ducking suave sob a voz (corte seco em `54.53 s`, `fadeOut 0.08 s`) |
| `54.58 s` → `58.80 s` (`"fecham."`) | Vazio tenso + `sfx_kids_footsteps.wav` (passos pequenos se aproximando) + corte abafado em `"fecham."` (`58.80 s`) |
| `58.80 s` → `60.30 s` (`1.50 s`) | **Shot 10 (preto absoluto):** silêncio/vazio tenso após fechamento das pálpebras |
| `60.30 s` → `69.82 s` (`9.52 s`) | **Shot 10 (vislumbres sutis):** abertura gradual de cáusticas douradas e bokeh distante de holofotes na vinheta escura durante `"E, sem saber... muito rica e famosa"` |
| `69.82 s` (`"acorda"`) → `73.92 s` (`"congela."`) | Corte seco para luz `night` + `sfx_wake_heart_rush.wav` acompanhando `[rushed]` |
| `73.92 s` (`"congela."`) → `83.54 s` (`end` de `"dois."`) | Corte seco do batimento + `sfx_freeze_subdrop.wav` + `bgm_despertar_frio.wav` crescendo até corte seco no `end` de `"dois."` (`83.54 s`) |
| `83.54 s` → `84.14 s` (`0.60 s`) | **Cauda final travada:** tela preta silenciosa exata fechando o master em **`84.14 s` (`2525` frames @ 30 fps)** |

**Gatilhos `atWord` (18 tokens de ocorrência única validados no `words.json`):** `abre` (`0.30–0.56`), `mergulha` (`11.48–11.98`), `portão` (`16.18–16.62`), `gela` (`17.40–17.80`), `pingando` (`23.08–23.64`), `perguntam` (`23.78–24.34`), `pegou` (`25.24–25.62`), `benzedeira` (`32.52–33.38`), `piscar` (`39.80–40.32`), `some` (`43.60–43.90`), `girar` (`47.08–47.44`), `desmorona` (`48.08–48.80`), `silêncio` (`54.58–55.16`), `fecham` (`58.16–58.80`), `acorda` (`69.82–70.26`), `congela` (`73.92–74.46`), `molhados` (`75.78–76.38`), `dois` (`83.22–83.54`).
Normalizar a pontuação no parser do `words.json` (o `normalizeToken` do `audio-mix.mjs` já remove acentos e pontuação).

## 5. Tratamento da fala das crianças (sem segunda chamada na ElevenLabs)
- Via FFmpeg + `words.json` dentro do `audio-mix.mjs`: micro pitch-shift **`+2,5` semitons** na fatia exata de *"O que você pegou?"* (`24.34 s` `end` de `"perguntam:"` → `25.62 s` `end` de `"pegou?"`, preservando **exatamente `1.28 s`** sem dessincronizar o `words.json`) + **reverb curto em canal paralelo** para a cauda decair naturalmente após `25.62 s` sem corte seco.

## 6. Mixagem mobile-first (anti-som-murcho)
- EQ "pocket" na trilha: **−4 dB entre 1 kHz e 3,5 kHz** durante a voz, preservando graves e atmosfera.
- Sidechain suave que devolve a trilha nos respiros.
- Master: **`audio/mix.wav` (`48 kHz` estéreo, duração exata `84.14 s`)**, alvo **−13 LUFS** / **≤ −1 dBTP**, silêncio limpo após `83.54 s`.

> [!NOTE]
> `tools/audio-mix.mjs` foi estendido (com retrocompatibilidade total) para suportar: (a) parada de trilha no `end` de uma palavra (`stopAt: "end"`), (b) pitch-shift com preservação exata de duração + reverb em canal paralelo por fatia de palavras, (c) EQ pocket configurável (`-4 dB`, `1–3,5 kHz`) + sidechain suave, e (d) saída WAV `48 kHz` em duração travada (`84.14 s`) a `-13 LUFS` / `<= -1 dBTP`.

## 7. Notas técnicas para o chat de produção
- Engine: `C:\Animated\short-studio\engine\cartoon-3d\` (composições `VasaShort` e `TenereShort` servem de base; registrar uma nova `PiscinaShort`).
- O `SubtitleOverlay` do Vasa fica em `bottom: 245` (~87% da altura): **subir para `y ≈ 68%–71%`** neste projeto.
- Novo preset de luz `night` (frio azulado) precisa ser criado em `lights.ts`/`grade.ts` (hoje só existem `day` e `golden`).
- **Duração master travada:** **`84.14 s` (`2525` frames @ 30 fps)** — `narration.mp3` tem `84.000 s` (`"dois."` termina em `83.54 s`), garantindo **`0.60 s` exatos** de tela preta silenciosa no final (`83.54 s → 84.14 s`).
