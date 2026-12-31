/**
 * ============================================================
 *  A LITTLE STORY — EDITABLE CONTENT
 * ============================================================
 *  This file contains all the text and personal details used
 *  on the website. Edit anything here to make it yours.
 *
 *  Tips:
 *  - Keep text short and natural.
 *  - Use \n for line breaks inside text.
 *  - Leave optional fields as "" if you don't want them shown.
 *  - Answers typed on the website are kept only in the browser
 *    memory for the current visit (nothing is sent anywhere).
 * ============================================================
 */

window.STORY_CONTENT = {
  /* -----------------------------
   *  General
   * ----------------------------- */
  site: {
    pageTitle: "A Little Story",
    // Small label shown in the corner/progress area
    storyLabel: "A Little Story",
    // Your name/signature (optional, shown at the very end)
    yourName: "— Me",
    // Recipient name (optional). Used in a few places if you want.
    recipientName: "",
  },

  /* -----------------------------
   *  Chapter 01 — The Beginning
   * ----------------------------- */
  opening: {
    chapterLabel: "The Beginning",
    eyebrow: "",
    title: "As a new year unfolds,\nhere's a little something\nfrom realz_arc,\nmade just for you.",
    subtitle: "",
    button: "Start exploring",
    note: "",
  },

  /* -----------------------------
   *  Chapter 02 — A Little Backstory
   * ----------------------------- */
  backstory: {
    chapterLabel: "A Little Backstory",
    heading: "How did we even get here?",
    intro: "A small story from my side — the kind you don't usually say out loud.",
    // Each block appears as a journal-style paragraph/card.
    // type: "text" | "quote" | "aside"
    blocks: [
      {
        type: "text",
        text: "It's funny how two people can exist in the same orbit for so long and still feel like strangers."
      },
      {
        type: "text",
        text: "[Add your own backstory here — for example, how you knew of each other, lived nearby, or crossed paths without really talking.]"
      },
      {
        type: "aside",
        label: "a small thought",
        text: "[Add a small detail or observation that feels true to you. Keep it honest and simple.]"
      },
      {
        type: "text",
        text: "And then, somehow, conversations happened. Nothing dramatic. Just little exchanges that slowly became something I looked forward to."
      },
      {
        type: "quote",
        text: "Sometimes the best stories don't start loudly. They just... begin."
      }
    ],
    closing: "This isn't a big story. But it's a real one."
  },

  /* -----------------------------
   *  Chapter 03 — Things You Probably Didn't Know
   * ----------------------------- */
  aboutMe: {
    chapterLabel: "About Me",
    heading: "Things you probably didn't know",
    intro: "A few things I don't usually bring up in everyday conversations. Tap a note to open it.",
    // Notes are reveal-on-click cards.
    // You can change icons to any short emoji or leave them as "".
    notes: [
      {
        icon: "01",
        label: "A small habit",
        front: "Something I do more often than I admit",
        back: "[Share a small habit or quirk about yourself — something human and easy to relate to.]"
      },
      {
        icon: "02",
        label: "An unpopular opinion",
        front: "A hill I will quietly stand on",
        back: "[Share a harmless opinion, preference, or pet peeve.]"
      },
      {
        icon: "03",
        label: "What people miss",
        front: "Something people don't usually notice about me",
        back: "[Share something about yourself that people often misunderstand or don't see at first.]"
      },
      {
        icon: "04",
        label: "A soft spot",
        front: "A little thing that instantly makes my day better",
        back: "[Share a small thing that genuinely makes you happy.]"
      },
      {
        icon: "05",
        label: "These days",
        front: "Something I've been enjoying lately",
        back: "[A song, hobby, place, routine, or anything you've been into recently.]"
      },
      {
        icon: "06",
        label: "A quiet truth",
        front: "Something I value more than I show",
        back: "[Share a value or quality that matters to you — honesty, effort, humour, calm, etc.]"
      }
    ]
  },

  /* -----------------------------
   *  Chapter 04 — Getting to Know You
   * ----------------------------- */
  questions: {
    chapterLabel: "A Few Questions",
    heading: "Getting to know you",
    intro: "No pressure. No right answers. Just a few questions I was genuinely curious about.",
    // Set allowAnswers to true to show an optional text box for each question.
    // Answers stay in the browser memory only (not saved, not sent anywhere).
    allowAnswers: true,
    answerPlaceholder: "Write a thought... (optional)",
    skipLabel: "Skip",
    nextLabel: "Next",
    doneLabel: "That's all of them",
    // Optional playful reactions shown after an answer/skip.
    reactions: [
      "noted.",
      "interesting choice.",
      "I'll remember this.",
      "fair enough.",
      "that says something.",
      "good answer."
    ],
    items: [
      {
        id: "q1",
        question: "Why do you think we never really talked offline despite living so close?",
        note: "I've wondered this."
      },
      {
        id: "q2",
        question: "Remember when you said no to my Spotify playlist? 😂",
        note: "Still processing this."
      },
      {
        id: "q3",
        question: "When you see someone around, what is the first thing you usually notice about them?",
        note: "Just curious."
      },
      {
        id: "q4",
        question: "How do you decide what kind of person someone is?",
        note: "Everyone has their own way."
      },
      {
        id: "q5",
        question: "What makes you feel comfortable talking to someone?",
        note: "The real answer matters."
      },
      {
        id: "q6",
        question: "What kind of little things make your day better?",
        note: "The small stuff counts."
      }
    ]
  },

  /* -----------------------------
   *  Chapter 05 — Our Little Moments
   * ----------------------------- */
  moments: {
    chapterLabel: "Little Moments",
    heading: "Our little moments",
    intro: "Some small things that deserve their own corner.",
    // Cards can be flipped/clicked to reveal the note.
    cards: [
      {
        tag: "the incident",
        front: "The Spotify playlist situation",
        back: "Remember when you said no to my Spotify playlist? I haven't forgotten. 😂",
        tone: "playful"
      },
      {
        tag: "public image",
        front: "To the world: a diva",
        back: "To me: my cute little charmer . (Friendly teasing, obviously.)",
        tone: "playful"
      },
      {
        tag: "reputation",
        front: "A flawless reputation",
        back: "Some people have a perfect reputation. You have a questionable exam record. 😂",
        tone: "playful"
      },
      {
        tag: "small thing",
        front: "A random moment I remember",
        back: "[Add a small, funny, or sweet moment you remember. Keep it light and kind.]",
        tone: "warm"
      }
    ],
    footer: "P.S. All teasing is done with affection and plausible deniability."
  },

  /* -----------------------------
   *  Chapter 06 — A Little More About You
   * ----------------------------- */
  aboutYou: {
    chapterLabel: "About You",
    heading: "A little more about you",
    intro: "A few things I'm curious about. Pick whatever feels right — or skip.",
    // "choices" cards show tappable options (local only, no sending).
    // "prompt" cards show a simple open prompt.
    cards: [
      {
        type: "choices",
        question: "A perfect free evening looks like...",
        options: ["Good music", "A long conversation", "Peace and quiet", "Something spontaneous"]
      },
      {
        type: "choices",
        question: "What makes a conversation memorable?",
        options: ["Humour", "Honesty", "Comfort", "Randomness"]
      },
      {
        type: "choices",
        question: "The kind of song that always works:",
        options: ["Old favourites", "Something new", "Mood-dependent", "Whatever's playing"]
      },
      {
        type: "prompt",
        question: "One small thing that can instantly make your day better?",
        placeholder: "A little thing..."
      },
      {
        type: "choices",
        question: "First impressions are usually...",
        options: ["Surprisingly accurate", "Completely wrong", "A little bit of both", "Depends on the person"]
      },
      {
        type: "prompt",
        question: "Something you think people should appreciate more?",
        placeholder: "Your thought..."
      }
    ]
  },

  /* -----------------------------
   *  Chapter 07 — The Unexpected Goodbye
   * ----------------------------- */
  goodbye: {
    chapterLabel: "The Twist",
    setup: "Okay, bye!",
    setupNote: "that was nice. the end.",
    // The reveal happens after a pause / click.
    reveal: "Wait...",
    revealLine2: "I'm looking back after saying bye.",
    revealNote: "IYKYK. 😂",
    button: "Okay, one more thing"
  },

  /* -----------------------------
   *  Chapter 08 — Something I Wanted to Say
   * ----------------------------- */
  ending: {
    chapterLabel: "One Last Thing",
    heading: "Something I wanted to say",
    // Main message paragraphs. Keep them honest and pressure-free.
    paragraphs: [
      "Somewhere between the random conversations, little jokes, and things I've gotten to know about you, I realised that I might see this connection as something more than an ordinary friendship.",
      "I don't know how you see it, and that's completely okay. I just didn't want to keep everything inside my imagination without ever being honest about it.",
      "No pressure, no expectations — just a little honesty before the year ends."
    ],
    wishHeading: "Happy New Year",
    wishText: "Whatever your answer or perspective is, I'm glad I got to know you a little better. Here's to a warm, kind, and beautiful year ahead.",
    signature: "— [Your name]",
    replayLabel: "Read it again"
  }
};
