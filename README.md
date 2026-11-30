# Ashish Parihar — Portfolio

> **Modern, Minimal & Professional Developer Portfolio** built with vanilla HTML5, CSS3, and JavaScript ES6+. Features a refined matte black and mint green design system, interactive developer shell, discrete logic simulation, reactive state widget, dual live UTC/IST clocks, and synchronized motion.

**Live Deployment**: [https://ashishparihar2006.github.io/my-profile/](https://ashishparihar2006.github.io/my-profile/)  
**GitHub Repository**: [https://github.com/ashishparihar2006/my-profile](https://github.com/ashishparihar2006/my-profile)  

---

## 🎨 Design System & Visual Identity

- **Primary Background**: Matte Black (`#0B0D0C`)
- **Secondary Background**: Dark Charcoal (`#121615`)
- **Card Surface**: Surface Charcoal (`#171C1A`)
- **Elevated Surface**: `#1D2421`
- **Primary Accent**: Mint Green (`#8FFFD2`)
- **Secondary Accent**: Soft Mint (`#65DDB4`)
- **Primary Text**: Off-White (`#F2F5F3`)
- **Secondary Text**: Muted Gray-Green (`#A0AAA5`)
- **Borders**: Subtle Dark Gray-Green (`#27312D`)
- **Typography**:
  - Display: *Space Grotesk*
  - Body / Interface: *Plus Jakarta Sans*
  - Monospace / Code: *JetBrains Mono*
- **Accessibility & Motion**:
  - Semantic HTML5 structure with skip link.
  - WCAG AAA / AA contrast ratio compliance.
  - Synchronized scroll-reveal animations via `IntersectionObserver`.
  - Comprehensive `prefers-reduced-motion` support.

---

## 🖥️ Sections & Architecture

### 1. Header & Live Status Bar
- Dual live UTC & Indian Standard Time (IST) clocks.
- Academic status badge: Newton School of Technology / ADYPU (B.Tech CS '28).
- Sticky navigation with ScrollSpy and mobile slide drawer.

### 2. Hero Section
- Academic identity, concise professional introduction, primary call-to-actions, and key metrics.
- Interactive IDE Canvas:
  - **Terminal Shell**: Interactive command shell with command history (`Up`/`Down`), `Tab` autocomplete, mechanical sound toggle, and executable command chips (`help`, `about`, `skills`, `projects`, `athletics`, `contact`, `clear`). Shortcut: press `T` anywhere to focus.
  - **Logic Spec**: Runnable propositional logic tautology evaluator demo.
  - **Athletics Spec**: Performance telemetry and competitive fencing overview.

### 3. About Section
- Rigorous foundations at Newton School of Technology (Ajeenkya DY Patil University, Pune).
- Parallels between competitive athletics and software engineering: stamina, composure, and edge-case anticipation.

### 4. Skills & Technologies
- **Python & Discrete Math**: Propositional logic, truth table generation, data structures, and CLI tools with embedded runnable demo.
- **Web Architecture**: Semantic HTML5, modern CSS3 layout systems, and vanilla JavaScript ES6+ with embedded reactive DOM state widget.
- **Unix & Systems Automation**: Shell scripting (zsh/bash), Git workflow hygiene, POSIX core utilities, and Vim.

### 5. Featured Projects (Extracted from GitHub @ashishparihar2006)
- **minigit**: Rebuilt Git from scratch in pure Python with zero dependencies (SHA-1 content addressing, object store, trees, commits, branches, and staging area, fully compatible with native Git).
- **Velocity Motors (VELOCITY-CARS)**: Automotive digital showroom and e-commerce platform with vehicle configuration, multi-page catalog, cart management, and booking flows.
- **CSS Examples (css-examples)**: Forked and completed for an academic coursework assignment, exploring modern CSS specifications, responsive layout patterns, Grid, and Flexbox based on MDN documentation.
- **System Logs & Automation (System-logs)**: Workstation telemetry, background task logging, and filesystem hygiene automation.
- **Developer Portfolio Engine (my-profile)**: Modern portfolio website with embedded interactive shell, dual time-zone clocks, WCAG AAA contrast compliance, and zero runtime dependencies.
- Interactive category filtering: `All`, `CLI & Automation`, `Web Systems`, and `Algorithms`.
- Collapsible code spec drawers and quick "Inspect Shell" launchers.

### 6. Athletic Accomplishments
- **2-Time National Medalist** (National Fencing Championships).
- **Khelo MP Bronze Medalist** (State Games).
- Tactical metrics and transfer of competitive focus to software reliability.

### 7. Contact
- Direct email (`ashishparihar138@gmail.com`) with one-click copy button.
- Verified links to GitHub and LinkedIn.
- Functional contact form with client-side validation and Web3Forms support.

---

## 🚀 Running Locally

No dependencies or build steps required. Simply open `index.html` in any modern web browser or serve with:

```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js npx serve
npx serve .
```

Then visit `http://localhost:8000`.
