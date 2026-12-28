# Medieval Chat

Deadlock mod that rewrites chat into olde English, in the spirit of TF2's medieval mode. "gg ez" comes out as something
a knight would say, short forms like "idk" and "nvm" get proper olde phrasing, and reactions like "lol" get gloriously
long. It's client-side: it rewrites what you see, and optionally what you send.

## In game
It starts off each time you launch the game. Type in chat:
- `/medieval` to cycle: all (what you see and what you send) → screen only → send only → off
- `/medieval all`, `/medieval screen`, `/medieval send` or `/medieval off` to pick one
- Start a message with `\` to send it exactly as typed

## Build
`./build.sh` runs the translator tests, compiles the panorama files with CS2's resourcecompiler and packs
`build/pak01_dir.vpk`. The translator is `src/scripts/olde_core.js` (`node test/olde.test.mjs` prints samples).

`kit/` is [deadlock-modding-kit](https://github.com/J5Casey/deadlock-modding-kit) as a submodule
(`git submodule update --init`). The chat hooks follow the uwuify mod (https://gamebanana.com/mods/756694).

License: GPL-3.0.
