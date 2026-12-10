---
title: "A meeting note-taker, and what a room does to a microphone"
description: "Building a local meeting transcriber was easy. Telling voices apart in a real room was the hard part. The numbers, and what I did about it."
date: 2026-09-25
category: "AI & Work"
tags: ["ai", "tools", "speech", "macos"]
draft: true
---


*One of a series on the tools I built for myself this summer. The overview is [here](/thoughts/tools-i-kept-meaning-to-build).*

I wanted a meeting note-taker for one reason. I have client calls I don't want on someone else's server, and in-person meetings where I'd rather listen than type.

The tool does what you'd expect. Press a shortcut, a window opens, it records and transcribes while you type notes, and when you stop it writes a markdown file and generates a summary, decisions, and action items. That part took a few days. Telling voices apart in a room took longer and taught me more, so that's what this post is about.

[screenshot: the recording window mid-meeting, transcript with named speakers on one side, notes on the other]

## The easy case

Online meetings turned out to be easy. My microphone is one audio stream, and the Mac's system audio (the Zoom or Meet participants) is another, captured natively through ScreenCaptureKit. No virtual audio driver, works with headphones. So "Me" is never in doubt, and the other side gets clustered into Voice 1, Voice 2 by on-device speaker embeddings. Name them once and the names are remembered for the next meeting.

Speech-to-text is Parakeet on MLX, the same model as my dictation tool, so nothing new to download. Summaries go through the Claude CLI by default. There's an Ollama option for when nothing may leave the machine, which is slower and a bit worse, and that's a fair trade for some meetings.

## The hard case

In a room, everyone arrives through the one mic. The app takes a voice fingerprint every couple of seconds and clusters them. I assumed that would mostly work.

I wrote a test to find out. Three synthetic speakers, a conversation with no pauses between turns, because real meetings don't have pauses. Half the segments in a live meeting run to the 30-second cap without anyone going quiet, so you can't find turn changes by waiting for silence. You have to listen for where the voice changes.

Then I ran that conversation through different rooms and measured how much of the recording went to the right person.

| condition | accuracy | voices found (3 people) |
|---|---|---|
| close mic, quiet room | 95% | 3 |
| table mic, carpeted room | 92% | 3 |
| bare room, people further away | 90% | 3 |
| live glass-walled room | 64 to 90% | 2 or 3 |

Good in a normal room. Unreliable in a live one.

How similar two voices are decides it, and the room amplifies that. Two of my test voices measure 0.68 against each other in a quiet room. In a live room that climbs to 0.79. The same person against themselves measures 0.80. At that point no threshold can tell them apart and they merge into one speaker. The third voice, clearly different, stays around 0.55 to 0.62 everywhere and separates fine.

People talking over each other also breaks it. Two voices at once average into one fingerprint and the line goes to whoever wins.

## What I did about it

Little in software, and I think that's the right answer.

Where it's unsure, it splits one person into two voices rather than merging two people into one. Splitting you fix by giving both the same name. Merging silently puts words in the wrong mouth, and you don't find out.

It learns my own voice from the journal notes I record with a second shortcut, so I'm labelled "Me" in rooms automatically. Speaker names are stored per acoustic condition, so labelling myself in a live room doesn't overwrite the label from a quiet one.

And the first thing I'd tell anyone using it: put the mic near the people. A cheap USB mic beats anything I can do afterwards. It fixes the input instead of guessing later.

[screenshot: the speakers dialog, two voices being given the same name]

## What I took from it

The thing I'm most glad I built is the test, because it told me the truth about the app before a client meeting did. I'd have shipped it believing in-person mode worked, and someone would have found the glass-walled room for me.

I also think this is a decent example of what building with AI is actually like. The model wrote most of the diarization code faster than I could have. It did not tell me that two similar voices in a live room are inseparable. I found that out by building the test, reading the numbers, and going back to ask better questions. Knowing what to check is still the job.

If you've done speaker separation on a single microphone, I'd like to hear what you did about similar voices. And if you've got a meeting tool of your own, I'd like to hear about that too.
