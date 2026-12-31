Optional sound stems for A Little Story. Leave entries null to use the built-in
Web Audio synth in sfx.js (no external files required).

To use your own audio:
1. Drop WAV or OGG files in this folder, e.g.:
     cloud-swell.wav  (~1.4s soft airy swell for "Start exploring")
     chime.wav        (warm chord / bell bloom for the cloud reveal)
     slide-step.wav   (short subtle UI tick / paper-lift for slide changes)
2. Set their paths in manifest.json:
     {
       "cloud": "assets/audio/cloud-swell.wav",
       "chime": "assets/audio/chime.wav",
       "step":  "assets/audio/slide-step.wav"
     }
   Each value may also be an array of fallback paths (e.g. [".wav", ".ogg"]).
3. Any missing or failed file automatically falls back to the Web Audio synth
   for that cue. Sound obeys the header toggle, localStorage mute state,
   prefers-reduced-motion, and browser autoplay rules (gesture-unlocked).
