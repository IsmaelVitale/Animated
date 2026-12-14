# Notas de Produção — `VL-01` (Vídeo Longo 16:9 · ~7 min)

## 1. Pacote de CTR Definido

- **Título Principal Fixado:** `Por Que Preferimos Levar Choque a Ficar 15 Minutos em Silêncio`
- **Títulos Alternativos (Teste A/B opcional):**
  - *O Experimento Que Provou Por Que Não Conseguimos Ficar Sozinhos Com a Própria Mente*
  - *O Que Acontece na Sua Mente Quando Todo o Barulho Para*
- **Thumbnail Fixada — Conceito A (`15 MINUTOS`):**
  - Composição limpa em 16:9 (máx. 2–3 elementos): sala minimalista escura em animação 2D editorial; no centro-direita, uma mesa simples com **um botão vermelho brilhando** sob um cone de luz fria; no centro-esquerda, a silhueta de uma pessoa sentada de lado olhando para o botão.
  - Texto curto e seco em branco nítido: **`15 MINUTOS`**.

---

## 2. Fontes Factuais Verificadas

1. **Wilson, T. D., Reinhard, D. A., Westgate, E. C., Gilbert, D. T., Ellerbeck, N., Hahn, C., Brown, C. L., & Shaked, A. (2014).** *"Just think: The challenges of the disengaged mind."* **Science**, 345(6192), 75–77.
   - 11 estudos (períodos de 6 a 15 minutos a sós com os pensamentos); Estudo 10 com 42 voluntários que afirmaram pagar dinheiro para evitar novo choque (67% dos homens [12/18] e 25% das mulheres [6/24] aplicaram ao menos 1 choque em si mesmos; 1 outlier com 190 choques removido da média); Estudo 7 em casa (32% admitiram trapacear); Estudo 9 com amostra da comunidade de 18 a 77 anos (mediana 48 anos) recrutada em feiras e igrejas.
2. **Raichle, M. E., MacLeod, A. M., Snyder, A. Z., Powers, W. J., Gusnard, D. A., & Shulman, G. L. (2001).** *"A Default Mode of Brain Function."* **PNAS**, 98(2), 676–682.
   - Descoberta da Rede de Modo Padrão (*Default Mode Network* — DMN): em repouso sem tarefa externa, o cérebro mantém alto consumo energético basal e ativa um circuito voltado à introspecção, memória autobiográfica e projeção de futuro.
3. **Pascal, B. (publicação póstuma em 1670; autor falecido em 1662).** *Pensamentos* (*Pensées*), Fragmento 139 (numeração Brunschvicg, seção sobre o Divertimento / *Divertissement*).
   - *"Toda a infelicidade dos homens vem de uma única coisa: não saberem ficar em repouso, sozinhos em um quarto."*

---

## 3. Direção Técnica de Narração & Áudio (3 Stems Separados)

- **Modelo TTS:** `eleven_v3` (padrão `GEMINI.md`)
- **Voice ID:** `zNEsdgTUa3ndwKry8Xcq`
- **Idioma:** `pt`
- **Parâmetros permitidos:** `stability: 0.5`, `similarity_boost: 0.75` (**não enviar `speed` nem `style`**).
- **Extensão:** ~1.156 palavras (~6.600 caracteres) → duração estimada **~7 min 00 s a 7 min 25 s**.
- **Ponto natural de divisão opcional (caso o limite por chamada da API exija 2 blocos):** dividir entre o fim do **Bloco 2A** (*"...no segundo em que o barulho para?"*) e o início do **Bloco 2B** (*"[engaging] Durante décadas, a ciência acreditou..."*), mantendo exatamente os mesmos parâmetros e Voice ID.
- **Corte seco obrigatório da BGM (`stopAtWord`):** palavra **`"hostil"`** no final do segundo parágrafo do Ato 3 (*"...acreditando que a própria mente é um lugar hostil."*), seguido de ~1,2 s de silêncio limpo / drone quente na retomada em `"Mas"`.
- **Masterização:** `-14,0 LUFS` / `<= -1,0 dBTP`, BGM e SFX 100% a custo zero em stems separados (`01_voice`, `02_music`, `03_sfx`).

---

## 4. Mapa Estrutural (4 Atos + *Re-hooks*)

| Bloco | Janela Estimada | Função Narrativa | Palavras |
| :--- | :--- | :--- | :---: |
| **Gancho** | `0:00–0:46` | Abertura direta (sala vazia + botão vermelho + 190x) + tese central | 124 |
| **Ato 1 — O Experimento** | `0:46–1:52` | Estudo Wilson & Gilbert (2014), números reais + **`[RE-HOOK 1]`** | 178 |
| **Ato 2A — A Desculpa Cai** | `1:52–3:00` | Teste em casa (32%), comunidade (18–77 anos), Pascal (séc. XVII) + **`[RE-HOOK 2]`** | 175 |
| **Ato 2B — O Que Acorda** | `3:00–4:18` | Descoberta da Rede de Modo Padrão (2001) + o tédio real + **`[RE-HOOK 3]`** | 212 |
| **Ato 2C — Botões no Bolso** | `4:18–5:28` | Espelho cotidiano sem sermão + o preço da anestesia (bússola) + **`[RE-HOOK 4]`** | 185 |
| **Ato 3 — Clímax (Corte BGM)** | `5:28–6:28` | Água turva → corte seco em `hostil` → virada profunda | 159 |
| **Ato 4 — Fechamento & Ponte** | `6:28–7:14` | Callback aos 190 choques + convite de 5 minutos + pergunta de comentário | 123 |

---

## 5. Identidade Visual & Decupagem 16:9 (Animação 2D Editorial)

- **Resolução:** `1920×1080` (`16:9`).
- **Paleta:** Grafite/azul-ardósia escuro (`#12161F` / `#1D2432`), papel creme suave para dossiê e gravuras históricas (`#E9E4D8`), **vermelho-sinal** reservado exclusivamente ao botão de choque e notificações (`#E0483E`), e **âmbar quente** (`#E6A85C`) entrando apenas após o corte seco do Ato 3 e no Ato 4.
- **Composição:** 3 camadas reais (fundo arquitetônico/luz + meio + grão fino/partículas em primeiro plano), com micro-drift ou push-in contínuo em todos os planos.

| Bloco | Direção Visual & Cenas-Chave (16:9) | Telas / Gráficos Limpos | BGM & SFX |
| :--- | :--- | :--- | :--- |
| **Gancho** (`0:00–0:46`) | Wide da sala fria e vazia com cadeira solitária → corte seco para mesa com botão vermelho sob cone de luz → close na mão apertando (`Eles apertaram`) → flash sutil de faísca nos `190` cliques. | Contador discreto `15:00` e marcação rápida `190x`. | **BGM:** Pulso minimalista tenso (piano seco + pad grave). **SFX:** Clique seco do botão (`apertaram`), tranca de porta (`fechou`), estalo elétrico curto (`choque`), cliques rápidos (`cento e noventa`). |
| **Ato 1** (`0:46–1:52`) | Estética editorial de dossiê científico (2014): 42 silhuetas em grade limpa que se dividem em barras minimalistas (`67%` homens / `25%` mulheres) enquanto um único ponto pisca `190x` fora do gráfico. | Crédito pequeno e limpo: `Wilson et al. · Science (2014)` + gráfico minimalista de barras. | **BGM:** Entra marcação rítmica leve (pizzicato/clocking discreto). **SFX:** Virada de papel, clique suave nos dados, sub-hit leve no **Re-hook 1** (`destruiu`). |
| **Ato 2A** (`1:52–3:00`) | Sala de estar aconchegante em casa (personagem espiando o celular escondido no sofá) → colagem editorial 2D de feira livre e bancos de igreja (rostos de 18 a 77 anos) → paleta sépia/gravura de quarto do séc. XVII à luz de vela para Blaise Pascal. | `32%` trapacearam · `18 a 77 anos` · `Blaise Pascal · Pensamentos (pub. 1670)`. | **BGM:** Entra camada melódica orgânica/clássica na passagem de Pascal. **SFX:** Vibração abafada de celular, riscar de pena no papel em Pascal, whoosh suave no **Re-hook 2**. |
| **Ato 2B** (`3:00–4:18`) | Silhueta de perfil com cérebro apagado que, ao apagar a luz do quarto, **acende** em filamentos luminosos (Rede de Modo Padrão). Holofote que gira literalmente de fora para dentro; o quarto vazio se enche de sombras de relógios, portas e balões sem texto (ruído interno). | Crédito discreto: `Raichle et al. · PNAS (2001)` + rótulo limpo `REDE DE MODO PADRÃO`. | **BGM:** Pad atmosférico cresce em densidade; notas mais introspectivas. **SFX:** Interruptor desligando (`desliga`), zumbido suave de rede acendendo (`acende`), sussurro ambiental de sala cheia baixinho. |
| **Ato 2C** (`4:18–5:28`) | 3 vinhetas rápidas e hiper-reconhecíveis: (1) elevador fechando e mão no bolso; (2) pia com espuma e tela apoiada na parede; (3) quarto escuro iluminado apenas pelo retângulo azulado do celular no rosto. Metáfora visual final: silhueta correndo em linha reta enquanto uma **bússola** gira sem norte. | Zero texto pesado; luz da tela ecoa o vermelho/alerta do botão de choque. | **BGM:** Ritmo acelera sutilmente no cotidiano e desacelera em `bússola`. **SFX:** Porta de elevador, água de torneira abafada, toque de tela (`clique`), som metálico curto de bússola travando. |
| **Ato 3** (`5:28–6:28`) | Recipiente/aquário editorial com água agitada e partículas turvas subindo; personagem de perfil sentado na sala, mão hesitando perto da tela e recuando. **No corte seco (`hostil`):** silêncio real de ~1,2 s, depois as partículas começam a descer devagar e a luz muda gradualmente do azul frio para **âmbar quente** pela janela. | Tela 100% limpa (zero gráficos, foco total na emoção). | **BGM:** **CORTE SECO EXATO (`stopAtWord`: `"hostil"`)**. Entra drone grave quente em `"Mas"` seguido de piano solo minimalista em `"poeira"` / `"calma"`. **SFX:** Ambiente calmo / água assentando muito sutil. |
| **Ato 4** (`6:28–7:14`) | Retorno simétrico à mesa do início: agora sem o botão vermelho; apenas uma janela aberta ao entardecer com poeira dourada flutuando e o personagem respirando em paz, olhando para fora. Pull-out suave no final. | Sem telas barulhentas de "inscreva-se"; card final limpo apenas nos últimos segundos. | **BGM:** Piano quente sustenta nota final e dissolve naturalmente. **SFX:** Silêncio limpo de ambiente noturno suave no encerramento. |

---

## 6. Shorts Derivados (Pontes para o Vídeo Longo `VL-01`)

1. **`VL-01-S1` (`short-studio-2d`):** O experimento dos 15 minutos em silêncio e o homem que apertou o botão 190 vezes — gancho direto + CTA apontando para o vídeo longo.
2. **`VL-01-S2` (`short-studio-2d`):** A descoberta da Rede de Modo Padrão (2001) e por que o tédio dói — explicação visual rápida + CTA apontando para o vídeo longo.
