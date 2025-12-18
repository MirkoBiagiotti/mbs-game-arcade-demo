# Fluff Arcade - Demo Game ✨

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A small JavaScript arcade game: an educational project demonstrating a modular architecture for game entities, systems, and rendering.

---

## 🚀 Quick Start

- Open `index.html` in your browser (from the project root).
- It's recommended to use a static server to avoid CORS issues, for example:
  - With Python: `python -m http.server 8000` and then open `http://localhost:8000`
  - Or use the **Live Server** extension in VS Code.

---

## 🔧 Project Structure

```
index.html
style.css
src/
	main.js
	core/
		engine.js       # main loop and time management
		state.js        # global game state
		storage.js      # persistence and load/save
	game/
		config.js       # configuration and constants
		entities.js     # game entity definitions
		game.js         # game logic
		systems/        # ECS systems (collision, movement, etc.)
	render/
		renderer.js     # rendering to canvas/DOM
```

---

## 🧩 Key Concepts

- **Separation of concerns**: the engine (`core/`) handles the game loop and state, `game/` contains the rules and systems, and `render/` handles visualization.
- **Modular systems**: files in `systems/` are designed to be easily extended or replaced.

---

## 🛠️ How to Contribute

- Open an issue to discuss new features or bugs.
- Submit a pull request with a clear description of changes.
- Keep code documented and add tests when possible.

---

## ⚖️ License

This project is released under the **MIT** license — see the `LICENSE` file.

---

If you need help or want to suggest improvements, open an issue or contact me via the repository.

---

## 📦 Distribution

A ready-to-share build is available in the `dist/` folder. Open `dist/index.html` in a browser (it contains a single `bundle.js` and `style.css`) — you can share the `dist/` directory as a standalone package without needing a build step.
