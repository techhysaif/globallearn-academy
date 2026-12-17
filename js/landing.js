/* ==========================================================================
   GlobalLearn — Public Landing Page (Before Sign-In View)
   Top Nav: Courses (Categories Only view), Why Education, How It Works, Details & FAQ
   ========================================================================== */

(function (global) {
  const { Icons, Store, escapeHtml, getCourseImage } = global.GlobalLearn;

  // null = show Categories Only; string = show courses in that category (or "All")
  let selectedCategory = null;

  const CATEGORY_META = {
    "Data & Excel": {
      icon: Icons.progress,
      summary: "Master spreadsheets, formulas, lookup functions, Pivot Tables, and analytical dashboards."
    },
    "Technology": {
      icon: Icons.admin,
      summary: "Build real-world programming, web engineering, and data analysis skills from scratch."
    },
    "Design": {
      icon: Icons.courses,
      summary: "Learn visual hierarchy, spacing grids, wireframing, and modern UI/UX design systems."
    },
    "Business & Management": {
      icon: Icons.globe,
      summary: "Develop strategic problem-solving, leadership communication, and KPI execution skills."
    }
  };

  function initScrollAnimations() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    els.forEach((el) => observer.observe(el));
  }

  function renderCategoriesOnly(courses) {
    const categoryNames = Array.from(new Set(courses.map((c) => c.category)));
    return `
      <div class="category-cards-grid">
        ${categoryNames
          .map((cat, idx) => {
            const catCourses = courses.filter((c) => c.category === cat);
            const meta = CATEGORY_META[cat] || {
              icon: Icons.courses,
              summary: "Structured self-paced courses with modules, videos, context notes, and quizzes."
            };
            const langs = Array.from(new Set(catCourses.map((c) => c.language || "English")));
            return `
              <button
                type="button"
                class="category-card reveal reveal-delay-${idx % 3}"
                data-action="filter-category"
                data-category="${escapeHtml(cat)}"
              >
                <div style="display:flex;align-items:center;justify-content:space-between;width:100%;">
                  <div class="category-icon-box">${meta.icon}</div>
                  <span class="badge badge-yellow">${catCourses.length} Free Course${catCourses.length === 1 ? "" : "s"}</span>
                </div>
                <h3 style="font-size:1.18rem;">${escapeHtml(cat)}</h3>
                <p style="font-size:0.88rem;color:var(--slate-600);flex:1;">${escapeHtml(meta.summary)}</p>
                <div style="font-size:0.78rem;color:var(--slate-500);">
                  Languages: ${escapeHtml(langs.join(", "))}
                </div>
                <div style="font-weight:700;font-size:0.88rem;color:var(--blue-700);margin-top:0.25rem;">
                  Explore ${escapeHtml(cat)} Courses →
                </div>
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderCategoryCourses(courses) {
    const filteredCourses =
      selectedCategory === "All"
        ? courses
        : courses.filter((c) => c.category === selectedCategory);

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.25rem;">
        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" data-action="show-categories-only">
            ← Back to Categories
          </button>
          <span class="badge badge-blue">Showing: ${escapeHtml(selectedCategory)} (${filteredCourses.length})</span>
        </div>
        <button class="btn btn-ghost btn-sm" data-action="filter-category" data-category="All">
          Show All Courses (${courses.length})
        </button>
      </div>

      <div class="courses-grid">
        ${filteredCourses
          .map(
            (course, idx) => `
          <article class="course-card reveal reveal-delay-${idx % 3} is-visible">
            <div class="course-media-wrap">
              <img
                class="course-media-img"
                src="${escapeHtml(getCourseImage(course))}"
                alt="${escapeHtml(course.title)} course illustration"
                onerror="this.src='assets/course-excel.svg'"
              />
              <div class="course-media-overlay">
                <div class="course-thumb-top">
                  <span class="course-lang-pill">${escapeHtml(course.language || "English")}</span>
                  <span class="course-free-tag">FREE</span>
                </div>
                <div>
                  <div style="font-size:0.74rem;opacity:0.92;font-weight:600;">${escapeHtml(course.category)} • ${escapeHtml(course.level)}</div>
                  <div style="font-family:var(--font-display);font-weight:800;font-size:1.12rem;">
                    ${escapeHtml(course.title)}
                  </div>
                </div>
              </div>
            </div>
            <div class="course-body">
              <div style="font-size:0.78rem;font-weight:700;color:var(--blue-700);">
                Topic: ${escapeHtml(course.topic || course.category)}
              </div>
              <p class="course-desc">${escapeHtml(course.description)}</p>
              <div class="course-meta">
                <span>${course.modules.length} Modules</span>
                <span>${escapeHtml(course.instructor)}</span>
              </div>
            </div>
            <div class="course-footer">
              <button
                class="btn btn-outline btn-sm"
                style="flex:1;"
                data-action="preview-course"
                data-course-id="${course.id}"
              >
                Syllabus
              </button>
              <button
                class="btn btn-primary btn-sm"
                style="flex:1;"
                data-action="open-auth"
                data-mode="signup"
              >
                Enroll Free
              </button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
  }

  function renderLandingPage() {
    const state = Store.getState();
    const courses = state.courses;
    const categoriesCount = new Set(courses.map((c) => c.category)).size;
    const flagship = courses.find((c) => c.id === "course-excel") || courses[0];

    return `
      <div class="top-announcement">
        <div class="container top-announcement-inner">
          <div>
            <span class="top-announcement-pill">100% Free</span>
            <span>Global Free Self-Learning Initiative • Power your career dreams with zero tuition fees</span>
          </div>
          <div>75% Video + 85% Quiz Mastery • Verified Completion Certificates</div>
        </div>
      </div>

      <header class="site-header">
        <div class="container nav-bar">
          <a href="#top" class="brand">
            <span class="brand-mark">${Icons.logo}</span>
            <span>
              GlobalLearn
              <span class="brand-sub">Global Free Self-Learning</span>
            </span>
          </a>

          <nav class="nav-links" aria-label="Primary Navigation">
            <a href="#programs" data-action="nav-courses-categories">Courses</a>
            <a href="#impact">Why Education</a>
            <a href="#methodology" data-action="nav-how-it-works">How It Works</a>
            <a href="#details">Certification &amp; FAQ</a>
          </nav>

          <div class="nav-actions">
            <button class="btn btn-ghost btn-sm" data-action="open-auth" data-mode="signin">Sign In</button>
            <button class="btn btn-yellow btn-sm" data-action="open-auth" data-mode="signup">Enroll Free</button>
          </div>
        </div>
      </header>

      <main id="top">
        <!-- Hero Section (Amity Online-inspired Executive First View + Visuals) -->
        <section class="hero-section">
          <div class="container hero-grid">
            <div class="reveal is-visible">
              <div class="hero-kicker">
                <span class="hero-dot"></span>
                <span>Shaping the Future of Free Self-Learning</span>
              </div>
              <h1 class="hero-title">
                Power Your Career Dreams.
                <span class="hero-highlight">Learn Free</span>, Transform Your Life.
              </h1>
              <p class="hero-subtitle">
                <em>"Skills that start careers — learn anything, on your schedule."</em>
                Explore career-ready tracks across ${categoriesCount} specialized categories. Watch video lessons inside our portal, read structured notes, pass quizzes with 85%+ mastery, and generate your verified certificate.
              </p>

              <div class="hero-cta-row">
                <a href="#programs" class="btn btn-primary" data-action="nav-courses-categories">Browse Categories</a>
                <button class="btn btn-yellow" data-action="open-auth" data-mode="signup">
                  Enroll Free Today
                </button>
                <button class="btn btn-outline" data-action="open-auth" data-mode="signin">
                  Student / Admin Login
                </button>
              </div>

              <div class="hero-trust-list">
                <div class="hero-trust-item">
                  <strong>${categoriesCount} Categories</strong>
                  <span>${courses.length} Free Courses</span>
                </div>
                <div class="hero-trust-item">
                  <strong>75% + 85%</strong>
                  <span>Watch &amp; Quiz Standard</span>
                </div>
                <div class="hero-trust-item">
                  <strong>100% Free</strong>
                  <span>Verified Certificates</span>
                </div>
              </div>
            </div>

            <div class="hero-visual-stack reveal reveal-delay-1 is-visible">
              <div class="hero-img-frame">
                <img src="assets/hero-learner.svg" alt="GlobalLearn student studying online on laptop with modules and certificate progress" />
                <div class="hero-img-caption">
                  <div>
                    <strong style="font-size:0.92rem;color:var(--yellow-400);display:block;">Self-Paced Global Campus</strong>
                    <span style="font-size:0.8rem;color:rgba(255,255,255,0.88);">Watch 75%+ video • Unlock quiz • Score 85%+ for certificate</span>
                  </div>
                  <button class="btn btn-yellow btn-sm" data-action="open-auth" data-mode="signup">Start Now →</button>
                </div>
              </div>

              ${
                flagship
                  ? `
              <div class="hero-showcase" style="border-radius:var(--radius-lg);">
                <div class="hero-showcase-body" style="padding:1.1rem 1.35rem;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:0.65rem;flex-wrap:wrap;">
                    <div>
                      <span class="badge badge-yellow">Flagship • ${escapeHtml(flagship.language || "English")}</span>
                      <strong style="margin-left:0.45rem;color:var(--blue-950);font-family:var(--font-display);">${escapeHtml(flagship.title)}</strong>
                    </div>
                    <button class="btn btn-outline btn-sm" data-action="preview-course" data-course-id="${flagship.id}">
                      View ${flagship.modules.length} Modules
                    </button>
                  </div>
                  <div class="showcase-module-preview" style="margin-bottom:0;">
                    ${flagship.modules
                      .slice(0, 2)
                      .map(
                        (mod) => `
                      <div class="showcase-module-row" style="padding:0.5rem 0.75rem;">
                        <div>
                          <strong>${escapeHtml(mod.label)}:</strong>
                          <span>${escapeHtml(mod.title)}</span>
                        </div>
                        <span class="showcase-module-meta">${escapeHtml(mod.duration)}</span>
                      </div>
                    `
                      )
                      .join("")}
                  </div>
                </div>
              </div>
              `
                  : ""
              }
            </div>
          </div>
        </section>

        <!-- Blue Academic Strip -->
        <section class="metrics-strip">
          <div class="container metrics-grid">
            <div class="metric-card reveal">
              <div class="metric-icon">${Icons.globe}</div>
              <div>
                <strong>Global Self-Learning</strong>
                <span>Learn from anywhere, zero tuition fees</span>
              </div>
            </div>
            <div class="metric-card reveal reveal-delay-1">
              <div class="metric-icon">${Icons.courses}</div>
              <div>
                <strong>Structured Modules</strong>
                <span>Module I, II, III step-by-step mastery</span>
              </div>
            </div>
            <div class="metric-card reveal reveal-delay-2">
              <div class="metric-icon">${Icons.video}</div>
              <div>
                <strong>Real-Time Tracking</strong>
                <span>75% video watch unlocks module quiz</span>
              </div>
            </div>
            <div class="metric-card reveal reveal-delay-3">
              <div class="metric-icon">${Icons.certificate}</div>
              <div>
                <strong>85% Mastery Certs</strong>
                <span>Generate verified certificate on pass</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Courses Section (Shows Categories Only by Default; Click Category for Courses) -->
        <section id="programs" class="section">
          <div class="container">
            <div class="section-header reveal">
              <div>
                <span class="section-eyebrow">
                  ${selectedCategory ? "Category Curriculum" : "Course Categories"}
                </span>
                <h2 class="section-title">
                  ${selectedCategory ? escapeHtml(selectedCategory) + " Courses" : "Explore Free Course Categories"}
                </h2>
                <p class="section-desc">
                  ${
                    selectedCategory
                      ? "Preview any syllabus below or enroll free to begin watching modules and earning your certificate."
                      : "Select a category below to browse free modular courses tailored to your career goals."
                  }
                </p>
              </div>
              ${
                !selectedCategory
                  ? `<button class="btn btn-outline btn-sm" data-action="filter-category" data-category="All">View All ${courses.length} Courses</button>`
                  : ""
              }
            </div>

            ${selectedCategory ? renderCategoryCourses(courses) : renderCategoriesOnly(courses)}
          </div>
        </section>

        <!-- Why Education Matters (Udemy + Amity Online Mindset & Quotes) -->
        <section id="impact" class="section section-muted">
          <div class="container impact-grid">
            <div class="impact-banner-img reveal">
              <img src="assets/career-growth.svg" alt="Career progression from Module I to verified GlobalLearn certification" />
            </div>

            <div class="reveal reveal-delay-1">
              <span class="section-eyebrow">Why Education Changes Everything</span>
              <h2 class="section-title" style="margin-bottom:0.6rem;">
                Reimagine Your Future in the Digital Era
              </h2>
              <p style="color:var(--slate-600);margin-bottom:1.25rem;">
                Leading online universities and global skill marketplaces share one conviction: consistent, accessible education is the highest-return investment anyone can make.
              </p>

              <div class="quotes-stack">
                <div class="quote-card">
                  <blockquote>"Power your career dreams without pausing your life — the right skill learned today compounds for decades."</blockquote>
                  <cite>Career-First Learning Principle • Inspired by Online University Portals</cite>
                </div>
                <div class="quote-card">
                  <blockquote>"Skills to transform your career and life: learn on your schedule, practice with quizzes, and prove what you know."</blockquote>
                  <cite>Self-Paced Mastery Standard • Global Free Learning</cite>
                </div>
                <div class="quote-card">
                  <blockquote>"Education should never wait for tuition. One completed module today builds unstoppable momentum tomorrow."</blockquote>
                  <cite>GlobalLearn Open Education Promise</cite>
                </div>
              </div>

              <div style="margin-top:1.35rem;display:flex;gap:0.75rem;flex-wrap:wrap;">
                <button class="btn btn-yellow" data-action="open-auth" data-mode="signup">
                  Claim Your Free Learner Account
                </button>
                <a href="#methodology" class="btn btn-outline" data-action="nav-how-it-works">See How It Works</a>
              </div>
            </div>
          </div>
        </section>

        <!-- How It Works -->
        <section id="methodology" class="section">
          <div class="container">
            <div class="section-header reveal">
              <div>
                <span class="section-eyebrow">Self-Paced Learning Journey</span>
                <h2 class="section-title">How GlobalLearn Works</h2>
                <p class="section-desc">
                  Every course follows a transparent, measurable learning path designed to ensure real understanding—not just passive clicking.
                </p>
              </div>
            </div>

            <div class="pillars-grid">
              <div class="pillar-card reveal">
                <div class="pillar-num">01</div>
                <h3>Choose Category &amp; Enroll</h3>
                <p>Sign up free in seconds and pick a track like Advanced Excel, Python, or UI/UX Design.</p>
              </div>
              <div class="pillar-card reveal reveal-delay-1">
                <div class="pillar-num">02</div>
                <h3>Watch 75%+ Video</h3>
                <p>Watch each module's video inside our site player. Real-time watch tracking unlocks the quiz at 75%.</p>
              </div>
              <div class="pillar-card reveal reveal-delay-2">
                <div class="pillar-num">03</div>
                <h3>Score 85%+ on Quizzes</h3>
                <p>Review the module context notes and score 85% or higher on the quiz to master the module.</p>
              </div>
              <div class="pillar-card reveal reveal-delay-3">
                <div class="pillar-num">04</div>
                <h3>Generate Certificate</h3>
                <p>Once all modules meet the 75% watch &amp; 85% quiz criteria, click to generate your printable certificate.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Certification Standards & FAQ (More Pre-Login Details) -->
        <section id="details" class="section section-muted">
          <div class="container">
            <div class="section-header reveal" style="margin-bottom:1.25rem;">
              <div>
                <span class="section-eyebrow">Academic Standards &amp; Learner Guide</span>
                <h2 class="section-title">Certification Criteria &amp; Frequently Asked Questions</h2>
                <p class="section-desc">
                  Before you sign up, here is everything you should know about how courses, real-time progress, and free certificates work.
                </p>
              </div>
            </div>

            <div class="cert-rules-grid reveal">
              <div class="cert-rule-box">
                <div class="cert-rule-num">75%</div>
                <h3 style="font-size:1.05rem;margin-bottom:0.3rem;">Video Watch Requirement</h3>
                <p style="font-size:0.86rem;color:var(--slate-600);">
                  Watch at least 75% of a module's video lecture in real time to unlock that module's assessment quiz.
                </p>
              </div>
              <div class="cert-rule-box">
                <div class="cert-rule-num">85%</div>
                <h3 style="font-size:1.05rem;margin-bottom:0.3rem;">Quiz Mastery Passing Score</h3>
                <p style="font-size:0.86rem;color:var(--slate-600);">
                  Achieve 85% or higher on each module's quiz (retakes allowed anytime) to complete the module.
                </p>
              </div>
              <div class="cert-rule-box">
                <div class="cert-rule-num">100%</div>
                <h3 style="font-size:1.05rem;margin-bottom:0.3rem;">Free Verified Credentials</h3>
                <p style="font-size:0.86rem;color:var(--slate-600);">
                  Every course, quiz, and printable certificate with unique verification ID is completely free worldwide.
                </p>
              </div>
            </div>

            <div class="faq-grid reveal" style="margin-top:2rem;">
              <div class="faq-item">
                <h4>Is GlobalLearn really 100% free?</h4>
                <p>Yes. There are no hidden fees, subscriptions, or paywalls. Enrollment, modules, quizzes, and certificates are all free.</p>
              </div>
              <div class="faq-item">
                <h4>How are courses structured?</h4>
                <p>Each course is organized into clear modules—for example, Advanced Excel starts with Module I: Introduction of Excel and Module II: Basic About Excel.</p>
              </div>
              <div class="faq-item">
                <h4>Where do module videos play?</h4>
                <p>Videos play directly inside GlobalLearn's own on-site player with real-time progress tracking—keeping your study distraction-free.</p>
              </div>
              <div class="faq-item">
                <h4>What languages are supported?</h4>
                <p>Courses can be published in English, Hindi, Hinglish, Spanish, French, Arabic, or any language chosen by the course admin.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Bottom CTA Banner -->
        <section class="section">
          <div class="container">
            <div class="cta-banner reveal">
              <div>
                <span class="showcase-eyebrow">Open Education For All</span>
                <h2>Invest 15 Minutes Today — Transform Your Career</h2>
                <p>
                  Join global self-learners mastering Advanced Excel, Python, UI/UX Design, and Business Strategy for free.
                </p>
              </div>
              <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
                <button class="btn btn-yellow" data-action="open-auth" data-mode="signup">Enroll Free Now</button>
                <button class="btn btn-outline" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.35);" data-action="open-auth" data-mode="signin">
                  Sign In
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer class="site-footer">
        <div class="container footer-inner">
          <div style="display:flex;align-items:center;gap:0.6rem;">
            <span class="brand-mark" style="width:32px;height:32px;">${Icons.logo}</span>
            <strong style="color:#fff;">GlobalLearn</strong>
            <span>— Global Free Self-Learning Platform</span>
          </div>
          <div>100% Free Modular Education • Built with Blue, White &amp; Yellow Clarity</div>
        </div>
      </footer>
    `;
  }

  function setCategory(cat) {
    selectedCategory = cat;
  }

  global.GlobalLearnLanding = {
    renderLandingPage,
    initScrollAnimations,
    setCategory
  };
})(window);
