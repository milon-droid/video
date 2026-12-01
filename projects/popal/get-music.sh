#!/usr/bin/env bash
# Музыка ПОПАЛ (OpenGameArt, все треки CC0 — фильтр лицензии CC0 на сайте, проверено 2026-12-01). Скачать в assets/music/lib/
set -e; d="$(dirname "$0")/assets/music/lib"; mkdir -p "$d"
get() { [ -s "$d/$1" ] || curl -sSL "$2" -o "$d/$1"; }
get the-fridge-is-hungry.ogg https://opengameart.org/sites/default/files/the_fridge_is_hungry.ogg   # opengameart.org/content/the-fridge-is-hungry (congusbongus)
get comedy-funny-background-song.mp3 https://opengameart.org/sites/default/files/acoustic_comedy.mp3   # opengameart.org/content/comedy-funny-background-song (Almitory)
get the-rush.mp3 https://opengameart.org/sites/default/files/The%20Rush_2.mp3   # opengameart.org/content/the-rush (tebruno99)
get heavenly-loop.ogg https://opengameart.org/sites/default/files/Heavenly%20Loop_0.ogg   # opengameart.org/content/heavenly-loop (isaiah658)
get heaven-theme-loop.ogg https://opengameart.org/sites/default/files/heaven_in_game.ogg   # opengameart.org/content/heaven-theme-loop (beardalaxy)
get happy-adventure-loop.mp3 https://opengameart.org/sites/default/files/happy_adveture.mp3   # opengameart.org/content/happy-adventure-loop (TinyWorlds)
get fantasy-orchestral-theme.mp3 https://opengameart.org/sites/default/files/FantasyOrchestralTheme_1.mp3   # opengameart.org/content/fantasy-orchestral-theme (Joth)
get the-field-of-dreams.mp3 https://opengameart.org/sites/default/files/the_field_of_dreams.mp3   # opengameart.org/content/the-field-of-dreams (pauliuw)
get fast-fight-battle-music.wav https://opengameart.org/sites/default/files/fight.wav   # opengameart.org/content/fast-fight-battle-music (Bonsaiheldin)
get sinister-abode.wav https://opengameart.org/sites/default/files/sinister_abode.wav   # opengameart.org/content/sinister-abode (Zane Little Music)
get the-true-villain-emerges.wav https://opengameart.org/sites/default/files/the_true_vilian_emerges.wav   # opengameart.org/content/the-true-villain-emerges (Umplix)
get evil-deed.wav https://opengameart.org/sites/default/files/evil_deed.wav   # opengameart.org/content/evil-deed (Umplix)
get town-theme-rpg.mp3 https://opengameart.org/sites/default/files/TownTheme.mp3   # opengameart.org/content/town-theme-rpg (cynicmusic)
get tragic-ambient-main-menu.ogg https://opengameart.org/sites/default/files/ambientmain_0.ogg   # opengameart.org/content/tragic-ambient-main-menu (HaelDB)
