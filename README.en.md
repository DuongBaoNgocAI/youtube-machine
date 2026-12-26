# YouTube Machine

<img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/bia-3d.jpg" alt="Frames from 3D films made with YouTube Machine" width="100%">

**A start-to-finish workflow for building a YouTube channel, from zero to a published video, run by an AI assistant on your own computer.**

Version 1.9.0 · Published by AI CỘNG VN · [Tiếng Việt](README.md)

YouTube Machine is a set of 29 skills for AI coding assistants that run on your machine. It works best with Claude Code. The skills take you through every step, from picking a niche to publishing a video and learning from real analytics. Before each step, the assistant asks you a few questions, so the channel ends up reflecting your own choices. Everything is saved in a per-channel folder, so you can pick up where you left off at any time.

> The skill content is served from a server through the **YTM Gateway** (Cổng YTM). This repository contains only the framework, tools and templates. To use it, you sign in with the Gmail account registered at AIcong.vn. A new Gmail account gets a 3-day trial on 1 computer. Plans are listed at [tool.aicong.vn/youtube-machine](https://tool.aicong.vn/youtube-machine/).
>
> The assistant talks to you in Vietnamese. Content for your audience is written in your channel's language.

**Jump to:** [Sample videos](#sample-videos) · [Features](#features) · [What's new](#whats-new) · [Installation](#installation) · [Usage](#usage)

---

## Sample videos

These are frames taken straight from videos the author made with this workflow in November and December 2026. On-screen text is mostly Vietnamese.

### One-take 3D films

8 science films with visuals built entirely in code (Three.js). The camera travels in one continuous move with no visible cuts. No AI video clips are used, so they cost no video generation credits.

> **New in 1.7.0.** The `yt-07p-phim-3d` step makes this kind of film: ask for "phim 3D" (3D film) or "bên trong X" (inside X) to start. It is a trial release, 16:9 only, best for films of about 1 minute. The kit includes the code of 5 films for the assistant to learn from: black hole, Mariana, hurricane, watch and Earth.

#### From galaxy to quark

56 seconds. Starts at the Milky Way, passes through an iris, a blood vessel, a cell and DNA, and ends inside a proton.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-thien-ha-hong-cau.jpg" alt="Drifting among red blood cells" width="100%"><br><sub>Drifting among red blood cells</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-thien-ha-nhan-te-bao.jpg" alt="Cell nucleus" width="100%"><br><sub>Cell nucleus</sub></td>
</tr>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-thien-ha-adn.jpg" alt="DNA strand" width="100%"><br><sub>DNA strand</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-thien-ha-proton.jpg" alt="Three quarks inside a proton" width="100%"><br><sub>Three quarks inside a proton</sub></td>
</tr>
</table>

#### Falling into a black hole

55 seconds. Light bends around the hole while the camera skims the gas disk and crosses the event horizon.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-ho-den-luot-dia-khi.jpg" alt="Skimming the gas disk" width="100%"><br><sub>Skimming the gas disk</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-ho-den-chan-troi.jpg" alt="Close to the event horizon" width="100%"><br><sub>Close to the event horizon</sub></td>
</tr>
</table>

#### Down to the bottom of the Mariana Trench

64 seconds. Follows a submersible from the surface to almost 11 km, with a running depth and pressure gauge.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-mariana-sua.jpg" alt="Glowing jellyfish in the twilight zone" width="100%"><br><sub>Glowing jellyfish in the twilight zone</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-mariana-ca-can-cau.jpg" alt="Anglerfish at 3,000 m" width="100%"><br><sub>Anglerfish at 3,000 m</sub></td>
</tr>
</table>

#### Inside a hurricane

58 seconds. Dives from orbit, punches through the eyewall and flies into the calm eye.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-bao-mat-bao.jpg" alt="The eye from above" width="100%"><br><sub>The eye from above</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-bao-may-bay.jpg" alt="A plane inside the eye" width="100%"><br><sub>A plane inside the eye</sub></td>
</tr>
</table>

#### A mechanical watch, taken apart

62 seconds. The movement explodes into layers, the camera weaves through the gears, then it all reassembles.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-dong-ho-bung-lop.jpg" alt="Exploded view" width="100%"><br><sub>Exploded view</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-dong-ho-banh-rang.jpg" alt="The gear train" width="100%"><br><sub>The gear train</sub></td>
</tr>
</table>

#### Inside a chip

67 seconds. Shrinks from a phone down to one transistor and single silicon atoms.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-chip-mat-chip.jpg" alt="The die and its functional blocks" width="100%"><br><sub>The die and its functional blocks</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-chip-bong-ban-dan.jpg" alt="A single transistor" width="100%"><br><sub>A single transistor</sub></td>
</tr>
</table>

#### Through the Earth

59 seconds. Crust, mantle, outer core and inner core, then back out to the magnetic field.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-long-dat-bon-lop.jpg" alt="The four main layers" width="100%"><br><sub>The four main layers</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-long-dat-tu-truong.jpg" alt="The magnetic shield" width="100%"><br><sub>The magnetic shield</sub></td>
</tr>
</table>

#### Follow the water

2 min 34 s, still a draft. Tracks water from a 12th-floor apartment down to a deep tunnel below the city.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-dong-nuoc-ong-dung.jpg" alt="Water dropping down the stack" width="100%"><br><sub>Water dropping down the stack</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-dong-nuoc-duong-ham.jpg" alt="Two trucks drawn to scale" width="100%"><br><sub>Two trucks drawn to scale</sub></td>
</tr>
</table>

### 3D videos with characters: step 7k

`yt-07k-khoi-vuong` builds 3D videos in WebGL from your script and voice-over, on your own machine, with no image credits.

**6 acting styles**, horizontal or vertical. Characters strike poses, change expression and move their lips to the voice.

<img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/7k-6-phong-cach-dien-xuat.jpg" alt="The 6 acting styles in step 7k" width="100%">

**10 block styles**, vertical, for Shorts.

<img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/7k-10-phong-cach-khoi.jpg" alt="The 10 block styles in step 7k" width="100%">

### Other styles

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-tien-quang-truong.jpg" alt="A 7-minute video: 3D scenes show the scale of a number, mixed with archive film and a 2D character" width="100%"><br><sub>A 7-minute video: 3D scenes show the scale of a number, mixed with archive film and a 2D character</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/2d-hoat-hinh-code.jpg" alt="A 26-minute survival story in 2D animation" width="100%"><br><sub>A 26-minute survival story in 2D animation</sub></td>
</tr>
</table>

<img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/2d-than-thoai.jpg" alt="Ancient mythology storytelling" width="100%">
<sub>Ancient mythology storytelling</sub>

---

## What's new

Main changes from 1.3.0 to 1.9.0. The full list is in [CHANGELOG.md](CHANGELOG.md) (Vietnamese).

- **3D animated stories with several characters (1.9.0).** The `yt-07h-hoat-hinh-3d` skill builds stories with acting and dialogue in Three.js, one AI voice per character, with lip sync. No image credits; voices use voice credits.
- **Detailed 3D models with Sculta (1.8.0).** `tools/phim-3d/mo-hinh.mjs` builds structures, tools, vehicles and machines from code, checks the meshes and loads them into the 3D film. Optional; Sculta is downloaded separately once you agree.
- **One-take 3D films (1.7.0).** The `yt-07p-phim-3d` skill writes 3D science films in Three.js, with sound and checks for joins and broken frames. No image credits needed.
- **Keyword radar.** Give it a few seed words and `tools/radar.mjs` collects a few hundred YouTube suggestions, measures this month's views and finds breakout videos on small channels.
- **YouTube Studio import.** Send the zip exported from Studio and `tools/nhap-studio.mjs` matches each video and points to the bottleneck: not being shown, not being clicked, or viewers leaving early.
- **Length based on channel strength.** New channels make shorter videos and only go longer once the numbers show viewers stay.
- **Disk cleanup.** `tools/don-dep.mjs` sorts heavy files into three levels. You can undo while files are still in the trash folder.
- **Works with Codex**, and can **control Blender through MCP** for 3D scenes (optional).

## Features

### Channel setup (done once)

| Step | What it does | Skill |
|---|---|---|
| 0 | Checks your hardware and suggests editing in Blender or CapCut | `youtube-machine` |
| 1 | Picks a niche and target audience, scoring each option | `yt-01-niche` |
| 2 | Researches 5–10 competitor channels: what works and what gaps are left | `yt-02-competitor-research` |
| 3 | Keyword radar: YouTube suggestions, breakout videos on small channels, Google Trends, weekly check | `yt-03-keyword-research` |
| 4 | Builds the brand kit: channel name, handle, SEO description, tags, voice, colors | `yt-04-brand` |
| 4b | Sets a fixed visual style, style lock, character rules and test images | `yt-04b-visual-style` |
| 5 | Gives a channel creation and settings checklist with ready-to-paste text | `yt-05-channel-setup` |
| 6 | Plans the first 30 video ideas and an 8–12 week posting schedule | `yt-06-content-plan` |
| 6b | Reviews policy, music and image copyright, and AI content disclosure | `yt-06b-policy-check` |

### Per video (repeated)

| Step | What it does | Skill |
|---|---|---|
| 6c | Checks demand and locks the title and thumbnail before writing | `yt-06c-demand-check` |
| 7 | Writes a retention-focused script and a clean voice-over file | `yt-07-script` |
| 7b | Produces an AI voice (ElevenLabs), corrected SRT subtitles and chapters | `yt-07b-voice-srt` |
| 7c | Turns each SRT line into a shot with image prompts and consistent characters | `yt-07c-shotlist` |
| 7d | Plans the edit for retention: pacing, twists, music by act | `yt-07d-edit-plan` |
| 7e | Renders the actual video in Blender (automated) or CapCut (manual) | `yt-07e-render` |
| 7m | Creates motion graphics: kinetic type, maps, timelines, counters, diagrams | `yt-07m-motion` |
| Shoot | Plans live-action shoots: teleprompter text, B-roll | `yt-07q-quay` |
| Cut | Edits by transcript, removing bad takes, silences and filler words | `yt-07f-cat-theo-chu` |
| Review | Runs technical checks and verifies the video keeps its promise before publishing | `yt-07x-soat` |
| Shorts | Picks standalone moments, crops them vertical and adds subtitles | `yt-07r-shorts` |
| 7k | Builds 3D videos in WebGL with no image credits: 10 block styles (vertical) and 6 acting styles (16:9 or vertical) | `yt-07k-khoi-vuong` |
| 7p | Makes one-take 3D science films in Three.js, 16:9, with no image credits (trial) | `yt-07p-phim-3d` |
| 7h | Makes 3D animated stories with several speaking characters, one voice each, 16:9, with no image credits (trial) | `yt-07h-hoat-hinh-3d` |
| Thumbnail | Places text correctly and checks it at small size | `yt-08t-thumbnail` |
| 8 | Builds the SEO pack: 5 titles, description, chapters, tags, upload checklist | `yt-08-seo-publish` |
| 9 | Covers the first 48 hours after publishing and what to do when views are low | `yt-09-post-publish` |
| 10 | Reads YouTube Studio exports, finds the bottleneck and adjusts the next video | `yt-10-learning` |

### Support skills

| Skill | What it does |
|---|---|
| `yt-00-folders` | Creates, checks and cleans channel and video folders, and reports disk usage |
| `yt-osint` | Finds open sources, fact-checks claims and locates original material |
| `yt-mo-xe-dung` | Breaks down how a competitor edits a video (cut rhythm, on-screen text, sound) from a link |

### What makes it different

- **Asks before acting.** Each step opens with 2–5 questions that change the result, each with a suggested answer. Questions the assistant already knows the answer to are skipped.
- **Checks demand before effort.** No script gets written until there is a clickable title and thumbnail, and some evidence that people watch the topic.
- **Avoids repeating itself.** There are 16 format recipes (voice-first, visual-first, shoot-first, screen recording, music, data, existing footage…). Every video goes through five value gates. `node tools/chong-lap.mjs` compares a new script against earlier ones.
- **Learns from each channel.** Real numbers go into `learnings.md`, and every later step reads that file first.
- **Visual reports.** At each decision point, the assistant writes a short HTML page with option cards and data tables.
- **Multiple channels.** Each channel has its own folder under `channels/`, with its own progress.

---

## Requirements

- Windows 10 or 11. macOS and Linux work partially.
- [Node.js](https://nodejs.org) (LTS).
- Claude Code, the Claude desktop app (Code tab), or Codex (CLI, Codex app, Codex extension for VS Code). Gemini CLI and Google Antigravity can read the skills; YTM Gateway setup for them is coming in a later release.
- An internet connection and a Gmail account registered at AIcong.vn.
- Plenty of free disk space. Each video typically takes 1–4 GB.

## Installation

**Option 1: git**

```powershell
git clone https://github.com/DuongBaoNgocAI/youtube-machine.git D:\YoutubeMachine
```

**Option 2: zip.** Click **Code → Download ZIP** on this page and extract it to a short path without special characters, for example `D:\YoutubeMachine`.

Then open the folder in Claude Code (or set it as the working folder in the Claude app's Code tab). When asked whether to use the `ytm` MCP server, approve it. If you are not asked, run this in the folder and restart Claude:

```powershell
claude mcp add ytm -- node tools/ytm-cong.mjs
```

### Using Codex

Codex does not pick up the MCP server config in the skill folder, so connect the YTM Gateway once. Open PowerShell in the skill folder and run:

```powershell
node tools/cai-codex.mjs
```

This adds a `ytm` entry to `%USERPROFILE%\.codex\config.toml` with full paths to Node and the skill folder, and gives the sign-in tool enough time for you to pick a Gmail account. Quit Codex completely, reopen it in the skill folder and say "bắt đầu" (start). Run the command again if you move the folder; `node tools/cai-codex.mjs --go` removes the entry.

**If Codex still cannot sign in** (timeout, no browser, sandbox), sign in from PowerShell in the skill folder:

```powershell
node tools/ytm-cong.mjs --dang-nhap
```

Pick the Gmail account in the browser. When it prints "Đã đăng nhập" (signed in), go back to Codex and say "đã đăng nhập xong" (signed in). No restart needed: the gateway picks up the new session. This works for any assistant.

## Usage

Open the assistant in the folder and say what you want in plain words:

| You say | The assistant |
|---|---|
| "Tôi muốn xây kênh YouTube mới" (I want to build a new channel) | Checks your machine, asks a few questions, then starts from step 1 |
| "Tiếp tục kênh <name>" (Continue channel <name>) | Reads the channel's progress and does the next step |
| "Viết kịch bản video số 4 cho kênh <name>" (Write the script for video 4) | Jumps straight to that step |
| "Làm motion cho đoạn này" (Make motion graphics for this part) | Builds motion graphics with HyperFrames |
| "Phân tích cách dựng video <link>" (Break down how this video is edited) | Analyzes the cut rhythm and structure |

**The first time on each computer**, the assistant opens your browser to a Google account picker. Choose the registered Gmail account, and when the browser says you are signed in, go back to the assistant. There is no code to type, and the assistant never sees your password. Each account works on up to 2 computers (trial: 1). To switch computers, remove the old one on the YouTube Machine page.

## Companion tools

You don't need to install everything up front. The assistant tells you what each step needs when you get there.

| Tool | Used for |
|---|---|
| ElevenLabs or another voice tool | Voice-over and SRT subtitles |
| [Flow AIC](https://github.com/DuongBaoNgocAI/flow-aic-releases/releases/latest) | Batch image and clip generation. Without it, the skills give you prompts to use elsewhere |
| Blender 5.x + ffmpeg | Automated editing |
| MCP for Blender (`uvx mcp-for-blender` + addon) | Control Blender directly to build 3D scenes, optional. Install and connect with `node tools/blender/kiem-mcp.mjs` |
| Chrome or Edge + ffmpeg | Builds 3D videos (steps 7k, 7p and 7h). Sound in 7p also needs Python with numpy and scipy; 7h needs numpy, scipy and pillow, plus faster-whisper for voices |
| [Sculta](https://github.com/wrong-nebula/sculta) | Builds detailed 3D models for step 7p, optional. Free software under GPL-3.0, downloaded separately with `node tools/phim-3d/mo-hinh.mjs cai` |
| CapCut | Manual editing, suited to lower-end machines |
| HyperFrames + ffmpeg | Motion graphics, fetched via `npx` on demand |

Run `node tools/do-may.mjs` to see whether your machine suits the Blender or the CapCut route.

## Updating

When a new version is out, the assistant tells you at the start of a session. Just say "update YouTube Machine".

- The assistant runs `node tools/cap-nhat.mjs`, downloads the version your account is entitled to, and replaces the toolkit files. Your `channels/` folder is kept.
- Replaced files are moved to `_thung-rac/cap-nhat-<old>-sang-<new>-<time>/`. Delete them yourself when you no longer need them.
- Already downloaded the zip from the YouTube Machine page? Say "update YouTube Machine from the zip file" with its path.
- Version 1.0.0 has no update command. For the first update, download the zip from the Downloads section and copy it over your folder. After that, just ask the assistant.

Your channel data in `channels/` is listed in `.gitignore` and is never committed. The change log is in [CHANGELOG.md](CHANGELOG.md).

## Support

Zalo group: https://zalo.me/g/yenkqg494

Terms of use: [LICENSE.txt](LICENSE.txt).
