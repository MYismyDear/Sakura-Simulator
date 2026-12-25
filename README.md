# Sakura Simulator · 樱之庭

**English** | [日本語](README.ja.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md)

A single-file, offline 3D walking sim set in a small spring village that never leaves sakura season. Wander a garden of petals, cross the Vermilion Bridge, visit the Old Temple Ōun-den and its lively temple district, board the slow train on the Sakuragaoka Loop Line, row a boat along the stream, soak your feet at Hanakasumi Onsen, fish with a rod right in the scene, and collect goshuin, fish, specialties, masks and photo requests in the Compendium.

Everything runs in one HTML file — no install, no server, no network required.

---
<img width="1872" height="1002" alt="image" src="https://github.com/user-attachments/assets/6bf170ea-97ad-471e-8786-6cd3cc7ab8a9" />

<img width="1885" height="1007" alt="image" src="https://github.com/user-attachments/assets/5b9cc532-2c51-41c2-9e8b-7bae72cebbf4" />

<img width="1885" height="1011" alt="image" src="https://github.com/user-attachments/assets/14e1b477-3fe2-42f7-b04b-569de9e84b4a" />

<img width="1885" height="1011" alt="image" src="https://github.com/user-attachments/assets/072a25cc-8687-4d58-9fd6-2db419a95a8c" />

<img width="1880" height="1021" alt="image" src="https://github.com/user-attachments/assets/7323aa67-5ded-493a-bfaa-0ca88a2a100e" />
---

## Play

1. Download or clone this repository.
2. Open **`sakura-garden.html`** in a modern desktop browser (Chrome, Edge, Firefox or Safari with WebGL enabled; hardware acceleration recommended).
3. Click the scene to look around. The first load builds the whole village procedurally and may take a little while; after that it runs smoothly.

Progress (coins, goshuin, furniture, collected items, language) is saved in your browser's `localStorage`.

## Languages

The game is fully playable in four languages:

| Language | Code | Notes |
| --- | --- | --- |
| English | `en` | **Default** |
| 日本語 | `ja` | |
| 繁體中文 | `zh-TW` | Converted from Simplified Chinese with OpenCC |
| 简体中文 | `zh-CN` | Source language of the scripts |

Use the **globe button** at the top right of the HUD to switch languages at any time. The interface, prompts, toasts, item names, the Compendium, the map labels and canvas text all change instantly, and the choice is remembered on your device.

## Controls

| Action | Keys / Input |
| --- | --- |
| Walk | `W` `A` `S` `D` or arrow keys |
| Jog | hold `Shift` |
| Crouch / lie prone | `C` / `V` (press again to stand) |
| Look around | Click the scene, then move the mouse (`Esc` releases the cursor); drag also works; scroll wheel zooms |
| Interact | `E` (or click wind chimes, benches, paper umbrellas, house switches, curtains, sigils…) |
| Stand up / leave a seat | `Space` or `E` |
| Sleep until morning (in bed) | `R` |
| Compendium | `K` |
| Village map | `M` (or `Esc` to close) |
| Zen viewing (cinematic shots) | `N` |
| Photo mode | `P` — `Z` / `X` switch filters, `Enter` shoots, `Q` / `E` move up / down |
| Ambient sound on / off | `B` |
| Hide the interface | `H` |
| Atmosphere presets (clear afternoon, dusk, blue hour, starry night, blossom blizzard, first light) | `1` – `6` |

Touch devices get an on-screen joystick and an interact button.

## What's in the garden

- **Sakura Village** — the approach (参道), Harukaze Teahouse, the Vermilion Bridge, Machi Street, Minamimachi New Street, the South Gate and the village fence.
- **Old Temple Ōun-den and its temple district** — the chōzuya, shamusho, ema rack, omikuji, Senbon Torii and Inari Shrine, the post office with its red mailbox, the florist Hanakasumi and its greenhouse, the watermill hut, the Miharashidai overlook, a nodate tea seat and the boathouse with its pier.
- **Sakuragaoka Station and the Loop Line** — a slow train circles the village on a closed, level track. Step aboard at the platform to explore the carriages and the driver's cab, ring the departure bell or hang the "hold" tag at the signal hut to decide when it leaves, or pull the master controller yourself.
- **Stream and boat** — take a double-ended boat from the boathouse pier with `E`: row forward and backward with `W` / `S` without turning around, look around freely with the mouse, and step ashore anywhere with `E` or `Esc`. The boat waits where you leave it.
- **Riverside fishing** — pick up the bamboo rod at the fishing dock, cast toward the water, and strike when the float plunges. Fish are shown on the hook, traded for Sakura Coins and recorded in the Compendium.
- **Hanakasumi Onsen** — a reception desk, changing baskets, a rest area with milk cabinet, a footbath and a sunken open-air bath; the indoor bath at Yūnagi Bathhouse is a short walk south.
- **Enterable townhouses** — five houses on Minamimachi New Street with sliding doors, lights, curtains, drawers, a gramophone, a shamisen, a tea set and a kotatsu; the two beds in Sakura-yado Annex and the cottage let you sleep until morning.
- **Hanakagesō** — your own home; spend Sakura Coins at the door to add zabuton cushions, a pine bonsai, an andon lamp and glass wind chimes, and set them out or put them away at will.
- **Festival stalls, morning market and fireworks** — yatai stalls open in the evening (18:00–22:00), morning stalls at dawn (6:00–9:00), and fireworks bloom over Minamimachi New Street every night at 20:00, with bigger displays on Fridays, Saturdays, Sundays and festival days (Apr 6, Jul 19, Aug 17).
- **Day, night, weather and seasons** — time of day follows your device clock; switch between clear, rain and snow, and between spring, summer, autumn and winter, each with its own scenery details.
- **Photo mode and Zen viewing** — free camera with filters and PNG capture, plus five looping cinematic shots.
- **Compendium** — five volumes: Goshuin, Fish, Specialties, Masks and Photo Requests.

## Project structure

```
build.js                  One-command build: inlines CSS, libraries and game code into one HTML file
sakura-garden.html        Built game (open this file to play)
src/
  index.template.html     HTML shell with data-i18n keys for every static label
  style.css               All interface and HUD styling
  js/
    00_i18n.js            Language engine: dictionaries, DOM observer, language switching
    00a0_i18n_ui.js       Interface strings (English / Japanese)
    00a1_i18n_dict_a.js   Dynamic string dictionary A (places, sky, temple, stalls…)
    00a2_i18n_dict_b.js   Dynamic string dictionary B (temple district, gameplay, Compendium…)
    00a3_i18n_dict_c.js   Dynamic string dictionary C (houses, furniture, photo filters, HUD…)
    00b_i18n_tw.js        Traditional Chinese tables (generated with OpenCC)
    01_base.js … 09_main.js   World generation, buildings, gameplay, audio, post-processing, main loop
vendor/                   Three.js r128 and the post-processing / loader libraries it uses
```

## Build

Requires Node.js (no npm dependencies):

```bash
node build.js
```

This reads `src/index.template.html`, `src/style.css`, `vendor/*` and every file listed in `APP_FILES` in `build.js`, then writes the standalone `sakura-garden.html`. Bundles are also written to `src/_build/` for syntax checking with `node --check`.

### Translating

- Source strings are written in Simplified Chinese; that text is the lookup key.
- Static interface text lives in `src/index.template.html` (`data-i18n`, `data-i18n-title`, `data-i18n-aria`) with translations in `src/js/00a0_i18n_ui.js`.
- Dynamic strings (toasts, prompts, item names, map labels…) are translated through `I18N.t('中文原文')`; their translations live in `src/js/00a1–00a3_i18n_dict_*.js`.
- Traditional Chinese tables in `src/js/00b_i18n_tw.js` are produced from the Simplified source with OpenCC (`zh-CN → zh-TW`).
- Canvas labels on the map are translated in `05m_map.js` (`mapText`, `mapDrawTownName`), and the map is redrawn when the language changes.

## Credits

- [Three.js](https://threejs.org/) r128 (MIT) and its bundled post-processing shaders and loaders.
- OpenCC (Apache-2.0) was used to generate the Traditional Chinese translations.
- All models, textures, signs, music and sound in the village are generated procedurally in code.

---
<img width="1886" height="1020" alt="image" src="https://github.com/user-attachments/assets/5b3ac7c4-4632-4726-aa32-c6b010034ace" />

<img width="1887" height="1015" alt="image" src="https://github.com/user-attachments/assets/ca7ca80a-21c8-4535-bc48-875a6492bdcb" />

<img width="1887" height="1011" alt="image" src="https://github.com/user-attachments/assets/517537c1-ac2d-4fbc-8a27-a4b1c64c0ea9" />

<img width="1883" height="1007" alt="image" src="https://github.com/user-attachments/assets/80e22b8a-f18e-4a44-9feb-bb26d284d9e7" />
---

---

## License

This repository is provided for learning, reference, and non-commercial use only, under the [Creative Commons Attribution-NonCommercial 4.0 International License (CC BY-NC 4.0)](LICENSE).

You are free to read, study, and adapt the code for non-commercial purposes with attribution. **Commercial use is not permitted** without prior written permission from the author.

See the [LICENSE](LICENSE) file for the full terms.
