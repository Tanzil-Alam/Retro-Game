# Code Freeze

Code Freeze is a minimal retro maze-chase browser game built with plain HTML, CSS, and JavaScript. You play as a ghost collecting coins across a clean white-theme maze while four unique chasers hunt you down using individual special abilities. Grab a Turbo rocket pickup to turn the tables, eat the chasers, and clear the board before getting caught.

# Features

- Built with vanilla HTML, CSS, and JavaScript split into `index.html`, `style.css`, and `game.js` with zero libraries or build steps.
- Minimal white-theme editorial canvas (`672x416` pixels on a `21x13` grid using `32px` tiles).
- Responsive hold-to-move controls supporting both **WASD** and **Arrow keys** (release to stop).
- Corner-sliding assistance that gently aligns the player into open turns when clipping a wall edge.
- Clean emoji visuals (`👻`, `😎`, `😈`, `😄`, `🧐`, `🚀`, `🥶`, `😱`, `👀`) with no external sprite sheets needed.
- Cached Breadth-First Search (BFS) pathfinding so all four chasers navigate the maze smoothly around obstacles.
- Four distinct chasing behaviors: **Rafi** chases straight at you, **Devon** aims ahead to cut you off, **Mina** flanks using Rafi's position, and **Tomas** backs off when close.
- Timed special abilities for every chaser: **Rush** (1.5x speed for 3s), **Phase** (walks through walls for 3s), **Swarm** (all chase straight for 4s), and **Freeze** (stops you for 1s).
- **Turbo** power-up mode lasting 7 seconds where chasers flee and can be eaten back to spawn.
- Built-in 32-step Web Audio API chiptune background loop and sound effects that speed up and pitch up during Turbo mode.
- Full screen flow and keyboard shortcuts: Home, Pause (`P`), Win/Game Over, Restart (`R`), Mute (`M`), Start (`Enter`/`Space`), and Menu (`Esc`).
- Runs completely offline straight from the browser with no external fonts, scripts, or audio files.

# Setup

### Download and Run

Clone the repository:

```bash
git clone [https://github.com/Tanzil-Alam/code-freeze.git](https://github.com/Tanzil-Alam/code-freeze.git)
cd code-freeze
```

If you don't use Git, click **Code -> Download ZIP** on GitHub and extract the folder.

Open `index.html` directly in any modern browser, or start a local server if you prefer:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

### Update to the Latest Version

Inside the project folder, run:

```bash
git pull origin main
```

Refresh the browser tab to load the updated files.

# My Idea

I wanted to make a fast, stripped-down arcade maze-chase game inspired by classic hackathon chase projects like Judgement Day, without heavy retro clutter, extra HUD counters, or complex asset pipelines. The goal was to keep everything instantly readable on a pure white theme using simple emojis, clean keyboard movement, and a compact codebase split into separate HTML, CSS, and JavaScript files so it is easy to read, tweak, and build commit by commit.

# AI Usage

I used Gemini to help design and iterate on the game code step by step. Specifically, AI helped generate the initial maze layout, fix spawn-box trapping bugs, build the BFS pathfinding and special ability logic, synthesize the Web Audio API chiptune loop, and break the final build into six clean commits. I directed all design choices, tested every stage in the browser, renamed the game and characters, removed counters and unused mechanics (like the duck throw), and pushed each commit myself.

# Struggles

The hardest parts were getting the maze geometry and movement feel right:
- **Trapped spawn layout:** Early maze drafts locked the player or chasers inside the center box, so the map had to be redesigned with wide-open exits and safe spawn tiles.
- **Tight corner movement:** Holding WASD or Arrow keys against a `32px` tile wall initially felt sticky, which required adding corner-sliding nudge logic so turns happen smoothly.
- **Phase-mode edge cases:** Letting Devon walk straight through walls meant he could end up inside a solid tile when Phase ended or when Turbo triggered, so snapping him to the nearest open tile was necessary to keep the game from breaking.
- **Pathfinding structure:** Keeping BFS fast while giving each chaser a different target required caching distance maps per target each frame.

# Demo

https://tanzil-alam.github.io/Retro-Game/

# Image

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/41d36c78-051b-4c5f-96fa-04fd33cfd7e0" />


# Thank you

Thanks for taking the time to review **Code Freeze** and play through the maze. Catch you on the next build — bye!
