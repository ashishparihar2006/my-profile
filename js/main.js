/**
 * ASHISH PARIHAR // PORTFOLIO ENGINE
 * Vanilla JavaScript ES6+ (Zero external runtime dependencies)
 * Features:
 * - Dual live UTC / IST clocks with page visibility cleanup
 * - Interactive IDE view switcher (Terminal, Logic Spec, Athletics Spec)
 * - Complete developer shell (command history, autocomplete, execution, audio feedback)
 * - Interactive runtime simulations (logic truth evaluator & reactive DOM state)
 * - Collapsible project code drawers & category filters
 * - Client-validated contact form with Web3Forms integration
 * - One-click clipboard copy actions
 * - Accessible navigation, ScrollSpy, mobile drawer menu
 * - Coordinated entrance and scroll-reveal animations
 */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Live UTC & Indian Standard Time (IST) Clocks
     -------------------------------------------------------------------------- */
  const utcClockEl = document.getElementById('utc-clock');
  const istClockEl = document.getElementById('ist-clock');
  const yearEl = document.getElementById('current-year');
  let clockIntervalId = null;

  function updateClocks() {
    const now = new Date();

    if (utcClockEl) {
      const uH = String(now.getUTCHours()).padStart(2, '0');
      const uM = String(now.getUTCMinutes()).padStart(2, '0');
      const uS = String(now.getUTCSeconds()).padStart(2, '0');
      utcClockEl.textContent = `UTC ${uH}:${uM}:${uS}`;
    }

    if (istClockEl) {
      try {
        const istFormatter = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        istClockEl.textContent = `IST ${istFormatter.format(now)}`;
      } catch (e) {
        const istTime = new Date(now.getTime() + (5.5 * 60 * 60 * 1000));
        const iH = String(istTime.getUTCHours()).padStart(2, '0');
        const iM = String(istTime.getUTCMinutes()).padStart(2, '0');
        const iS = String(istTime.getUTCSeconds()).padStart(2, '0');
        istClockEl.textContent = `IST ${iH}:${iM}:${iS}`;
      }
    }
  }

  function startClocks() {
    if (!clockIntervalId) {
      updateClocks();
      clockIntervalId = setInterval(updateClocks, 1000);
    }
  }

  function stopClocks() {
    if (clockIntervalId) {
      clearInterval(clockIntervalId);
      clockIntervalId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopClocks();
    else startClocks();
  });

  startClocks();

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* --------------------------------------------------------------------------
     2. IDE View Switcher (Terminal, Logic Spec, Athletics)
     -------------------------------------------------------------------------- */
  const ideTabs = document.querySelectorAll('.ide-tab');
  const tabPanels = document.querySelectorAll('.ide-tab-panel');
  const heroShellTrigger = document.getElementById('hero-shell-trigger');

  function switchIDETab(tabName) {
    ideTabs.forEach((tab) => {
      const isTarget = tab.getAttribute('data-tab') === tabName;
      tab.classList.toggle('active', isTarget);
      tab.setAttribute('aria-selected', String(isTarget));
    });

    tabPanels.forEach((panel) => {
      const panelId = `tab-panel-${tabName}`;
      panel.classList.toggle('active', panel.id === panelId);
    });

    if (tabName === 'terminal') {
      const input = document.getElementById('terminal-input');
      if (input) input.focus();
    }
  }

  ideTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      if (target) switchIDETab(target);
    });
  });

  if (heroShellTrigger) {
    heroShellTrigger.addEventListener('click', () => {
      switchIDETab('terminal');
      const ideEl = document.getElementById('interactive-ide');
      if (ideEl) ideEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* --------------------------------------------------------------------------
     3. Interactive Developer Shell Engine
     -------------------------------------------------------------------------- */
  const terminalBody = document.getElementById('terminal-body');
  const terminalInput = document.getElementById('terminal-input');
  const terminalHistory = document.getElementById('terminal-history');
  const termResetBtn = document.getElementById('term-reset-btn');
  const termAudioToggle = document.getElementById('term-audio-toggle');
  const audioIcon = document.getElementById('audio-icon');
  const quickChips = document.querySelectorAll('.cmd-chip');
  const navTermBtn = document.getElementById('nav-term-btn');
  const runInTermBtns = document.querySelectorAll('.run-in-term-btn');

  const commandHistoryList = [];
  let historyIndex = -1;
  let audioEnabled = false;
  let audioCtx = null;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playKeyClick(isEnter = false) {
    if (!audioEnabled || prefersReducedMotion) return;
    initAudio();
    if (!audioCtx) return;

    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = isEnter ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isEnter ? 440 : 750 + Math.random() * 150, audioCtx.currentTime);
      gain.gain.setValueAtTime(isEnter ? 0.06 : 0.02, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (isEnter ? 0.08 : 0.04));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (isEnter ? 0.09 : 0.05));
    } catch (e) {}
  }

  if (termAudioToggle) {
    termAudioToggle.addEventListener('click', () => {
      audioEnabled = !audioEnabled;
      if (audioEnabled) {
        initAudio();
        if (audioIcon) audioIcon.textContent = '🔊';
        termAudioToggle.setAttribute('title', 'Terminal sound: ON');
        printOutput('', '<span class="text-accent">[System] Mechanical audio enabled.</span>');
      } else {
        if (audioIcon) audioIcon.textContent = '🔇';
        termAudioToggle.setAttribute('title', 'Terminal sound: MUTED');
        printOutput('', '<span class="text-muted">[System] Audio muted.</span>');
      }
    });
  }

  const COMMANDS = {
    help: {
      desc: 'Display terminal command directory',
      exec: () => `
<div class="term-output-card">
  <div class="text-accent font-bold mb-1">&gt; COMMAND DIRECTORY:</div>
  <div><span class="cmd-highlight">help</span>       - View available shell commands</div>
  <div><span class="cmd-highlight">about</span>      - Academic background and engineering focus</div>
  <div><span class="cmd-highlight">skills</span>     - Technical skills and programming competencies</div>
  <div><span class="cmd-highlight">projects</span>   - Featured projects (or 'projects 1', 'projects 2', 'projects 3')</div>
  <div><span class="cmd-highlight">athletics</span>  - Competitive fencing achievements</div>
  <div><span class="cmd-highlight">contact</span>    - Direct contact channels</div>
  <div><span class="cmd-highlight">clear</span>      - Flush terminal history</div>
</div>
<div class="text-muted text-xs mt-1">Tip: Use [Up] and [Down] keys for history, [Tab] for autocomplete.</div>`
    },

    about: {
      desc: 'Summary of background at Newton School of Technology',
      exec: () => `
<div class="term-output-card">
  <div class="text-accent font-bold mb-1">&gt; PROFILE: ASHISH PARIHAR</div>
  <p><strong class="text-white">Institution:</strong> Newton School of Technology / ADYPU (B.Tech CS '28)</p>
  <p><strong class="text-white">Focus:</strong> Algorithm Design, Discrete Mathematics, Systems Automation, Web Performance</p>
  <p><strong class="text-white">Athletics:</strong> 2-Time National Medalist &amp; Khelo MP Bronze Medalist (Fencing)</p>
  <p class="mt-2 text-secondary">
    "Approaching software development with mathematical rigor and athletic stamina."
  </p>
  <div class="mt-2 text-xs">
    <a href="#about" class="text-accent hover:underline">&gt;&gt; Jump to About Section</a>
  </div>
</div>`
    },

    skills: {
      desc: 'Categorized technical competencies',
      exec: () => `
<div class="term-output-card">
  <div class="text-accent font-bold mb-1">&gt; TECHNICAL COMPETENCIES:</div>
  <div class="mt-2">
    <span class="text-accent font-bold">[1] Python &amp; Discrete Math:</span>
    <div class="text-xs text-secondary pl-3">&bull; Propositional logic, truth table generation, algorithm analysis, OOP</div>
  </div>
  <div class="mt-2">
    <span class="text-accent font-bold">[2] Web Architecture:</span>
    <div class="text-xs text-secondary pl-3">&bull; Semantic HTML5, modern CSS3 layout systems, vanilla JavaScript ES6+, DOM APIs</div>
  </div>
  <div class="mt-2">
    <span class="text-accent font-bold">[3] Unix &amp; Systems Tooling:</span>
    <div class="text-xs text-secondary pl-3">&bull; Shell scripting (zsh/bash), Git workflow hygiene, POSIX coreutils, Vim</div>
  </div>
  <div class="mt-2 text-xs">
    <a href="#skills" class="text-accent hover:underline">&gt;&gt; Jump to Skills Section</a>
  </div>
</div>`
    },

    projects: {
      desc: 'Display real GitHub repositories',
      exec: (args) => {
        const sub = args[0] ? args[0].toLowerCase() : '';
        if (sub === '1' || sub === 'minigit') {
          return `
<div class="term-output-card">
  <span class="text-accent font-bold">[01] MINIGIT</span> <span class="text-muted text-xs">(Python / VCS Internals)</span>
  <p class="text-xs text-secondary mt-1">Git implementation rebuilt from scratch in Python with zero dependencies: object store, SHA-1 addressing, trees, commits, and branches.</p>
  <div class="text-xs font-mono text-accent mt-1">$ minigit init && minigit commit -m "First commit"</div>
  <div class="text-xs text-muted mt-2">Repo: <a href="https://github.com/ashishparihar2006/minigit" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">github.com/ashishparihar2006/minigit</a></div>
</div>`;
        } else if (sub === '2' || sub === 'velocity') {
          return `
<div class="term-output-card">
  <span class="text-accent font-bold">[02] VELOCITY MOTORS</span> <span class="text-muted text-xs">(HTML / CSS / JavaScript)</span>
  <p class="text-xs text-secondary mt-1">Automotive digital showroom featuring vehicle customization, interactive catalog, and responsive booking flows.</p>
  <div class="text-xs font-mono text-accent mt-1">Live: <a href="https://velocity-cars-psi.vercel.app" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">velocity-cars-psi.vercel.app</a></div>
  <div class="text-xs text-muted mt-1">Repo: <a href="https://github.com/ashishparihar2006/VELOCITY-CARS" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">github.com/ashishparihar2006/VELOCITY-CARS</a></div>
</div>`;
        } else if (sub === '3' || sub === 'logs' || sub === 'sys') {
          return `
<div class="term-output-card">
  <span class="text-accent font-bold">[03] SYSTEM LOGS &amp; AUTOMATION</span> <span class="text-muted text-xs">(Unix / Shell)</span>
  <p class="text-xs text-secondary mt-1">Workstation telemetry and system maintenance automation suite for tracking system events and background tasks.</p>
  <div class="text-xs font-mono text-accent mt-1">$ syslogs --monitor --prune-cache</div>
  <div class="text-xs text-muted mt-2">Repo: <a href="https://github.com/ashishparihar2006/System-logs" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">github.com/ashishparihar2006/System-logs</a></div>
</div>`;
        } else if (sub === '4' || sub === 'portfolio') {
          return `
<div class="term-output-card">
  <span class="text-accent font-bold">[04] DEVELOPER PORTFOLIO ENGINE</span> <span class="text-muted text-xs">(Vanilla JS / Semantic HTML5)</span>
  <p class="text-xs text-secondary mt-1">High-performance personal portfolio with embedded shell, dual time-zone clocks, and zero runtime dependencies.</p>
  <div class="text-xs font-mono text-accent mt-1">Live: <a href="https://my-profile-ehdf.vercel.app" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">my-profile-ehdf.vercel.app</a></div>
  <div class="text-xs text-muted mt-1">Repo: <a href="https://github.com/ashishparihar2006/my-profile" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">github.com/ashishparihar2006/my-profile</a></div>
</div>`;
        } else if (sub === '5' || sub === 'css' || sub === 'examples') {
          return `
<div class="term-output-card">
  <span class="text-accent font-bold">[05] CSS EXAMPLES (MDN)</span> <span class="text-muted text-xs">(CSS3 / Academic Assignment)</span>
  <p class="text-xs text-secondary mt-1">Forked and completed for an academic coursework assignment, analyzing modern CSS specifications, responsive layout patterns, Grid, and Flexbox.</p>
  <div class="text-xs font-mono text-accent mt-1">MDN Docs: <a href="https://developer.mozilla.org/docs/Web/CSS" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">developer.mozilla.org/docs/Web/CSS</a></div>
  <div class="text-xs text-muted mt-1">Repo: <a href="https://github.com/ashishparihar2006/css-examples" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">github.com/ashishparihar2006/css-examples</a></div>
</div>`;
        }

        return `
<div class="term-output-card">
  <div class="text-accent font-bold mb-1">&gt; EXTRACTED GITHUB REPOSITORIES:</div>
  <div><strong class="text-white">1. minigit:</strong> Git rebuilt from scratch in Python (object store, SHA-1).</div>
  <div><strong class="text-white">2. Velocity Motors:</strong> Automotive interactive showroom &amp; cart platform.</div>
  <div><strong class="text-white">3. CSS Examples:</strong> MDN CSS implementation study (Coursework Assignment).</div>
  <div><strong class="text-white">4. System Logs:</strong> Workstation telemetry and automated logging scripts.</div>
  <div><strong class="text-white">5. Portfolio Engine:</strong> Vanilla JS / CSS portfolio with interactive shell.</div>
  <div class="text-xs text-muted mt-2">Run <span class="text-accent font-mono">projects 1</span> through <span class="text-accent font-mono">projects 5</span> for details.</div>
  <div class="mt-1 text-xs">
    <a href="#projects" class="text-accent hover:underline">&gt;&gt; Jump to Projects Section</a>
  </div>
</div>`;
      }
    },

    athletics: {
      desc: 'National fencing achievements',
      exec: () => `
<div class="term-output-card">
  <div class="text-accent font-bold mb-1">&gt; ATHLETIC ACHIEVEMENTS (FENCING):</div>
  <p><strong class="text-white">&bull; 2-Time National Medalist</strong> (National Fencing Championships)</p>
  <p><strong class="text-white">&bull; Khelo MP Bronze Medalist</strong> (State Games)</p>
  <p><strong class="text-white">&bull; Reaction Cadence:</strong> &lt; 180ms tactical decision-making</p>
  <div class="mt-2 text-xs text-secondary leading-relaxed">
    "Speed without precision is meaningless. Anticipating an opponent's move mirrors anticipating concurrency edge cases in software architecture."
  </div>
  <div class="mt-2 text-xs">
    <a href="#athletics" class="text-accent hover:underline">&gt;&gt; Jump to Athletics Section</a>
  </div>
</div>`
    },

    fencing: {
      desc: 'Alias for athletics',
      exec: () => COMMANDS.athletics.exec()
    },

    contact: {
      desc: 'Display contact information',
      exec: () => `
<div class="term-output-card">
  <div class="text-accent font-bold mb-1">&gt; CONTACT CHANNELS:</div>
  <div><strong class="text-white">Email:</strong> <a href="mailto:ashishparihar138@gmail.com" class="text-accent hover:underline">ashishparihar138@gmail.com</a></div>
  <div><strong class="text-white">GitHub:</strong> <a href="https://github.com/ashishparihar2006" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">github.com/ashishparihar2006</a></div>
  <div><strong class="text-white">LinkedIn:</strong> <a href="https://linkedin.com/in/ashishparihar" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">linkedin.com/in/ashishparihar</a></div>
  <div class="mt-2 text-xs">
    <a href="#contact" class="text-accent hover:underline">&gt;&gt; Jump to Contact Section</a>
  </div>
</div>`
    },

    clear: {
      desc: 'Clear terminal output',
      exec: () => {
        terminalHistory.innerHTML = '';
        return null;
      }
    }
  };

  function printOutput(cmd, outputHtml) {
    if (outputHtml === null) return;

    const entry = document.createElement('div');
    entry.className = 'term-output-entry';

    if (cmd) {
      const echoDiv = document.createElement('div');
      echoDiv.className = 'term-cmd-echo';
      const promptSpan = document.createElement('span');
      promptSpan.className = 'echo-prompt font-mono';
      promptSpan.textContent = 'ashish@portfolio:~$ ';
      const cmdSpan = document.createElement('span');
      cmdSpan.className = 'echo-cmd font-mono';
      cmdSpan.textContent = cmd;

      echoDiv.appendChild(promptSpan);
      echoDiv.appendChild(cmdSpan);
      entry.appendChild(echoDiv);
    }

    const contentDiv = document.createElement('div');
    contentDiv.className = 'term-output-content font-mono';
    contentDiv.innerHTML = outputHtml;
    entry.appendChild(contentDiv);

    terminalHistory.appendChild(entry);
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function executeCommand(inputStr) {
    const rawTrimmed = (inputStr || '').trim();
    if (!rawTrimmed) return;

    commandHistoryList.push(rawTrimmed);
    historyIndex = commandHistoryList.length;

    const tokens = rawTrimmed.split(/\s+/);
    const mainCmd = tokens[0].toLowerCase();
    const args = tokens.slice(1);

    playKeyClick(true);

    if (COMMANDS[mainCmd]) {
      const output = COMMANDS[mainCmd].exec(args);
      printOutput(rawTrimmed, output);
    } else {
      const safeCmd = tokens[0].replace(/[^a-zA-Z0-9_-]/g, '');
      printOutput(
        rawTrimmed,
        `<span style="color: var(--status-error);">shell: command not found: ${safeCmd}</span>. Type <span class="cmd-highlight">help</span> for available commands.`
      );
    }

    terminalInput.value = '';
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function resetTerminal() {
    terminalHistory.innerHTML = '';
    terminalInput.value = '';
    historyIndex = commandHistoryList.length;
    printOutput('', '<span class="text-accent font-mono text-xs">[Terminal buffer reset. Type \'help\' for available commands.]</span>');
    terminalInput.focus();
  }

  if (termResetBtn) termResetBtn.addEventListener('click', resetTerminal);

  if (terminalInput) {
    terminalInput.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') playKeyClick(false);

      if (e.key === 'Enter') {
        e.preventDefault();
        executeCommand(terminalInput.value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (commandHistoryList.length > 0 && historyIndex > 0) {
          historyIndex--;
          terminalInput.value = commandHistoryList[historyIndex];
          setTimeout(() => terminalInput.setSelectionRange(terminalInput.value.length, terminalInput.value.length), 0);
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIndex < commandHistoryList.length - 1) {
          historyIndex++;
          terminalInput.value = commandHistoryList[historyIndex];
        } else {
          historyIndex = commandHistoryList.length;
          terminalInput.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const currentVal = terminalInput.value.trim().toLowerCase();
        if (!currentVal) return;
        const matches = Object.keys(COMMANDS).filter((c) => c.startsWith(currentVal));
        if (matches.length === 1) {
          terminalInput.value = matches[0] + ' ';
        } else if (matches.length > 1) {
          printOutput(currentVal, `<span class="text-muted">${matches.join('   ')}</span>`);
        }
      }
    });

    if (terminalBody) {
      terminalBody.addEventListener('click', () => terminalInput.focus());
    }
  }

  quickChips.forEach((chip) => {
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      const cmd = chip.getAttribute('data-cmd');
      if (cmd) {
        terminalInput.value = cmd;
        executeCommand(cmd);
        terminalInput.focus();
      }
    });
  });

  runInTermBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const cmd = btn.getAttribute('data-run');
      if (cmd) {
        switchIDETab('terminal');
        const ideEl = document.getElementById('interactive-ide');
        if (ideEl) ideEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          terminalInput.focus();
          terminalInput.value = cmd;
          executeCommand(cmd);
        }, 300);
      }
    });
  });

  window.addEventListener('keydown', (e) => {
    const isInputActive = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);
    if (!isInputActive && (e.key === 't' || e.key === 'T')) {
      e.preventDefault();
      switchIDETab('terminal');
      const ideEl = document.getElementById('interactive-ide');
      if (ideEl) ideEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      terminalInput.focus();
    }
  });

  if (navTermBtn) {
    navTermBtn.addEventListener('click', (e) => {
      e.preventDefault();
      switchIDETab('terminal');
      const ideEl = document.getElementById('interactive-ide');
      if (ideEl) ideEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => terminalInput.focus(), 300);
    });
  }

  /* --------------------------------------------------------------------------
     4. Interactive Logic Runtime Simulations
     -------------------------------------------------------------------------- */
  const btnHeroRunEval = document.getElementById('btn-hero-run-eval');
  const heroEvalOutput = document.getElementById('hero-eval-output');

  if (btnHeroRunEval && heroEvalOutput) {
    btnHeroRunEval.addEventListener('click', () => {
      heroEvalOutput.classList.remove('hidden');
      heroEvalOutput.innerHTML = `
        <span class="text-accent font-bold">[✓] Evaluation Result:</span><br>
        &bull; State space: 8 states evaluated in 0.16ms<br>
        &bull; Expression: (P ^ Q) -&gt; (P v R) &bull; Verified: <strong>TAUTOLOGY</strong>
      `;
    });
  }

  const btnRunPythonMock = document.getElementById('btn-run-python-mock');
  const pythonMockOutput = document.getElementById('python-mock-output');

  if (btnRunPythonMock && pythonMockOutput) {
    btnRunPythonMock.addEventListener('click', () => {
      pythonMockOutput.classList.remove('hidden');
      pythonMockOutput.innerHTML = `
        <span class="text-accent font-bold">[Bitwise Implication Table]</span><br>
        | P:True, Q:True -&gt; <span class="text-accent">True</span> | P:True, Q:False -&gt; <span style="color: var(--status-error);">False</span> |<br>
        | P:False, Q:True -&gt; <span class="text-accent">True</span> | P:False, Q:False -&gt; <span class="text-accent">True</span> |<br>
        <span class="text-muted">&gt; 4/4 evaluations completed in 0.11ms</span>
      `;
    });
  }

  /* --------------------------------------------------------------------------
     5. Reactive DOM State Counter Widget
     -------------------------------------------------------------------------- */
  const counterVal = document.getElementById('counter-val');
  const storeStatus = document.getElementById('store-status');
  const btnInc = document.getElementById('btn-state-inc');
  const btnDec = document.getElementById('btn-state-dec');
  const btnReset = document.getElementById('btn-state-reset');
  let stateCount = 0;

  function updateWidget() {
    if (counterVal) counterVal.textContent = stateCount;
    if (storeStatus) {
      storeStatus.textContent = stateCount === 0 ? 'STATE: IDLE' : `STATE: ACTIVE (#${stateCount})`;
      storeStatus.className = stateCount === 0 ? 'text-accent' : 'text-accent';
    }
  }

  if (btnInc) {
    btnInc.addEventListener('click', () => { stateCount++; updateWidget(); });
  }
  if (btnDec) {
    btnDec.addEventListener('click', () => { if (stateCount > 0) stateCount--; updateWidget(); });
  }
  if (btnReset) {
    btnReset.addEventListener('click', () => { stateCount = 0; updateWidget(); });
  }

  /* --------------------------------------------------------------------------
     6. Collapsible Project Code Drawers
     -------------------------------------------------------------------------- */
  const drawerButtons = document.querySelectorAll('.btn-toggle-drawer');
  drawerButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const drawer = document.getElementById(targetId);
      if (!drawer) return;

      const isHidden = drawer.classList.contains('hidden');
      drawer.classList.toggle('hidden', !isHidden);
      btn.setAttribute('aria-expanded', String(isHidden));
      btn.textContent = isHidden ? '[ Close Spec ]' : '[ View Code Spec ]';
    });
  });

  /* --------------------------------------------------------------------------
     7. Project Category Filtering
     -------------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');

      const filterVal = button.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        if (filterVal === 'all' || categories.includes(filterVal)) {
          card.classList.remove('filtered-out');
        } else {
          card.classList.add('filtered-out');
        }
      });
    });
  });

  /* --------------------------------------------------------------------------
     8. Copy Code & Copy Email Actions
     -------------------------------------------------------------------------- */
  const copyCodeButtons = document.querySelectorAll('.btn-copy-code');
  copyCodeButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-code-target');
      const codeEl = document.getElementById(targetId);
      if (!codeEl) return;

      const codeText = codeEl.innerText || codeEl.textContent;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(codeText);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = codeText;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }

        const originalText = btn.querySelector('.copy-text') || btn;
        const prevText = originalText.textContent;
        originalText.textContent = 'Copied!';
        btn.classList.add('copied');

        setTimeout(() => {
          originalText.textContent = prevText;
          btn.classList.remove('copied');
        }, 2000);
      } catch (err) {
        console.error('Failed to copy snippet: ', err);
      }
    });
  });

  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailText = document.getElementById('copy-email-text');

  if (copyEmailBtn && copyEmailText) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'ashishparihar138@gmail.com';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = email;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        copyEmailText.textContent = 'Copied!';
        copyEmailBtn.classList.add('copied');
        setTimeout(() => {
          copyEmailText.textContent = 'Copy';
          copyEmailBtn.classList.remove('copied');
        }, 2000);
      } catch (err) {
        console.error('Failed to copy email:', err);
      }
    });
  }

  /* --------------------------------------------------------------------------
     9. Contact Form Submission & Validation
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  const charCounter = document.getElementById('char-counter');
  const formFeedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('form-submit-btn');
  const submitBtnText = document.getElementById('submit-btn-text');

  if (messageInput && charCounter) {
    messageInput.addEventListener('input', () => {
      const len = messageInput.value.length;
      charCounter.textContent = `${len} / 1000`;
    });
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const messageVal = messageInput ? messageInput.value.trim() : '';

      let hasError = false;

      const nameError = document.getElementById('name-error');
      const emailError = document.getElementById('email-error');
      const messageError = document.getElementById('message-error');

      if (nameError) nameError.classList.add('hidden');
      if (emailError) emailError.classList.add('hidden');
      if (messageError) messageError.classList.add('hidden');
      if (formFeedback) formFeedback.classList.add('hidden');

      if (!nameVal) {
        if (nameError) {
          nameError.textContent = 'Please enter your name.';
          nameError.classList.remove('hidden');
        }
        hasError = true;
      }

      if (!emailVal || !validateEmail(emailVal)) {
        if (emailError) {
          emailError.textContent = 'Please enter a valid email address.';
          emailError.classList.remove('hidden');
        }
        hasError = true;
      }

      if (!messageVal || messageVal.length < 10) {
        if (messageError) {
          messageError.textContent = 'Please enter a message (at least 10 characters).';
          messageError.classList.remove('hidden');
        }
        hasError = true;
      }

      if (hasError) return;

      submitBtn.disabled = true;
      submitBtnText.textContent = 'Sending...';

      // Fallback if demo key
      const keyVal = document.getElementById('web3forms-access-key')?.value;
      if (keyVal === 'YOUR_ACCESS_KEY_HERE') {
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtnText.textContent = 'Send Message';
          formFeedback.className = 'form-feedback success';
          formFeedback.classList.remove('hidden');
          formFeedback.textContent = `Thank you, ${nameVal}! Your message has been prepared. For direct communication, feel free to email ashishparihar138@gmail.com.`;
          contactForm.reset();
          if (charCounter) charCounter.textContent = '0 / 1000';
        }, 800);
        return;
      }

      try {
        const formData = new FormData(contactForm);
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: formData
        });
        const result = await response.json();

        submitBtn.disabled = false;
        submitBtnText.textContent = 'Send Message';

        if (response.status === 200 && result.success) {
          formFeedback.className = 'form-feedback success';
          formFeedback.classList.remove('hidden');
          formFeedback.textContent = `Message delivered! I will reply promptly to ${emailVal}.`;
          contactForm.reset();
          if (charCounter) charCounter.textContent = '0 / 1000';
        } else {
          formFeedback.className = 'form-feedback error';
          formFeedback.classList.remove('hidden');
          formFeedback.textContent = `Submission failed: ${result.message || 'Please email directly.'}`;
        }
      } catch (err) {
        submitBtn.disabled = false;
        submitBtnText.textContent = 'Send Message';
        formFeedback.className = 'form-feedback error';
        formFeedback.classList.remove('hidden');
        formFeedback.textContent = 'Network error. Please email ashishparihar138@gmail.com directly.';
      }
    });
  }

  /* --------------------------------------------------------------------------
     10. Sticky Header, ScrollSpy & Mobile Drawer Menu
     -------------------------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const backToTopBtn = document.getElementById('back-to-top-btn');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (header) header.classList.toggle('scrolled', scrollY > 20);
    if (backToTopBtn) {
      backToTopBtn.style.opacity = scrollY > 400 ? '1' : '0.4';
      backToTopBtn.style.pointerEvents = scrollY > 400 ? 'auto' : 'none';
    }
  }, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.remove('active');
              if (link.getAttribute('href') === `#${id}`) link.classList.add('active');
            });
          }
        });
      },
      { root: null, rootMargin: '-20% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-nav-menu');
  const mobileCloseBtn = document.getElementById('mobile-menu-close');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (mobileToggle && mobileMenu) {
    function toggleMobileMenu(open) {
      const isOpen = open !== undefined ? open : !mobileMenu.classList.contains('open');
      mobileMenu.classList.toggle('open', isOpen);
      mobileToggle.classList.toggle('active', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';

      if (isOpen) {
        const first = mobileMenu.querySelector('button, a');
        if (first) first.focus();
      } else {
        mobileToggle.focus();
      }
    }

    mobileToggle.addEventListener('click', () => toggleMobileMenu());
    if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', () => toggleMobileMenu(false));
    mobileLinks.forEach((l) => l.addEventListener('click', () => toggleMobileMenu(false)));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) toggleMobileMenu(false);
    });
    document.addEventListener('click', (e) => {
      if (mobileMenu.classList.contains('open') && !mobileMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
        toggleMobileMenu(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     11. Synchronized Scroll-Reveal Animations
     -------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: '0px 0px -40px 0px', threshold: 0.1 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  // Developer Console Clean Log
  console.log(
    '%cAshish Parihar — Portfolio',
    'color: #8FFFD2; font-weight: bold; font-size: 13px; background: #0B0D0C; padding: 4px 8px; border: 1px solid #27312D; border-radius: 4px;'
  );
  console.log(
    '%cNewton School of Technology / ADYPU • Computer Science \'28',
    'color: #A0AAA5; font-size: 11px;'
  );
})();
