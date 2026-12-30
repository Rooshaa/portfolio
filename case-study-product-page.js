// Project 01 case study: "Redesigning the product page".
// Ported from product-page-case-study/index.html onto the site's UI kit, with
// the same building blocks as the project 03 and 04 case studies. The desktop
// zone explorer is driven by case-study.js ([data-zones]).
(() => {
  const img = "./assets/case-studies/product-page/";

  const eyebrow = (text) => `<p class="cs-eyebrow">${text}</p>`;

  const fact = (label, value) => `
          <div class="cs-card cs-fact"><dt>${label}</dt><dd>${value}</dd></div>`;

  const entry = (number, title, text) => `
          <div class="cs-card cs-entry"><span class="cs-entry-number" aria-hidden="true">${number}</span><h3 class="cs-card-title">${title}</h3><p>${text}</p></div>`;

  const figure = (file, width, height, alt, extra = "") => `
        <figure class="cs-figure${extra}">
          <img src="${img}${file}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">
        </figure>`;

  const chevron = `<svg class="cs-zone-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>`;

  const mouse = `<svg class="cs-mouse" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 22" aria-hidden="true" focusable="false"><rect x="1.5" y="1.5" width="13" height="19" rx="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><line class="cs-mouse-wheel" x1="8" y1="6" x2="8" y2="9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

  const zone = (number, at, title, text) => `
            <button type="button" class="cs-zone" data-at="${at}" aria-pressed="false">
              <span class="cs-zone-number" aria-hidden="true">${number}</span>
              <span class="cs-zone-text"><span class="cs-zone-title">${title}</span><span class="cs-zone-sub">${text}</span></span>
              ${chevron}
            </button>`;

  const process = (title, text) => `
          <div class="cs-card"><h3 class="cs-card-title">${title}</h3><p>${text}</p></div>`;

  const yes = `<span class="cs-dot is-yes" role="img" aria-label="Yes"></span>`;
  const no = `<span class="cs-dot" role="img" aria-label="No"></span>`;

  const quote = (text) => `
          <figure class="cs-quote"><blockquote>${text}</blockquote></figure>`;

  const datum = (value, text) => `
          <div class="cs-card cs-datum"><b>${value}</b><span>${text}</span></div>`;

  const bar = (label, value) => `
            <div class="cs-bar"><span class="cs-bar-label">${label}</span><span class="cs-bar-track"><span style="width: ${value}%"></span></span><b>${value}%</b></div>`;

  const type = (tone, title, examples, mindset, items) => `
          <div class="cs-card cs-type is-${tone}">
            <h4 class="cs-card-title">${title}</h4>
            <p class="cs-type-examples">${examples}</p>
            <p><strong>Mindset:</strong> ${mindset}</p>
            <ol>${items.map(([label, text]) => `<li><strong>${label}:</strong> ${text}</li>`).join("")}</ol>
          </div>`;

  const essential = (title, text) => `
            <li class="cs-card"><b>${title}</b><span>${text}</span></li>`;

  const hotspot = (number, left, top) => `<span class="cs-hotspot" style="left: ${left}%; top: ${top}%" aria-hidden="true">${number}</span>`;

  const testimonial = (text) => `
          <figure class="cs-testimonial">
            <svg class="cs-testimonial-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/></svg>
            <blockquote>${text}</blockquote>
            <figcaption>Test participant</figcaption>
          </figure>`;

  const html = `<article class="case-study" aria-labelledby="cs-title">
      <header class="cs-hero">
        <a class="back-link" href="./index.html#work-heading" data-back-link>
          <svg class="back-link-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          <span>Back to work</span>
        </a>
        <div class="cs-meta">
          <p class="cs-meta-label">Case study · 2025</p>
          <ul class="cs-logos" aria-label="Clients">
            <li><img class="cs-logo cs-logo-ct" src="./assets/logos/canadian-tire.svg" alt="Canadian Tire" width="119" height="105"></li>
            <li><img class="cs-logo cs-logo-sc" src="./assets/logos/sport-chek.svg" alt="Sport Chek" width="300" height="90"></li>
            <li><img class="cs-logo cs-logo-marks" src="./assets/logos/marks.svg" alt="Mark’s" width="238" height="63"></li>
          </ul>
        </div>
        <h1 class="cs-title" id="cs-title" data-text-reveal>Redesigning the product page</h1>
        <p class="cs-lede">I rebuilt the product page as one flexible template for every kind of product, from jackets to tires, across Sport Chek, Mark’s and Canadian Tire.</p>
      </header>

      <section class="cs-explorer" aria-labelledby="cs-explorer-heading" data-zones>
        <div class="cs-explorer-bar">
          <div class="cs-explorer-intro">
            <div class="cs-explorer-title">
              <span class="cs-tag">Desktop</span>
              <h2 id="cs-explorer-heading">Explore the 6-zone template on the real page</h2>
            </div>
            <p class="cs-explorer-hint">Pick a zone, play the tour, or scroll the page.</p>
          </div>
          <button type="button" class="ui-btn ui-btn-lg ui-btn-primary ui-btn-with-icon ui-btn-icon-lg cs-tour" data-zone-tour>
            <svg class="ui-btn-icon" data-tour-play xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            <svg class="ui-btn-icon" data-tour-pause xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" hidden><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>
            <span data-tour-label>Play tour</span>
          </button>
        </div>
        <div class="cs-explorer-body">
          <div class="cs-zones">
            <div class="cs-zone-list" role="group" aria-label="Jump to a zone">${zone(1, 0, "First view", "Images, price, buy box")}${zone(2, 0.2, "Decision-making", "Product details")}${zone(3, 0.262, "Engagement", "More about the product")}${zone(4, 0.408, "Recommendation", "Shop the Look")}${zone(5, 0.462, "Trust-building", "Shopper photos, reviews")}${zone(6, 0.77, "Personalization", "Also viewed, recently viewed")}
            </div>
          </div>
          <div class="cs-browser">
            <div class="cs-browser-bar">
              <span class="cs-browser-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="cs-browser-url">Product page: <b data-zone-name>First view</b></span>
            </div>
            <div class="cs-browser-progress" aria-hidden="true"><span data-zone-progress></span></div>
            <div class="cs-browser-view">
              <div class="cs-browser-screen">
                <div class="cs-browser-scroll" tabindex="0" aria-label="Desktop product page, scrollable" data-zone-scroll>
                  <img src="${img}desktop-full.jpg" alt="The new desktop product page, full length" width="1238" height="8000" decoding="async">
                </div>
                <div class="cs-browser-cue" data-zone-cue aria-hidden="true"><span>${mouse}Scroll to explore the whole page</span></div>
              </div>
              <button type="button" class="cs-map" aria-label="Page map: click to jump" data-zone-map>
                <img class="cs-map-bg" src="${img}desktop-thumb.jpg" alt="" width="180" height="1163">
                <span class="cs-map-lens" data-zone-lens><img src="${img}desktop-thumb.jpg" alt="" width="180" height="1163" data-zone-lens-img></span>
                <span class="cs-map-label">Page map</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="cs-section cs-dark cs-mobile" aria-labelledby="cs-mobile-heading">
        <div class="cs-mobile-text">
          <p class="cs-eyebrow cs-eyebrow-dark">Mobile</p>
          <h2 class="cs-mobile-title" id="cs-mobile-heading" data-text-reveal>The same zones, stacked for a phone</h2>
          <p class="cs-body cs-mobile-lede">On a phone the zones run in one column, in the order shoppers decide.</p>
          <ol class="cs-mobile-steps">
            <li><span>01</span><b>First view and buy box</b></li>
            <li><span>02</span><b>Product details</b></li>
            <li><span>03</span><b>Shop the Look</b></li>
            <li><span>04</span><b>Shopper photos and reviews</b></li>
            <li><span>05</span><b>Personalized picks</b></li>
          </ol>
          <p class="cs-mobile-hint">${mouse}Scroll inside the phone</p>
        </div>
        <div class="cs-phone">
          <span class="cs-phone-notch" aria-hidden="true"></span>
          <div class="cs-phone-screen" tabindex="0" aria-label="Mobile product page, scrollable">
            <img src="${img}mobile-full.jpg" alt="The new mobile product page, full length" width="376" height="6731" loading="lazy" decoding="async">
          </div>
        </div>
      </section>

      <section class="cs-section" aria-label="Project facts">
        <dl class="cs-facts">${fact("Role", "Senior Product Designer")}${fact("Team", "Product, merchandising, recommendations and personalization, engineering, and a second designer")}${fact("Banners", "Sport Chek, Mark’s and Canadian Tire")}${fact("Platforms", "Mobile and desktop web")}
        </dl>
      </section>

      <section class="cs-section cs-dark" aria-labelledby="cs-release">
        <h2 class="cs-eyebrow cs-eyebrow-dark" id="cs-release">Outcome of the first release</h2>
        <div class="cs-stats">
          <div class="cs-dark-card"><b class="cs-stat cs-stat-lg">+12%</b><span>engagement</span></div>
          <div class="cs-dark-card"><b class="cs-stat cs-stat-lg">+22%</b><span>conversion</span></div>
          <div class="cs-dark-card cs-dark-card-center"><b class="cs-stat cs-stat-sm">First release: image gallery and Shop the Look</b><span>The full redesign rolls out in 2027.</span></div>
        </div>
      </section>

      <section class="cs-section cs-split" aria-labelledby="cs-overview">
        <div class="cs-stack">
          ${eyebrow("Overview")}
          <h2 class="cs-h2" id="cs-overview" data-text-reveal>Overview and my role</h2>
          <p class="cs-body">The product page is where shoppers decide to buy, but ours was one fixed template for very different products. Content competed for space, key details sat in the wrong place, and the area below the fold was a stack of carousels shoppers ignored. I led the redesign from audit to a new page strategy, then tested each part with shoppers.</p>
        </div>
        <div class="cs-card cs-role">
          <h3 class="cs-card-label">My role</h3>
          <ul>
            <li>Audited the current page against Baymard guidelines and competitors</li>
            <li>Defined the product page types and the zone template</li>
            <li>Evaluated every component for risk and value</li>
            <li>Designed and tested the top of the page and the below-the-fold recommendations</li>
            <li>Aligned product, merchandising and engineering on what to build first</li>
          </ul>
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-process">
        ${eyebrow("Process")}
        <h2 class="cs-h2" id="cs-process" data-text-reveal>Evidence first, then screens</h2>
        ${figure("process.png", 3817, 1495, "Process: Audit, Segment, Structure, Assess components, Design and test the top, Test below the fold", " cs-figure-padded")}
        <div class="cs-process" data-fade-reveal>${process("1. Audit", "I started with evidence, not screens: a Baymard review of our product page, a benchmark of 12+ retailers, and Medallia feedback on where customers got stuck.")}${process("2. Segment", "Not every product is bought the same way. I grouped products into 4 page types, so a running shoe and a tent don’t get the same page.")}${process("3. Structure", "I turned the findings into a template of 6 zones: first view, decision-making, trust-building, recommendation, engagement and personalization. Every page type uses the same zones in a different order and weight.")}${process("4. Assess components", "I rated every existing component on its risks and success signals, to decide what to keep, fix or drop.")}${process("5. Design and test the top", "I redesigned the first view (sticky image, review and fit summaries, accordion details, Shop the Look) and tested the options.")}${process("6. Design and test below the fold", "I framed 4 hypotheses, built 2 options and ran 3 test rounds (June, July and October 2025). Each round’s findings shaped the next version.")}
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-problem">
        ${eyebrow("The problem")}
        <h2 class="cs-h2" id="cs-problem" data-text-reveal>One template had to serve every product</h2>
        <p class="cs-body">From apparel to auto parts, one layout did it all. The audit showed four problems.</p>
        <div class="cs-phases" data-fade-reveal>${entry(1, "Wrong things in the wrong place", "Full-width cross-sell sections sat above critical product content, and the size info link wasn’t near the Buy button.")}${entry(2, "Hidden details", "Horizontal tabs hid the product information shoppers needed to compare and decide.")}${entry(3, "One size fits none", "A shopper choosing a jacket needs inspiration; a shopper choosing a tire needs specs. The same layout served both poorly.")}${entry(4, "Carousel overload below the fold", "Stacked recommendation carousels were overlooked or seen as unhelpful.")}
        </div>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-discovery">
        ${eyebrow("Discovery")}
        <h2 class="cs-h2" id="cs-discovery" data-text-reveal>Four sources, one picture</h2>
        <p class="cs-body">Each problem was confirmed by more than one source. Together they led to 4 page types and the zone template.</p>
        <div class="cs-table-wrap">
          <table class="cs-table">
            <thead><tr><th scope="col">Problem</th><th scope="col">Guidelines<span>Baymard</span></th><th scope="col">Market<span>12+ retailers</span></th><th scope="col">Customers<span>Medallia</span></th><th scope="col">Page data<span>Analytics</span></th></tr></thead>
            <tbody>
              <tr><th scope="row">1. Wrong things in the wrong place</th><td>${yes}</td><td>${yes}</td><td>${yes}</td><td>${yes}</td></tr>
              <tr><th scope="row">2. Hidden details</th><td>${yes}</td><td>${no}</td><td>${yes}</td><td>${yes}</td></tr>
              <tr><th scope="row">3. One layout for every product</th><td>${yes}</td><td>${yes}</td><td>${no}</td><td>${yes}</td></tr>
              <tr><th scope="row">4. Carousel overload below the fold</th><td>${yes}</td><td>${yes}</td><td>${no}</td><td>${yes}</td></tr>
            </tbody>
          </table>
        </div>

        <div class="cs-media">
          <div class="cs-sub">
            <h3 class="cs-h3">Guidelines</h3>
            <p class="cs-body">I audited our product page against Baymard’s product page research, item by item, and sorted every recommendation into two levels: page level (what goes where, the zones) and component level (how each piece should work). This became the checklist for the redesign.</p>
          </div>
          ${figure("baymard.jpg", 2400, 1343, "Baymard audit of the current product page, with annotated zones and recommendations")}
        </div>
        <div class="cs-media">
          <div class="cs-sub">
            <h3 class="cs-h3">Competitors</h3>
            <p class="cs-body">I reviewed 12+ retailers in detail, from fashion (Zara, Gap, Aritzia) to home and general retail (IKEA, Walmart). I looked at how they order content, handle size and specs, and show recommendations. The pattern was clear: the best pages change what leads depending on the product.</p>
          </div>
          ${figure("competitors.jpg", 2400, 1294, "Annotated competitor product pages")}
        </div>

        <div class="cs-sub">
          <h3 class="cs-h3">Customers</h3>
          <p class="cs-body">I went through Medallia feedback and comments on our current page, to check which problems shoppers actually felt, not just which ones the guidelines flagged.</p>
        </div>
        <div class="cs-quotes" data-fade-reveal>${quote("“I can’t tell what makes this jacket different.”")}${quote("“Where’s the return policy? I need it before I buy.”")}${quote("“The reviews are long. Just tell me the pros and cons.”")}
        </div>

        <div class="cs-sub">
          <h3 class="cs-h3">Current page data</h3>
          <p class="cs-body">Before redesigning, I assessed how shoppers actually used the existing page: click rates, heatmaps, scroll depth and time to first click by category and device, plus a full analysis of every recommendation carousel.</p>
        </div>
        <div class="cs-data" data-fade-reveal>${datum("23.3s", "time to first click on mobile (11s on desktop)")}${datum("~21%", "of shoppers reach the product details")}${datum("0.07%", "click rate of the weakest carousel")}${datum("36%", "of revenue from one carousel (Similar Items)")}
        </div>
        <div class="cs-card cs-bars">
          <h4 class="cs-card-title">How far apparel shoppers scroll (desktop)</h4>
          <div class="cs-bar-list">${bar("Product images", 70)}${bar("Product details", 23)}${bar("Reviews", 10)}${bar("Sponsored products", 4)}
          </div>
        </div>
        <p class="cs-body cs-emphasis">Mobile shoppers took twice as long to act, most never reached the details, and one carousel did the work while the rest were ignored.</p>
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-solution">
        ${eyebrow("The solution")}
        <h2 class="cs-h2" id="cs-solution" data-text-reveal>Every finding became a principle, and every principle a part of the page</h2>

        <div class="cs-sub">
          <h3 class="cs-h3"><span class="cs-h3-number">01</span>A page built around how shoppers decide</h3>
          <p class="cs-body">I grouped products into 4 page types, from inspiring (apparel) to technical (tools), and built one template of 6 zones that follows the order shoppers decide in: first view, details, trust, then recommendations. Each type uses the same zones with a different emphasis, and every existing component was checked to keep, fix or drop.</p>
        </div>
        <div class="cs-types" data-fade-reveal>${type("ink", "Inspiring / lifestyle", "Apparel, footwear, sporting goods", "browsing, inspiration, picturing the style.", [["Alternatives", "similar looks before committing"], ["Complementary", "outfits and accessories to complete the look"], ["Personalized", "recently viewed, to compare and re-engage"]])}${type("mid", "Hybrid", "Furniture, fitness, BBQ", "balancing look with practicality.", [["Alternatives", "other sizes and finishes, so shoppers don’t drop off"], ["Complementary", "sets, covers and mats to build the basket"], ["Personalized", "recently viewed, for recall and decisions"]])}${type("brand", "Technical / spec-driven", "Auto, tires, tools, electronics", "task-focused, checking compatibility, avoiding risk.", [["Complementary", "installation, tools and warranties that solve the task"], ["Alternatives", "performance tiers and compatible substitutes"], ["Personalized", "recently viewed, for back-and-forth spec checks"]])}${type("light", "Utility / functional", "Paint, tools, power equipment", "quick, price-driven, functional need.", [["Complementary", "bulk packs and accessories, a simple upsell"], ["Alternatives", "premium vs value brand to frame the choice"], ["Personalized", "recently viewed, so repeat buyers compare fast"]])}
        </div>
        ${figure("types.jpg", 1800, 1848, "One template, four page types: desktop and mobile layouts for each", " cs-figure-padded cs-figure-narrow")}

        <div class="cs-sub cs-sub-spaced">
          <h3 class="cs-h3"><span class="cs-h3-number">02</span>The essentials, up front</h3>
          <p class="cs-body">Only about 21% of shoppers reached the product details, so I brought them up: a sticky image, review and fit summaries, highlighted features and easy-to-scan accordion details. Two rounds of testing on mobile and desktop refined it.</p>
        </div>
        <div class="cs-essentials">
          <figure class="cs-figure cs-essentials-figure">
            <img src="${img}essentials.jpg" alt="New first view of the desktop product page, with five improvements marked" width="1800" height="2272" loading="lazy" decoding="async">
            ${hotspot(1, 8.7, 20.5)}${hotspot(2, 89.8, 21.2)}${hotspot(3, 75.5, 31)}${hotspot(4, 89.8, 39.3)}${hotspot(5, 89.8, 52.9)}
          </figure>
          <ol class="cs-essentials-list" data-fade-reveal>${essential("1. Large image gallery", "Bigger, scrollable images with no click to enlarge.")}${essential("2. Popular attribute", "What customers love most, right under the title.")}${essential("3. Intuitive variants", "Colours shown as product images.")}${essential("4. Fit summary", "How it fits, based on reviews, next to size.")}${essential("5. Availability and shipping", "Delivery and pickup options at a glance.")}
          </ol>
        </div>

        <div class="cs-sub cs-sub-spaced">
          <h3 class="cs-h3"><span class="cs-h3-number">03</span>Fewer, better recommendations</h3>
          <p class="cs-body">A stack of carousels was being ignored, so I tested exposed tiles against fewer, smarter carousels across 3 rounds in 2025. Fewer carousels won every round, and Shop the Look moved up under the product details.</p>
        </div>
        ${figure("recos.jpg", 2400, 785, "Recommendation layouts for apparel, home and sporting goods")}
      </section>

      <section class="cs-section cs-stack" aria-labelledby="cs-outcome">
        ${eyebrow("Outcome")}
        <h2 class="cs-h2" id="cs-outcome" data-text-reveal>An MVP first, the full page in 2027</h2>
        <div class="cs-results" data-fade-reveal>
          <div class="cs-result is-brand"><span>Engagement</span><b>+12%</b></div>
          <div class="cs-result"><span>Conversion</span><b>+22%</b></div>
          <div class="cs-result is-text"><p>We shipped the enhanced image gallery and Shop the Look first. Even these first pieces lifted engagement and conversion. The full redesign rolls out in 2027.</p></div>
        </div>
        <div class="cs-sub cs-sub-spaced">
          <h3 class="cs-h3">What shoppers said in testing</h3>
          <p class="cs-body">In every round, shoppers preferred the new concepts over the current page. They found the version with fewer carousels clearer and easier to scan, liked having similar items merged into one familiar tile layout, and wanted Shop the Look right under the product details.</p>
        </div>
        <div class="cs-testimonials" data-fade-reveal>${testimonial("I think that’s fantastic. [It’s] actually brilliant. It would cause me to probably buy more items.")}${testimonial("I love the image gallery part here because the images are larger and I can scroll through them. I don’t have to click to enlarge an image... it was easy to brows[e] the image[s].")}${testimonial("[It’s] very well designed, very smart looking and inviting to explore more products.")}
        </div>
      </section>

      <section class="cs-section cs-dark cs-stack" aria-labelledby="cs-learned">
        <h2 class="cs-eyebrow cs-eyebrow-dark" id="cs-learned">What I learned</h2>
        <div class="cs-lessons">
          <p>Segmenting products first made every later decision easier. The question changed from “What does the product page need?” to “What does this shopper need?”</p>
          <p>A shared zone map turned debates about pixels into decisions about purpose.</p>
          <p>Testing in rounds kept removing things. Every round pointed toward a simpler page.</p>
        </div>
      </section>
    </article>`;

  window.SiteCaseStudies = { ...(window.SiteCaseStudies || {}), "project-01": html };
})();
