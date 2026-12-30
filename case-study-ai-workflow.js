// Project 03 case study: "Agentic UX workflow".
// Ported from ai-workflow-case-study-website/index.html onto the site's UI kit.
// pages.js uses this markup as the body of the project-03 page; the
// interactive loop is driven by case-study.js.
(() => {
  const img = "./assets/case-studies/ai-workflow/";

  const figure = (file, width, height, alt) => `
        <figure class="cs-figure">
          <img src="${img}${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">
        </figure>`;

  const eyebrow = (text) => `<p class="cs-eyebrow">${text}</p>`;

  const fact = (label, value) => `
          <div class="cs-card cs-fact"><dt>${label}</dt><dd>${value}</dd></div>`;

  const stat = (value, text) => `
          <div class="cs-dark-card"><b class="cs-stat">${value}</b><span>${text}</span></div>`;

  const phase = (title, text) => `
          <div class="cs-card cs-phase"><h4>${title}</h4><p>${text}</p></div>`;

  const entry = (number, title, text) => `
          <div class="cs-card cs-entry"><span class="cs-entry-number" aria-hidden="true">${number}</span><h4>${title}</h4><p>${text}</p></div>`;

  const learning = (number, title, text) => `
          <div class="cs-card cs-learning"><span class="cs-learning-number" aria-hidden="true">${number}</span><h3>${title}</h3><p>${text}</p></div>`;

  const html = `<article class="case-study" aria-labelledby="cs-title">
      <header class="cs-hero">
        <a class="back-link" href="./index.html#work-heading" data-back-link>
          <svg class="back-link-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          <span>Back to work</span>
        </a>
        <div class="cs-meta">
          <p class="cs-meta-label">Case study · 2026</p>
          <ul class="cs-logos" aria-label="Clients">
            <li><img class="cs-logo cs-logo-ct" src="./assets/logos/canadian-tire.svg" alt="Canadian Tire" width="119" height="105"></li>
            <li><img class="cs-logo cs-logo-sc" src="./assets/logos/sport-chek.svg" alt="Sport Chek" width="300" height="90"></li>
            <li><img class="cs-logo cs-logo-marks" src="./assets/logos/marks.svg" alt="Mark’s" width="238" height="63"></li>
          </ul>
        </div>
        <h1 class="cs-title" id="cs-title" data-text-reveal>Agentic UX workflow</h1>
        <p class="cs-lede">I redesigned how our e-commerce UX team works, as a 9-step loop with copilot AI agents built into its steps, then used it on a real project for Mark’s.</p>
      </header>

      <section class="cs-loop" aria-labelledby="cs-loop-heading" data-loop>
        <h2 class="visually-hidden" id="cs-loop-heading">The 9-step workflow</h2>
        <div class="cs-loop-bar">
          <p class="cs-loop-hint">Follow one request around the loop. Tap any phase.</p>
          <div class="cs-loop-controls">
            <span class="cs-legend"><i class="cs-legend-dot is-ai" aria-hidden="true"></i>AI agent</span>
            <span class="cs-legend"><i class="cs-legend-dot" aria-hidden="true"></i>Team-led</span>
            <button type="button" class="ui-btn ui-btn-md ui-btn-tertiary ui-btn-with-icon ui-btn-icon-md cs-loop-toggle" data-loop-toggle>
              <svg class="ui-btn-icon lucide lucide-pause" data-loop-pause xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>
              <svg class="ui-btn-icon lucide lucide-play" data-loop-play xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" hidden><polygon points="6 3 20 12 6 21 6 3"/></svg>
              <span data-loop-toggle-label>Pause</span>
            </button>
          </div>
        </div>
        <div class="cs-stage" data-loop-stage>
          <svg class="cs-stage-track" viewBox="0 0 200 110" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="cs-arc-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" style="stop-color: var(--color-brand-1)"/>
                <stop offset="1" style="stop-color: var(--color-brand-2)"/>
              </linearGradient>
            </defs>
            <ellipse class="cs-track-ring" cx="100" cy="55" rx="80" ry="46"/>
            <path class="cs-track-arc" d="M100 9 A80 46 0 1 1 99.99 9" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" data-loop-arc/>
          </svg>
          <div class="cs-stage-nodes" data-loop-nodes></div>
          <div class="cs-note" data-loop-note></div>
        </div>
        <div class="cs-note cs-note-inline" data-loop-out></div>
      </section>

      <section class="cs-section" aria-label="Project facts">
        <dl class="cs-facts">${fact("Role", "Lead Product Designer, process owner")}${fact("Team", "Canadian Tire, Sport Chek and Mark’s e-commerce UX")}${fact("Scope", "Team process and AI agents")}${fact("Status", "Shared with the team and in use")}
        </dl>
      </section>

      <section class="cs-section cs-dark" aria-labelledby="cs-landed">
        <h2 class="cs-eyebrow cs-eyebrow-dark" id="cs-landed">Where it landed</h2>
        <div class="cs-stats">${stat("In use", "The team now works this way, from brief to share-out")}${stat("9-step loop", "with AI agents piloted at the phases that lost the most time")}${stat("2027 roadmap", "The Mark’s project run through the workflow is on it")}
        </div>
      </section>

      <section class="cs-section cs-split" aria-labelledby="cs-overview">
        <div class="cs-stack">
          ${eyebrow("Overview")}
          <h2 class="cs-h2" id="cs-overview" data-text-reveal>Overview and my role</h2>
          <p class="cs-body">Our team splits its time between looking after live pages and starting new initiatives, and the two keep feeding each other. Requests arrived messy, research was repeated from scratch, and insights were scattered across tools. I mapped where time was lost, redesigned the process as one loop, and piloted AI agents at the steps that slowed us down most. Then I put it to work on a real brief for Mark’s.</p>
        </div>
        <div class="cs-card cs-role">
          <h3 class="cs-card-label">My role</h3>
          <ul>
            <li>Ran a survey with business partners and interviews with the UX team to find the pain points</li>
            <li>Designed the 9-step workflow and the two tracks it serves</li>
            <li>Defined and piloted AI agents, each with a clear job and output</li>
            <li>Used the workflow end to end on the Mark’s project</li>
            <li>Shared it with the team, who now use it in their work</li>
          </ul>
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-problem">
        ${eyebrow("The problem")}
        <h2 class="cs-h2" id="cs-problem" data-text-reveal>The problem with how we worked</h2>
        <p class="cs-body">The work was good, but the way we got there was slow and hard to repeat.</p>
        ${figure("survey.jpg", 2200, 1222, "What teams told us: 10 business respondents across 3 banners rated page templates about 3 out of 5. Templates were too rigid, signals were mixed, insights went unseen, and design and authoring were out of sync")}
        <div class="cs-sub">
          <h3 class="cs-h3">How I found it</h3>
          <p class="cs-body">Alongside the business survey, I interviewed the UX team with six questions, such as which tasks take the most time, what information is usually missing and which recommendations are hard to get buy-in for.</p>
        </div>
        ${figure("friction.jpg", 2200, 862, "Where the old process broke down: friction points at each phase, from scattered data in governance to late results in measure, with Learn and Doc missing from the old process")}
        <div class="cs-sub">
          <h3 class="cs-h3">How the teams connected</h3>
          <p class="cs-body">I also opened direct lines between four teams that used to work in sequence: e-commerce merchandising, creative, authoring and digital customer experience. Design got access to the authoring tool and worked directly with the design system team.</p>
        </div>
        ${figure("teams.jpg", 2200, 1189, "Before: e-commerce merchandising, creative, authoring and UX worked in sequence. After: UX sits at the centre with direct lines to all of them, access to the authoring tool and direct collaboration with the design system team")}
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-workflow">
        ${eyebrow("The workflow")}
        <h2 class="cs-h2" id="cs-workflow" data-text-reveal>The workflow</h2>
        <p class="cs-body">Our work splits into two tracks that keep feeding each other. <b>Governing</b> is continuous: we watch key pages and surface gaps before they become problems. <b>New initiatives</b> are project-based: new campaign pages, integrations and enhancements. A gap we find while governing becomes a new initiative, and every new page becomes one we govern.</p>
        ${figure("loop-ba.jpg", 2200, 982, "Before: a 6-step line with no clear source for new work and no step to keep what we learned. After: a 9-phase loop serving governing and new initiatives, where Decide sets the level of change and results feed the governance backlog")}
        <h3 class="cs-h3 cs-sub">What each later phase includes</h3>
        <div class="cs-phases" data-fade-reveal>${phase("Validate", "Business review, user testing, iteration and approval.")}${phase("Deliver", "Design handoff, QA review, build support and release. UX is now part of QA, which fixes one of the frictions above.")}${phase("Measure", "Conversion, engagement, revenue impact, NPS changes and goal achievement.")}${phase("Learn and document", "Document results, capture learnings, update best practices and recommend next actions.")}
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-agents">
        ${eyebrow("The AI agents")}
        <h2 class="cs-h2" id="cs-agents" data-text-reveal>AI where we lost the most time</h2>
        <p class="cs-body">I didn’t add AI everywhere. We piloted agents at the phases where the team lost the most time, and each one has a clear input and output.</p>
        ${figure("agents.jpg", 2200, 1254, "Five tested agents with an example input and output each: Brief Analyzer, Competitor Monitoring, Insight Aggregator, Inspiration and Pattern Recommendation, and UX KPI Monitor, plus six agents planned next")}
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-example">
        ${eyebrow("Worked example")}
        <h2 class="cs-h2" id="cs-example" data-text-reveal>Mark’s New Arrivals, Best Sellers and Top Rated</h2>
        <div class="cs-pair">
          <div class="cs-card">
            <h3 class="cs-card-label">The ask</h3>
            <p>The business asked us to review the role, placement and presentation of New Arrivals, Best Sellers and Top Rated across Mark’s, and whether they matched what shoppers were looking for. It came as one line, with no goal attached.</p>
          </div>
          <div class="cs-card">
            <h3 class="cs-card-label cs-card-label-accent">How the agents helped</h3>
            <p>I ran it through the workflow. The Brief Analyzer turned the ask into a brief with a goal, a user problem, KPIs and the missing information. Competitor Monitoring reviewed American Eagle, Aerie, Target and Old Navy. The Insight Aggregator read the click data and heatmaps. Pattern Recommendation suggested ways to surface the three. I made the calls on what it all meant and what to design.</p>
          </div>
        </div>
        ${figure("marks-agents.jpg", 2200, 985, "From a one-line ask to evidence-backed concepts: what each agent produced at Discover, Analyze and Design, and where I made the calls")}
        <div class="cs-sub">
          <h3 class="cs-h3">What we found</h3>
          <p class="cs-body">Competitors treat New Arrivals as a primary discovery destination, Best Sellers as a popularity shortcut and Top Rated as a confidence builder, and most show them in the top half of the page. Mark’s showed all three below the whole product grid on category pages. Yet clicks were nearly equal across the three (desktop 153, 142 and 141; mobile 280, 276 and 243), so shoppers wanted all three. Inside New + Trending, they went to categories (Women 3,102, Men 1,584) far more than campaigns (Fall 139). The challenge was visibility, not demand.</p>
        </div>
        ${figure("marks-evidence.jpg", 2200, 1287, "Demand was there, but the destinations were hard to find: the current category page, near-equal clicks on the three tiles, and a gap table against competitors")}
        <div class="cs-sub">
          <h3 class="cs-h3">What I designed</h3>
          <p class="cs-body">I explored 11 concepts across the mega nav, homepage, category page and product list, weighing each one’s strengths and risks. The final design puts New Arrivals, Best Sellers and Top Rated at three entry points where shoppers already are.</p>
        </div>
        ${figure("marks-concepts.jpg", 2200, 1262, "Eleven concepts across four surfaces: mega nav, homepage, category page and product list, each weighed for strengths and risks")}
        <div class="cs-entries" data-fade-reveal>${entry(1, "Navigation", "New + Trending becomes the front door. Each destination gets its own column in the mega nav and its own row in the mobile menu.")}${entry(2, "Homepage", "Best Sellers and New Arrivals lead the Women’s and Men’s rows, and a New This Week banner sits mid-page.")}${entry(3, "Category page", "The three move from below the product grid to buttons on the category hero.")}
        </div>
        ${figure("gate-nav.jpg", 2200, 1199, "Entry point 1: New + Trending in the desktop mega nav and the mobile menu, with New Arrivals, Best Sellers and Top Rated as their own destinations")}
        ${figure("gate-home.jpg", 2200, 2290, "Entry point 2: the homepage, with Best Sellers and New Arrivals leading the shopping rows and a New This Week banner mid-page, on desktop and mobile")}
        ${figure("gate-clp.jpg", 2200, 1619, "Entry point 3: the category page, with the three destinations as buttons on the hero, on desktop and mobile")}
      </section>

      <section class="cs-section cs-dark cs-stack" aria-labelledby="cs-outcome">
        <p class="cs-eyebrow cs-eyebrow-dark">Outcome</p>
        <h2 class="cs-h2" id="cs-outcome">One kick-off, one share-out</h2>
        <p class="cs-body">The project started with one casual kick-off meeting and ended with one big share-out. I presented discovery, the data and the designs in a single, thorough report for the business and product owners, instead of several meetings and a lot of back and forth. The product owners used it to make their decision and reshared it with their own teams. The work was well received and is on the 2027 roadmap.</p>
        <div class="cs-dark-card">
          <b class="cs-stat cs-stat-sm">What the AI workflow changed</b>
          <span>Better alignment across teams and less time spent defining the scope and writing the brief. The business and product owners liked how clean and straightforward the process was.</span>
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-learnings">
        ${eyebrow("Learnings")}
        <h2 class="cs-h2" id="cs-learnings" data-text-reveal>What I learned</h2>
        <div class="cs-learnings" data-fade-reveal>${learning("01", "Start with the slowest step", "The biggest gain came from fixing the brief, not the design. On Mark’s, a one-line ask became a scoped brief with goals, KPIs and open questions before any design started, which cut the time spent defining scope.")}${learning("02", "AI does the groundwork; designers make the call", "Each agent has one job and a clear output, such as a competitor benchmark or a data summary. I made the decisions: which gaps mattered, which concepts to explore and which to recommend. That kept the work fast without handing judgment to a tool.")}${learning("03", "A loop beats a line", "What we measure after launch becomes the next brief. Instead of handing work off and moving on, results feed back into the governance backlog, so every project starts with evidence from the last one.")}${learning("04", "One clear story beats many meetings", "Bringing discovery, data and designs together in one share-out gave product owners the full picture at once. It helped them make the decision, and they reshared the report with their own teams, which built alignment that separate meetings rarely reach.")}
        </div>
      </section>
    </article>`;

  window.SiteCaseStudies = { ...(window.SiteCaseStudies || {}), "project-03": html };
})();
