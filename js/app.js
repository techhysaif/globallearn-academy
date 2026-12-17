/* ==========================================================================
   GlobalLearn — Main Application Controller, Auth & Modals
   ========================================================================== */

(function () {
  const { Icons, Store, escapeHtml } = window.GlobalLearn;
  const Landing = window.GlobalLearnLanding;
  const Student = window.GlobalLearnStudent;
  const Admin = window.GlobalLearnAdmin;

  const appRoot = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const toastRoot = document.getElementById("toast-root");

  function showToast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    toastRoot.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3400);
  }
  window.GlobalLearnToast = showToast;

  function closeModal() {
    modalRoot.innerHTML = "";
  }

  function openAuthModal(mode = "signin", errorMsg = "") {
    const isSignup = mode === "signup";
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="backdrop-close">
        <div class="modal-box" role="dialog" aria-modal="true" aria-label="Account Authentication">
          <div class="modal-header">
            <div style="display:flex;align-items:center;gap:0.65rem;">
              <span class="brand-mark" style="width:34px;height:34px;">${Icons.logo}</span>
              <div>
                <h2 style="font-size:1.2rem;">${isSignup ? "Create Free Account" : "Sign In to GlobalLearn"}</h2>
                <span style="font-size:0.78rem;color:var(--slate-500);">Global Free Self-Learning Platform</span>
              </div>
            </div>
            <button class="btn btn-ghost btn-sm" data-action="close-modal" aria-label="Close">✕</button>
          </div>

          <div class="filter-pills" style="margin-bottom:1.15rem;">
            <button class="filter-pill ${!isSignup ? "active" : ""}" data-action="open-auth" data-mode="signin">
              Sign In
            </button>
            <button class="filter-pill ${isSignup ? "active" : ""}" data-action="open-auth" data-mode="signup">
              Sign Up Free
            </button>
          </div>

          ${
            errorMsg
              ? `<div style="background:var(--red-50);color:var(--red-600);border:1px solid #fecaca;padding:0.65rem 0.85rem;border-radius:var(--radius-sm);font-size:0.86rem;margin-bottom:1rem;">${escapeHtml(errorMsg)}</div>`
              : ""
          }

          ${
            isSignup
              ? `
            <form id="auth-signup-form">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input class="form-input" name="name" placeholder="e.g. Priya Sharma" required />
              </div>
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input class="form-input" type="email" name="email" placeholder="you@example.com" required />
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label">Password</label>
                  <input class="form-input" type="password" name="password" placeholder="Create password" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Account Role</label>
                  <select class="form-select" name="role">
                    <option value="student">Student (Learner)</option>
                    <option value="admin">Admin (Course Manager)</option>
                  </select>
                </div>
              </div>
              <button type="submit" class="btn btn-yellow" style="width:100%;">Create Free Account</button>
            </form>
          `
              : `
            <form id="auth-signin-form">
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input class="form-input" type="email" name="email" placeholder="student@globallearn.org" required />
              </div>
              <div class="form-group">
                <label class="form-label">Password</label>
                <input class="form-input" type="password" name="password" placeholder="Enter password" required />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">Sign In</button>
            </form>

            <div style="margin-top:1.25rem;padding-top:1rem;border-top:1px solid var(--slate-200);">
              <div style="font-size:0.78rem;font-weight:700;color:var(--slate-500);text-transform:uppercase;margin-bottom:0.6rem;">
                Quick Demo Access (1-Click)
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.6rem;">
                <button class="btn btn-outline btn-sm" data-action="quick-demo" data-role="student">
                  Demo Student
                </button>
                <button class="btn btn-yellow btn-sm" data-action="quick-demo" data-role="admin">
                  Demo Admin
                </button>
              </div>
              <div style="font-size:0.76rem;color:var(--slate-500);margin-top:0.55rem;">
                Student: <code>student@globallearn.org</code> / <code>learn123</code><br />
                Admin: <code>admin@globallearn.org</code> / <code>admin123</code>
              </div>
            </div>
          `
          }
        </div>
      </div>
    `;
  }

  function openCoursePreviewModal(courseId) {
    const course = Store.getState().courses.find((c) => c.id === courseId);
    if (!course) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="backdrop-close">
        <div class="modal-box wide" role="dialog" aria-modal="true" aria-label="Course Syllabus">
          <div class="modal-header">
            <div>
              <span class="badge badge-yellow" style="margin-bottom:0.35rem;">100% Free Course Syllabus</span>
              <h2 style="font-size:1.35rem;">${escapeHtml(course.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" data-action="close-modal">✕</button>
          </div>
          <p style="color:var(--slate-600);margin-bottom:1.1rem;">${escapeHtml(course.description)}</p>
          <div style="font-size:0.84rem;color:var(--blue-800);font-weight:600;margin-bottom:1rem;">
            Instructor: ${escapeHtml(course.instructor)} • ${course.modules.length} Modules • ${escapeHtml(course.level)}
          </div>
          <div style="display:grid;gap:0.6rem;margin-bottom:1.25rem;">
            ${course.modules
              .map(
                (mod) => `
              <div class="showcase-module-row">
                <div>
                  <strong>${escapeHtml(mod.label)}: ${escapeHtml(mod.title)}</strong>
                  <div style="font-size:0.78rem;color:var(--slate-500);">Video + Lesson Context + ${mod.quiz.length} Quiz Questions</div>
                </div>
                <span class="showcase-module-meta">${escapeHtml(mod.duration)}</span>
              </div>
            `
              )
              .join("")}
          </div>
          <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
            <button class="btn btn-outline" data-action="close-modal">Close</button>
            <button class="btn btn-yellow" data-action="open-auth" data-mode="signup">Sign Up Free to Start</button>
          </div>
        </div>
      </div>
    `;
  }

  function openCertificateModal(courseId) {
    const user = Store.getCurrentUser();
    if (!user) return;
    const progress = Store.getUserProgress(user.id);
    const course = Store.getState().courses.find((c) => c.id === courseId);
    const cert = progress.certificates[courseId];
    if (!course || !cert) return;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="backdrop-close">
        <div class="modal-box wide printable-certificate" role="dialog" aria-modal="true" aria-label="Certificate">
          <div class="modal-header no-print">
            <h2 style="font-size:1.15rem;">Verified Certificate of Completion</h2>
            <button class="btn btn-ghost btn-sm" data-action="close-modal">✕</button>
          </div>

          <div class="cert-card-preview">
            <div class="cert-inner-frame">
              <div class="cert-seal">${Icons.certificate}</div>
              <div style="font-size:0.78rem;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--blue-700);margin-bottom:0.45rem;">
                GlobalLearn • Global Free Self-Learning Academy
              </div>
              <h3 style="font-size:1.85rem;color:var(--blue-950);margin-bottom:0.75rem;">
                Certificate of Completion
              </h3>
              <p style="color:var(--slate-600);font-size:0.95rem;margin-bottom:0.4rem;">
                This certifies that
              </p>
              <div style="font-family:var(--font-display);font-size:1.65rem;font-weight:800;color:var(--blue-900);margin-bottom:0.6rem;">
                ${escapeHtml(user.name)}
              </div>
              <p style="color:var(--slate-600);font-size:0.95rem;margin-bottom:0.45rem;">
                has successfully completed all ${course.modules.length} modules and assessments in
              </p>
              <div style="font-family:var(--font-display);font-size:1.3rem;font-weight:700;color:var(--blue-700);margin-bottom:1.5rem;">
                ${escapeHtml(course.title)}
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;padding-top:1rem;border-top:1px solid var(--slate-200);font-size:0.82rem;color:var(--slate-600);flex-wrap:wrap;">
                <div>Issued: <strong>${escapeHtml(cert.issuedAt)}</strong></div>
                <div>Instructor: <strong>${escapeHtml(course.instructor)}</strong></div>
                <div>Certificate ID: <strong>${escapeHtml(cert.certId)}</strong></div>
              </div>
            </div>
          </div>

          <div class="no-print" style="display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1.15rem;">
            <button class="btn btn-outline" data-action="close-modal">Close</button>
            <button class="btn btn-primary" data-action="print-certificate">Print / Save PDF</button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const user = Store.getCurrentUser();
    if (!user) {
      appRoot.innerHTML = Landing.renderLandingPage();
      Landing.initScrollAnimations();
      return;
    }

    if (user.role === "admin") {
      appRoot.innerHTML = Admin.renderAdminDashboard(user);
    } else {
      appRoot.innerHTML = Student.renderStudentDashboard(user);
      Student.mountVideoControls();
    }
  }

  // Global Click Delegation
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const action = target.getAttribute("data-action");

    if (action === "backdrop-close") {
      if (e.target === target) closeModal();
      return;
    }

    if (action === "close-modal") {
      closeModal();
      return;
    }

    if (action === "open-auth") {
      openAuthModal(target.getAttribute("data-mode") || "signin");
      return;
    }

    if (action === "quick-demo") {
      const role = target.getAttribute("data-role");
      const res = Store.quickDemoLogin(role);
      if (res.ok) {
        closeModal();
        showToast(`Signed in as ${res.user.name} (${res.user.role})`);
        render();
      }
      return;
    }

    if (action === "sign-out") {
      Store.signOut();
      closeModal();
      showToast("Signed out.");
      render();
      return;
    }

    if (action === "toggle-sidebar") {
      const sb = document.getElementById("dashboard-sidebar");
      if (sb) sb.classList.toggle("open");
      return;
    }

    if (action === "nav-courses-categories") {
      e.preventDefault();
      Landing.setCategory(null);
      render();
      document.getElementById("programs")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (action === "show-categories-only") {
      Landing.setCategory(null);
      render();
      return;
    }

    if (action === "nav-how-it-works") {
      e.preventDefault();
      document.getElementById("methodology")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (action === "filter-category") {
      Landing.setCategory(target.getAttribute("data-category"));
      render();
      return;
    }

    if (action === "preview-course") {
      openCoursePreviewModal(target.getAttribute("data-course-id"));
      return;
    }

    // Student Actions
    if (action === "student-tab") {
      Student.setTab(target.getAttribute("data-tab"));
      render();
      return;
    }

    if (action === "open-course") {
      Student.openCourse(
        target.getAttribute("data-course-id"),
        target.getAttribute("data-module-id")
      );
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (action === "back-to-courses") {
      Student.setTab("courses");
      render();
      return;
    }

    if (action === "select-module") {
      Student.selectModule(target.getAttribute("data-module-id"));
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (action === "scroll-to-context") {
      const box = document.getElementById("lesson-context-box");
      if (box) box.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (
      action === "player-toggle" ||
      action === "player-speed" ||
      action === "player-mute" ||
      action === "player-fullscreen"
    ) {
      Student.handlePlayerAction(action);
      return;
    }

    if (action === "generate-certificate") {
      const user = Store.getCurrentUser();
      if (!user) return;
      const courseId = target.getAttribute("data-course-id");
      const res = Store.generateCertificate(user.id, courseId);
      if (!res.ok) {
        showToast(res.error);
        return;
      }
      showToast("Course Complete Certificate generated!");
      render();
      openCertificateModal(courseId);
      return;
    }

    if (action === "view-certificate") {
      openCertificateModal(target.getAttribute("data-course-id"));
      return;
    }

    if (action === "print-certificate") {
      window.print();
      return;
    }

    // Admin Actions
    if (action === "admin-tab") {
      Admin.setAdminTab(target.getAttribute("data-tab"));
      render();
      return;
    }

    if (action === "admin-select-course") {
      Admin.selectCourse(target.getAttribute("data-course-id"));
      render();
      return;
    }

    if (action === "admin-delete-course") {
      const courseId = target.getAttribute("data-course-id");
      Store.deleteCourse(courseId);
      Admin.cancelModuleDraft();
      showToast("Course deleted.");
      render();
      return;
    }

    if (action === "admin-new-module") {
      Admin.startNewModule(target.getAttribute("data-course-id"));
      render();
      document.getElementById("admin-module-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (action === "admin-edit-module") {
      Admin.startEditModule(
        target.getAttribute("data-course-id"),
        target.getAttribute("data-module-id")
      );
      render();
      document.getElementById("admin-module-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (action === "admin-cancel-module") {
      Admin.cancelModuleDraft();
      render();
      return;
    }

    if (action === "admin-delete-module") {
      Store.deleteModule(
        target.getAttribute("data-course-id"),
        target.getAttribute("data-module-id")
      );
      Admin.cancelModuleDraft();
      showToast("Module deleted.");
      render();
      return;
    }

    if (action === "admin-move-module") {
      Store.moveModule(
        target.getAttribute("data-course-id"),
        target.getAttribute("data-module-id"),
        parseInt(target.getAttribute("data-dir"), 10)
      );
      render();
      return;
    }

    if (action === "admin-add-question") {
      Admin.addQuizQuestionToDraft();
      render();
      return;
    }

    if (action === "admin-remove-question") {
      Admin.removeQuizQuestionFromDraft(parseInt(target.getAttribute("data-q-index"), 10));
      render();
      return;
    }

    if (action === "admin-pick-img") {
      const img = target.getAttribute("data-img");
      const input = document.getElementById("admin-add-course-image");
      if (input && img) input.value = img;
      return;
    }

    if (action === "admin-reset-demo") {
      Store.resetDemoData();
      Admin.selectCourse("course-excel");
      showToast("Demo courses & modules restored.");
      render();
      return;
    }
  });

  // Search & Live Preview Input Delegation
  document.addEventListener("input", (e) => {
    if (e.target && e.target.id === "student-course-search") {
      Student.setCourseSearch(e.target.value);
      const pos = e.target.selectionStart;
      render();
      const renewed = document.getElementById("student-course-search");
      if (renewed) {
        renewed.focus();
        renewed.setSelectionRange(pos, pos);
      }
      return;
    }

    if (e.target && e.target.id === "admin-module-video-input") {
      Admin.updateLiveVideoPreview(e.target.value);
      return;
    }

    if (e.target && e.target.id === "admin-add-course-title") {
      const catSelect = document.getElementById("admin-add-course-category");
      const badge = document.getElementById("admin-auto-cat-badge");
      const detected = window.GlobalLearn.detectCategoryFromName(e.target.value);
      if (catSelect) catSelect.value = detected;
      if (badge) badge.textContent = "Auto: " + detected;
    }
  });

  // Form Submit Delegation
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form) return;

    if (form.id === "auth-signin-form") {
      e.preventDefault();
      const email = form.email.value;
      const password = form.password.value;
      const res = Store.signIn(email, password);
      if (!res.ok) {
        openAuthModal("signin", res.error);
        return;
      }
      closeModal();
      showToast(`Welcome back, ${res.user.name}!`);
      render();
      return;
    }

    if (form.id === "auth-signup-form") {
      e.preventDefault();
      const res = Store.signUp({
        name: form.name.value,
        email: form.email.value,
        password: form.password.value,
        role: form.role.value
      });
      if (!res.ok) {
        openAuthModal("signup", res.error);
        return;
      }
      closeModal();
      showToast(`Account created! Welcome, ${res.user.name}.`);
      render();
      return;
    }

    if (form.id === "module-quiz-form") {
      e.preventDefault();
      const user = Store.getCurrentUser();
      if (!user) return;
      const courseId = form.getAttribute("data-course-id");
      const moduleId = form.getAttribute("data-module-id");
      const course = Store.getState().courses.find((c) => c.id === courseId);
      const mod = course?.modules.find((m) => m.id === moduleId);
      if (!mod) return;

      let score = 0;
      const selectedAnswers = mod.quiz.map((q, idx) => {
        const checked = form.querySelector(`input[name='q_${idx}']:checked`);
        const val = checked ? parseInt(checked.value, 10) : -1;
        if (val === q.correctIndex) score += 1;
        return val;
      });

      const attempt = Store.recordQuizAttempt(user.id, moduleId, score, mod.quiz.length);
      Student.setQuizResult({
        moduleId,
        selectedAnswers,
        score,
        total: mod.quiz.length,
        pct: attempt.pct
      });

      if (attempt.passed) {
        const compRes = Store.completeModule(user.id, courseId, moduleId);
        if (compRes.eligibleForCert) {
          showToast(`Passed with ${attempt.pct}%! All modules complete — click Generate Course Complete Certificate!`);
        } else {
          showToast(`Passed with ${attempt.pct}% (${score}/${mod.quiz.length})! Module completed.`);
        }
      } else {
        showToast(`Scored ${attempt.pct}% (${score}/${mod.quiz.length}). Minimum 85% required — please retake.`);
      }

      render();
      return;
    }

    if (form.id === "admin-add-course-form") {
      e.preventDefault();
      const title = form.title.value.trim();
      const language = form.language.value.trim();
      const imageUrl = form.imageUrl.value.trim();
      if (!title || !language || !imageUrl) {
        showToast("Course Name, Language, and Course Image URL are compulsory.");
        return;
      }
      const detectedCategory = window.GlobalLearn.detectCategoryFromName(title);
      const created = Store.addCourse({
        title,
        topic: form.topic.value,
        category: form.category.value || detectedCategory,
        language,
        level: form.level.value,
        instructor: form.instructor.value,
        imageUrl,
        description: form.description.value
      });
      Admin.selectCourse(created.id);
      Admin.startNewModule(created.id);
      showToast(`Course "${created.title}" (${created.category} • ${created.language}) created! Add Module I below.`);
      render();
      return;
    }

    if (form.id === "admin-edit-course-form") {
      e.preventDefault();
      const courseId = form.getAttribute("data-course-id");
      const title = form.title.value.trim();
      const language = form.language.value.trim();
      const imageUrl = form.imageUrl.value.trim();
      if (!title || !language || !imageUrl) {
        showToast("Course Name, Language, and Image URL are compulsory.");
        return;
      }
      Store.updateCourse(courseId, {
        title,
        topic: form.topic.value.trim(),
        category: form.category.value.trim() || window.GlobalLearn.detectCategoryFromName(title),
        language,
        instructor: form.instructor.value.trim() || "GlobalLearn Faculty",
        imageUrl,
        description: form.description.value.trim()
      });
      showToast("Course details updated.");
      render();
      return;
    }

    if (form.id === "admin-module-form") {
      e.preventDefault();
      Admin.syncDraftFromDom();
      const draft = Admin.getDraft();
      if (!draft) return;

      if (!draft.title.trim() || !draft.videoUrl.trim() || !draft.context.trim() || !draft.quiz.length) {
        showToast("Module Title, Video URL, Context, and at least 1 Quiz question are compulsory.");
        return;
      }

      if (draft.isNew) {
        Store.addModule(draft.courseId, {
          label: draft.label,
          title: draft.title,
          duration: draft.duration,
          videoUrl: draft.videoUrl,
          context: draft.context,
          quiz: draft.quiz
        });
        showToast(`Added ${draft.label}: ${draft.title}`);
      } else {
        Store.updateModule(draft.courseId, draft.moduleId, {
          label: draft.label.trim(),
          title: draft.title.trim(),
          duration: draft.duration.trim(),
          videoUrl: draft.videoUrl.trim(),
          context: draft.context.trim(),
          quiz: draft.quiz
        });
        showToast(`Updated ${draft.label}: ${draft.title}`);
      }
      Admin.cancelModuleDraft();
      render();
      return;
    }
  });

  // Initial Mount
  render();
})();
