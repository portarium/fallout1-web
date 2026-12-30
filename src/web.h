#ifndef FALLOUT_WEB_H_
#define FALLOUT_WEB_H_

// CE: Hooks for the web build (Emscripten), implemented by `web/adapter.ts`.
// They do nothing on other platforms.

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#endif

namespace fallout {

// Flushes saved games and `fallout.cfg` to persistent browser storage
// (IndexedDB) right away, so a save made just before closing the tab is kept.
inline void webPersistStorage()
{
#ifdef __EMSCRIPTEN__
    EM_ASM({
        if (Module.webPersistStorage) {
            Module.webPersistStorage();
        }
    });
#endif
}

// Tells the page the game has ended (main menu Exit, `exit`). The browser
// runtime is kept alive, without this the page would just stay black.
inline void webNotifyQuit()
{
#ifdef __EMSCRIPTEN__
    EM_ASM({
        if (Module.webQuit) {
            Module.webQuit();
        }
    });
#endif
}

} // namespace fallout

#endif /* FALLOUT_WEB_H_ */
