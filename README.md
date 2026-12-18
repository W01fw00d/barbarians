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

## Features details:

- Hover a unit to display a tooltip with extra information
- You can drag and drop a Roman soldier to move it, or just select it and then click where do you want to move it

# Url Params (cheat codes):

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

The rules of the game (core) don't know anything about the browser. They change the state and return events with what happened, and the browser only shows those events.

```mermaid
flowchart LR
  Input["<b>InputHandler</b><br/>Clicks and drags"]
  Controller["<b>GameController</b><br/>Selection and levels"]
  Presenter["<b>Presenter</b><br/>Shows events, with delays"]
  Painters["<b>Painters and SoundManager</b><br/>Board, panels, narration"]

  subgraph Core["Core: no browser"]
    Commands["<b>CommandRunner</b>"]
    Rules["<b>TurnManager, Encounter, Player, AI</b><br/>Rules"]
    State["<b>Board and players</b><br/>Units as plain data"]
    Commands --> Rules --> State
  end

  Input -- commands --> Controller
  Controller -- commands --> Commands
  Core -- events --> Controller
  Controller -- events --> Presenter --> Painters
```

- **Commands** (`game/commands.js`) are what the player can do: move, upgrade, destroy a unit, end the turn or reset the level
- **Events** (`game/events.js`) are what happened because of a command: a unit moved, a town was captured, the gold changed...
- A whole turn is resolved immediately. The `Presenter` decides how long it takes to show it

In `src/scripts`:

| Folder                                 | Content                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------ |
| `board`, `game`, `players` and `units` | Core. It can't use the browser, nor import anything from outside these folders |
| `browser`                              | Input, painting, sound and messages                                            |
| `Game.js`                              | Creates all the modules and connects them                                      |
| `main.js`                              | Reads the url params and starts the game                                       |

`tests/architecture.test.js` checks that the core doesn't use the browser.

To add something new to the game, change the rule in the core, return an event if there's something to show, and handle that event in the `Presenter`.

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
