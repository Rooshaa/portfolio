// Project 02 case study: "Story-Led Shopping: Redesigning the Baby Category".
// Ported from baby-case-study/index.html onto the site's UI kit, with the same
// building blocks as the other case studies. The before/after phone slider is
// driven by case-study.js ([data-compare]).
(() => {
  const img = "./assets/case-studies/baby/";

  const eyebrow = (text) => `<p class="cs-eyebrow">${text}</p>`;

  const fact = (label, value) => `
          <div class="cs-card cs-fact"><dt>${label}</dt><dd>${value}</dd></div>`;

  const entry = (number, title, text) => `
          <div class="cs-card cs-entry"><span class="cs-entry-number" aria-hidden="true">${number}</span><h3 class="cs-card-title">${title}</h3><p>${text}</p></div>`;

  const card = (title, text) => `
          <div class="cs-card"><h4 class="cs-card-title">${title}</h4><p>${text}</p></div>`;

  const listCard = (label, items) => `
          <div class="cs-card cs-role"><h4 class="cs-card-label">${label}</h4><ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul></div>`;

  const figure = (file, width, height, alt, extra = "") => `
        <figure class="cs-figure${extra}">
          <img src="${img}${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">
        </figure>`;

  const aligned = (yes) => `<span class="cs-aligned${yes ? " is-yes" : ""}">${yes ? "Yes" : "No"}</span>`;

  const row = (element, ours, theirs, yes, opportunity) => `
              <tr><th scope="row">${element}</th><td>${ours}</td><td>${theirs}</td><td>${aligned(yes)}</td><td>${opportunity}</td></tr>`;

  const zoneItem = (tone, title, text) => `
            <li class="cs-zone-key is-${tone}"><span class="cs-zone-swatch" aria-hidden="true"></span><b>${title}</b><span>${text}</span></li>`;

  const note = (title, text) => `
          <div class="cs-tip"><h4 class="cs-card-title">${title}</h4><p>${text}</p></div>`;

  const story = (file, width, height, alt, caption) => `
          <figure class="cs-story">
            <img src="${img}${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">
            <figcaption>${caption}</figcaption>
          </figure>`;

  const arrow = `<svg class="cs-shift-arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;

  const quoteMark = `<svg class="cs-testimonial-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/></svg>`;

  const html = `<article class="case-study" aria-labelledby="cs-title">
      <header class="cs-hero">
        <a class="back-link" href="./index.html#work-heading" data-back-link>
          <svg class="back-link-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          <span>Back to work</span>
        </a>
        <div class="cs-meta">
          <p class="cs-meta-label">Case study · 2026</p>
          <ul class="cs-logos" aria-label="Client">
            <li><img class="cs-logo cs-logo-ct" src="./assets/logos/canadian-tire.svg" alt="Canadian Tire" width="119" height="105"></li>
          </ul>
        </div>
        <h1 class="cs-title" id="cs-title" data-text-reveal>Story-Led Shopping: Redesigning the Baby Category</h1>
        <p class="cs-lede">I redesigned the Baby category page around real-life moments, so shoppers find what they need before they stop scrolling.</p>
      </header>

      <section class="cs-showcase" aria-label="The redesigned Baby page on desktop and mobile">
        <div class="cs-showcase-row">
          <div class="cs-laptop">
            <div class="cs-laptop-lid">
              <div class="cs-laptop-screen">
                <img class="cs-laptop-scroll" src="${img}desktop-full.jpg" alt="Redesigned Baby category page on desktop, scrolling from top to bottom" width="1200" height="6062" decoding="async">
              </div>
            </div>
            <div class="cs-laptop-base" aria-hidden="true"></div>
          </div>
          <div class="cs-compare" data-compare>
            <div class="cs-compare-phone">
              <div class="cs-compare-screen">
                <img src="${img}m-after.jpg" alt="New mobile Baby page" width="780" height="1688" decoding="async">
                <img class="cs-compare-before" src="${img}m-before.jpg" alt="Old mobile Baby page" width="780" height="1688" decoding="async" data-compare-before>
                <span class="cs-compare-line" aria-hidden="true" data-compare-line></span>
                <span class="cs-compare-knob" aria-hidden="true" data-compare-knob><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6-5 6 5 6"/><path d="m15 6 5 6-5 6"/></svg></span>
                <span class="cs-compare-tag is-before" aria-hidden="true">Before</span>
                <span class="cs-compare-tag is-after" aria-hidden="true">After</span>
                <input class="cs-compare-range" type="range" min="0" max="100" value="50" aria-label="Compare the old and new mobile page" data-compare-range>
              </div>
            </div>
            <p class="cs-compare-hint">Drag to compare</p>
          </div>
        </div>
      </section>

      <section class="cs-section" aria-label="Project facts">
        <dl class="cs-facts">${fact("Role", "Senior UX Designer, lead")}${fact("Team", "Digital Customer Experience, merchandising, analytics, engineering")}${fact("Timeline", "Oct 2025 to Apr 2026 launch; Q2 2026 review")}${fact("Platforms", "Mobile and desktop web")}
        </dl>
      </section>

      <section class="cs-section cs-dark" aria-labelledby="cs-landed">
        <h2 class="cs-eyebrow cs-eyebrow-dark" id="cs-landed">Outcome</h2>
        <div class="cs-stats">
          <div class="cs-dark-card"><span class="cs-dark-card-label">Mobile</span><b class="cs-stat cs-stat-lg">+96%</b><span>revenue</span><b class="cs-stat cs-stat-md">+27%</b><span>conversion</span></div>
          <div class="cs-dark-card"><span class="cs-dark-card-label">Desktop</span><b class="cs-stat cs-stat-lg">+34%</b><span>revenue</span></div>
          <div class="cs-dark-card"><span class="cs-dark-card-label">Scroll depth</span><b class="cs-stat cs-stat-lg">+92%</b><span>attention</span></div>
        </div>
      </section>

      <section class="cs-section cs-split" aria-labelledby="cs-overview">
        <div class="cs-stack">
          ${eyebrow("Overview")}
          <h2 class="cs-h2" id="cs-overview" data-text-reveal>Overview and my role</h2>
          <p class="cs-body">Shoppers arrived at the Baby page knowing what they needed, but the page made them work to find it. Most never scrolled past the middle, and the space they did see was filled with banners they ignored. I led the redesign from data investigation to launch, reshaping the page around the moments parents shop for instead of how we organize products.</p>
        </div>
        <div class="cs-card cs-role">
          <h3 class="cs-card-label">My role</h3>
          <ul>
            <li>Led the data and competitor investigation and defined the opportunity</li>
            <li>Created the storytelling framework and the zone-based page structure</li>
            <li>Aligned merchandising, content and engineering on what to ship first</li>
            <li>Partnered with analytics on the post-launch performance review</li>
          </ul>
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-process">
        ${eyebrow("Process")}
        <h2 class="cs-h2" id="cs-process" data-text-reveal>A loop, not a line</h2>
        ${figure("process.png", 1883, 999, "Process loop: Investigate, Analyze, Recommend, Business alignment, Implement, Measure, then loop back", " cs-figure-padded cs-figure-wide cs-figure-white")}
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-problem">
        ${eyebrow("The problem")}
        <h2 class="cs-h2" id="cs-problem" data-text-reveal>High intent, low support</h2>
        <p class="cs-body">Shoppers came to the Baby page ready to buy. The page gave them a list of links and a stack of banners, and most of what mattered sat where they never scrolled.</p>
        ${figure("problem.png", 2800, 2306, "The old mobile Baby page, with four problems pinned")}
        ${figure("attention.png", 2800, 3532, "Where shoppers’ attention stopped on the old page")}
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-discovery">
        ${eyebrow("Discovery")}
        <h2 class="cs-h2" id="cs-discovery" data-text-reveal>What the data, competitors and shoppers told us</h2>

        <div class="cs-sub">
          <h3 class="cs-h3">Data assessment</h3>
          <p class="cs-body">Before designing anything, I looked at how shoppers actually used the page from October to January: sessions, conversion, revenue, component clicks, scroll depth and heatmaps.</p>
        </div>
        <div class="cs-entries" data-fade-reveal>${listCard("Behaviour and devices", ["Mobile brings the volume; desktop converts 2 to 4 times higher.", "Scroll is shallow, so value must live above the fold."])}${listCard("What works", ["Sub-category tiles perform best.", "Shoppers want quick, task-based navigation.", "Two-up tiles help only when placed high."])}${listCard("What doesn’t work", ["Slim and non-shoppable banners are ignored.", "Shoppers don’t scroll down to explore brands.", "Registry banners go unused, even though baby gifts are 11.7% of total gift value."])}
        </div>

        <div class="cs-sub cs-sub-spaced">
          <h3 class="cs-h3">Competitors</h3>
          <p class="cs-body">I benchmarked Walmart, Target, Amazon, IKEA, Mastermind Toys and Macy’s. They lead with sub-category navigation, use strong hero storytelling, and offer shop-by-brand and shop-by-sale paths. Our gaps: weaker storytelling and no registry integration.</p>
        </div>
        <ul class="cs-chips" aria-label="Retailers benchmarked"><li>Walmart</li><li>Target</li><li>Amazon</li><li>IKEA</li><li>Mastermind Toys</li><li>Macy’s</li></ul>
        <div class="cs-table-wrap">
          <table class="cs-table cs-table-text">
            <thead><tr><th scope="col">Element</th><th scope="col">Our pattern</th><th scope="col">Competitor pattern</th><th scope="col">Aligned?</th><th scope="col">Opportunity</th></tr></thead>
            <tbody>${row("Sub-category navigation", "Above the fold", "Above the fold", true, "Keep sub-categories above the fold to reduce time to browse.")}${row("Hero and storytelling", "Other pages’ banners got very few clicks", "Some sites lead with a hero or story", false, "Favour a compact, shoppable hero; put product-led content above the fold.")}${row("Product grid", "None", "Mid-page grids, used inconsistently", false, "Open question: explore placements that maximize product page clicks and add-to-cart.")}${row("Shop by brand", "Mid to upper page", "Mid-page on every site", true, "Confirms brand-led journeys. Prioritize the most-wanted brands; room for personalization.")}${row("Shop by sale", "Evergreen block above the fold", "On every site, mostly at category or product level", true, "Make promos visible; explore more integrated, targeted sale content.")}${row("Personalization", "None", "Can’t determine", false, "Lean into local and personalized offers as a competitive edge.")}${row("Registry content", "None", "Registry guidance at category and product level is an emerging best practice", false, "Consider adding “Registry essentials” modules.")}
            </tbody>
          </table>
        </div>

        <div class="cs-insight">
          <div class="cs-sub">
            <h3 class="cs-h3">User insights</h3>
            <p class="cs-body">Usability testing of storytelling sections on other category pages showed that shoppers found colour-blocked story sections easier to navigate and less overwhelming.</p>
          </div>
          <figure class="cs-testimonial">
            ${quoteMark}
            <blockquote>Participants felt the Christmas section had a cleaner visual design that was more modern and less congested.</blockquote>
            <figcaption>From the usability test report</figcaption>
          </figure>
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-solution">
        ${eyebrow("The solution")}
        <h2 class="cs-h2" id="cs-solution" data-text-reveal>Earlier discovery, not deeper discovery</h2>
        <p class="cs-body">The data showed shoppers didn’t want a deeper page. They wanted to find the right thing sooner.</p>
        <div class="cs-shift">
          <p class="cs-shift-from"><span>From</span>Category → products</p>
          ${arrow}
          <p class="cs-shift-to"><span>To</span>Category → the moments shoppers shop for</p>
        </div>
        <div class="cs-entries" data-fade-reveal>${entry(1, "Value above the fold", "Because scroll is shallow, the most useful paths sit in the first screen.")}${entry(2, "Lead with tasks, then inspire", "Keep the sub-category tiles parents rely on, and add story sections that open new paths without replacing them.")}${entry(3, "Organize by moments", "Group products the way parents think: setting up the nursery, getting out with a stroller, gifting and registry, everyday essentials.")}
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-framework">
        ${eyebrow("Framework")}
        <h2 class="cs-h2" id="cs-framework" data-text-reveal>A page built in zones</h2>
        <p class="cs-body">I turned the principles into a reusable page framework. Each zone has one job, in the order shoppers need it.</p>
        <div class="cs-zonemap">
          <div class="cs-phone cs-zonemap-phone">
            <span class="cs-phone-notch" aria-hidden="true"></span>
            <div class="cs-phone-screen">
              <img src="${img}zonemock.jpg" alt="Redesigned mobile Baby page, top of page" width="836" height="1811" loading="lazy" decoding="async">
            </div>
          </div>
          <ol class="cs-zone-keys" data-fade-reveal>${zoneItem("spotlight", "Spotlight", "One engaging hero tied to a campaign")}${zoneItem("nav", "Category navigation", "Fast paths to sub-categories")}${zoneItem("sale", "Sale", "Visible, shoppable deals")}${zoneItem("story", "Storytelling 1 to 4", "Nursery essentials, strollers and wagons, gifting and registry, everyday essentials")}${zoneItem("feature", "Shop by feature", "Filters by need")}${zoneItem("links", "Cross-linking", "Related categories")}${zoneItem("ugc", "UGC", "Real customer content")}${zoneItem("picks", "Personalization", "Picks for the shopper")}
          </ol>
        </div>
        <div class="cs-tips" data-fade-reveal>${note("Spotlight first", "One visually engaging hero, often video or inspiring imagery, tied to a campaign or business moment.")}${note("Then fast paths", "Sub-category tiles and trending searches stay high, because the data showed they do the most work.")}${note("Then stories", "Four moment-based sections give parents a reason to explore.")}${note("Phased delivery", "A feasible state that could ship with existing components first, then a future state that adds a brand zone and fuller registry integration.")}
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-final">
        ${eyebrow("Final design")}
        <h2 class="cs-h2" id="cs-final" data-text-reveal>The new Baby page</h2>
        <div class="cs-browser cs-browser-static">
          <div class="cs-browser-bar">
            <span class="cs-browser-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="cs-browser-url">Category page: <b>Baby</b></span>
          </div>
          <img src="${img}desktop-mid.jpg" alt="Redesigned desktop Baby page: categories and story sections" width="1200" height="2250" loading="lazy" decoding="async">
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-results">
        ${eyebrow("Results")}
        <h2 class="cs-h2" id="cs-results" data-text-reveal>Q2 2026 review, year over year</h2>
        <div class="cs-results" data-fade-reveal>
          <div class="cs-result is-brand"><span>Revenue</span><b>+69%</b><p>Driven by high-intent mobile shoppers converting</p></div>
          <div class="cs-result"><span>Conversions</span><b>+49%</b><p>Faster discovery of core product categories</p></div>
          <div class="cs-result"><span>Average order value</span><b>+14%</b><p>More multi-item bundles and gift packs</p></div>
        </div>
        <div class="cs-sub cs-sub-spaced">
          <h3 class="cs-h3">What the review showed</h3>
        </div>
        <div class="cs-entries" data-fade-reveal>${card("Category tiles stayed the workhorse", "They remained the main driver of conversions and revenue, so the redesign added paths without breaking the one shoppers trusted.")}${card("Stories built new paths", "The storytelling sections and featured banner drew 518 mobile and 1,297 desktop clicks, without pulling people away from core navigation.")}${card("Attention moved up the page", "Heatmaps show engagement concentrated in the hero and navigation zone, exactly where the framework put the most value.")}
        </div>
      </section>

      <section class="cs-section cs-dark cs-stack" aria-labelledby="cs-learned">
        <h2 class="cs-eyebrow cs-eyebrow-dark" id="cs-learned">What I learned</h2>
        <div class="cs-lessons">
          <p>Data told me where shoppers stopped; research told me why. I needed both to make the case.</p>
          <p>Adding a new path is safer than replacing a trusted one. Keeping the category tiles high made the storytelling a bonus, not a risk.</p>
          <p>Splitting the work into a feasible state and a future state turned a big redesign into something the team could ship.</p>
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-next">
        ${eyebrow("What came next")}
        <h2 class="cs-h2" id="cs-next" data-text-reveal>Stories won, so I made them reusable</h2>
        <p class="cs-body">One modular component lets any category tell its own story.</p>
        <div class="cs-stories" data-fade-reveal>${story("story1.jpg", 802, 391, "Back to school story with a shoppable product row", "Back to school: photo hero with a shoppable row")}${story("story2.jpg", 828, 710, "Dorm room story with hotspots and tabs", "College living: shoppable room with tabs")}${story("story3.jpg", 827, 508, "Camping story with category tiles and products", "Camping: colour-blocked story with category tiles")}
        </div>
        <div class="cs-card cs-story-how">
          <h3 class="cs-card-title">How each story works</h3>
          <p>Every section follows the same mini-narrative: a real-life image or video, a short emotional hook, a curated set of shoppable products and one soft call to action. The next story peeks above the fold to pull shoppers further down the page.</p>
        </div>
      </section>
    </article>`;

  window.SiteCaseStudies = { ...(window.SiteCaseStudies || {}), "project-02": html };
})();
