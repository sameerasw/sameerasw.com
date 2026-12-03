---
title: "Essentials v22.0"
description: "An Year of Essentials! A lot of New Features, Cool Stuff and Fixes in v22.0"
app: "essentials"
version: "v22.0"
date: "2026-12-04"
link: "https://github.com/sameerasw/essentials/releases/tag/v22.0"
---

<img width="100%" src="https://github.com/user-attachments/assets/81c87b3f-18d0-4446-8d3f-77d79db0892d" />

> ### Thanks to the users, testers, stargazers, contributors, translators and everyone for the continuous support and feedback! Bringing you a lot of new goodies this time to start the holiday season. Enjoy! <3

# What's New?
- Modes
- App Ops
- Daily, custom wallpaper or album art as live wallpaper with dock, clock, blur and zoom
- App themes and customization
- Toolbar customizations
   - Long press toolbar to customize
   - Animated toolbar icons
- What's new indication
- App tour tooltips
- System font option
- New splash screen and logos
- Stay on weak wifi
- Audio focus toggle in per-app audio settings
- Add config share and import with community for,
   - Island
   - Duo
   - Statusbar icons
   - DIY
- Island
   - VPN in island
   - Keep island backdrop blur enabled even if unsupported
   - add icon-only display option for calendar island plugin
   - increase maximum island items limit from 4 to 6
   - add option to extend island timeout until marquee finishes
   - add persistent order feature for island
   - Clear notifications from brief
   - Common launcher, rotation and chip settings
   - Add [Minus](https://github.com/isaacsa51/Minus) to island apps list
   - Island animations on state change
   - Disable camera gap option
   - Match island swipe media skip to global media controls
   - Fix network icon overlap
   - Update notification carousel ordering
- Shut up custom settings
- Easily add new freezing apps
- Migrate album art wallpaper to wallpaper settings
- Use today's wallpaper for AOD option if live wallpaper is set
- New bottom sheets design
- Unified calendar service
- flexible sizes for widget stack pages
- SheverySDK
- Optimize freeze app grid and other UI performance
- Dark theme and show taps on screen automations
- Align per-app volume button right
- Fix GenAI memory leaks
- Fix essentials app filter for launcher
- Fix activity picker for overlays
- Fix freeze apps backup
- Force dismiss notifications from island
- Volume level in per-app overlay
- Preserve statusbar shell commands
- Xiaomi pop up permission fix
- Foreground service start fix
- Fix null crashes in island plugin
- Pixel searchbar warning info
- Long press nfc tile to open settings
- Improve concurrency
- Remove watch wireless debugging feature to avoid network dialog spam.
- Translations and more

---

<img width="100%" src="https://github.com/user-attachments/assets/5f55798f-e880-4365-a74c-3be43751808d" />
<img width="100%" src="https://github.com/user-attachments/assets/6537a1ad-b475-4814-9e66-fe1be606061d" />
<img width="49%" src="https://github.com/user-attachments/assets/1ecb504b-c9b7-45af-aff8-5825273d5997" />
<img width="49%" src="https://github.com/user-attachments/assets/929109cb-4851-4a76-9cf4-d55eb090cfc9" />
<img width="32%" src="https://github.com/user-attachments/assets/584a1ce2-338a-4eee-9fcb-e3eb38bf37d0" />
<img width="66%" src="https://github.com/user-attachments/assets/861cdb3f-1810-4d99-9ce0-ceba0c2b2ef3" />


---

<details>
   <summary><h3>PRs & Contributions</h3></summary>

* Develop - widget stack pages flexible sizes, island known providers, persistent island order, island text based scaling, keep peed while marquee option, island items up to 6, icon only calendar by @sameerasw in https://github.com/sameerasw/essentials/pull/1863
* Develop - Config share for island, duo and statusbar by @sameerasw in https://github.com/sameerasw/essentials/pull/1864
* feat(island): add Minus app to known providers by @isaacsa51 in https://github.com/sameerasw/essentials/pull/1872
* fix: widget stack blank with Glance widgets like Spotify by @jawzf in https://github.com/sameerasw/essentials/pull/1876
* feat(island): animate island on battery, calls & sound mode changes by @isaacsa51 in https://github.com/sameerasw/essentials/pull/1614
* Develop - island animations, freeze apps by selected tags, fix island battery icon, fix island item counts, add shevery api, minus in island, island bond scale and portrait support, fix notification dismiss breaks island, dark theme and show taps automations, align per-app volume right, fix glance widget stacks and more by @sameerasw in https://github.com/sameerasw/essentials/pull/1877
* Develop - caffienate and app volume external controls, custom color themes and system font, fix bubble dismiss in island, disable camera gap, fix media swipe, fix network icon overlap, update notification carousel ordering, align duo time, full screen interaction for overlaps, island collapse animation easing, control brief calendar availability and version bump by @sameerasw in https://github.com/sameerasw/essentials/pull/1900
* Develop - Keep on island blur, bottom toolbar customizations, Modes, Unified calendar service and more by @sameerasw in https://github.com/sameerasw/essentials/pull/1907
* Develop - fix editor predictive back, updated bottom toolbar and animations, long press toolbar to edit, essentials header animation, animated toolbar icons, app tour by @sameerasw in https://github.com/sameerasw/essentials/pull/1911
* Develop - translations by @sameerasw in https://github.com/sameerasw/essentials/pull/1912
* Develop - toolbar labels, new splash screen, updated in-app logo use, welcome message header option, shut up custom settings, clear notifications from brief, force turn off statusbar aware island, VPN in island by @sameerasw in https://github.com/sameerasw/essentials/pull/1915
* Feat/oneui by @sameerasw in https://github.com/sameerasw/essentials/pull/1916
* Develop - OneUI desing by @sameerasw in https://github.com/sameerasw/essentials/pull/1932
* Develop - SheverySDK, Freeze app shizuku permission request, island calendar event strip HTML, Audio focus, App ops by @sameerasw in https://github.com/sameerasw/essentials/pull/1933
* Develop - Customization settings re-organization, What's new indication, Updated welcome screens, Easily add new freezing apps by @sameerasw in https://github.com/sameerasw/essentials/pull/1939
* feat: add bypass logic for approved PRs in feature gate workflow by @sameerasw in https://github.com/sameerasw/essentials/pull/1940
* Develop - translations by @sameerasw in https://github.com/sameerasw/essentials/pull/1941
* refactor: optimize FreezeGridUI with LazyColumn and derived state for… by @sameerasw in https://github.com/sameerasw/essentials/pull/1943
* Develop - daily live wallpaper with dock, clock, blur and zoom, migrate album art wallpaper to wallpaper settings, use today's wallpaper for AOD option, fix GenAI leaks and shevery crash, fix toolbar padding and animation freeze, generalize bottom sheets with progressive blur and scroll, island launcher / rotation and chip settings, fix essentials app filter for launcher by @sameerasw in https://github.com/sameerasw/essentials/pull/1956
* Develop - Separate wallpaper and aod settings, fix activity pciker for overlays, fix freeze apps backup, improve config import, live wallpaper custom image picker, force dismiss notifications from island, volume level in per-app overlay, preserve statusbar shell commands and translations by @sameerasw in https://github.com/sameerasw/essentials/pull/1970
* Develop - modes external access, hide statusbar on boot, xiaomi pop up permission fix, foreground service start fix, fix null crashes in island plugin, workaround debugging settings modification restrictions, pixel searchbar warning info, long press nfc tile to open settings, version bump by @sameerasw in https://github.com/sameerasw/essentials/pull/1971
* Develop - stay on weak wifi, improve concurrency, disable whats new animation on power saving, re-use DIY editor for app-ops, remove watch wireless debugging feature and version bump by @sameerasw in https://github.com/sameerasw/essentials/pull/1979

</details>

**Full Changelog**: https://github.com/sameerasw/essentials/compare/v21.3...v22.0

---

<p align="center">
  <a href="https://www.reddit.com/r/MadebySameerasw"><img  width="49%"  alt=" reddit-banner" src="https://github.com/user-attachments/assets/a5197458-d64a-4c6a-a6a3-9e1f36030205" /></a>
  <a href="https://t.me/tidwib"><img  width="49%"  alt=" telegram-banner" src="https://github.com/user-attachments/assets/425b3cc1-9ac6-46ec-8f48-71c7af9c9ca2" /></a>
</p>

> **Visit the website:** [sameerasw.com/essentials](https://sameerasw.com/essentials)
> **About Essentials:** [README](https://github.com/sameerasw/essentials#navigation)
> **More projects:** [sameerasw.com](https://sameerasw.com/#updates)
> **Show some love:** 
> <a href=https://buymeacoffee.com/sameerasw><img width="130" alt="buymeacoffee Small" src="https://github.com/user-attachments/assets/a9d92253-d41e-4281-8cb3-13cac6cdab57" /></a> <a href="https://github.com/sponsors/sameerasw"><img width="130" alt="github-sponsor Small" src="https://github.com/user-attachments/assets/42c3cf2c-3eba-4450-9110-d1d4bd1f41e4" /></a>
> 
> <img width="400" alt="madeby Medium" src="https://github.com/user-attachments/assets/cea162a1-4cbb-4b5b-b21b-80be522ab646" />