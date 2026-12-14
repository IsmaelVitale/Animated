# Benchmarks Visuais Permanentes — Short Studio 2D

Esta pasta guarda a **régua mínima de qualidade visual** do projeto, extraída diretamente dos 3 vídeos originais de referência (`ex 1.mp4`, `ex 2.mp4` e `ex 3.mp4`).

Antes de aprovar qualquer render final (`final.mp4`), compare a folha de contato gerada por `npm run look-check -- --project <slug>` (`projects/<slug>/look_check.jpg`) com estes 8 quadros. Se alguma cena parecer "vazia", "parada" ou "solta em fundo liso", ela deve ser enriquecida antes do render.

---

## Catálogo de Benchmarks

| Arquivo | Origem | Tipo de Plano | Régua Mínima Obrigatória |
| :--- | :--- | :--- | :--- |
| `01_plano_aberto_povoado.png` | `ex 1.mp4` (`6 s`) | Plano aberto de rua/fachada | **Densidade de cenário:** fachada detalhada (janelas, venezianas, floreiras, telhas), cerca, grama com textura, árvore/palmeira, prop em destaque (pluviômetro), animal secundário e céu vivo com sol. Proibido rua vazia. |
| `02_closeup_dof.png` | `ex 1.mp4` (`1 s`) | Close-up de personagem com DoF | **Separação de planos:** fundo com *Gaussian blur* (DoF) + cone de luz de poste, personagem com contorno grafite nítido (`#262930`), 2 brilhos especulares nos olhos, *blush*, gota animada e legenda karaokê limpa no terço inferior. |
| `03_topdown_denso.png` | `ex 1.mp4` (`11 s`) | Vista aérea *top-down* | **Mundo populado visto de cima:** rua com faixa, carros, telhados variados, piscinas/jardins, pedestres e contraste climático/luminoso nítido (ex.: chuva/sombra cortando a rua). |
| `04_cutaway_props.png` | `ex 3.mp4` (`31 s`) | Interior / *cutaway* multi-andar | **Riqueza de props internos:** cada ambiente interno precisa de contexto coerente (janelas com nuvens, luminárias, quadros/gráficos, mesas, pilhas de papel, numeração, personagens secundários e textura sutil de parede). |
| `05_iluminacao_lanterna.png` | `ex 3.mp4` (`95 s`) | Iluminação dramática no escuro | **Luz como protagonista:** fundo industrial escuro com profundidade (vigas, rebites, escada), tipografia diegética grande (`70`) e feixe cônico direcional de lanterna recortando o escuro. |
| `06_contraluz_reflexo.png` | `ex 3.mp4` (`119 s`) | Clímax em contraluz + reflexo | **Composição cinematográfica:** silhueta limpa em contraluz intenso, grade arquitetônica marcante e reflexo espelhado suave no piso (`drawFloorReflection`). |
| `07_inserto_contexto.png` | `ex 3.mp4` (`85 s`) | Inserto gráfico / objeto em close | **Objeto nunca solto no nada:** mesmo em close fechado (*blueprint*, relógio, foto, calendário), o objeto repousa sobre uma superfície real com textura, sombras e iluminação coerente ao redor. |
| `08_reacao_nuvem_hq.png` | `ex 2.mp4` (`59 s`) | Reação expressiva / transição HQ | **Expressividade e moldura:** pose corporal coerente (braços cruzados/medo), expressão clara, props de cena (sofá, TV, pipoca) e moldura criativa (nuvem + estrelinhas) diferenciando imaginação/flashback da realidade. |

---

## Checklist Rápido de Aprovação Visual (`look_check.jpg`)

1. **Composição em 3 camadas:** Toda cena tem Fundo + Plano Médio povoado + Primeiro Plano / Pós-FX (paralaxe, luz/sombra, *bokeh* ou DoF)?
2. **Anti-estática:** Nenhum plano fica mais de 4 frames congelado; há movimento de câmera (`applyAntiStaticMotion`) e movimento secundário (`drawSecondaryLife`)?
3. **Variação de enquadramento:** Alterna entre `wide`, `medium`, `closeup`, `insert` e `topDown` sem repetir o mesmo plano estático seguido?
4. **Overscan limpo:** Nenhuma borda preta ou canto lavado em cenas com `roll`, `shake` ou `DoF`?
5. **Legenda legível:** 1 linha, 2–3 palavras, fonte arredondada ExtraBold, destaque amarelo `#F5CC38` em zona segura (`~80%` da altura)?
