---
title: "Essentials v23.3"
description: "Island on Google Play, Performance improvements, WearOS updates, Full builds and more"
app: "essentials"
version: "v23.3"
date: "2026-12-30"
link: "https://github.com/sameerasw/essentials/releases/tag/v23.3"
---

# NOTICE: This update will remove Island and Duo from the Essentials app if you update via the in-app updater. There is another FULL version of Essentials which also continue to include Island and Duo by integrating ```island-core``` library.

Best of both worlds as from now on you have the choice to use Essentials with separate Island app or not. 

<p align="center">
   <img width="50%" src="https://github.com/user-attachments/assets/fa6aa649-0473-483a-9b14-a57dac386b9e" />
</p>

# What's New?
## Island
- [Island app is coming to Play Store!](https://github.com/sameerasw/Island)
- Island bouncy physics and haptics
- Major island performance improvements
- More media player and system screen recorder support
- [Fix island OTP detection accuracy](https://sameerasw.com/island/open/notifications/otp_enabled)
- Around 50% memory usage improvements with Island
- [Island live updates app filter](https://sameerasw.com/island/open/plugins/live_updates/action_select_apps)
- [Island category based notification filter](https://sameerasw.com/island/open/notifications/notif_filter_apps)
- [Island motion blur](https://sameerasw.com/island/open/visuals/motion_blur)
- Island was moved into the island-core library in Island app
- Island in-app translation support using Essentials
- [Essentials alerts in Island](https://sameerasw.com/island/open/plugins/com.sameerasw.essentials)
- [Match duo outline color](https://sameerasw.com/island/open/duo/outline_enabled)

## WearOS
- [Unlink watch option](https://sameerasw.com/essentials/open/watch)
- [Custom watch controls](https://sameerasw.com/essentials/open/watch-controls)
- [Watch calendar customization](https://sameerasw.com/essentials/open/calendar-sync)
- [Watchface glow customization](https://sameerasw.com/essentials/open/complications)
- [Watch material you](https://sameerasw.com/essentials/open/complications)
- Spectrum color picker
- Active watchface detection

## More
- [Default and full build flavors and flavor based update checking](https://sameerasw.com/essentials/open/settings/check_for_updates)
- CI builds for lite flavor
- Translation sync to the library
- [External link shortener](https://github.com/Balajitechlabs/btl-link-app) by @Balajitechlabs 
- [Fix searchbar replacement for other users](https://sameerasw.com/essentials/open/pixel-searchbar) (May need a launcher restart)
- [Backup QS tiles added from export backup file](https://sameerasw.com/essentials/open/settings/backup) by @isaacsa51
- [DIY advanced notification detection](https://sameerasw.com/essentials/open/tab/diy) by @isaacsa51 
- [Biometric only unlock](https://sameerasw.com/essentials/open/biometrics-only)
- [Fallback to notification service for modes](https://sameerasw.com/essentials/open/tab/modes)
- [Freeze system app hidden hint](https://sameerasw.com/essentials/open/freeze)
- [Multi select freeze and tags](https://sameerasw.com/essentials/open/freeze)
- Prevent bulk freeze resetting order
- Fix mid animation predictive back
- Fix check mark on toggles contrast
- Translations
- And more fixes

---


> ### You can follow below instructions to join closed testing of new Island app.
> 
> 1. First join this [Google group](https://groups.google.com/u/0/g/madebysameerasw).
> 
> 2. Then,
>    - You can [start testing Island from here ](https://play.google.com/store/apps/details?id=com.sameerasw.island)
>    - Or [here on web](https://play.google.com/apps/testing/com.sameerasw.island)
> 
> _Make sure the external integration apps are up to date to support the new app. Some apps may take a bit of time to get support._
> <img width="1014" height="416" alt="telegram-cloud-photo-size-5-6149732185750050896-y" src="https://github.com/user-attachments/assets/1a23a0cd-514e-4333-915d-910e8ee48cc8" />

> Many of you been asked and begging for the app to be on play store. There were decisions needed to pick as this is a major refactor and makes them two apps rather than one but I think with the improvements of the new SDK platform and integrations now they works together just as one. 
> 
> Try out and share your thoughts. No idea how to proceed with Essentials app itself yet but we'll figure out something. Your data will be smoothly migrated and the Island app includes Duo as well. 
>  <img width="1280" height="714" alt="island" src="https://github.com/user-attachments/assets/4a917b82-c9a9-4e84-9ad5-3ceb0e3d6726" />

### About the new release APK files:
- ```app-release.apk``` - The ```Default``` variant does not include Island or Duo but will integrate with the external app
- ```app-release-full.apk``` - The ```Full``` variant includes built-in Island and Duo

---

# What's New in Island?
- Fix Samsung screen recorder navigation detection
- Fix opening notification shade from brief
- Dismiss notif from catchup fix
- Charging assistant plugin for Nothing
- Fix hide items on launcher
- Fix Duo dots stroke overlap
- And more

---

# What's New in WearOS?
- In-app updates using package manager installs
- Monitor active watchface
- Custom Android controls support
- State based custom controls support
- Watch phone battery complication icon settings
- Hide calendar events from at a glance
- View calendar events on phone
- Custom icons and colors for calendar events 
- Fix long titles in at a glance cause text clipping
- Show only ongoing calendar events
- Improve next alarm changes
- Fix accent color for watchface complications (non WFF)
- Move date to top when no at a glance (non WFF)
- View and hide calendar events from schedule
- Custom event icon and color support
- Glow image support
- Colored glow
- Material you complciations
- New complications - Watch battery, Glow background and date
- Update complication icons and tile preview

<img width="100%" alt="watch-ss" src="https://github.com/user-attachments/assets/3748fed4-a47b-4539-86df-65e6430012a7" />

---

> Essentials watchface update is stuck in review for days now. I will publishg once approved or otherwise we may not be able to do so this year :(

---

<details>
   <summary><h3>PRs & Contributions</h3></summary>

* Feat/external link shortener by @sameerasw in https://github.com/sameerasw/essentials/pull/2190
* fix: Upstream missed changes by @sameerasw in https://github.com/sameerasw/essentials/pull/2192
* feat(qs_tiles): backup tiles added from export backup file by @isaacsa51 in https://github.com/sameerasw/essentials/pull/2185
* fix(island): filter links, phone numbers & non-OTP codes in island by @isaacsa51 in https://github.com/sameerasw/essentials/pull/2206
* feat: add DIY notification content filters and dismiss notification action by @isaacsa51 in https://github.com/sameerasw/essentials/pull/2209
* Develop - New external link shortener, Island haptics and physics, QS tile backup and restore, Fix OTP false detection, DIY in-depth notification triggers  by @sameerasw in https://github.com/sameerasw/essentials/pull/2213
* Develop - More media app and screen recorder support for island, Link action sheet options update, Improve missing island horizontal padding, Support for external Island app, Fix check mark toggle color contrast, major island performance improvements and more by @sameerasw in https://github.com/sameerasw/essentials/pull/2220
* fix: link shorteners deep link by @sameerasw in https://github.com/sameerasw/essentials/pull/2221
* Develop - Island secondary bubble improvements and easing, Live updates app filter, category based notification filter, Island motion blur and fix searchbar replacement by @sameerasw in https://github.com/sameerasw/essentials/pull/2231
* Develop - Nuke island and duo and default and full build flavors, Island removal notice and update checking improvements by @sameerasw in https://github.com/sameerasw/essentials/pull/2232
* Develop - Island in-app translation support, CI builds for lite flavor by @sameerasw in https://github.com/sameerasw/essentials/pull/2234
* Develop - Translation sync and improvements by @sameerasw in https://github.com/sameerasw/essentials/pull/2235
* Develop - Fix resource leak causing island lag, Essentials alerts in Island, Match duo outline color, Load BT devices async, Fix some broken deep links, Unlink watch option, Fix mid animation predictive back by @sameerasw in https://github.com/sameerasw/essentials/pull/2248
* Develop - Move island network to island lib, Prevent bulk freeze resetting order, Version bump by @sameerasw in https://github.com/sameerasw/essentials/pull/2252
* Develop - Freeze system app hidden hint, Fix samsung recorder in island, multi select freeze and tags, Active watchface detection, Custom watch controls, Watch calendar customization, Watchface glow customization, Watch material you, Spectrum color picker and more by @sameerasw in https://github.com/sameerasw/essentials/pull/2264
* Community translations by @Fuchs23 by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2238
* Community translations by @elecsis-gamer by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2240
* Community translations by @OrdinaryPerson0 by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2255
* Community translations by @farizialfar by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2259
* Community translations by @SoftwareType by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2270
* Community translations by @operaroblox9441 by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2271
* Community translations by @xpym4ik by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2272
* Community translations by @Pink7rousers by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2274
* Community translations by @MarcinKrzemieniewski by @github-actions[bot] in https://github.com/sameerasw/essentials/pull/2276
* Develop - Multi-app DIY trigger, Biometric only unlock, Fallback to notification service for modes, Translations by @sameerasw in https://github.com/sameerasw/essentials/pull/2277
* Develop - BTL app as island app, Update what's new by @sameerasw in https://github.com/sameerasw/essentials/pull/2278

</details>

**Full Changelog**: https://github.com/sameerasw/essentials/compare/v23.2...v23.3

---

<p align="center">
  <a href="https://www.reddit.com/r/MadebySameerasw"><img  width="49%"  alt=" reddit-banner" src="https://github.com/user-attachments/assets/a5197458-d64a-4c6a-a6a3-9e1f36030205" /></a>
  <a href="https://t.me/tidwib"><img  width="49%"  alt=" telegram-banner" src="https://github.com/user-attachments/assets/425b3cc1-9ac6-46ec-8f48-71c7af9c9ca2" /></a>
</p>

> **Visit the website:** [sameerasw.com/essentials](https://sameerasw.com/essentials)
> **About Essentials:** [README](https://github.com/sameerasw/essentials#navigation)
> **More projects:** [sameerasw.com](https://sameerasw.com/#updates)
> **Show some love:** 
> <a href="https://buymeacoffee.com/sameerasw"><img width="130" alt="buymeacoffee Small" src="https://github.com/user-attachments/assets/a9d92253-d41e-4281-8cb3-13cac6cdab57" /></a> <a href="https://github.com/sponsors/sameerasw"><img width="130" alt="github-sponsor Small" src="https://github.com/user-attachments/assets/42c3cf2c-3eba-4450-9110-d1d4bd1f41e4" /></a>
> 
> <img width="400" alt="madeby Medium" src="https://github.com/user-attachments/assets/cea162a1-4cbb-4b5b-b21b-80be522ab646" />