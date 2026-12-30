# fallout1-web

<p align="center">
  <strong><a href="https://portarium.github.io/fallout1-web/">Play in your browser</a></strong> ·
  <a href="#web-experimental">Web build notes</a> ·
  <a href="https://github.com/alexbatalov/fallout1-ce">Upstream</a>
</p>

<p align="center">
  <a href="https://portarium.github.io/fallout1-web/"><img src="assets/social-preview.png" alt="Dialogue with a wasteland trader in Fallout, shown in a browser window beside the Portarium logo." width="800"></a><br>
  <sub>1997 · RPG · Fallout Community Edition · Fallout installation folder</sub>
</p>

fallout1-web is a fork of [Fallout Community Edition](https://github.com/alexbatalov/fallout1-ce)
that runs in the browser: the same engine with SDL2, compiled to WebAssembly with Emscripten.
It is a modified version of the original software, not affiliated with its author or with the
owners of Fallout.

You still need the files from your own copy of the game (GOG, Steam or Epic). The launcher takes your
`Fallout` folder and keeps the game files, your saves and settings in the browser. Nothing is uploaded.

What the web version adds:

- a launcher: game folder import, resolution and pixel doubling (written to `f1_res.ini`)
- saves and `fallout.cfg` kept in IndexedDB, export and import of saves as ZIP (desktop `SAVEGAME` slots work too)
- Exit in the main menu returns to the launcher
- `make` targets for building and serving it (`make web-serve`), and a GitHub Pages deployment

Movies and music play: the engine decodes MVE and ACM itself. The mouse is captured on the first click
(Esc releases it). Not there yet: touch controls. The game files take several hundred MB of browser storage
and memory.

Building it needs Emscripten, Git, Node 24 and npm. The first build fetches [Portarium Web Launcher](https://github.com/portarium/web-launcher) from main.

    make web          # package into out/dist/web/
    make web-serve    # serve it on http://localhost:8000/
    make web-dist     # the files to publish, in out/dist/web/

The rest of this file is the upstream documentation, which still applies to the desktop builds.

Generative AI was used to write the web version.

---

# Fallout Community Edition

Fallout Community Edition is a fully working re-implementation of Fallout, with the same original gameplay, engine bugfixes, and some quality of life improvements, that works (mostly) hassle-free on multiple platforms.

There is also [Fallout 2 Community Edition](https://github.com/alexbatalov/fallout2-ce).

## Installation

You must own the game to play. Purchase your copy on [GOG](https://www.gog.com/game/fallout) or [Steam](https://store.steampowered.com/app/38400). Download latest [release](https://github.com/alexbatalov/fallout1-ce/releases) or build from source. You can also check latest [debug](https://github.com/alexbatalov/fallout1-ce/actions) build intended for testers.

### Windows

Download and copy `fallout-ce.exe` to your `Fallout` folder. It serves as a drop-in replacement for `falloutw.exe`.

### Linux

- Use Windows installation as a base - it contains data assets needed to play. Copy `Fallout` folder somewhere, for example `/home/john/Desktop/Fallout`.

- Alternatively you can extract the needed files from the GoG installer:

```console
$ sudo apt install innoextract
$ innoextract ~/Downloads/setup_fallout_2.1.0.18.exe -I app
$ mv app Fallout
```

- Download and copy `fallout-ce` to this folder.

- Install [SDL2](https://libsdl.org/download-2.0.php):

```console
$ sudo apt install libsdl2-2.0-0
```

- Run `./fallout-ce`.

### macOS

> **NOTE**: macOS 10.11 (El Capitan) or higher is required. Runs natively on Intel-based Macs and Apple Silicon.

- Use Windows installation as a base - it contains data assets needed to play. Copy `Fallout` folder somewhere, for example `/Applications/Fallout`.

- Alternatively you can use Fallout from MacPlay/The Omni Group as a base - you need to extract game assets from the original bundle. Mount CD/DMG, right click `Fallout` -> `Show Package Contents`, navigate to `Contents/Resources`. Copy `GameData` folder somewhere, for example `/Applications/Fallout`.

- Or if you're a Terminal user and have Homebrew installed you can extract the needed files from the GoG installer:

```console
$ brew install innoextract
$ innoextract ~/Downloads/setup_fallout_2.1.0.18.exe -I app
$ mv app /Applications/Fallout
```

- Download and copy `fallout-ce.app` to this folder.

- Run `fallout-ce.app`.

### Android

> **NOTE**: Fallout was designed with mouse in mind. There are many controls that require precise cursor positioning, which is not possible with fingers. Current control scheme resembles trackpad usage:
> - One finger moves mouse cursor around.
> - Tap one finger for left mouse click.
> - Tap two fingers for right mouse click (switches mouse cursor mode).
> - Move two fingers to scroll current view (map view, worldmap view, inventory scrollers).

> **NOTE**: From Android standpoint release and debug builds are different apps. Both apps require their own copy of game assets and have their own savegames. This is intentional. As a gamer just stick with release version and check for updates.

- Use Windows installation as a base - it contains data assets needed to play. Copy `Fallout` folder to your device, for example to `Downloads`. You need `master.dat`, `critter.dat`, and `data` folder. Watch for file names - keep (or make) them lowercased (see [Configuration](#configuration)).

- Download `fallout-ce.apk` and copy it to your device. Open it with file explorer, follow instructions (install from unknown source).

- When you run the game for the first time it will immediately present file picker. Select the folder from the first step. Wait until this data is copied. A loading dialog will appear, just wait for about 30 seconds. The game will start automatically.

### iOS

> **NOTE**: See Android note on controls.

- Download `fallout-ce.ipa`. Use sideloading applications ([AltStore](https://altstore.io/) or [Sideloadly](https://sideloadly.io/)) to install it to your device. Alternatively you can always build from source with your own signing certificate.

- Run the game once. You'll see error message saying "Could not find the master datafile...". This step is needed for iOS to expose the game via File Sharing feature.

- Use Finder (macOS Catalina and later) or iTunes (Windows and macOS Mojave or earlier) to copy `master.dat`, `critter.dat`, and `data` folder to "Fallout" app ([how-to](https://support.apple.com/HT210598)). Watch for file names - keep (or make) them lowercased (see [Configuration](#configuration)).

### Web (experimental)

Run `make web-serve` with Emscripten, Node 24, Git and npm installed.
`make web-build` builds the engine alone. `make web-dist` type-checks the
adapter and packages a standalone site in `out/dist/web`. Set
`LAUNCHER_DIR` to a local launcher checkout for development. The default
checkout is cached in `out/web-launcher`. Update it with
`git -C out/web-launcher pull --ff-only`.

With the server running and Chrome installed, run `node web/smoke.mjs`
to check the legacy installation, settings, IDBFS persistence and ZIP exchange
using synthetic files in a fresh profile. To verify the actual SDL renderer at
2× pixel density, run `FALLOUT_DIR="/path/to/Fallout" node web/render.mjs`.
This test switches the browser offline before selecting game files.

Open `http://localhost:8000/` and choose your `Fallout` folder. The game files are copied into the browser's private storage once (OPFS), saved games and `fallout.cfg` are kept in IndexedDB. Exit in the main menu returns to the launcher page.

The launcher also has:

- Settings include resolution and pixel doubling. Fit scales the original 640×480 image to fill the browser window while preserving its aspect ratio. Move the pointer to the top edge or press Shift+Tab to reveal the controls. Smaller presets keep a thin frame with the build version underneath. The controls appear on demand in both modes. Only presets that fit the current window are listed. Fixed resolutions allow a larger game world with the original menu centered. They are remembered by the browser and written to `f1_res.ini` (always windowed) before the game starts.
- Saved games: export to a `.zip` and import from a `.zip` (from Export, or of a desktop `SAVEGAME` folder). Saves found in the chosen game folder can also be imported after confirmation. A save whose slot is taken moves to a free slot of the ten.

The previous launcher’s OPFS installation, IDBFS slots and configuration remain accessible on the same origin. Export saves before changing browser profiles or moving to a different site. The cover is the [gallery screenshot](https://github.com/ai-pavel/ai-pavel.github.io#screenshot-credits).

This fork's CI only builds and publishes the web version ([`pages.yml`](.github/workflows/pages.yml)); see upstream for the desktop and mobile builds.

## Configuration

The main configuration file is `fallout.cfg`. There are several important settings you might need to adjust for your installation. Depending on your Fallout distribution main game assets `master.dat`, `critter.dat`, and `data` folder might be either all lowercased, or all uppercased. You can either update `master_dat`, `critter_dat`, `master_patches` and `critter_patches` settings to match your file names, or rename files to match entries in your `fallout.cfg`.

The `sound` folder (with `music` folder inside) might be located either in `data` folder, or be in the Fallout folder. Update `music_path1` setting to match your hierarchy, usually it's `data/sound/music/` or `sound/music/`. Make sure it match your path exactly (so it might be `SOUND/MUSIC/` if you've installed Fallout from CD). Music files themselves (with `ACM` extension) should be all uppercased, regardless of `sound` and `music` folders.

The second configuration file is `f1_res.ini`. Use it to change game window size and enable/disable fullscreen mode.

```ini
[MAIN]
SCR_WIDTH=1280
SCR_HEIGHT=720
WINDOWED=1
```

Recommendations:
- **Desktops**: Use any size you see fit.
- **Tablets**: Set these values to logical resolution of your device, for example iPad Pro 11 is 1668x2388 (pixels), but it's logical resolution is 834x1194 (points).
- **Mobile phones**: Set height to 480, calculate width according to your device screen (aspect) ratio, for example Samsung S21 is 20:9 device, so the width should be 480 * 20 / 9 = 1067.

In time this stuff will receive in-game interface, right now you have to do it manually.

## Contributing

Here is a couple of current goals. Open up an issue if you have suggestion or feature request.

- **Update to v1.2**. This project is based on Reference Edition which implements v1.1 released in November 1997. There is a newer v1.2 released in March 1998 which at least contains important multilingual support.

- **Backport some Fallout 2 features**. Fallout 2 (with some Sfall additions) added many great improvements and quality of life enhancements to the original Fallout engine. Many deserve to be backported to Fallout 1. Keep in mind this is a different game, with slightly different gameplay balance (which is a fragile thing on its own).

## License

The source code is this repository is available under the [Sustainable Use License](LICENSE.md).
