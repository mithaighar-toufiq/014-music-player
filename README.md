# #014 Music Player — Intermediate

A playlist player where **every track is generated live with WebAudio** — original note patterns played by oscillators. There are no audio files, downloads, or streaming.

## Features
- 6 generated tracks (different tempo, waveform, and mood), each with computed duration
- Play/pause, next/previous (previous restarts the track if >3s in), click any playlist row
- Seek bar with current/total time; seeking while playing reschedules from the new position
- Volume control wired to a master gain node
- Shuffle (never repeats the current track immediately) and repeat-one toggles
- Spinning disc indicator and a canvas frequency visualiser (AnalyserNode) while playing
- Auto-advance at track end; playlist stops cleanly after the last track unless repeat/shuffle is on
- Clear error message if WebAudio is unavailable

## How to run
Open `index.html` in any modern browser (double-click), then press Play (browsers require a user gesture before audio can start). No server or internet needed.

## Tech
Three files (index.html, style.css, script.js): vanilla JavaScript, WebAudio API, inline SVG logo. No external fonts, images, libraries, APIs, or audio files.

## Honest limits
- Tracks are simple generated melodies (single oscillator voice), not recorded music.
- Playback position is tracked from the audio clock; background-tab timer throttling can delay the on-screen progress update (audio itself stays on schedule).

Built by MITHAIGHAR TOUFIQ
