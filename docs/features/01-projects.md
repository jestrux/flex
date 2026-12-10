---
id: projects
number: 1
title: Projects
category: features
description: Opening a film's folder, Recent, how Flex finds the pipeline, and the samples.
---

# Projects

A project is one fancy-e2e-videos film in its own folder: `project.ts`, `scenes/`, and usually
`look.ts`, `hits.ts`, `audio.json` and assets. Flex opens the folder and runs everything else
itself.


## Open a project

![The start window](../media/welcome.png)

- **What:** Opens a film's folder in its own window. Each project gets one window.
- **Reach it:** File › Open Project… (⌘O), the start window's Open Project… and Recent list,
  dropping a folder on the app, or `open -a Flex <folder>`.
- **State:** The last ten projects are remembered as `recentProjects`
  (`defaults read dev.waky.flex`).
- **Limits:** A folder without `project.ts` doesn't open.

## A film without music

- **What:** A project may have no music (`flex new <dir>` without `--music`; `project.ts` with no `music:`). It opens,
  plays and renders like any other: picture, voice and sound effects, its scenes in film seconds. The timeline has no
  waveform, bar grid or hits, playback runs on a timer, and the mix has no music stem.
- **Limits:** Nothing snaps, and the commands that need a track (`flex music`, `grid`, `cuts`, `shift`, `duck`) say
  "no music in this film" and stop ([making-a-film.md](../making-a-film.md), "A film without music").

## Finding the pipeline

- **What:** Flex runs every film on its own copy of the pipeline, shipped inside the app. A film
  imports it as `flex/lib/…` (what `flex new` writes); older films import it by a relative path
  through `fancy-e2e-videos/`, and both resolve to that copy, so no checkout is needed. Flex
  keeps a `.flex/pipeline` link in the film pointing at the copy, and the film's
  `tsconfig.json` maps `flex/*` to it, so editors type-check the imports.
- **State:** The `.flex/pipeline` link, remade whenever the film is opened or run.
- **Limits:** A project's own look is used from its folder, but its takes are still looked up in
  the pipeline's `takes/`
  ([pipeline-seam.md](../pipeline-seam.md), item 1).

## The samples

- **What:** `samples/hello-flex` is a ten-second film of built-in title cards, in the repo, for
  trying the app and for the tests. `samples/circles-overview` is the real sample (KinPay
  Circles' release film, about 77 s, six scenes, two of them takes).
- **Reach it:** Open either folder. `scripts/copy-sample.sh` copies circles-overview in from
  `~/Documents/web/kinpay-circles/release-videos/overview` (run it again for the latest).
- **Limits:** circles-overview is product content and stays out of git.

## When a project doesn't open

- **What:** The window says why: no `project.ts`, no pipeline import, a missing or uninstalled
  checkout, or the project's own error (its first lines), with Try Again (⌘R).
- **Limits:** A scene whose code throws doesn't stop the project opening: see
  [Timeline](03-timeline.md).
