# Startup Talks reel toolkit (kept in git so a new cloud machine can continue)
- assets/wm_2k.png, assets/wm.png — Startup Talks watermark (same image on slides and end cards)
- assets/FML-Padmanabha-Bold.ttf + fml.py — FML Malayalam caption font + Unicode→FML converter (glyph map built from the font; verified pixel-identical to the Remyaprabha reel). Use fml.parts() — FML bytes include « and », never split converted text on them.
- songs/jayam_vala.m4a — default song (59.885s). Timing: 7 slides x151f, burst 146f, 3 slides x151f, end card 144f
- cap.py / shot.js — Style 1 captions (white box + yellow box), auto-fit width ≤690
- build2k.py — 2K segments (straight zoom, fade-in captions). ONLY=i,j re-renders listed segments
- endcard.py — black quote end card; prev.py — review sheet; precrop.py — face at ~30% height
