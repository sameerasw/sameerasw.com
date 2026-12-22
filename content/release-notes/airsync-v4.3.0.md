---
title: "AirSync v4.3.0"
description: "Live updates, Shizuku clipboard, Seamless file share, Major bug fixes and improvements"
app: "airsync"
version: "v4.3.0"
date: "2026-12-22"
link: "https://sameerasw.com/airsync"
---

<video width="100%" src="https://github.com/user-attachments/assets/d122d54d-28ac-4284-82d2-b1f5f70a29d3"></video>

# What's New?

## General 
- Seamless file share via native mirroring
- Sync existing notifications when connected
- Screen locked status sync between devices
- Clipboard sanitization and sensitive flag
- Improved Quick Share authentications
- Remote control improvements
- Media controls improvements
- Connection improvements
- Throttle media status sync when not updated
- Improved auto re-connect
- Improved hotspot support 
- Explicit play and pause remote input for reliable playback
- Major security review and enforcements
- And more general bug fixes and QoL improvements

## Android
- Live updates
- Shizuku clipboard capture
- Updated island support for Essentials app
- Turn off status notification when inactive
- Strip unnecessary logs
- Fix Quick Share duplicate discovery
- Expose ```PAUSE_SYNC``` and ```RESUME_SYNC``` broadcasts for external app control (Essentials, Tasker etc... )
- Inline store app installs for linked apps

## Mac
### Native Mirror
- Optimize rendering and resource usage
- Mirror keyboard shortcuts
- Dock window to screen edge
- scrcpy server updated to latest
- Remote screen capture with drag and drop

### Other
- macports support for adb and other cli
- Improve ADB wired and wireless mode switching
- Fix menubar overlay screen overflow issues
- Show file browser errors to the user
- Server recovery after wake up
- Update sparkle dependencies
- Bug fixes of clipboard sync and detection, auto updates
- new installer background
- Translations

> # It is highly recommended to update both apps as there will be some incompatibility with older versions.

<div align="center">
<img width="49%" align="center" alt="airsync-island" src="https://github.com/user-attachments/assets/e386a5d2-b7be-4ff1-bd24-f7c4db684937" />
<img width="49%" align="center" alt="airsync-native-mirroring" src="https://github.com/user-attachments/assets/aec56789-d29c-4b73-9dd1-a9bb5a0baff7" />
</div>
<img width="100%" src="https://github.com/user-attachments/assets/dffb5099-c914-43b4-8d33-f2130a9d98ce" />


---

<details>
   <summary><h3>PRs & Contributions</h3></summary>

* security: shell injection in the Telegram notify workflow by @Shengcun-Scanner in https://github.com/sameerasw/airsync-mac/pull/308
* Develop - Optimize native mirror rendering, Mirror keyboard shortcuts, screen lock status sync, native mirror window docking, seamless file sharing, scrcpy server update, improve adb mode switching and more by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/330
* Fix remote trackpad cursor drifting on multi-display setups by @hrsong99 in https://github.com/sameerasw/airsync-mac/pull/310
* Ignore SIGPIPE; don't ping sessions that were already removed by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/313
* Quick Share auto-accept: also require the sender's address to match the phone by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/314
* Don't forward automatic play/pause when the audio output changes by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/315
* Sensitive clipboard: honour the "sensitive" flag in both directions by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/316
* Remove legacy WebSocket file transfer; send files via Quick Share by @eisenbruch in https://github.com/sameerasw/airsync-mac/pull/318
* Build clipboard and media-response JSON with JSONSerialization by @eisenbruch in https://github.com/sameerasw/airsync-mac/pull/319
* Accept whole-number mouse move/scroll deltas from the phone by @eisenbruch in https://github.com/sameerasw/airsync-mac/pull/320
* Show file-browser errors from the phone by @eisenbruch in https://github.com/sameerasw/airsync-mac/pull/321
* Start volume monitoring on the main thread by @eisenbruch in https://github.com/sameerasw/airsync-mac/pull/322
* Keep the menu bar panel on screen near the edge by @breakzplatform in https://github.com/sameerasw/airsync-mac/pull/324
* Show the menu bar while a window is open and leave Cmd-Tab when it closes by @breakzplatform in https://github.com/sameerasw/airsync-mac/pull/326
* Fix crash in BonjourServiceAdvertiser.stop() after wake by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/327
* Develop - clipboard sanitization and sensitive flag, QS authentications, Remote control improvements, Media controls improvements, Fix menubar overlay issues, Connection improvements, Show file browser errors,  by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/331
* New Crowdin updates by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/329
* Develop - Translations by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/332
* Send media status on real changes and seeks, not every position tick by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/333
* Recover the WebSocket server after boot, wake and network loss #224 by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/334
* Develop - server recovery after wake up, throttle media status sync by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/335
* Clipboard from Android: no notification with the copied text; BLE uses the same path by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/337
* Updater: skip the launch check when automatic checks are off by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/338
* Keep a phone that reconnected while the server restart was pending by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/339
* Reconnect to a known phone on a network new to the Mac by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/340
* Find the phone on its own hotspot: it is the network's router by @coredo-eu in https://github.com/sameerasw/airsync-mac/pull/341
* Develop - Sync existing notifications, Update sparkle dep, bug fixes of clipboard, auto updates, quick share, reconnect, hotspot and more fixes by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/342
* Security/mac crypto by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/343
* Develop - Security fixes by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/344
* Develop - bump req Android version, force update onboarding, macports support by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/345
* chore: update background image and DMG layout configuration by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/346
* Develop - fix existing notifications getting cleared and translations by @sameerasw in https://github.com/sameerasw/airsync-mac/pull/348

 </details>

## New Contributors
* @Shengcun-Scanner made their first contribution in https://github.com/sameerasw/airsync-mac/pull/308
* @hrsong99 made their first contribution in https://github.com/sameerasw/airsync-mac/pull/310
* @coredo-eu made their first contribution in https://github.com/sameerasw/airsync-mac/pull/313
* @eisenbruch made their first contribution in https://github.com/sameerasw/airsync-mac/pull/318
* @breakzplatform made their first contribution in https://github.com/sameerasw/airsync-mac/pull/324

**Full Changelog**: https://github.com/sameerasw/airsync-mac/compare/v4.2.0...v4.3.0


---

<p align="center">
  <a href="https://www.reddit.com/r/MadebySameerasw"><img  width="49%"  alt=" reddit-banner" src="https://github.com/user-attachments/assets/a5197458-d64a-4c6a-a6a3-9e1f36030205" /></a>
  <a href="https://t.me/tidwib"><img  width="49%"  alt=" telegram-banner" src="https://github.com/user-attachments/assets/425b3cc1-9ac6-46ec-8f48-71c7af9c9ca2" /></a>
</p>

> **Visit the website:** [sameerasw.com/airsync](https://sameerasw.com/airsync)
> **Help translating the app:** [Crowdin](https://crowdin.com/project/airsync)
> **More projects:** [sameerasw.com](https://sameerasw.com/#updates)
> **Show some love:** [buymeacoffee](https://buymeacoffee.com/sameerasw) | [GitHub Sponsor](https://github.com/sponsors/sameerasw)
> 
> <img width="400" alt="madeby Medium" src="https://github.com/user-attachments/assets/cea162a1-4cbb-4b5b-b21b-80be522ab646" />

