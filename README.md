<p align="center"><img alt="Rune Rising Banner" src="https://user-images.githubusercontent.com/11424820/213190922-f3634075-a5d7-4bde-9102-58d281eea612.png"></p>

<br />

## 💥 Introduction

Rune Rising is an online, multiplayer digital trading card game.

- **Immersive background story.** Inspired by norse mythology, Rune Rising plays in a large immersive universe where brothers became enemies and war is roaring across the lands.
- **Collect official cards.** Take part in the story by joining the war by playing with card decks made of official cards, which you collected over time.
- **Create new creatures.** Let your imagination run freely by creating your own cards with custom abilities.
- **Help continue the story.** Submit your creations to the game. Winners get added to the official game and are included in the story of the game.
- **Play with enemies around the world.** Fight against people from all around the world with the online multiplayer matchmaking.

## 🧱 Project structure

The project structure is split into three main folders.

- **App:** The app folder is where all of the frontend and ui lies, but also the backend. The framework in use is [SvelteKit](https://kit.svelte.dev/).
- **Server:** The server folder is the _game server_ backend. It is one large [Socket.io](https://socket.io/) server. It handles all the game sessions and matchmaking, etc.
- **Shared:** Since the project is all TypeScript based, we can easily share code between the Socket.io server and the SvelteKit app. All shared code and types are therefore placed into the "shared" folder.

**[App](app/README.md)** • **[Server](server/README.md)** • **[Shared](shared/README.md)**

## 🚀 Getting started

Please read the docs.

**[Getting started](https://nydelic-docs.ploy.josias.me/server/getting-started)** • **[Docs repository](https://github.com/nydelic/nydelic-docs)**

<br />

© Nydelic KlG
