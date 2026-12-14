# Decupagem & Plano de Áudio — `cidadao-2050-ep01-escolha-sua-casa`

- **Protagonista:** `cidadao2050` (rosto branco-marfim `#FAF8F4`, cabelo ruivo cobre `#C44C16` com franja em "V", túnica cinza `#5E6268` + 2 faixas laranja `#D95B26`, contorno `#262930`).
- **Regra de Legibilidade Mobile (`9:16`):** zero frases longas em placas/painéis de fundo — somente códigos ultracurtos (`21H`, `180M`, `24H39`, `LAR`, `DIA 07`) e storytelling visual puro nos desenhos para não competir com a legenda karaokê.

## 1. Decupagem Cena a Cena (3 Camadas Reais + Camada de Replay)

| Cena | Tempo Est. | Plano | Encenação da Protagonista | Easter Eggs Visuais (NÃO narrados — Replay Bait) | Placas/Códigos Curtos | Câmera & Antecipação |
| :--- | :---: | :---: | :--- | :--- | :---: | :--- |
| **01. Gancho Desafio** | `0–9 s` | `wide` (Grade `2×2`) | Miniatura/silhueta diante das 4 portas futuristas; porta `4` pulsa em âmbar/dourado e trava com ícone de cadeado antes da contagem `3, 2, 1`. | Teasers vivos nos 4 quadrantes: raízes brilhantes, bolhas oceânicas, poeira rosada e a curva da Terra girando. | `1`, `2`, `3`, `4` | Push-in contínuo + pulso `-2 frames` em cada número da contagem. |
| **02. Casa 1 — Torre-Raiz** | `9–20 s` | `wide cutaway` (2 andares) → transição noturna | **Dia:** `threeQuarter` na sala suspensa cuidando da parede-horta. **Noite:** luzes/telas apagam; olhos dela brilham sob a bioluminescência das folhas (`ex 3`). | Raízes brilhando como cabos dentro das vigas; mini drone-abelha polinizando o teto; vizinho cruzando ponte de vidro de patinete aéreo ao fundo; gato dormindo num galho sobre a estante; cascata interna filtrando chuva atrás da escada. | `21H` + ícone de folha/energia | Pan vertical/diagonal suave + transição de luz `-2 frames` antes de `"apaga"`. |
| **03. Casa 2 — Colônia Submersa** | `20–31 s` | `wide` panorâmico → `medium` vidro curvo | `threeQuarter` diante do domo de vidro curvo; depois mão encostada no vidro enquanto a sombra gigante de uma baleia passa por cima do teto. | **Semáforo antigo de 2025 e placa `PARE` cobertos de corais** do lado de fora; submarino-ônibus com passageiros ao fundo; traje de mergulho no cabide da entrada; caranguejo curioso grudado no canto do vidro; peixes luminosos contornando poste submerso. | `180M` + ícone de vedação verde | Drift lento + sombra da baleia cruzando `-2 frames` antes de `"preço"`. |
| **04. Casa 3 — Cúpula de Marte** | `31–42 s` | `wide` cúpula → `closeup` DoF (`bgBlurPx: 12`) | **Wide:** salto leve (`jumpArc`) em `threeQuarter` na calçada verde sob a cúpula. **Close-up:** rosto `#FAF8F4` e cabelo ruivo no terço superior olhando pro pontinho azul no céu rosado. | **Cachorro com mini-capacete transparente** saltando alto atrás de uma bolinha flutuante; pequeno rover-entregador estacionando com caixas; estufa de morangos em colmeia; setinha riscada no vidro apontando para o ponto azul da Terra. | `24H39` (relógio) e `LAR` (seta no vidro) | Tracking lateral suave → corte seco para `closeup` DoF `-2 frames` antes de `"Terra"`. |
| **05. Casa 4 — Estação Orbital (Clímax)** | `42–53 s` | `wide` orbital → `medium` contraluz + reflexo (`06_contraluz_reflexo.png`) | **Abertura:** observando o amanhecer curvo da Terra deslizando rápido na janela panorâmica. **Corte seco BGM (`"entrar"`):** silhueta/3/4 encostando a palma da mão no vidro, com reflexo espelhado no piso (`drawFloorReflection`). | **Mesa posta para 4 com 3 amigos em holograma azulado translúcido** e cadeiras fisicamente vazias; calendário circular com **16 pequenos sóis** no mesmo dia; plantinha num vaso ao lado do post-it no vidro; escotilha com ícone de cadeado âmbar; luzes douradas das cidades no lado noturno da Terra. | `DIA 07` + ícone de cadeado | Pull-out lento dramático após o corte seco de BGM em `"entrar"`. |
| **06. Fechamento** | `53–57 s` | `wide` (Grade `2×2`) | Retorno simétrico à grade `2×2` com micro-movimento vivo dos easter eggs em cada quadrante. | Cada detalhe escondido brilha/se move sutilmente para convidar o espectador a voltar e pausar. | `1`, `2`, `3`, `4` | Zoom-out contínuo + `drawSparkles` douradas até o fim. |

## 2. Plano de Áudio em 3 Stems (100% Custo Zero para BGM e SFX)

1. **Stem 1 — Voz (`audio/narration.mp3` → `stems/01_voice.wav`):**
   - Modelo `eleven_v4`, Voice ID `zNEsdgTUa3ndwKry8Xcq`, `language: "pt"`, `stability: 0.5`, `similarity_boost: 0.75` (sem `speed`/`style`), take único a partir de `audio/narration_tagged.txt`.
2. **Stem 2 — BGM (`library/audio/bgm/cit2050_wonder_pulse.wav`, síntese local):**
   - Pulso eletrônico orgânico + arpeggio de descoberta (`volume: 0.16`, `ducking: true`, `midScoopDb: -2.5`), com **`stopAtWord: "entrar"`** (`stopOffset: -0.04`, `fadeOut: 0.06`).
   - **Stem 2B (Drone residual):** `library/audio/sfx/shadow_hum.wav` (`startAtWord: "entrar"` → `stopAtWord: "Qual"`, `volume: 0.11`).
3. **Stem 3 — SFX (`stems/03_sfx.wav`, síntese local):**
   - `at: 0.0` → `sub_hit.wav`
   - `atWord: "Três"`, `"dois"`, `"um"` → `ui_chime_2050.wav`
   - `atWord: "torre-raiz"` → `birds_breeze_soft.wav`
   - `atWord: "apaga"` → `power_down_soft.wav`
   - `atWord: "submersa"` → `underwater_whoosh.wav`
   - `atWord: "Marte"` → `whoosh_whip.wav`
   - `atWord: "entrar"` → `clock_lock.wav`
