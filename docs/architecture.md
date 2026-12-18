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

`src/scripts/tests/architecture.test.js` checks that the core doesn't use the browser.

To add something new to the game, change the rule in the core, return an event if there's something to show, and handle that event in the `Presenter`.
