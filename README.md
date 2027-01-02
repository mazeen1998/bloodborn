<h1><img src="brand/logo.svg" alt="Bloodborn" width="420"></h1>

**A small web browser for Linux that says no to cookie questions for you.** It is written in [Blood](https://blood-lang.org).

Bloodborn is built on [Hemoglobin](https://github.com/G-man3207/Hemoglobin) 0.9.1 by Gustaf Ekfeldt and contributors. The engine, the window and nearly all of the code are their work. This is a version of its own with a few changes, and they have no part in it: please report problems with Bloodborn here, not there.

**It is an early version.** Many sites work, some don't, and nobody has audited its security. Don't do your banking in it yet.

## What is different from Hemoglobin

- **Cookie closer is built in.** When a website asks about cookies and offers a "Reject all" or "Only necessary" button, Bloodborn presses it. It never presses "Accept". Where a website offers no such button, the question stays for you to answer. To turn this off or remove it, open Settings, Plugins. It does nothing in private windows, where no plugin runs. It is in every other page, so it can read and change pages; the whole of it is [one short file](plugin/cookie-closer/main.js).
- **Groups of tabs.** Right-click a tab and choose "Add to a new group". Give the group a name and a colour. A click on the name folds the group away, and another click brings it back. Drag tabs in and out of a group, or drag its name to move all of it. Groups work with the tabs on top and at the side, and they come back with your tabs after a restart.
- **More ways to keep many tabs in order.**
  - *Save a group for later*: right-click its name. Its tabs close, and "Saved groups" in the menu opens them again, also weeks later.
  - *Put a whole group to sleep* to free its memory, or *move it* to another window or space. Both are in the same menu.
  - *Choose several tabs* with Ctrl+click, or a stretch of them with Shift+click. Then group, move, drag or close them together.
  - *Give a website its own group*: right-click a tab and choose "Always group". From then on its pages open in that group.
- **Tabs that you don't look at give their memory back sooner.** With less than half of the computer's memory left, a tab sleeps after an hour; with little left, after ten minutes. It loads again once you look at it. Tabs that play something, may notify you or hold what you wrote stay awake.
- **A warning of fake and dangerous websites.** Bloodborn compares each address with the [threat lists of HaGeZi](https://github.com/hagezi/dns-blocklists) (GPL-3.0) on your computer, so nobody hears where you go. It gets new lists from GitHub twice a day. What is on them doesn't load unless you say so. New fakes may not be on them yet, so look at the address before you sign in or pay. Settings, Privacy, can turn it off.
- **Your last tabs, if you want them.** When Bloodborn starts, it asks whether to open the tabs of the last time. Settings can make it always or never open them. "Earlier sessions" in the menu has the tabs of the last twelve times, so they aren't lost if you only followed one link in between.
- **Split screen with the tabs on top.** "Split screen" in the menu puts two pages beside each other. Hemoglobin does this only with the tabs at the side.
- **Guest tabs.** Right-click a tab and choose "Open again as a guest", or "New guest tab" in the menu. Such a tab has sign-ins of its own, which begin empty: a website can be open there without an account, or with another one, while you stay signed in next to it. All that goes when you close the tab.
- **A backup.** Settings, Backup, writes your bookmarks, groups of tabs, spaces and settings to one text file, and brings them back from it, here or on another computer. It adds what is missing and deletes nothing. Passwords, sign-ins and the history are not in it.
- **A name, a logo, a command and folders of its own**, so that it can live beside Hemoglobin. The command is `bloodborn`, and what it keeps for you is in `~/.local/share/bloodborn`.
- **Updates come from this repository**, signed with keys of this project.
- **"Open in Firefox"**, or whatever other browsers you have, is in the menu of a page and of a tab. Use it where a website turns Bloodborn away, and for films with copy protection, as at Netflix.
- **Websites hear only the name of Chrome**, as they do from millions of others. Where a sign-in needs our own name, as with Google, they hear that.
- **Only Linux for now**, on x86-64. The code for macOS and Windows is still in here, but nobody builds or tests it.

All else, and every default setting, is as in Hemoglobin 0.9.1. [Its README](https://github.com/G-man3207/Hemoglobin/tree/v0.9.1#readme) tells of everything that the browser can do. Read `bloodborn` there where it says `hemo`.

## Compared with Firefox

Ten websites, opened one after the other as tabs of one window, twelve seconds for each: YouTube search, Amazon, Flipkart, NDTV, Cricbuzz, Moneycontrol, TradingView, Google Maps, Reddit and GitHub.

| | Firefox 162.0.2 | Bloodborn 0.1.2 | Bloodborn 0.1.2, its blocker off |
|---|---:|---:|---:|
| Memory, empty window | 706 MB | **77 MB** | 77 MB |
| Memory, ten tabs | 3577 MB | **1838 MB** | 3479 MB |
| Processes, ten tabs | 82 | **27** | 162 |
| Processor time for all ten | 177 s | **45 s** | 77 s |
| Loaded from the network | 95 MB | **57 MB** | 84 MB |
| Processor at rest, ten tabs, of one core | 26 % | **1 %** | 15 % |
| Time until a page is mostly drawn | 1.6 s | 1.3 s | 1.4 s |

**How to read this.** Most of the lead in memory comes from the blocker of ads and trackers, which is on from the start in Bloodborn. Firefox ran with its default settings, without an ad blocker; with one it would need less, too. With the blocker off, both take about as much, but only because Bloodborn is so small without tabs: the ten websites themselves added 3402 MB to that in Bloodborn and 2871 MB in Firefox, so 18 % more. Each ad is a small page of another website, and Bloodborn gives every one of them a process of its own in every tab.

**Firefox is ahead in places.** Opened alone, Amazon added 261 MB in Firefox and 281 MB in Bloodborn, and Reddit 280 MB and 355 MB. Firefox also opens more websites without trouble, has extensions and has been audited for many years.

**How it was measured.** On 1 January 2027, on a laptop with an Intel Core i5-1135G7 and 16 GB of memory, in a container with Ubuntu, a window of 1366 x 820 and at most 4.5 GB. There was no graphics card in there, so the processor drew everything; on a computer with one, Firefox would need less processor time. All numbers are medians of three rounds, with the browsers in a different order each time. Memory that several processes share counts once. Websites show something else every hour, so expect other numbers, and try your own.

## Install

You need Linux on x86-64 with AVX2 and glibc 2.34 or later: Ubuntu 22.04, Debian 12, Fedora 35 or newer.

    curl -fsSL https://raw.githubusercontent.com/mazeen1998/bloodborn/main/install.sh | sh

This puts the [newest release](https://github.com/mazeen1998/bloodborn/releases/latest) into `~/.local`, and the same line again updates it. There is an AppImage in the release, too.

    bloodborn                       # opens a window
    bloodborn news.ycombinator.com  # opens a page in it
    bloodborn help                  # what agents and scripts can do

To remove it, delete `~/.local/bin/bloodborn` and `~/.local/share/applications/bloodborn.desktop`. Your bookmarks, cookies and passwords stay in `~/.local/share/bloodborn` until you delete that, too.

## What it lacks

Bloodborn lacks what Hemoglobin 0.9.1 lacks. The main things:

- Extensions of Chrome or Firefox. It has [plugins of its own](docs/plugins.md).
- Films with copy protection, as Netflix has them.
- Films and WebGL on the graphics card: the processor does that work on Linux.
- A check for revoked certificates.
- HTTP/3.

And Cookie closer can't see into questions that a website hides in a closed part of its page, such as those of some car makers and shops.

## Build

You need about 15 GB of memory, Git, `curl`, Clang 16 or newer, and [Blood 0.0.26](https://github.com/anomalyco/blood/blob/v0.0.26/README.md#get-started).

    blood pkg fetch
    blood build hemo.main --lto thin -o ./bloodborn
    ./bloodborn --once open "data:text/html,Hello"

GitHub makes the files of a release with `tools/pack.py`. `gh attestation verify FILE -R mazeen1998/bloodborn` shows that a file comes from there, and from which commit.

## Following Hemoglobin

`tools/bloodborn.py` turns the source of Hemoglobin into this one: names, folders, addresses, logo and the plugin that is built in. `tools/bloodborn.py --merge v0.9.2` takes in a newer release. Inside, the code still calls itself `hemo`, and so do plugins (`hemo.on`) and test suites (`hemo:options`), so what was written for Hemoglobin works here.

[For agents and test suites](docs/agents.md) · [Write a plugin](docs/plugins.md) · [Map of the code](AGENTS.md) · [How fast Hemoglobin is](bench)

## License

Bloodborn is free software under the [GNU General Public License, version 3](LICENSE), as Hemoglobin is. The copyright of the original code stays with its authors, and the whole history of it is in this repository.

Its data about characters and languages comes from Unicode, under the [Unicode License](UNICODE-LICENSE.txt), and the patterns that divide words from TeX and LibreOffice, under [licenses of their own](HYPHENS-LICENSE.txt). The letters of the logo are outlines of the Ubuntu font.

Bloodborn has nothing to do with the video game Bloodborne or its makers.
