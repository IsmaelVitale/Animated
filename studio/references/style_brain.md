# Cérebro Visual do Estúdio — `short-studio` (`style_brain.md`)

> **Fonte Primária Obrigatória (Regra Anti-Degradação):**
> Todas as especificações abaixo foram extraídas diretamente dos 3 vídeos-raiz em
> `C:\Animated\Exemplos\` (`ex 1.mp4`, `ex 2.mp4`, `ex 3.mp4`) — inspecionados em
> **113 cortes reais** (`gt(scene,0.15)`) e **675 quadros densos (`fps=2`)** salvos em
> `references/source_frames/`. Sempre consulte este arquivo + `references/visual-library.html`
> antes de qualquer novo projeto. **Nunca baseie o estilo apenas no último vídeo gerado.**

---

## 1. Telemetria Real dos 3 Vídeos-Raiz (`C:\Animated\Exemplos\`)

| Vídeo-Raiz | Resolução / FPS | Duração | Cortes Reais (`scene>0.15`) | Média entre Cortes | Frames Densos (`2 fps`) | Assinatura Visual Principal |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **`ex 1.mp4`** | `720×1280` @ `30 fps` | `101,84 s` | `49` | **`2,12 s`** | `204` (`11` folhas) | Contraste extremo dividido por linha rígida (chuva/cinza vs. sol/vibrante), *top-down* povoado, flashback sépia com riscas de filme, *flat-lay* de objetos, relâmpago duplo. |
| **`ex 2.mp4`** | `720×1280` @ `30 fps` | `111,31 s` | `21` | **`7,29 s`** *(beats internos a cada `0,5–1,5 s`)* | `222` (`12` folhas) | Ritmo por sub-beats dentro da cena: zooms na porta, *white-out dissolve*, moldura nuvem de pensamento com estrelinhas, *whip-pan* vertical/horizontal, grade `2×3` de 6 portas/maçanetas surgindo em sequência, torre do relógio, *top-down* noturno com lanternas. |
| **`ex 3.mp4`** | `720×1280` @ `30 fps` | `124,62 s` | `43` | **`3,47 s`** | `249` (`13` folhas) | *Cutaway* multi-andar lotado de props, efeito "olhos brilhando no breu", *blueprint* com braço/lápis riscando, escada industrial no escuro iluminada só pelo feixe cônico do capacete, relógio diagonal, fechadura eletrônica, clímax em neblina + contraluz + reflexo no piso. |

---

## 2. Anatomia e Proporções dos Personagens

### A. Traço, Sombreamento e Paleta de Contorno
- **Contorno padrão obrigatório:** grafite escuro uniforme **`#262930`** (`3,4–4,0 px` em resolução lógica `720×1280`). Nunca usar preto puro `#000000` fino ou sem peso.
- **Sombreamento (*soft-cel*):** gradiente sutil lateral/radial (luz leve no topo-esquerda `rgba(255,255,255,0.08)`, sombra suave na borda direita `rgba(0,0,0,0.12–0.14)`), sem poluir com realismo 3D.
- **Olhos (assinatura emocional):** círculos grandes expressivos com esclera branca, íris saturada, pupila escura e **2 pontos de brilho especular brancos**; bochechas com **blush oval rosado** (`rgba(226,108,102,0.36)`); nariz pequeno em arco curvo; piscada assimétrica natural (`0,10–0,15 s`).

### B. Proporções Validadas (`720×1280`, escala `1.0`)
- **Criança (`bodyType: 'kid'`):** altura total `~260 px` (`headR = 56`, `torsoH = 96`, `torsoW = 104`, `legH = 56`) — razão cabeça/corpo aproximada `1 : 2,4`.
- **Adulto / Idoso (`bodyType: 'adult'`):** altura total `~320 px` (`headR = 52`, `torsoH = 116`, `torsoW = 112`, `legH = 86`) — razão cabeça/corpo aproximada `1 : 3,1`.
- **Roupas e acessórios:** bolsos frontais (`hasPocket`), estampas legíveis (`solid`, `stripes`, `polka`), quepe/distintivo, capacete com feixe de lanterna (`helmetBeam`), cabelos com camadas corretas (**cabelo comprido `longWavy` SEMPRE desenhado ANTES do tronco** para cair atrás dos ombros e nunca cruzar sob o queixo).

### C. Encenação Obrigatória (Anti-Estátua Frontal)
- **Proibido** deixar todos os personagens parados de frente encarando a câmera em todas as cenas, e **proibido** replicar clones em perfil 90º inexpressivo ou corpos largos/inchados (`torsoW` sempre `≈ 0,92–1,05 × headW`, padrão *Rua das Palmeiras 2*).
- **Coerência Móvel × Pose:** sofá/banco desenhado de frente exige personagem sentado de frente/`frontThreeQuarter` (`drawExpressiveSeatedFrontSofa`); cadeira lateral exige pose lateral 3/4 (`drawSeatedAntonioInChair` ou sentado 3/4 lateral).
- **Trava de pescoço:** nunca chamar `ctx.stroke()` em sombras projetadas sob o queixo; desenhar na ordem `tronco → pescoço (só laterais) + cabeça → gola por cima`.
- Usar combinações reais conforme a cena:
  - `viewAngle: 'threeQuarter'` (olhar direcionado e orelha traseira);
  - **Sentado real em 3/4:** `drawSeatedAntonioInChair` (coxas horizontais, joelhos dobrados, encosto e apoio de alumínio em escala real);
  - **Progressão de ação:** `drawStandingUpAntonioSequence` (levantando-se em perfil 3/4 com pernas articuladas);
  - **Diálogo / Reencontro frente a frente:** `drawProfileEncounterAntonio` + `drawProfileEncounterGranddaughter` (corpos e rostos de perfil/3/4 **virados um para o outro**, olhando-se nos olhos);
  - **Gestos em primeiro plano:** `armPose: 'shadeEyes'` (desenhado na frente da cabeça sombreando a testa) e `armPose: 'handOnChest'`.

---

## 3. Texturas, Cenários e Iluminação Obrigatórias

Nos 3 vídeos-raiz **nenhum fundo é cor chapada morta**. Todo plano exige texturas e micro-elementos coerentes:

1. **Paredes Internas:** listras verticais suaves de papel de parede (`ex 1`/`ex 2`), rachaduras e tubulações em ambientes humildes (`ex 3`), molduras de quadros, interruptores, janelas com cortina e céu/noite do lado de fora.
2. **Pisos e Calçadas:** tábuas horizontais de madeira + tapete oval com costura pontilhada (interiores); juntas diagonais/verticais de concreto + meio-fio + pedrinhas (calçadas); faixas tracejadas amarelas, poças com anéis de chuva e reflexos espelhados (asfalto e piso polido).
3. **Fachadas e Arquitetura:** ripas horizontais (*siding*), telhados com telhas onduladas, venezianas verdes, floreiras com flores, cerquinhas brancas, fachadas modernas de vidro com reflexo diagonal e sacadas verdes, torres arquitetônicas **sempre ancoradas no chão** (nunca relógios flutuando no ar).
4. **Iluminação como Narrativa:**
   - **Divisão rígida por linha:** banho quente (`rgba(255,224,102,0.16–0.22)`) vs. sombra/chuva fria (`rgba(16,38,94,0.54)`) separada por borda nítida (nunca degradê borrado).
   - **Sol coerente com o tom:** usar **`drawCinematicSun`** (disco limpo + halo suave) em histórias dramáticas; reservar `drawCoolSun` (sol com óculos) apenas para contextos cômicos/infantis explícitos.
   - **Noite / Escuro:** cone de luz de poste (`drawLampCone`), feixe de lanterna (`drawFlashlightBeam`), "olhos brilhando no breu" (`ex 3`), silhueta em contraluz + reflexo no piso (`drawFloorReflection`).
   - **Vinheta sutil:** bordas levemente escurecidas em cenas internas/dramáticas para guiar o olhar ao centro.

---

## 4. Paletas Canônicas por Clima

| Clima / Ato | Céu / Fundo | Luz / Destaque | Sombra / Contraste | Uso Típico |
| :--- | :--- | :--- | :--- | :--- |
| **Dia Solar (Tempo Normal)** | `#78C2EC` → `#F8F0D2` | `#FFE066` / `#F5CC38` | `#4B5260` (asfalto) | Abertura viva, mundo normal, reencontro. |
| **Sombra Anômala / Noite** | `#131D38` → `#253660` | `#9BC2F5` / `#F7F0C6` | `rgba(16,38,94,0.54)` | Lado lento, congelamento temporal, mistério. |
| **Chuva / Tristeza** | `#5A6578` → `#3B4454` | `#B8D6F0` (poças) | `#262D3E` | Lado molhado, isolamento (`ex 1`). |
| **Pôr do Sol / Transição** | `#29224E` → `#B55B54` → `#F29D4B` | `#FFD27A` | `#1D2847` | Avanço da sombra às 18h, contagem regressiva. |
| **Interior Aconchegante** | `#8D97A8` / `#F4E4CE` (listras) | `#FFE9A8` (lâmpada) | `#6E523D` (madeira) | Diagnóstico, sala, cozinha, escada (`ex 1`/`ex 2`). |
| **Industrial / Suspense** | `#1B1F29` → `#2B313F` | `#FFF2B2` (lanterna) | `#0E1118` | Escadaria, andar proibido, segredo (`ex 3`). |
| **Flashback Sépia** | Filtro sépia + vinheta + riscas verticais | `#E8D4B0` | `#3A2D1F` | Memórias do passado (`ex 1`). |

---

## 5. Ritmo, Câmera, Tipos de Plano e Regras Anti-Erro

### A. Ritmo de Beats e Regra Anti-Estática
- **Beat visual contínuo:** provocar mudança perceptível a cada **`1,0–2,0 s`** (corte, sub-beat de câmera, troca de expressão, entrada de prop, alteração de luz ou ação corporal).
- **Regra Anti-Estática:** **máximo 4 frames congelados** em todo o vídeo (validado no pós-render por `qa-check.mjs`, limite `0,4 s`).
- **Antecipação de Reação:** toda expressão, impacto ou mudança visual entra **`0 a 3 frames antes`** da palavra-chave no `timestamps.json` via `anticipateTime(sec, 2, fps)`.

### B. Variação Obrigatória de Planos (`SHOT_FRAMINGS`)
Nunca empilhar 2+ planos estáticos idênticos seguidos. Alternar constantemente:
1. **`wide`** — Plano aberto povoado (fachada, rua, horizonte, figurantes/tráfego coerente).
2. **`medium`** — Plano médio de ação/encenação (personagem + móveis/props em escala real).
3. **`closeup`** — Close real de **rosto e ombros** (`scale ~3.6–3.8`, rosto no terço médio-superior 100% acima da legenda, **`bgBlurPx: 10–14`**, referência `02_closeup_dof.png`).
4. **`insert`** — Inserto **dedicado** (desenhado sob medida em `cinematic-inserts.js`: sapato de perfil, relógio diagonal, mão apertando apoio, queda de foto, *blueprint*, fechadura — **proibido dar zoom 400% no boneco inteiro**).
5. **`topDown`** — Vista aérea povoada (assinatura visual: carros/rastros de timelapse, calçadas, telhados, árvores, linha de contraste).

### C. Curvas de Câmera & Overscan Seguro (`easing.js` / `camera2d.js`)
- **Coreografia variada obrigatória (`30–36` planos de `1,2–2,4 s`):** alternar tracking lateral, tilt vertical, snap-zoom/punch-in com ease-out, micro-drift handheld orgânico (seno duplo em X/Y + micro-rotação sutil) e pull-out dramático — proibido repetir zoom linear tímido de `5–8%` em toda cena.
- **Paralaxe real em 3 camadas (`layer: 'bg' | 'mid' | 'fg'`):** usar `bgParallax: 0.65–0.80`, `midParallax: 1.0` e `fgParallax: 1.20–1.30` (exceto pull-out com objeto ancorado no chão, que mantém `bgParallax === midParallax = 1.0`).
- **Anti-primitivas e higiene Canvas 2D:** proibido formas infantis (montanhas triangulares, copas em bolinhas soltas, cadeados de UI, nuvens em bolhas empilhadas); após `ctx.clip()` + `ctx.restore()`, sempre re-traçar o path externo via helper antes do `ctx.stroke()` final; chamar `shakeDecay(dt, { amplitude, frequency, decay, rotAmplitude, seed })`.
- **Pull-out de revelação:** usar curva única unificada para `zoom`, `x` e `y` + `bgParallax === midParallax` (`1.0`) quando há objeto ancorado no chão (evita patinar e evita solavancos de shake+overscan).
- **Whip-pan H/V (`camWhipPan`):** `0,22–0,26 s` com *directional motion blur* dirigido pela derivada real.
- **Roll dramático (`3°–5°`) e Shake curto (`~7 frames`):** sempre com `safeOverscan: true` para zero cantos pretos.
- **Legendas (`subtitles.js`):** 1 linha, 2–3 palavras, `Montserrat ExtraBold` / `Fredoka Bold` offline, destaque amarelo `#F5CC38`, borda escura espessa, altura `~80%`, cor própria suave para falas entre aspas (nunca quebrar aspas em 2 cues).

---

## 6. Mapa de Assets Reutilizáveis do Estúdio (`engine/` e `library/`)

### Motor Fixo (`c:\Animated\short-studio\engine\`)
- `core/easing.js` — Catálogo Speed Graph (Cubic Bézier com derivada real, molas amortecidas, `idleBreath`, `blinkAmount`, `walkCycle`, `jumpArc`, `shakeDecay`).
- `core/timeline.js` — Timeline determinística, `resolveEntityTime` com `timeScale` dinâmico por camada/personagem, `anticipateTime`, `createRng`.
- `core/camera2d.js` — `Camera2D`, `SHOT_FRAMINGS`, `applyAntiStaticMotion`, `computeSafeOverscanScale`, `drawDirectionalBlur`.
- `core/composition.js` — `composeThreeLayers` (3 camadas + DoF rápido) e `drawSecondaryLife` (partículas/poeira/chuva/folhas respeitando `timeScale`).
- `core/scene-runner.js` — Orquestrador de cenas com `hardCut`, `whipPanH/V`, `whiteOut`, `lightningFlash` (preservando sempre o `duration` local de cada cena).
- `core/subtitles.js` — Legendas karaokê nativas no Canvas + diferenciação visual de falas entre aspas.
- `postfx/masks-and-lights.js` — `drawWithBlur` (downscale rápido c/ overscan), `drawLampCone`, `drawFlashlightBeam`, `drawSunRays`, `drawSepiaOverlay`, `drawCloudMask`, `drawSplitGrid`, `drawFloorReflection`, `roundRectPath`.
- `postfx/comic-fx.js` — `drawSweatDrop`, `drawBokeh`, `drawImpactBurst`, `drawRainLayer`, `drawSparkles`.

### Biblioteca Visual (`c:\Animated\short-studio\library\`)
- **Personagens:** `characters/rig-base.js` (rig 2D paramétrico com `threeQuarter`, `shadeEyes`, `handOnChest`, `holdingBaby`, `tears`, `longWavy`, `silhouette`, `timeScale`), `characters/editorial-rig.js` (**rig expressivo 16:9 oficial para vídeos longos** calibrado em *Rua das Palmeiras 2*: `drawExpressiveHead` com os 2 olhos/pálpebras/sobrancelhas/bocas variadas em `front`/`frontThreeQuarter`/`threeQuarter`/`backThreeQuarter`, proporção esguia `torsoW ≈ 0,92–1,05 × headW`, `drawExpressiveSeatedFrontSofa`, `drawExpressiveWaistUp`, `drawExpressiveWalking`, `drawArticulatedPressHand` — zero coleira preta no pescoço e coerência Móvel × Pose obrigatória; padrão para VL-01 do Ato 2A ao Ato 4 e futuros longforms), `characters/expressions.js` (`neutral`, `worried`, `happy`, `shocked`, `angry`, `sad`, `tenderEmotional`, `squintRelief`, etc.), `characters/presets/core-cast.js` (elenco base + `granddaughter`).
- **Cenários:** `environments/street-side.js` (rua clássica / chuva vs. sol), `environments/street-topdown.js` (vista aérea c/ `timelapseMode` e `timeScale` independente), `environments/street-modern.js` (rua 24 anos depois com torres de vidro, café, carro em escala real e `drawCinematicSun`), `environments/interior-room.js`, `environments/tower-cutaway.js`, `environments/dark-corridor.js`, `environments/future-houses-2050.js` (`drawRootTowerCutaway`, `drawSubmergedColony`, `drawMarsDomeVillage`, `drawOrbitalStation`, `drawChoiceGrid2050` — todos com `t` contínuo e `layer: 'all'|'bg'|'mid'|'fg'`).
- **Props & Insertos Dedicados:**
  - `props/core-props.js` (`drawCinematicSun`, `drawCoolSun`, nuvens, árvores, placa, objetos base)
  - `props/story-props.js` (`drawBeachChair`, `drawShadowRuleSign`, `drawUltrasoundPhoto`, folha seca, calendário, exame)
  - `props/clocks.js` (`drawWristwatch`, `drawTownClock`)
  - `props/timelapse-fx.js` (`drawSpeedStreaks2D`, `drawTimelapseTree`, `drawFlyingCalendars`, `drawClockSpeedBlur`)
  - `props/cinematic-inserts.js` (`drawSideStepShoeInsert`, `drawSeatedAntonioInChair`, `drawStandingUpAntonioSequence`, `drawTremblingHandsOnArmrest`, `drawWatchDiagonalInsert`, `drawRealClockTower`, `drawUltrasoundDropClose`, `drawTopDownMotionTrails`, `drawProfileEncounterAntonio`, `drawProfileEncounterGranddaughter`)
  - `props/future-2050-inserts.js` (protagonista `cidadao2050` viva em costas/perfil/clímax + insertos dedicados das 4 casas: regador/horta, interior c/ gato e abelha, painel `21H`, olhos no breu, `PARE` submerso, interior `180M`, mão no vidro c/ baleia, cotidiano marciano c/ cachorro e rover, passo flutuante, ponto azul `LAR`, `16x` amanheceres, mesa holográfica, trava hidráulica `54,86 s`, close emocional com reflexo da Terra nos olhos e escotilha #4)
- **Áudio Custo Zero (`library/audio/`):** `bgm/` (`story_piano_pad.wav`, `palmeiras_p2_bgm.wav`) + `sfx/` (`25` efeitos individuais reutilizáveis prontos para qualquer Short).
- **Fontes Offline (`library/fonts/`):** `Montserrat-ExtraBold.ttf`, `Fredoka-Bold.ttf`.
