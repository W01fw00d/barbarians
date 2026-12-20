# Barbarians!

A little web-browser turn-based strategy game.

# How to play

The game loads its scripts as ES modules, which browsers won't load from a
`file://` URL, so serve the folder over HTTP and open it in your browser of
choice 👍. For example, from the project folder:

```
npx serve .
```

or

```
python -m http.server
```

and then open the address it prints (for example `http://localhost:3000` or
`http://localhost:8000`).

## Feature details:

- Hover over a unit to display a tooltip with extra information
- Select a soldier, Roman or Barbarian, to see where it can move to (blue cells), and which units and towns it could attack or conquer after moving (red cells)
- Soldiers can walk through their own units and towns, but not through obstacles or any other unit or town
- You can drag and drop a Roman soldier to move it, or just select it and then click where you want to move it

# URL Params (cheat codes):

- Choose the map/level: `index.html?level=2`
  (1 - 10 are used for the main campaign, 0 and 11 - XX are used for testing)
- Mute the story narration on startup: `index.html?muteNarration`
- Disable animations on startup: `index.html?disableAnimations`
- Disable modals (pop-ups) on startup: `index.html?disableModals`
- Make luck repeatable: `index.html?seed=5`
  (with the same number and the same actions, combats, names and AI decisions are always the same)

Example (useful for manual testing):

```
index.html?level=12&muteNarration&disableAnimations&disableModals
```

# Architecture

See [docs/architecture.md](docs/architecture.md).

# How to test

Run all tests (Vitest first, then Cypress):

```
npm test
```

Run the unit tests with Vitest:

```
npm run vitest
```

Run the Cypress end-to-end tests:

```
npm run cytest
```

Launch Cypress with the UI:

```
npm run cytest:ui
```
