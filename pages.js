(() => {
  const archiveCovers = ['#fff0e8', '#f6e8ff', '#e8f0ff', '#e7f5ef'].map((color, index) => {
    const layouts = [
      '<rect x="68" y="65" width="120" height="130" rx="10" fill="#FF4D00"/><rect x="205" y="65" width="125" height="16" rx="5"/><rect x="205" y="98" width="95" height="8" rx="4"/><rect x="205" y="118" width="112" height="8" rx="4"/><rect x="205" y="158" width="65" height="28" rx="14" fill="#FF4D00"/>',
      '<rect x="65" y="65" width="65" height="135" rx="8" fill="#D500FF"/><rect x="147" y="65" width="184" height="48" rx="8"/><rect x="147" y="126" width="84" height="74" rx="8" fill="#f2d0ff"/><rect x="246" y="126" width="85" height="74" rx="8" fill="#ecc1ff"/>',
      '<rect x="65" y="65" width="145" height="15" rx="5"/><path d="M68 170 L110 145 L153 156 L198 103 L240 119 L282 88 L328 96" fill="none" stroke="#5479db" stroke-width="7" stroke-linecap="round"/><rect x="65" y="191" width="75" height="8" rx="4"/><rect x="158" y="191" width="75" height="8" rx="4"/>',
      '<rect x="65" y="65" width="100" height="135" rx="10" fill="#90c6ae"/><rect x="183" y="65" width="145" height="15" rx="5"/><rect x="183" y="100" width="65" height="65" rx="8" fill="#d0e9dc"/><rect x="263" y="100" width="65" height="65" rx="8" fill="#b6d9c7"/><rect x="183" y="184" width="110" height="9" rx="4"/>'
    ];
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250"><rect width="400" height="250" fill="${color}"/><rect x="45" y="30" width="310" height="190" rx="12" fill="white"/><g fill="#263044"><circle cx="63" cy="45" r="3"/><circle cx="74" cy="45" r="3" opacity=".4"/><circle cx="85" cy="45" r="3" opacity=".2"/>${layouts[index]}</g></svg>`);
  });
  // Project 01 thumbnail: a live scene instead of an image and video. Styles are
  // in site.css; work-grid.js scrolls both screens in a loop while hovered.
  const productPageScene = `<div class="pdp-scene" data-project-scene aria-hidden="true"><div class="pdp-rig">
                    <div class="pdp-browser">
                      <div class="pdp-bar"><i></i><i></i><i></i><span class="pdp-address"></span></div>
                      <div class="pdp-screen"><img class="pdp-page" data-scroll-to="63.5" src="./assets/work/project-01-desktop.jpg" alt="" width="1238" height="2340" loading="lazy" decoding="async"></div>
                    </div>
                    <div class="pdp-phone">
                      <div class="pdp-status"></div>
                      <div class="pdp-screen"><img class="pdp-page" data-scroll-to="40.3" src="./assets/work/project-01-mobile.jpg" alt="" width="376" height="1555" loading="lazy" decoding="async"></div>
                    </div>
                  </div></div>`;
  // Project 02 thumbnail: the page's story photos on a tilted wall. Each column
  // repeats its photos three times, so work-grid.js can drift it without a seam.
  const storyColumns = [
    [["sleep", 244, 446], ["stroller-set", 400, 468], ["bedding", 443, 268]],
    [["play-set", 400, 468], ["gift", 427, 500], ["car-seat", 444, 520]]
  ];
  const babyStoryScene = `<div class="story-scene" aria-hidden="true">
                    <div class="story-wall">
                      ${storyColumns.map((column) => `<div class="story-column"><div class="story-track" data-story-track>${[...column, ...column, ...column].map(([name, width, height]) =>
    `<img src="./assets/work/project-02/${name}.jpg" alt="" width="${width}" height="${height}" loading="lazy" decoding="async">`).join("")}</div></div>`).join("")}
                    </div>
                  </div>`;
  // Project 04 thumbnail: a 3D deck of the prototype's offers with a solid logo
  // badge. On hover work-grid.js activates the front offer, spins the badge and
  // deals the next card. The badge is one logo stacked in depth.
  const rewardOffers = [
    ["stove", 20, "Camp Stoves"], ["mixer", 10, "Stand Mixers"],
    ["dutch-oven", 15, "Dutch Ovens"], ["kayak", 5, "Kayaks"]
  ];
  const rewardsHubScene = `<div class="hub-scene" data-offer-deck aria-hidden="true">
                    <div class="hub-stage">
                      <div class="hub-deck">
                        ${rewardOffers.map(([image, times, name], index) => `<div class="hub-card" data-offer data-pos="${index}">
                          <div class="hub-copy">
                            <span class="hub-times">${times}x</span>
                            <span class="hub-name">CT Money<br>${name}</span>
                            <span class="hub-button"><span>Activate</span><span>Activated</span></span>
                          </div>
                          <img src="./assets/work/project-04/${image}.jpg" alt="" width="240" height="240" loading="lazy" decoding="async">
                        </div>`).join("")}
                      </div>
                      <div class="hub-badge"><div class="hub-badge-spin">${Array.from({ length: 16 }, (_, layer) =>
    `<img style="--layer: ${layer}" src="./assets/logos/canadian-tire.svg" alt="" width="119" height="105" decoding="async">`).join("")}</div></div>
                    </div>
                  </div>`;
  // Project 03 thumbnail: the 9-step loop as a 3D ring on fine orbit lines. On
  // hover work-grid.js turns the ring one step at a time. true = has an AI agent
  // in use, as in case-study.js; the one for Decide is only planned.
  const loopSteps = [
    ["Input &amp; Triggers", false], ["Discover", true], ["Analyze", true],
    ["Decide", false], ["Design &amp; Share", true], ["Validate &amp; Deliver", false],
    ["Implement", false], ["Measure", true], ["Learn &amp; Doc", false]
  ];
  const agentLoopScene = `<div class="loop-scene" data-loop-ring aria-hidden="true">
                    <div class="loop-stage">
                      <div class="loop-ring">
                        <svg class="loop-orbit" viewBox="-62 -62 124 124">${[[10, 0.25], [15.5, 0.35], [21, 0.45, 1], [26.5, 0.55], [32, 0.95], [37, 0.5], [42, 0.4, 1], [47.5, 0.3], [54, 0.2], [61, 0.12]].map(([radius, opacity, dashed]) =>
    `<circle r="${radius}" opacity="${opacity}"${dashed ? ` stroke-dasharray="0.5 1.4"` : ""}/>`).join("")}</svg>
                        ${loopSteps.map(([name, agent], index) => `<div class="loop-slot" style="--slot: ${index}">
                          <div class="loop-card${index === 1 ? " is-current" : ""}${index < 3 ? " is-near" : ""}" data-loop-card>
                            <span class="loop-number">0${index + 1}</span>
                            <span class="loop-name">${name}</span>
                            ${agent ? `<span class="loop-agent">AI agent</span>` : ""}
                          </div>
                          <div class="loop-back"></div>
                        </div>`).join("")}
                      </div>
                    </div>
                  </div>`;
  // Featured projects: one entry drives both the grid card and the project page.
  // Each page has a matching HTML shell (project-0N.html) and is password protected.
  const projects = [
    {
      title: "Redesigning the product page",
      client: "Canadian Tire, Sport Chek, Mark’s",
      scene: productPageScene,
      description: "Rebuilding the product page as a flexible system that works for all types of categories, from soft goods to hard goods, as well as all banners: Canadian Tire, Sport Chek and Mark’s."
    },
    {
      title: "Story-Led Shopping: Redesigning the Baby Category",
      client: "Canadian Tire",
      scene: babyStoryScene,
      description: "Redesigning the Baby category page around real users’ moments, so shoppers find what they need before they stop scrolling."
    },
    {
      title: "Agentic UX workflow",
      client: "Canadian Tire, Sport Chek, Mark’s",
      scene: agentLoopScene,
      description: "Redesigning how the e-commerce UX team works, as a 9-step loop with AI agents built into its steps, then putting it to work on a real project for Mark’s."
    },
    { title: "Personalized Rewards Hub", client: "Canadian Tire", scene: rewardsHubScene, description: "A personal space for signed-in shoppers that keeps their rewards balance, offers and alerts in view on every page." }
  ].map((project, index) => ({
    ...project,
    id: `project-0${index + 1}`,
    path: `project-0${index + 1}.html`,
    image: `./assets/work/project-0${index + 1}.png`,
    // Desktop hover loop: MP4 (H.264), 1600 × 1120, muted. Remove to show the image only.
    video: `./assets/work/project-0${index + 1}.mp4`
  }));
  const pages = {
  "work": {
    "id": "work",
    "path": "index.html",
    "title": "Roosha Ranjbar",
    "html": `<div class="hero-track" data-hero-track><div class="hero-stage"><div class="hero-slab" data-hero-slab>
      ${Array.from({ length: 8 }, (_, layer) => `<span class="hero-edge" style="--layer: ${layer + 1}" aria-hidden="true"></span>`).join("")}
      <section class="expertise-hero" data-work-hero aria-labelledby="work-hero-heading">
        <div class="expertise-intro">
          <p class="expertise-greeting">Hi I'm Roosha. I'm a senior product designer.</p>
          <h1 id="work-hero-heading">I blend UX strategy and design to build products people enjoy using.</h1>
        </div>
        <div class="expertise-pill">
        <canvas class="pill-shader" data-pill-shader aria-hidden="true"></canvas>
        <ul class="expertise-menu" data-expertise-menu aria-label="Design expertise"></ul>
        <div class="expertise-stage">
          <canvas role="img" aria-label="Animated diagram for the selected expertise"></canvas>
        </div>
        </div>
      </section>
      </div></div></div>
      <section class="page-intro work-projects" aria-labelledby="work-heading">
        <header class="work-intro">
          <h2 class="work-intro-label" id="work-heading">Featured work</h2>
          <p class="work-intro-statement" data-scroll-ink>Research-led design for complex products, from first insight to continuous improvement.</p>
        </header>
        <div class="work-projects-summary type-body-md"><span>2019 to present</span><span>8 projects</span></div>
        <div class="selected-work-grid" aria-label="Selected projects" data-work-grid>
          ${projects.map(({ id, path, image, video, scene, title, client, description }) => `<article class="project-card" data-project-card>
            <a class="project-card-link" href="./${path}" aria-labelledby="${id}-title" aria-describedby="${id}-client ${id}-locked">
              <div class="project-preview" data-project-preview>
                <div class="project-media" data-project-media>
                  ${scene || `<img src="${image}" alt="" width="1920" height="1344" loading="lazy" decoding="async">`}
                  ${video && !scene ? `<video class="project-video" data-project-video data-src="${video}" muted loop playsinline disablepictureinpicture preload="none" aria-hidden="true" tabindex="-1"></video>` : ""}
                </div>
              </div>
              <div class="project-card-copy">
                <h3 class="project-card-title" id="${id}-title" data-project-line>
                  <span class="project-title-roll">
                    <span class="project-title-original">${title}</span>
                    <span class="project-title-duplicate" aria-hidden="true">${title}</span>
                  </span>
                </h3>
                <p class="project-card-client" data-project-line><span id="${id}-client"><span class="visually-hidden">Client: </span>${client}</span><span class="visually-hidden" id="${id}-locked">Password protected</span></p>
                <p class="project-card-description" data-project-line>${description}</p>
              </div>
            </a>
          </article>`).join('')}
        </div>
        <section class="archived-work" aria-labelledby="archive-heading">
          <div class="archive-heading"><h2 id="archive-heading">Archived work</h2></div>
          <ul class="archive-list">
            ${[1, 2, 3, 4].map((number) => `<li data-archive-image="${archiveCovers[number - 1]}" data-archive-angle="${[-6, 5, -4, 7][number - 1]}"><span class="archive-index">0${number}</span><h3>Archived project 0${number}</h3><p>A brief description of the project and its focus.</p></li>`).join('')}
          </ul>
          <div class="archive-thumbnail" aria-hidden="true"><img alt="" width="400" height="250"></div>
        </section>
      </section>
      <a class="scroll-cue" href="#work-heading" data-scroll-cue aria-label="Scroll to featured work">
        <span class="scroll-cue-mouse" aria-hidden="true"><span class="scroll-cue-wheel"></span></span>
      </a>`
  },
  "about": {
    "id": "about",
    "path": "about.html",
    "title": "About · Roosha Ranjbar",
    "html": `<section class="about-hero" data-hero-panel aria-labelledby="about-heading">
        <h1 class="about-quote" id="about-heading" data-text-reveal data-word-flip="experiences,shaped,measured" data-word-italic="protected">Good experiences aren't designed once. They're found, shaped, protected, and measured over time.</h1>
        <figure class="about-portrait">
          <canvas data-particle-portrait role="img" tabindex="0" aria-label="Interactive 3D particle portrait of Roosha Ranjbar. Move to explore, click or press Enter for a ripple."></canvas>
          <img data-portrait-source hidden alt="" />
        </figure>
      </section>
      <div class="work-projects about-body">
        <section aria-labelledby="about-work-heading">
          <header class="work-intro">
            <h2 class="work-intro-label" id="about-work-heading">How I work</h2>
            <p class="work-intro-statement" data-scroll-ink>I help large digital experiences work better for the customers who use them and for the teams who build them.</p>
          </header>
          <div class="about-copy">
            <p data-text-reveal>I look for where people get stuck or lose interest, then shape experiences that fit how they really behave. I make sure what launches is what was intended, and I stay with it afterward to see whether it works.</p>
            <p data-text-reveal>I believe the best decisions come from mixing data, research, and a clear point of view. I like bringing people with different priorities around to what's best for the customer, so the work has real impact and gets there efficiently.</p>
          </div>
        </section>
        <section class="about-strengths" aria-labelledby="about-strengths-heading">
          <div class="archive-heading"><h2 id="about-strengths-heading">What I'm best at</h2></div>
          <ul class="archive-list" data-fade-reveal>
            ${[
              { label: "Finding the real opportunity", description: "I look at the whole journey, to see where people struggle and where the biggest wins are." },
              { label: "Shaping experiences around real behavior", description: "I turn what I find into experiences that feel natural, consistent, and easy to use." },
              { label: "Aligning people with evidence", description: "I use data, testing, and research to move conversations from opinions to what works for customers." }
            ].map(({ label, description }, index) => `<li><span class="archive-index" aria-hidden="true">0${index + 1}</span><h3>${label}</h3><p>${description}</p></li>`).join("")}
          </ul>
          <p class="about-exploring">I'm also exploring how AI can improve the way design teams research, ideate, and work together.</p>
        </section>
      </div>
      <a class="scroll-cue" href="#about-work-heading" data-scroll-cue aria-label="Scroll to how I work">
        <span class="scroll-cue-mouse" aria-hidden="true"><span class="scroll-cue-wheel"></span></span>
      </a>`
  }
};
  // End-of-page navigation for every project: back to top, and the next
  // project in grid order, wrapping from the last project to the first.
  const projectNav = (index) => {
    const next = projects[(index + 1) % projects.length];
    return `<nav class="project-nav" aria-label="Project navigation">
        <button type="button" class="ui-btn ui-btn-lg ui-btn-tertiary ui-btn-with-icon ui-btn-icon-lg project-nav-btn" data-back-to-top>
          <span>Back to top</span>
          <svg class="ui-btn-icon project-nav-icon-up" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m18 15-6-6-6 6"/></svg>
        </button>
        <a class="ui-btn ui-btn-lg ui-btn-primary ui-btn-with-icon ui-btn-icon-lg project-nav-btn" href="./${next.path}" aria-label="Next project: ${next.title}">
          <span>Next project</span>
          <svg class="ui-btn-icon project-nav-icon-next" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </a>
      </nav>`;
  };

  projects.forEach(({ id, path, title }, index) => {
    const caseStudy = window.SiteCaseStudies?.[id];
    pages[id] = {
      id,
      path,
      title: `${title} · Roosha Ranjbar`,
      protected: true,
      // A full case study (case-study-*.js) replaces the title-only placeholder.
      html: caseStudy
        ? caseStudy.replace("</article>", `  ${projectNav(index)}\n    </article>`)
        : `<section class="project-page" aria-labelledby="project-page-title">
        <a class="back-link" href="./index.html#work-heading" data-back-link>
          <svg class="back-link-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          <span>Back to work</span>
        </a>
        <h1 class="project-page-title" id="project-page-title" data-text-reveal>${title}</h1>
        ${projectNav(index)}
      </section>`
    };
  });
  window.SitePages = pages;
  const route = location.hash.startsWith("#/") ? location.hash.slice(2).split("?")[0] : document.body.dataset.page;
  const page = pages[route] || pages[document.body.dataset.page];
  if (!page) return;
  document.body.dataset.page = page.id;
  document.title = page.title;
  // A protected page opened directly stays empty until the password is
  // accepted; page-router.js asks for it and then renders the content.
  if (page.protected && !window.SiteGate?.isUnlocked()) {
    document.body.dataset.locked = "true";
    return;
  }
  document.querySelector("main").innerHTML = page.html;
})();
