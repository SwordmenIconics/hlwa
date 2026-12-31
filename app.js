/**
 * A LITTLE STORY — Slide Deck App
 * Renders content, handles slide navigation, and keeps interactions local.
 * No external dependencies. No tracking. No data leaves the browser.
 */
(() => {
  'use strict';

  const CONTENT = window.STORY_CONTENT || {};
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    answers: {},          // question id -> answer string (memory only)
    choices: {},          // aboutYou card index -> selected option
    prompts: {},          // aboutYou card index -> prompt answer
    questionIndex: 0,
    questionDone: false,
    goodbyeRevealed: false,
    goodbyeTimer: null,
    currentSlide: 0,
    totalSlides: 0,
    navLocked: false,
    storyGateOpen: false,
    storyQnaViewOpen: false,
    cloudTimers: [],
    touchStartX: 0,
    touchStartY: 0,
    touchActive: false,
  };

  /* --------------------------
   * Helpers
   * -------------------------- */
  function get(obj, path, fallback) {
    try {
      const val = path.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
      return val === undefined || val === null ? fallback : val;
    } catch (e) {
      return fallback;
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function textWithBreaks(str) {
    return escapeHTML(str).replace(/\n/g, '<br>');
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function isEditableTarget(target) {
    if (!target) return false;
    if (target.isContentEditable) return true;
    const tag = (target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    // also allow elements inside labeled controls
    if (target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return true;
    return false;
  }

  function isInteractiveControl(target) {
    if (!target || !target.closest) return false;
    return !!target.closest('button, a, input, textarea, select, label, .note-card, .moment-card, .choice-pill, .progress-segment');
  }

  /* --------------------------
   * Init
   * -------------------------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    applyContent();
    buildBackstory();
    buildNotes();
    buildQuestions();
    buildMoments();
    buildAboutYou();
    setupGoodbye();
    setupSound();
    setupDeck();
    setupNavigation();
    setupStoryGate();
    setupReplay();
    document.body.classList.add('is-loaded');
  }

  /* --------------------------
   * Apply content
   * -------------------------- */
  function applyContent() {
    const pageTitle = get(CONTENT, 'site.pageTitle', 'A Little Story');
    document.title = pageTitle;
    const brand = $('progressBrandText');
    if (brand) brand.textContent = get(CONTENT, 'site.storyLabel', pageTitle);

    const eyebrow = $('openingEyebrow');
    if (eyebrow) {
      const eyebrowText = eyebrow.querySelector('.eyebrow-text');
      if (eyebrowText) eyebrowText.textContent = get(CONTENT, 'opening.eyebrow', 'a small thing, made with care');
    }

    const titleEl = $('openingTitle');
    const titleRaw = get(CONTENT, 'opening.title', "A little something\nbefore the year ends...");
    if (titleEl) {
      const lines = String(titleRaw).split('\n').filter(Boolean);
      titleEl.innerHTML = lines.map((line, i) => {
        let cls = 'title-line';
        if (lines.length === 4) {
          if (i === 1) cls += ' title-line--accent';
          if (i === 3) cls += ' title-line--soft';
        } else if (lines.length > 1 && i === lines.length - 1) {
          cls += ' title-line--accent';
        }
        return '<span class="' + cls + '">' + escapeHTML(line) + '</span>';
      }).join('');
    }

    const subtitle = $('openingSubtitle');
    if (subtitle) subtitle.innerHTML = textWithBreaks(get(CONTENT, 'opening.subtitle', ''));

    const startBtn = $('startBtn');
    if (startBtn) {
      const label = startBtn.querySelector('.btn-primary-text');
      if (label) label.textContent = get(CONTENT, 'opening.button', 'Start exploring');
    }

    const note = $('openingNote');
    if (note) {
      const span = note.querySelector('span:last-child');
      if (span) span.textContent = get(CONTENT, 'opening.note', 'best experienced slowly');
    }

    setText('backstoryKicker', get(CONTENT, 'backstory.chapterLabel', 'A Little Backstory'));
    setText('backstoryHeading', get(CONTENT, 'backstory.heading', 'How did we even get here?'));
    setText('backstoryIntro', get(CONTENT, 'backstory.intro', ''));
    setText('backstoryClosing', get(CONTENT, 'backstory.closing', ''));

    setText('aboutMeKicker', get(CONTENT, 'aboutMe.chapterLabel', 'About Me'));
    setText('aboutMeHeading', get(CONTENT, 'aboutMe.heading', "Things you probably didn't know"));
    setText('aboutMeIntro', get(CONTENT, 'aboutMe.intro', ''));

    setText('questionsKicker', get(CONTENT, 'questions.chapterLabel', 'A Few Questions'));
    setText('questionsHeading', get(CONTENT, 'questions.heading', 'Getting to know you'));
    setText('questionsIntro', get(CONTENT, 'questions.intro', ''));

    setText('momentsKicker', get(CONTENT, 'moments.chapterLabel', 'Little Moments'));
    setText('momentsHeading', get(CONTENT, 'moments.heading', 'Our little moments'));
    setText('momentsIntro', get(CONTENT, 'moments.intro', ''));
    setText('momentsFooter', get(CONTENT, 'moments.footer', ''));

    setText('aboutYouKicker', get(CONTENT, 'aboutYou.chapterLabel', 'About You'));
    setText('aboutYouHeading', get(CONTENT, 'aboutYou.heading', 'A little more about you'));
    setText('aboutYouIntro', get(CONTENT, 'aboutYou.intro', ''));

    setText('goodbyeKicker', get(CONTENT, 'goodbye.chapterLabel', 'The Twist'));
    setText('goodbyeSetupText', get(CONTENT, 'goodbye.setup', 'Okay, bye!'));
    setText('goodbyeSetupNote', get(CONTENT, 'goodbye.setupNote', ''));
    setText('goodbyeRevealText', get(CONTENT, 'goodbye.reveal', 'Wait...'));
    setText('goodbyeRevealLine2', get(CONTENT, 'goodbye.revealLine2', ''));
    setText('goodbyeRevealNote', get(CONTENT, 'goodbye.revealNote', ''));
    setText('goodbyeBtnText', get(CONTENT, 'goodbye.button', 'Okay, one more thing'));

    setText('endingKicker', get(CONTENT, 'ending.chapterLabel', 'One Last Thing'));
    setText('endingHeading', get(CONTENT, 'ending.heading', 'Something I wanted to say'));
    setText('endingWishLabel', get(CONTENT, 'ending.wishHeading', 'Happy New Year'));
    setText('endingWishText', get(CONTENT, 'ending.wishText', ''));

    const sig = get(CONTENT, 'ending.signature', get(CONTENT, 'site.yourName', ''));
    setText('endingSignature', sig);
    setText('replayLabel', get(CONTENT, 'ending.replayLabel', 'Read it again'));

    const paragraphs = get(CONTENT, 'ending.paragraphs', []);
    const container = $('endingParagraphs');
    if (container) {
      container.innerHTML = '';
      (paragraphs || []).forEach((p) => {
        const el = document.createElement('p');
        el.textContent = p;
        container.appendChild(el);
      });
    }
  }

  function setText(id, value) {
    const el = $(id);
    if (el && value !== undefined && value !== null) el.textContent = value;
  }

  /* --------------------------
   * Backstory
   * -------------------------- */
  function buildBackstory() {
    const wrap = $('backstoryBlocks');
    if (!wrap) return;
    const blocks = get(CONTENT, 'backstory.blocks', []);
    wrap.innerHTML = '';

    (blocks || []).forEach((block) => {
      const type = block.type || 'text';
      const div = document.createElement('div');
      div.className = 'story-block story-block--' + type;

      if (type === 'quote') {
        const p = document.createElement('p');
        p.textContent = block.text || '';
        div.appendChild(p);
      } else if (type === 'aside') {
        if (block.label) {
          const label = document.createElement('span');
          label.className = 'story-block-label';
          label.textContent = block.label;
          div.appendChild(label);
        }
        const p = document.createElement('p');
        p.textContent = block.text || '';
        div.appendChild(p);
      } else {
        const p = document.createElement('p');
        p.textContent = block.text || '';
        div.appendChild(p);
      }

      wrap.appendChild(div);
    });
  }

  /* --------------------------
   * Notes (Slide 3)
   * -------------------------- */
  function buildNotes() {
    const grid = $('notesGrid');
    if (!grid) return;
    const notes = get(CONTENT, 'aboutMe.notes', []);
    grid.innerHTML = '';

    (notes || []).forEach((note, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'note-card';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', (note.label || 'Note') + '. Tap to reveal.');

      const index = note.icon || String(i + 1).padStart(2, '0');
      btn.innerHTML =
        '<div class="note-top">' +
          '<span class="note-index">' + escapeHTML(index) + '</span>' +
          '<span class="note-label">' + escapeHTML(note.label || '') + '</span>' +
        '</div>' +
        '<p class="note-front">' + escapeHTML(note.front || '') + '</p>' +
        '<div class="note-back">' + escapeHTML(note.back || '') + '</div>' +
        '<span class="note-hint" aria-hidden="true">+</span>';

      btn.addEventListener('click', () => {
        const isOpen = btn.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      grid.appendChild(btn);
    });
  }

  /* --------------------------
   * Questions (Slide 4)
   * -------------------------- */
  function buildQuestions() {
    const items = get(CONTENT, 'questions.items', []) || [];
    const allowAnswers = !!get(CONTENT, 'questions.allowAnswers', true);
    const answerWrap = $('questionAnswerWrap');
    const answerInput = $('questionAnswer');
    const skipBtn = $('questionSkip');
    const nextBtn = $('questionNext');
    const dotsWrap = $('questionDots');

    if (answerWrap) answerWrap.classList.toggle('is-hidden', !allowAnswers);
    if (answerInput) answerInput.placeholder = get(CONTENT, 'questions.answerPlaceholder', 'Write a thought... (optional)');

    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      items.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.className = 'q-dot' + (i === 0 ? ' is-active' : '');
        dot.setAttribute('aria-hidden', 'true');
        dotsWrap.appendChild(dot);
      });
    }

    if (skipBtn) {
      skipBtn.textContent = get(CONTENT, 'questions.skipLabel', 'Skip');
      skipBtn.addEventListener('click', (e) => { e.stopPropagation(); handleQuestionAdvance(true); });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => { e.stopPropagation(); handleQuestionAdvance(false); });
    }

    renderQuestion();
  }

  function renderQuestion() {
    const items = get(CONTENT, 'questions.items', []) || [];
    const total = items.length;
    const idx = clamp(state.questionIndex, 0, Math.max(0, total - 1));
    const item = items[idx];
    const count = $('questionCount');
    const note = $('questionNote');
    const text = $('questionText');
    const fill = $('questionProgressFill');
    const answerInput = $('questionAnswer');
    const nextLabel = $('questionNextLabel');
    const reaction = $('questionReaction');
    const skipBtn = $('questionSkip');
    const nextBtn = $('questionNext');

    if (!item) {
      if (text) text.textContent = 'No questions added yet.';
      return;
    }

    if (count) count.textContent = 'Question ' + (idx + 1) + ' of ' + total;
    if (note) note.textContent = item.note || '';
    if (text) text.textContent = item.question || '';
    if (fill) fill.style.transform = 'scaleX(' + ((idx) / Math.max(1, total)) + ')';
    if (reaction) {
      reaction.textContent = '';
      reaction.classList.remove('is-visible');
    }

    if (answerInput) {
      answerInput.value = state.answers[item.id] || '';
    }

    if (nextLabel) {
      nextLabel.textContent = idx === total - 1
        ? get(CONTENT, 'questions.doneLabel', "That's all of them")
        : get(CONTENT, 'questions.nextLabel', 'Next');
    }

    if (skipBtn) skipBtn.disabled = state.questionDone;
    if (nextBtn) nextBtn.disabled = state.questionDone;

    $$('.q-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === idx);
      dot.classList.toggle('is-done', i < idx);
    });
  }

  function handleQuestionAdvance(skipped) {
    if (state.questionDone) return;
    const items = get(CONTENT, 'questions.items', []) || [];
    const total = items.length;
    const idx = state.questionIndex;
    const item = items[idx];
    if (!item) return;

    const answerInput = $('questionAnswer');
    if (answerInput && !skipped) {
      state.answers[item.id] = answerInput.value.trim();
    }

    const reactionEl = $('questionReaction');
    const reactions = get(CONTENT, 'questions.reactions', []) || [];
    const reactionText = skipped
      ? 'No worries.'
      : (reactions[idx % Math.max(1, reactions.length)] || 'noted.');

    if (reactionEl) {
      reactionEl.textContent = reactionText;
      reactionEl.classList.add('is-visible');
    }

    const card = $('questionCard');
    const isLast = idx >= total - 1;

    const advance = () => {
      if (isLast) {
        finishQuestions();
        return;
      }
      state.questionIndex = idx + 1;
      if (card && !prefersReduced()) {
        card.classList.add('is-swapping');
        setTimeout(() => {
          renderQuestion();
          card.classList.remove('is-swapping');
        }, 220);
      } else {
        renderQuestion();
      }
    };

    setTimeout(advance, prefersReduced() ? 0 : 420);
  }

  function finishQuestions() {
    state.questionDone = true;
    const fill = $('questionProgressFill');
    if (fill) fill.style.transform = 'scaleX(1)';
    const count = $('questionCount');
    if (count) count.textContent = 'All done';
    const note = $('questionNote');
    if (note) note.textContent = 'Thank you for playing along';
    const text = $('questionText');
    if (text) text.textContent = 'That was nice. Ready for the next part?';
    const answerWrap = $('questionAnswerWrap');
    if (answerWrap) answerWrap.classList.add('is-hidden');
    const actions = document.querySelector('.question-actions');
    if (actions) actions.style.display = 'none';
    const reaction = $('questionReaction');
    if (reaction) { reaction.textContent = ''; reaction.classList.remove('is-visible'); }
    $$('.q-dot').forEach((dot) => { dot.classList.add('is-done'); dot.classList.remove('is-active'); });
  }

  /* --------------------------
   * Moments (Slide 5)
   * -------------------------- */
  function buildMoments() {
    const grid = $('momentsGrid');
    if (!grid) return;
    const cards = get(CONTENT, 'moments.cards', []) || [];
    grid.innerHTML = '';

    cards.forEach((card) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'moment-card';
      btn.setAttribute('aria-expanded', 'false');

      btn.innerHTML =
        '<span class="moment-tag">' + escapeHTML(card.tag || 'moment') + '</span>' +
        '<span class="moment-hint" aria-hidden="true">+</span>' +
        '<p class="moment-front">' + escapeHTML(card.front || '') + '</p>' +
        '<div class="moment-back">' + escapeHTML(card.back || '') + '</div>';

      btn.addEventListener('click', () => {
        const isOpen = btn.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      grid.appendChild(btn);
    });
  }

  /* --------------------------
   * About You (Slide 6)
   * -------------------------- */
  function buildAboutYou() {
    const grid = $('aboutYouGrid');
    if (!grid) return;
    const cards = get(CONTENT, 'aboutYou.cards', []) || [];
    grid.innerHTML = '';

    cards.forEach((card, index) => {
      const div = document.createElement('div');
      div.className = 'you-card';

      const q = document.createElement('p');
      q.className = 'you-question';
      q.textContent = card.question || '';
      div.appendChild(q);

      if (card.type === 'choices') {
        const pills = document.createElement('div');
        pills.className = 'choice-pills';
        (card.options || []).forEach((opt) => {
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'choice-pill';
          pill.textContent = opt;
          pill.setAttribute('aria-pressed', 'false');
          pill.addEventListener('click', (e) => {
            e.stopPropagation();
            const already = pill.classList.contains('is-selected');
            pills.querySelectorAll('.choice-pill').forEach((p) => {
              p.classList.remove('is-selected');
              p.setAttribute('aria-pressed', 'false');
            });
            if (!already) {
              pill.classList.add('is-selected');
              pill.setAttribute('aria-pressed', 'true');
              state.choices[index] = opt;
            } else {
              delete state.choices[index];
            }
          });
          pills.appendChild(pill);
        });
        div.appendChild(pills);

        const note = document.createElement('p');
        note.className = 'you-note';
        note.textContent = 'Just for fun. Nothing is saved or sent.';
        div.appendChild(note);
      } else {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'you-prompt-input';
        input.placeholder = card.placeholder || 'Type here... (optional)';
        input.setAttribute('aria-label', card.question || 'Your answer');
        input.maxLength = 200;
        input.addEventListener('input', (e) => {
          state.prompts[index] = e.target.value;
        });
        div.appendChild(input);

        const note = document.createElement('p');
        note.className = 'you-note';
        note.textContent = 'Optional. Stays on this screen only.';
        div.appendChild(note);
      }

      grid.appendChild(div);
    });
  }

  /* --------------------------
   * Goodbye (Slide 7)
   * -------------------------- */
  function setupGoodbye() {
    const btn = $('goodbyeBtn');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.goodbyeRevealed) {
          revealGoodbye();
          return;
        }
        goToSlide(8);
      });
    }
  }

  function revealGoodbye() {
    if (state.goodbyeRevealed) return;
    state.goodbyeRevealed = true;
    const reveal = $('goodbyeReveal');
    const setup = $('goodbyeSetup');

    if (setup) setup.classList.add('is-faded');
    if (reveal) {
      reveal.classList.add('is-visible');
      reveal.setAttribute('aria-hidden', 'false');
    }
  }

  function scheduleGoodbyeReveal() {
    if (state.goodbyeRevealed || state.goodbyeTimer) return;
    const delay = prefersReduced() ? 100 : 1400;
    state.goodbyeTimer = setTimeout(() => {
      revealGoodbye();
      state.goodbyeTimer = null;
    }, delay);
  }

  /* --------------------------
   * Sound effects (optional, gesture-unlocked)
   * -------------------------- */
  function setupSound() {
    const sfx = window.STORY_SFX;
    if (!sfx) return;
    const btn = $('soundToggle');

    const sync = () => {
      if (!btn) return;
      const enabled = sfx.isEnabled();
      const reduced = sfx.prefersReduced();
      btn.classList.toggle('is-muted', !enabled);
      btn.disabled = reduced;
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      btn.setAttribute('aria-label', reduced
        ? 'Sound off (reduced motion)'
        : (enabled ? 'Sound On' : 'Sound Off'));
      btn.setAttribute('title', reduced
        ? 'Sound is off because reduced motion is enabled'
        : (enabled ? 'Sound On — click to mute' : 'Sound Off — click to enable'));
    };

    sfx.onChange(sync);
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const enabled = sfx.toggle();
        if (enabled) sfx.unlock();
        sync();
      });
    }
    sync();
  }

  /* --------------------------
   * Deck / Slides
   * -------------------------- */
  function setupDeck() {
    const slides = $$('.slide');
    state.totalSlides = slides.length;

    buildProgressSegments(state.totalSlides);
    setActiveSlide(0, false);
  }

  function buildProgressSegments(total) {
    const wrap = $('progressSegments');
    const totalEl = $('progressTotal');
    if (totalEl) totalEl.textContent = String(total).padStart(2, '0');
    if (!wrap) return;
    wrap.innerHTML = '';

    for (let i = 0; i < total; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'progress-segment';
      btn.dataset.index = String(i);
      btn.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      btn.innerHTML = '<span class="progress-segment-fill"></span>';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(i);
      });
      wrap.appendChild(btn);
    }
  }

  function goToSlide(index) {
    const total = state.totalSlides;
    if (total <= 0 || state.navLocked || state.storyGateOpen || state.storyQnaViewOpen) return;
    const next = clamp(index, 0, total - 1);
    if (next === state.currentSlide) return;
    if (window.STORY_SFX) {
      window.STORY_SFX.playSlideStep(next > state.currentSlide ? 'next' : 'prev');
    }
    setActiveSlide(next, true);
  }

  function nextSlide() {
    goToSlide(state.currentSlide + 1);
  }

  function prevSlide() {
    goToSlide(state.currentSlide - 1);
  }

  function setActiveSlide(index, animate) {
    const slides = $$('.slide');
    const total = slides.length;
    const safe = clamp(index, 0, Math.max(0, total - 1));
    state.currentSlide = safe;

    slides.forEach((slide, i) => {
      const isActive = i === safe;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    });

    const activeSlide = slides[safe];
    const theme = (activeSlide && activeSlide.getAttribute('data-theme')) || 'opening';
    document.body.setAttribute('data-theme', theme);

    // Reset scroll position of the active slide's inner container
    if (activeSlide) {
      const inner = activeSlide.querySelector('.slide-inner');
      if (inner) inner.scrollTop = 0;
    }

    // Progress segments
    $$('.progress-segment', $('progressSegments') || document).forEach((seg, i) => {
      seg.classList.toggle('is-active', i === safe);
      seg.classList.toggle('is-complete', i < safe);
      seg.setAttribute('aria-current', i === safe ? 'true' : 'false');
    });

    const current = $('progressCurrent');
    if (current) current.textContent = String(safe + 1).padStart(2, '0');

    // Bottom nav buttons
    const prevBtn = $('prevSlideBtn');
    const nextBtn = $('nextSlideBtn');
    if (prevBtn) prevBtn.disabled = safe === 0;
    if (nextBtn) nextBtn.disabled = safe === total - 1;

    // Goodbye reveal when arriving at slide 8 (index 7)
    if (safe === 7) scheduleGoodbyeReveal();
  }

  /* --------------------------
   * Navigation
   * -------------------------- */
  const CLOUD_TIMING = {
    cover: 620,
    reveal: 700,
    clear: 1620,
  };

  function startWithClouds(targetIndex) {
    const veil = $('cloudVeil');
    const startBtn = $('startBtn');
    if (!veil || prefersReduced()) {
      goToSlide(targetIndex);
      return;
    }

    state.navLocked = true;
    if (startBtn) startBtn.disabled = true;
    veil.classList.remove('is-active', 'is-clear');
    // Force a reflow so the cloud swell restarts cleanly on replay.
    void veil.offsetWidth;
    veil.classList.add('is-active');
    if (window.STORY_SFX) window.STORY_SFX.playCloudTransition();

    state.cloudTimers.forEach(clearTimeout);
    state.cloudTimers = [
      setTimeout(() => {
        setActiveSlide(targetIndex, true);
      }, CLOUD_TIMING.cover),
      setTimeout(() => {
        veil.classList.add('is-clear');
      }, CLOUD_TIMING.reveal),
      setTimeout(() => {
        veil.classList.remove('is-active', 'is-clear');
        state.navLocked = false;
        if (startBtn) startBtn.disabled = false;
        state.cloudTimers = [];
      }, CLOUD_TIMING.clear),
    ];
  }

  function setupNavigation() {
    const startBtn = $('startBtn');
    if (startBtn) {
      startBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        startWithClouds(1);
      });
    }

    const openingCardLink = $('openingCardLink');
    if (openingCardLink) {
      openingCardLink.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }

    const storyQnaCard = $('storyQnaCard');
    if (storyQnaCard) {
      storyQnaCard.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openStoryQnaView({ fromGate: false });
      });
    }
    const qnaCard = $('qnaCard');
    if (qnaCard) {
      qnaCard.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }

    $$('[data-goto]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const target = parseInt(el.getAttribute('data-goto'), 10);
        if (!Number.isNaN(target)) goToSlide(target);
      });
    });

    const prevBtn = $('prevSlideBtn');
    const nextBtn = $('nextSlideBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => prevSlide());
    if (nextBtn) nextBtn.addEventListener('click', () => nextSlide());

    // Keyboard
    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (state.navLocked) return;
      if (state.storyQnaViewOpen) return;
      if (state.storyGateOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeStoryGate();
        }
        return;
      }
      if (isEditableTarget(e.target)) return;

      const targetIsControl = e.target && e.target.closest
        ? !!e.target.closest('a[href], button, input, textarea, select, [role="button"]')
        : false;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === ' ' && !e.shiftKey) {
        // Don't hijack Space when a focused control should receive it.
        if (targetIsControl) return;
        e.preventDefault();
        nextSlide();
      } else if (e.key === ' ' && e.shiftKey) {
        if (targetIsControl) return;
        e.preventDefault();
        prevSlide();
      }
    });

    // Wheel / trackpad navigation is intentionally disabled so scrolling never changes slides.

    // Touch swipe
    window.addEventListener('touchstart', (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const t = e.changedTouches[0];
      state.touchStartX = t.clientX;
      state.touchStartY = t.clientY;
      state.touchActive = true;
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      if (!state.touchActive) return;
      state.touchActive = false;
      if (state.navLocked || state.storyGateOpen || state.storyQnaViewOpen) return;
      if (!e.changedTouches || !e.changedTouches.length) return;
      if (isEditableTarget(e.target)) return;

      const t = e.changedTouches[0];
      const dx = t.clientX - state.touchStartX;
      const dy = t.clientY - state.touchStartY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      // Horizontal swipe only
      if (absX < 55 || absX < absY * 1.2) return;

      // If swipe started over an interactive control that might need horizontal gesture, ignore.
      // (No horizontal sliders in this project.)
      if (dx < 0) nextSlide();
      else prevSlide();
    }, { passive: true });
  }

  /* --------------------------
   * Story QNA transition screen (overlay from Slide 02)
   * -------------------------- */
  function setupStoryGate() {
    const introContinue = $('introContinueBtn');
    const gate = $('storyQnaGate');
    const beginBtn = $('storyQnaBeginBtn');
    const backBtn = $('storyGateBackBtn');

    if (introContinue) {
      introContinue.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openStoryGate();
      });
    }
    if (beginBtn) {
      beginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openStoryQnaView({ fromGate: true });
      });
    }
    if (backBtn) {
      backBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeStoryGate();
      });
    }
    if (gate) gate.addEventListener('click', (e) => e.stopPropagation());
  }

  function openStoryGate() {
    const gate = $('storyQnaGate');
    if (!gate || state.storyGateOpen || state.navLocked) return;
    state.storyGateOpen = true;
    gate.hidden = false;
    gate.inert = false;
    gate.setAttribute('aria-hidden', 'false');
    void gate.offsetWidth;
    gate.classList.add('is-open');

    ['topbar', 'deck', 'deckNav'].forEach((id) => {
      const el = $(id);
      if (el) el.inert = true;
    });
    if (window.STORY_SFX) window.STORY_SFX.playSlideStep('next');
    const beginBtn = $('storyQnaBeginBtn');
    if (beginBtn) beginBtn.focus({ preventScroll: true });
  }

  function closeStoryGate(immediate) {
    const gate = $('storyQnaGate');
    if (!gate || !state.storyGateOpen) return;
    state.storyGateOpen = false;
    gate.classList.remove('is-open');

    if (!immediate) {
      ['topbar', 'deck', 'deckNav'].forEach((id) => {
        const el = $(id);
        if (el) el.inert = false;
      });
      if (window.STORY_SFX) window.STORY_SFX.playSlideStep('prev');
      const introContinue = $('introContinueBtn');
      if (introContinue) introContinue.focus({ preventScroll: true });
    }
    gate.setAttribute('aria-hidden', 'true');
    gate.inert = true;
    if (immediate) {
      gate.hidden = true;
    } else {
      setTimeout(() => {
        if (!state.storyGateOpen) gate.hidden = true;
      }, 520);
    }
  }

  /* --------------------------
   * Story QNA in-page view (merged from story-qna.html)
   * -------------------------- */
  function showStoryQnaViewNow(fromGate) {
    const view = $('story-qna-view');
    if (!view) return;
    state.storyQnaViewOpen = true;
    view.hidden = false;
    view.inert = false;
    view.setAttribute('aria-hidden', 'false');
    view.classList.remove('is-closing');

    // Inert the deck behind
    ['topbar', 'deck', 'deckNav'].forEach((id) => {
      const el = $(id);
      if (el) el.inert = true;
    });
    const gate = $('storyQnaGate');
    if (gate) gate.inert = true;

    // Trigger reveal transition (rAF + timeout fallback so display:none -> block commits before opacity transition)
    view.classList.add('is-open');
    const revealReady = () => {
      if (!view.classList.contains('is-open')) return;
      void view.offsetWidth;
      view.classList.add('is-ready');
    };
    requestAnimationFrame(revealReady);
    setTimeout(revealReady, 60);

    if (window.STORY_SFX) window.STORY_SFX.playSlideStep('next');
    if (window.__storyQna && typeof window.__storyQna.onOpen === 'function') {
      window.__storyQna.onOpen({ fromGate: !!fromGate });
    }
  }

  function openStoryQnaView(opts) {
    const view = $('story-qna-view');
    if (!view || state.storyQnaViewOpen) return;
    const fromGate = !!(opts && opts.fromGate);
    const veil = $('cloudVeil');

    // Use the cream cloud veil for a smooth in-place transition.
    if (veil && !prefersReduced()) {
      state.navLocked = true;
      veil.classList.remove('is-active', 'is-clear');
      void veil.offsetWidth;
      veil.classList.add('is-active');
      if (window.STORY_SFX) window.STORY_SFX.playCloudTransition();

      state.cloudTimers.forEach(clearTimeout);
      state.cloudTimers = [
        setTimeout(() => {
          if (fromGate) closeStoryGate(true);
          showStoryQnaViewNow(fromGate);
        }, CLOUD_TIMING.cover),
        setTimeout(() => {
          veil.classList.add('is-clear');
        }, CLOUD_TIMING.reveal),
        setTimeout(() => {
          veil.classList.remove('is-active', 'is-clear');
          state.navLocked = false;
          state.cloudTimers = [];
        }, CLOUD_TIMING.clear),
      ];
      return;
    }

    // Reduced-motion / no-veil fallback
    if (fromGate) closeStoryGate(true);
    showStoryQnaViewNow(fromGate);
  }

  function closeStoryQnaView(opts) {
    const view = $('story-qna-view');
    if (!view || !state.storyQnaViewOpen) return;
    const returnToGate = !!(opts && opts.returnToGate);
    const veil = $('cloudVeil');

    const doClose = () => {
      state.storyQnaViewOpen = false;
      view.classList.remove('is-ready');
      view.classList.add('is-closing');

      if (window.STORY_SFX) window.STORY_SFX.playSlideStep('prev');
      if (window.__storyQna && typeof window.__storyQna.onClose === 'function') {
        window.__storyQna.onClose();
      }

      const finish = () => {
        view.classList.remove('is-open', 'is-closing');
        view.setAttribute('aria-hidden', 'true');
        view.inert = true;
        view.hidden = true;

        if (returnToGate) {
          openStoryGate();
        } else {
          ['topbar', 'deck', 'deckNav'].forEach((id) => {
            const el = $(id);
            if (el) el.inert = false;
          });
          const introContinue = $('introContinueBtn');
          if (introContinue) introContinue.focus({ preventScroll: true });
        }
      };

      setTimeout(finish, prefersReduced() ? 0 : 380);
    };

    // Use the cream cloud veil when returning to the gate for a smooth transition.
    if (returnToGate && veil && !prefersReduced()) {
      state.navLocked = true;
      veil.classList.remove('is-active', 'is-clear');
      void veil.offsetWidth;
      veil.classList.add('is-active');
      if (window.STORY_SFX) window.STORY_SFX.playCloudTransition();

      state.cloudTimers.forEach(clearTimeout);
      state.cloudTimers = [
        setTimeout(() => {
          // Hide QNA view fully behind the veil, then reveal the gate.
          state.storyQnaViewOpen = false;
          view.classList.remove('is-open', 'is-ready', 'is-closing');
          view.setAttribute('aria-hidden', 'true');
          view.inert = true;
          view.hidden = true;
          if (window.__storyQna && typeof window.__storyQna.onClose === 'function') {
            window.__storyQna.onClose();
          }
          openStoryGate();
        }, CLOUD_TIMING.cover),
        setTimeout(() => {
          veil.classList.add('is-clear');
        }, CLOUD_TIMING.reveal),
        setTimeout(() => {
          veil.classList.remove('is-active', 'is-clear');
          state.navLocked = false;
          state.cloudTimers = [];
        }, CLOUD_TIMING.clear),
      ];
      return;
    }

    doClose();
  }

  // Named aliases (clear controller names)
  window.openStoryQna = openStoryQnaView;
  window.closeStoryQna = closeStoryQnaView;
  window.openStoryQnaView = openStoryQnaView;
  window.closeStoryQnaView = closeStoryQnaView;

  /* --------------------------
   * Replay
   * -------------------------- */
  function setupReplay() {
    const btn = $('replayBtn');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      goToSlide(0);
    });
  }

})();
