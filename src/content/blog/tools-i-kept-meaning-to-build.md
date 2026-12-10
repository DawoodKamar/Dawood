---
title: "The tools I kept meaning to build"
description: "Five Mac tools in two weeks, all on-device. Why now, what each one does, and what building them taught me."
date: 2026-09-18
category: "AI & Work"
tags: ["ai", "tools", "side-projects", "macos"]
draft: true
---


I had a list. Most engineers have one. Small tools you'd build for yourself if you had a free weekend, except the free weekend never shows up, so the list stays a list.

Mine had been sitting for a few years. A push-to-talk dictation app that kept my voice on my machine. A clipboard manager. Something to read articles out loud while I cooked. A meeting note-taker I could trust with client calls. An image converter, because I convert images to WebP most days and kept doing it through a website.

In the first two weeks of July I built five of them. I've used two of them every day since.

This post is the overview. Why now, what each one does, and enough of the tech to give you a picture. Each tool gets its own post later, with a short recording of it in action.

## Why now

The part of every side project that used to kill it was the hours before anything works. AI shrank that to an evening.

Here's what that looked like. I knew I wanted a menu bar app that listens for a key, records while it's held, transcribes on the Mac, and pastes the result. I knew roughly what that needed. A global hotkey listener, an audio capture loop, a speech model that runs on Apple silicon, and a way to paste without trashing whatever was on the clipboard. Four things I'd each have spent a Saturday on. Instead I described them, argued with the output, tested, and had a working version the same night.

The knowing still mattered. I had to know that macOS attributes permission prompts to the process name, which is why the app bundles its own interpreter so the prompt names the app instead of "python". I had to know that a synthesized paste needs the clipboard restored afterwards. I had to know why a live meeting room breaks speaker separation, which I only learned by building it and watching it fail.

So my take is the same one I keep coming back to. AI is a tool. It amplifies whatever skill you bring. The things I could always build, and never did, now get built.

## The five

**The dictation tool.** Hold Right Option, speak, release. The words are pasted at your cursor in whatever app you're in. Speech-to-text is NVIDIA's Parakeet model running on Apple's MLX, on-device, about a fifth of a second for a full sentence with punctuation. A small floating pill at the bottom of the screen shows a waveform while the mic is hot. Around 1,500 lines of Python. This is the one I use most.

[recording: hold the key, the pill appears with the waveform, release, the sentence lands in a message]

**The clipboard manager.** Press one shortcut, type to filter, hit return, the entry is back on your clipboard and focus returns to the app you were in. Native Swift and AppKit, zero dependencies, a few megabytes of memory. It skips anything a password manager marks as confidential. About 900 lines. Modelled on Maccy, which is a good app; I wanted one I could change.

[screenshot: the history panel open over a browser, filter typed, one entry highlighted]

**The reader.** Select text anywhere, press one shortcut, a natural voice reads it. Kokoro text-to-speech through ONNX, local, seven voices. The part that took the most work is normalising messy screen text before it's spoken. URLs shrink to their domain, "$4.2M" becomes "4.2 million dollars", version numbers are read digit by digit, tables become clauses.

[recording: select a paragraph on a web page, the control pill appears, playback with the speed control]

**The image converter.** Drop images on a window, get WebP (or JPEG, PNG, AVIF). Quality slider, a "keep under 1 MB" cap that searches quality downward before it resizes, HEIC input for iPhone photos. This is the smallest one, around 500 lines, and it replaced a website I'd been uploading client images to for years.

[recording: drag four photos onto the window, the savings report fills in]

**The meeting note-taker.** Press one shortcut in a meeting. A window opens, recording and transcribing starts, you type notes while it listens. It captures your mic as "Me" and the Mac's system audio for the other side of a call, so it hears both sides of Zoom or Meet without a virtual audio driver. Voices get clustered into Voice 1, Voice 2, and you name them once; the names stick. When you stop, it writes a markdown file with your notes and the transcript, then generates a summary, decisions, and action items through the Claude CLI, or through a local Ollama model when nothing may leave the machine. A second shortcut turns it into a journal I talk into at the end of the day. About 3,600 lines, and by far the one I learned the most from. That gets its own post.

[screenshot: the recording window mid-meeting, transcript on one side with named speakers, notes on the other]

## What they share

All five run on-device. No accounts, no API keys, no telemetry. Nothing leaves the machine.

They install the same way on my Mac. Each one is a git checkout. One script builds the environment, downloads the model if there is one, and builds a thin app into /Applications that points back at the checkout. Updating is a git pull, and each app checks on launch whether it's behind and offers the update from the menu bar. Moving the folder breaks the app, which I decided I could live with.

Four are Python (uv for the environment, rumps for the menu bar, pynput for the hotkeys). The clipboard manager is Swift because a clipboard watcher should be tiny and always on, and Python is the wrong tool for tiny and always on.

## What I'd say to someone with their own list

Build the smallest one first. The image converter took an evening and it proved the pattern. Everything after it reused the install script, the menu bar setup, the update check.

Be honest with yourself about where it breaks. I keep a table for the meeting note-taker showing where speaker separation fails, with the numbers, because I'd rather know that than find out in a glass-walled room.

And go talk to other engineers about it. Every time I've described these to someone, they've told me about the tool they built and I've come away with an idea. [PLACEHOLDER: two real examples of ideas you got from engineers in conversation. I made none up on purpose; swap in what actually happened.] That's most of the reason I'm writing this. I want the conversation with more people than I can have coffee with.

So, what's on your list? And what did you actually build?
