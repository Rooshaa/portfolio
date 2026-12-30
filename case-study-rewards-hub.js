// Project 04 case study: "Personalized Rewards Hub".
// Ported from rewards-hub-case-study/index.html onto the site's UI kit,
// with the same building blocks as the project 03 case study. The "Me Zone"
// prototype is the original interactive file, embedded as-is in a frame.
(() => {
  const img = "./assets/case-studies/rewards-hub/";

  const eyebrow = (text) => `<p class="cs-eyebrow">${text}</p>`;

  const fact = (label, value) => `
          <div class="cs-card cs-fact"><dt>${label}</dt><dd>${value}</dd></div>`;

  const stat = (value, text) => `
          <div class="cs-dark-card"><b class="cs-stat">${value}</b><span>${text}</span></div>`;

  const entry = (number, title, text) => `
          <div class="cs-card cs-entry"><span class="cs-entry-number" aria-hidden="true">${number}</span><h3 class="cs-card-title">${title}</h3><p>${text}</p></div>`;

  // One tier of the priorities pyramid: its shape on the left, a dotted
  // leader, and the label on the right (stacked and centred on phones).
  const tier = (level, number, tag, title, text, viewBox, points, lead) => `
          <div class="cs-tier cs-tier-${level}">
            <div class="cs-tier-shape">
              <svg viewBox="${viewBox}" aria-hidden="true"><polygon points="${points}"/></svg>
              <span class="cs-tier-number" aria-hidden="true">${number}</span>
              <span class="cs-tier-lead" style="--lead: ${lead}%" aria-hidden="true"></span>
            </div>
            <div class="cs-tier-label">
              <span class="cs-tier-tag">${tag}</span>
              <b>${title}</b>
              <span>${text}</span>
            </div>
          </div>`;

  const idea = (label, title, text, file, width, height, alt) => `
          <div class="cs-card cs-idea">
            <p class="cs-card-label">${label}</p>
            <h3 class="cs-card-title">${title}</h3>
            <p>${text}</p>
            <div class="cs-well cs-idea-well"><img src="${img}${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async"></div>
          </div>`;

  const concept = (label, title, text, file, width, height, alt, reverse) => `
          <div class="cs-card cs-concept${reverse ? " is-reverse" : ""}">
            <div class="cs-concept-text">
              <p class="cs-card-label">${label}</p>
              <h3 class="cs-h3">${title}</h3>
              <p class="cs-body">${text}</p>
            </div>
            <div class="cs-well cs-concept-well"><img src="${img}${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async"></div>
          </div>`;

  const step = (number, title, text, kind = "") => `
            <li class="cs-step${kind ? ` is-${kind}` : ""}"><span class="cs-step-number" aria-hidden="true">${number}</span><b>${title}</b><span>${text}</span></li>`;

  const lesson = (title, text) => `
          <div class="cs-dark-card"><b class="cs-stat cs-stat-sm">${title}</b><span>${text}</span></div>`;

  const html = `<article class="case-study" aria-labelledby="cs-title">
      <header class="cs-hero">
        <a class="back-link" href="./index.html#work-heading" data-back-link>
          <svg class="back-link-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          <span>Back to work</span>
        </a>
        <div class="cs-meta">
          <p class="cs-meta-label">Case study · 2024</p>
          <ul class="cs-logos" aria-label="Client">
            <li><img class="cs-logo cs-logo-ct" src="./assets/logos/canadian-tire.svg" alt="Canadian Tire" width="119" height="105"></li>
          </ul>
        </div>
        <h1 class="cs-title" id="cs-title" data-text-reveal>Personalized Rewards Hub</h1>
        <p class="cs-lede">A personal space for signed-in shoppers that keeps their rewards balance, offers and alerts in view on every page.</p>
      </header>

      <section class="cs-prototype" aria-label="Me Zone interactive prototype">
        <iframe src="${img}me-zone-prototype.html" title="Me Zone interactive prototype" loading="lazy" scrolling="no" data-fit-frame></iframe>
      </section>

      <section class="cs-section" aria-label="Project facts">
        <dl class="cs-facts">${fact("Role", "Lead Product Designer, from idea to pitch")}${fact("Brand", "Canadian Tire")}${fact("Platforms", "Desktop and mobile web")}${fact("Status", "Pitched, added to the roadmap, MVP live")}
        </dl>
      </section>

      <section class="cs-section cs-dark" aria-labelledby="cs-landed">
        <h2 class="cs-eyebrow cs-eyebrow-dark" id="cs-landed">Where it landed</h2>
        <div class="cs-stats">${stat("Pitched", "to stakeholders and business owners")}${stat("On the roadmap", "backed by the business and handed to a build team")}${stat("MVP live", "a first version is on the site today")}
        </div>
      </section>

      <section class="cs-section cs-split" aria-labelledby="cs-overview">
        <div class="cs-stack">
          ${eyebrow("Overview")}
          <h2 class="cs-h2" id="cs-overview" data-text-reveal>Overview and my role</h2>
          <p class="cs-body">Signed-in shoppers had value waiting for them, like their rewards balance and personal offers, but it was split across the header, the account area and notifications. I spotted the gap and proposed a new personalized space, “Me Zone”. I explored the concepts and pitched the idea to the business. It made the roadmap, moved to another team to build, and an MVP is live today.</p>
        </div>
        <div class="cs-card cs-role">
          <h3 class="cs-card-label">My role</h3>
          <ul>
            <li>Spotted the gap and wrote the proposal</li>
            <li>Set priorities: must have, nice to have and future</li>
            <li>Explored three ideas, then narrowed them to two concepts</li>
            <li>Ran feedback rounds and worked the feedback into the design</li>
            <li>Pitched the concepts and handed them over for build</li>
          </ul>
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-gap">
        ${eyebrow("The gap")}
        <h2 class="cs-h2" id="cs-gap" data-text-reveal>A strong rewards program the site wasn’t helping shoppers use</h2>
        <p class="cs-body">Four things got in the way.</p>
        <div class="cs-phases" data-fade-reveal>${entry(1, "Rewards out of view", "The rewards balance and personal offers weren’t visible on every page.")}${entry(2, "Split across places", "Account options and notifications lived in different sections, so shoppers had to switch back and forth.")}${entry(3, "A crowded header", "Too many links competed at the top of the page.")}${entry(4, "Offers that needed explaining", "How to swap and activate offers wasn’t obvious, especially for new members.")}
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-opportunity">
        ${eyebrow("The opportunity")}
        <h2 class="cs-h2" id="cs-opportunity" data-text-reveal>HMW bring each shopper’s rewards and offers to them on every visit, instead of making them look for them?</h2>
        <p class="cs-body">I proposed a personalized space for signed-in shoppers. The goal was to make the site feel more relevant and trustworthy for loyal shoppers, and to bring them back more often. For the business, that meant more engagement, more loyalty members and more sales.</p>
        <div class="cs-card cs-priorities">
          <h3 class="cs-h3">Priorities that shaped the pitch</h3>
          <div class="cs-tiers">${tier("future", "03", "Future", "Custom content and layout", "Plus an AI assistant that helps shoppers get the most rewards", "0 0 420 130", "210,12 270,121 150,121", 57.8)}${tier("nice", "02", "Nice to have", "Notification settings", "And account management in one place", "0 0 420 125", "144,9 276,9 337,116 83,116", 74.6)}${tier("must", "01", "Must have", "Rewards balance, always visible", "With Triangle offers built in", "0 0 420 137", "75,9 345,9 410,128 10,128", 91.4)}
          </div>
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-solution">
        ${eyebrow("The solution")}
        <h2 class="cs-h2" id="cs-solution" data-text-reveal>Three ideas, two concepts, one sharper version</h2>
        <p class="cs-body">I started wide with three ideas, narrowed them to two concepts, then used feedback to sharpen the stronger one.</p>
        <div class="cs-ideas" data-fade-reveal>${idea("Idea 1", "A personal panel", "A welcome area under the header with the rewards balance, alert shortcuts and an offers carousel.", "concept-panel.jpg", 300, 613, "Mobile homepage with a welcome panel showing the CT Money balance and an offers carousel")}${idea("Idea 2", "A slim bar", "One row with the balance, offers and a notification count. It opens a summary.", "concept-bar.jpg", 490, 1001, "Mobile homepage with a slim bar showing the CT Money balance and offers")}${idea("Idea 3", "Built into the account", "The space joins the account menu, with a full-width rewards bar under the navigation that can be minimized.", "concept-account.jpg", 320, 654, "Mobile homepage with a rewards bar under the navigation")}
        </div>
        <h3 class="cs-h3 cs-sub">How the two concepts work</h3>
        <div class="cs-concepts">${concept("Concept 1", "Account and notification center", "Notification settings live in the account menu, offers sit in the header on every page and can be opened or closed, and the balance updates in real time. On mobile, shoppers swipe an offer card to swap or activate it.", "howto-account.jpg", 590, 625, "Mobile homepage next to an open My Offers list with swipe to swap and swipe to activate")}${concept("Concept 2", "Floating rewards widget with an AI assistant", "A small floating bar that stays with the shopper, showing their offers, rewards balance and an assistant called CeeTee. It suggests offers based on what the shopper searched for, and CeeTee explains how to activate or swap them.", "howto-widget.jpg", 600, 610, "Mobile homepage with a floating rewards bar next to offers matched to a search", true)}
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-feedback">
        ${eyebrow("Team feedback")}
        <h2 class="cs-h2" id="cs-feedback" data-text-reveal>Feedback shaped the final version</h2>
        <p class="cs-body">I ran feedback rounds with the team on the floating widget concept and worked their questions into the next version.</p>
        <figure class="cs-figure">
          <img src="${img}feedback.jpg" alt="Team feedback board: what the team asked on concept 2, and what changed: a CeeTee icon, swapping through the assistant, and help in context" width="1400" height="1091" loading="lazy" decoding="async">
        </figure>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-pitch">
        ${eyebrow("Pitch and roadmap")}
        <h2 class="cs-h2" id="cs-pitch" data-text-reveal>From a gap I noticed to a live MVP</h2>
        <p class="cs-body">I pitched the proposal, the priorities and both concepts to stakeholders and business owners. They backed the idea and added it to the roadmap, and it moved to another team to build.</p>
        <div class="cs-card cs-timeline">
          <div class="cs-timeline-legend" aria-hidden="true">
            <span class="is-mine">Led by me</span>
            <span class="is-handed">Handed over to build</span>
          </div>
          <ol class="cs-steps">${step("01", "Gap", "Rewards and offers were hard to find on the site")}${step("02", "Proposal", "A personal “Me Zone” for signed-in shoppers, with clear priorities")}${step("03", "Concepts", "Three first ideas, narrowed down to two concepts")}${step("04", "Feedback", "Team reviews shaped the floating CeeTee widget")}${step("05", "Pitch", "Presented to stakeholders and business owners")}${step("06", "Roadmap", "Approved and added to the roadmap", "handed")}${step("07", "MVP live", "Built by another team and live today", "live")}
          </ol>
        </div>
      </section>

      <section class="cs-section cs-dark cs-stack" aria-labelledby="cs-outcome">
        <p class="cs-eyebrow cs-eyebrow-dark">Outcome</p>
        <h2 class="cs-h2" id="cs-outcome">The idea made the roadmap and an MVP is live.</h2>
        <p class="cs-body">No metrics are shown, because the build and launch belonged to another team.</p>
        <p class="cs-eyebrow cs-eyebrow-dark cs-dark-subhead">What I learned</p>
        <div class="cs-stats">${lesson("Good ideas don’t always come as a brief", "This started with a gap I noticed and a proposal I wrote.")}${lesson("Priorities made the pitch", "Splitting the work into must have, nice to have and future gave the business a clear first step.")}${lesson("Design for the handoff", "Clear notes and concept cards kept the idea intact when it moved to another team.")}
        </div>
      </section>
    </article>`;

  window.SiteCaseStudies = { ...(window.SiteCaseStudies || {}), "project-04": html };
})();
