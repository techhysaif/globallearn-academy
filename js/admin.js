/* ==========================================================================
   GlobalLearn — Simple Admin Studio
   Compulsory: Course Name, Language, Image URL (Auto-detected Category),
               Module Title, Video URL, Context & Quizzes
   Optional: Topic, Instructor, Level, Description, Duration
   ========================================================================== */

(function (global) {
  const {
    Icons,
    Store,
    escapeHtml,
    uid,
    getCourseImage,
    resolveVideoSource,
    detectCategoryFromName
  } = global.GlobalLearn;

  let adminTab = "manage"; // manage | add-course
  let selectedCourseId = "course-excel";
  let editingModuleDraft = null;

  function setAdminTab(tab) {
    adminTab = tab;
    if (tab === "add-course") {
      editingModuleDraft = null;
    }
  }

  function selectCourse(courseId) {
    selectedCourseId = courseId;
    editingModuleDraft = null;
    adminTab = "manage";
  }

  function startNewModule(courseId) {
    const course = Store.getState().courses.find((c) => c.id === courseId);
    const nextNum = course ? course.modules.length + 1 : 1;
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][nextNum - 1] || String(nextNum);
    editingModuleDraft = {
      isNew: true,
      courseId,
      moduleId: null,
      label: `Module ${roman}`,
      title: "",
      duration: "15 mins",
      videoUrl: "",
      context: "",
      quiz: [
        {
          id: uid("q"),
          question: "",
          options: ["", "", "", ""],
          correctIndex: 0
        }
      ]
    };
  }

  function startEditModule(courseId, moduleId) {
    const course = Store.getState().courses.find((c) => c.id === courseId);
    if (!course) return;
    const mod = course.modules.find((m) => m.id === moduleId);
    if (!mod) return;
    editingModuleDraft = {
      isNew: false,
      courseId,
      moduleId: mod.id,
      label: mod.label,
      title: mod.title,
      duration: mod.duration,
      videoUrl: mod.videoUrl || "",
      context: mod.context || "",
      quiz:
        mod.quiz && mod.quiz.length
          ? mod.quiz.map((q) => ({
              id: q.id || uid("q"),
              question: q.question,
              options: [...q.options],
              correctIndex: q.correctIndex
            }))
          : [
              {
                id: uid("q"),
                question: "",
                options: ["", "", "", ""],
                correctIndex: 0
              }
            ]
    };
  }

  function cancelModuleDraft() {
    editingModuleDraft = null;
  }

  function getDraft() {
    return editingModuleDraft;
  }

  function syncDraftFromDom() {
    if (!editingModuleDraft) return;
    const form = document.getElementById("admin-module-form");
    if (!form) return;

    editingModuleDraft.label = form.querySelector("[name='label']").value;
    editingModuleDraft.title = form.querySelector("[name='title']").value;
    editingModuleDraft.duration = form.querySelector("[name='duration']").value;
    editingModuleDraft.videoUrl = form.querySelector("[name='videoUrl']").value;
    editingModuleDraft.context = form.querySelector("[name='context']").value;

    const qBlocks = form.querySelectorAll(".admin-quiz-item");
    const rebuiltQuiz = [];
    qBlocks.forEach((block, idx) => {
      const qText = block.querySelector(`[name='q_text_${idx}']`)?.value || "";
      const opts = [0, 1, 2, 3].map(
        (optIdx) => block.querySelector(`[name='q_opt_${idx}_${optIdx}']`)?.value || ""
      );
      const checked = block.querySelector(`[name='q_correct_${idx}']:checked`);
      const correctIndex = checked ? parseInt(checked.value, 10) : 0;
      rebuiltQuiz.push({
        id: editingModuleDraft.quiz[idx]?.id || uid("q"),
        question: qText,
        options: opts,
        correctIndex
      });
    });
    editingModuleDraft.quiz = rebuiltQuiz;
  }

  function addQuizQuestionToDraft() {
    syncDraftFromDom();
    if (!editingModuleDraft) return;
    editingModuleDraft.quiz.push({
      id: uid("q"),
      question: "",
      options: ["", "", "", ""],
      correctIndex: 0
    });
  }

  function removeQuizQuestionFromDraft(idx) {
    syncDraftFromDom();
    if (!editingModuleDraft) return;
    if (editingModuleDraft.quiz.length <= 1) return; // Keep at least 1 compulsory question
    editingModuleDraft.quiz.splice(idx, 1);
  }

  function renderVideoUrlStatusHtml(url) {
    const resolved = resolveVideoSource(url);
    if (resolved.kind === "interactive") {
      return `<span class="badge badge-yellow">Compulsory: Paste a YouTube, Vimeo, Drive, or .mp4 Video URL</span>`;
    }
    if (resolved.kind === "external-restricted") {
      return `
        <div style="background:var(--yellow-50);border:1px solid #fde68a;border-radius:var(--radius-sm);padding:0.65rem 0.85rem;font-size:0.82rem;color:var(--blue-950);">
          <strong>${escapeHtml(resolved.provider)}:</strong> ${escapeHtml(resolved.note)}
        </div>
      `;
    }
    return `
      <div style="background:var(--green-50);border:1px solid #bbf7d0;border-radius:var(--radius-sm);padding:0.65rem 0.85rem;font-size:0.82rem;color:var(--green-600);">
        <strong>✓ Ready to play on-site (${escapeHtml(resolved.provider)})</strong> — Plays inside GlobalLearn.
      </div>
    `;
  }

  function updateLiveVideoPreview(url) {
    const box = document.getElementById("admin-video-preview-status");
    if (box) {
      box.innerHTML = renderVideoUrlStatusHtml(url);
    }
  }

  function renderModuleEditor(draft) {
    return `
      <div class="panel-card" style="border:2px solid var(--blue-700);margin-top:1.25rem;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;">
          <div>
            <span class="badge badge-yellow">${draft.isNew ? "New Module" : "Editing Module"}</span>
            <h3 style="font-size:1.15rem;margin-top:0.35rem;">
              ${draft.isNew ? "Add Module (Video URL, Context & Quiz Compulsory)" : `Edit ${escapeHtml(draft.label)}: ${escapeHtml(draft.title)}`}
            </h3>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="admin-cancel-module">Cancel</button>
        </div>

        <form id="admin-module-form">
          <div style="background:var(--blue-50);border:1px solid #bfdbfe;border-radius:var(--radius-md);padding:1rem;margin-bottom:1rem;">
            <strong style="display:block;color:var(--blue-900);margin-bottom:0.6rem;font-size:0.9rem;">Step 1: Module Info</strong>
            <div class="form-row-2">
              <div class="form-group" style="margin-bottom:0.65rem;">
                <label class="form-label">Module Label (Optional — auto-numbered)</label>
                <input class="form-input" name="label" placeholder="e.g. Module I" value="${escapeHtml(draft.label)}" />
              </div>
              <div class="form-group" style="margin-bottom:0.65rem;">
                <label class="form-label">Duration (Optional)</label>
                <input class="form-input" name="duration" placeholder="e.g. 15 mins" value="${escapeHtml(draft.duration)}" />
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Module Title <span style="color:var(--red-600);">*</span></label>
              <input class="form-input" name="title" placeholder="e.g. Introduction of Excel" value="${escapeHtml(draft.title)}" required />
            </div>
          </div>

          <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:var(--radius-md);padding:1rem;margin-bottom:1rem;">
            <strong style="display:block;color:var(--blue-900);margin-bottom:0.35rem;font-size:0.9rem;">
              Step 2: Video URL <span style="color:var(--red-600);">*</span>
            </strong>
            <p style="font-size:0.8rem;color:var(--slate-600);margin-bottom:0.65rem;">
              Paste a YouTube, Vimeo, Loom, Dailymotion, Google Drive, or direct <code>.mp4</code> URL.
            </p>
            <div class="form-group" style="margin-bottom:0.65rem;">
              <input
                class="form-input"
                id="admin-module-video-input"
                name="videoUrl"
                placeholder="https://www.youtube.com/watch?v=... or https://.../lesson.mp4"
                value="${escapeHtml(draft.videoUrl)}"
                required
              />
            </div>
            <div id="admin-video-preview-status">
              ${renderVideoUrlStatusHtml(draft.videoUrl)}
            </div>
          </div>

          <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:var(--radius-md);padding:1rem;margin-bottom:1rem;">
            <strong style="display:block;color:var(--blue-900);margin-bottom:0.5rem;font-size:0.9rem;">
              Step 3: Lesson Context / Notes <span style="color:var(--red-600);">*</span>
            </strong>
            <textarea class="form-textarea" name="context" rows="5" placeholder="Write clear module notes, formulas, or key takeaways..." required>${escapeHtml(draft.context)}</textarea>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;margin:1.15rem 0 0.75rem;">
            <div>
              <h4 style="font-size:1rem;">Step 4: Module Quizzes <span style="color:var(--red-600);">*</span></h4>
              <span style="font-size:0.8rem;color:var(--slate-500);">At least 1 question is required. Students must score 85%+ to pass.</span>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-action="admin-add-question">
              ${Icons.plus} Add Question
            </button>
          </div>

          ${draft.quiz
            .map(
              (q, qIdx) => `
            <div class="admin-quiz-item">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.65rem;">
                <strong style="font-size:0.88rem;color:var(--blue-900);">Question ${qIdx + 1}</strong>
                ${
                  draft.quiz.length > 1
                    ? `<button type="button" class="btn btn-danger btn-sm" data-action="admin-remove-question" data-q-index="${qIdx}">Remove</button>`
                    : `<span class="badge badge-blue">Required</span>`
                }
              </div>
              <div class="form-group" style="margin-bottom:0.75rem;">
                <input
                  class="form-input"
                  name="q_text_${qIdx}"
                  placeholder="Enter quiz question..."
                  value="${escapeHtml(q.question)}"
                  required
                />
              </div>
              <div class="form-row-2">
                ${[0, 1, 2, 3]
                  .map(
                    (optIdx) => `
                  <label style="display:flex;align-items:center;gap:0.45rem;font-size:0.86rem;">
                    <input
                      type="radio"
                      name="q_correct_${qIdx}"
                      value="${optIdx}"
                      ${q.correctIndex === optIdx ? "checked" : ""}
                    />
                    <input
                      class="form-input"
                      name="q_opt_${qIdx}_${optIdx}"
                      placeholder="Option ${String.fromCharCode(65 + optIdx)}"
                      value="${escapeHtml(q.options[optIdx] || "")}"
                      required
                    />
                  </label>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
            )
            .join("")}

          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1rem;">
            <button type="submit" class="btn btn-primary">Save Module</button>
            <button type="button" class="btn btn-outline" data-action="admin-cancel-module">Cancel</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderAddCourseForm() {
    return `
      <div class="panel-card" style="max-width:740px;">
        <span class="badge badge-yellow" style="margin-bottom:0.45rem;">Simple Course Creator</span>
        <h2 style="font-size:1.35rem;margin-bottom:0.35rem;">Add New Course</h2>
        <p style="font-size:0.88rem;color:var(--slate-600);margin-bottom:1.25rem;">
          Only fields marked with <span style="color:var(--red-600);font-weight:700;">*</span> are compulsory (<strong>Course Name, Language, Course Image URL</strong>). Category is auto-detected from the course name!
        </p>

        <form id="admin-add-course-form">
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Course Name <span style="color:var(--red-600);">*</span></label>
              <input class="form-input" id="admin-add-course-title" name="title" placeholder="e.g. Advanced Excel" required />
            </div>
            <div class="form-group">
              <label class="form-label">Language <span style="color:var(--red-600);">*</span></label>
              <select class="form-select" name="language" required>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Hinglish">Hinglish (Hindi + English)</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Arabic">Arabic</option>
              </select>
            </div>
          </div>

          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">
                Category <span id="admin-auto-cat-badge" class="badge badge-blue" style="margin-left:0.3rem;">Auto-detected</span>
              </label>
              <select class="form-select" id="admin-add-course-category" name="category">
                <option value="Data & Excel">Data & Excel</option>
                <option value="Technology">Technology</option>
                <option value="Design">Design</option>
                <option value="Business & Management">Business & Management</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Topic / Subject (Optional)</label>
              <input class="form-input" name="topic" placeholder="e.g. Formulas, Pivot Tables & Dashboards" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Course Image URL <span style="color:var(--red-600);">*</span></label>
            <input
              class="form-input"
              id="admin-add-course-image"
              name="imageUrl"
              value="assets/course-excel.svg"
              placeholder="Paste image URL or click a preset below"
              required
            />
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-top:0.45rem;">
              <button type="button" class="btn btn-outline btn-sm" data-action="admin-pick-img" data-img="assets/course-excel.svg">Excel Graphic</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="admin-pick-img" data-img="assets/course-python.svg">Tech/Python Graphic</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="admin-pick-img" data-img="assets/course-uiux.svg">Design Graphic</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="admin-pick-img" data-img="assets/course-business.svg">Business Graphic</button>
            </div>
          </div>

          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Instructor Name (Optional)</label>
              <input class="form-input" name="instructor" placeholder="Defaults to GlobalLearn Faculty" />
            </div>
            <div class="form-group">
              <label class="form-label">Difficulty Level (Optional)</label>
              <select class="form-select" name="level">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Beginner to Pro">Beginner to Pro</option>
                <option value="All Levels">All Levels</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Course Description (Optional)</label>
            <textarea class="form-textarea" name="description" rows="2" placeholder="Optional short summary of the course..."></textarea>
          </div>

          <div style="display:flex;gap:0.75rem;">
            <button type="submit" class="btn btn-primary">Create Course &amp; Add Modules →</button>
            <button type="button" class="btn btn-outline" data-action="admin-tab" data-tab="manage">Cancel</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderManageCourses() {
    const courses = Store.getState().courses;
    if (!courses.length) {
      return `
        <div class="panel-card" style="text-align:center;padding:3rem 1.5rem;">
          <h3 style="margin-bottom:0.5rem;">No Courses Available</h3>
          <p style="color:var(--slate-600);margin-bottom:1rem;">Add your first free course to start building modules.</p>
          <button class="btn btn-primary" data-action="admin-tab" data-tab="add-course">Add New Course</button>
        </div>
      `;
    }

    const selected = courses.find((c) => c.id === selectedCourseId) || courses[0];
    selectedCourseId = selected.id;

    return `
      <div class="admin-grid">
        <div class="panel-card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.9rem;">
            <h3 style="font-size:1.05rem;">All Courses (${courses.length})</h3>
            <button class="btn btn-yellow btn-sm" data-action="admin-tab" data-tab="add-course">
              ${Icons.plus} New
            </button>
          </div>
          <div style="display:grid;gap:0.5rem;">
            ${courses
              .map(
                (c) => `
              <button
                class="module-item-btn ${c.id === selected.id ? "active" : ""}"
                style="border:1px solid var(--slate-200);border-radius:var(--radius-sm);"
                data-action="admin-select-course"
                data-course-id="${c.id}"
              >
                <div style="width:100%;">
                  <div style="font-weight:700;color:var(--blue-900);font-size:0.94rem;">${escapeHtml(c.title)}</div>
                  <div style="font-size:0.78rem;color:var(--slate-500);">
                    ${escapeHtml(c.category)} • ${escapeHtml(c.language || "English")} • ${c.modules.length} Modules
                  </div>
                </div>
              </button>
            `
              )
              .join("")}
          </div>
        </div>

        <div>
          <!-- Course Settings Card -->
          <div class="panel-card" style="margin-bottom:1.25rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1rem;">
              <div style="display:flex;align-items:center;gap:0.85rem;">
                <img
                  src="${escapeHtml(getCourseImage(selected))}"
                  alt="${escapeHtml(selected.title)}"
                  style="width:76px;height:48px;object-fit:cover;border-radius:8px;border:1px solid var(--slate-200);"
                  onerror="this.src='assets/course-excel.svg'"
                />
                <div>
                  <span class="badge badge-blue">${escapeHtml(selected.category)} • ${escapeHtml(selected.language || "English")}</span>
                  <h2 style="font-size:1.25rem;margin-top:0.25rem;">${escapeHtml(selected.title)}</h2>
                </div>
              </div>
              <button
                type="button"
                class="btn btn-danger btn-sm"
                data-action="admin-delete-course"
                data-course-id="${selected.id}"
              >
                Delete Course
              </button>
            </div>

            <form id="admin-edit-course-form" data-course-id="${selected.id}">
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label">Course Name <span style="color:var(--red-600);">*</span></label>
                  <input class="form-input" name="title" value="${escapeHtml(selected.title)}" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Language <span style="color:var(--red-600);">*</span></label>
                  <input class="form-input" name="language" value="${escapeHtml(selected.language || "English")}" required />
                </div>
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label">Category (Auto-updated on name change)</label>
                  <input class="form-input" name="category" value="${escapeHtml(selected.category)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Course Image URL <span style="color:var(--red-600);">*</span></label>
                  <input class="form-input" name="imageUrl" value="${escapeHtml(getCourseImage(selected))}" required />
                </div>
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label">Topic (Optional)</label>
                  <input class="form-input" name="topic" value="${escapeHtml(selected.topic || "")}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Instructor (Optional)</label>
                  <input class="form-input" name="instructor" value="${escapeHtml(selected.instructor || "")}" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Description (Optional)</label>
                <textarea class="form-textarea" name="description" rows="2">${escapeHtml(selected.description || "")}</textarea>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Update Course Details</button>
            </form>
          </div>

          <!-- Modules List Card -->
          <div class="panel-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1rem;">
              <div>
                <h3 style="font-size:1.12rem;">Modules in ${escapeHtml(selected.title)}</h3>
                <span style="font-size:0.82rem;color:var(--slate-500);">
                  Every module requires a Title, Video URL, Context notes, and at least 1 Quiz question.
                </span>
              </div>
              <button
                type="button"
                class="btn btn-yellow btn-sm"
                data-action="admin-new-module"
                data-course-id="${selected.id}"
              >
                ${Icons.plus} Add Module
              </button>
            </div>

            ${
              selected.modules.length === 0
                ? `<p style="color:var(--slate-600);font-size:0.9rem;">No modules yet. Click "+ Add Module" to create Module I.</p>`
                : selected.modules
                    .map((mod, idx) => {
                      const vidInfo = resolveVideoSource(mod.videoUrl);
                      return `
                  <div class="admin-module-card">
                    <div>
                      <div style="font-size:0.75rem;font-weight:800;color:var(--blue-700);text-transform:uppercase;">
                        ${escapeHtml(mod.label)}
                      </div>
                      <strong style="color:var(--blue-950);font-size:0.98rem;">${escapeHtml(mod.title)}</strong>
                      <div style="font-size:0.8rem;color:var(--slate-500);margin-top:0.15rem;">
                        ${escapeHtml(mod.duration)} •
                        ${escapeHtml(vidInfo.provider)} •
                        ${mod.quiz.length} Quiz Qs
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
                      <button
                        class="btn btn-outline btn-sm"
                        title="Move Up"
                        ${idx === 0 ? "disabled" : ""}
                        data-action="admin-move-module"
                        data-course-id="${selected.id}"
                        data-module-id="${mod.id}"
                        data-dir="-1"
                      >↑</button>
                      <button
                        class="btn btn-outline btn-sm"
                        title="Move Down"
                        ${idx === selected.modules.length - 1 ? "disabled" : ""}
                        data-action="admin-move-module"
                        data-course-id="${selected.id}"
                        data-module-id="${mod.id}"
                        data-dir="1"
                      >↓</button>
                      <button
                        class="btn btn-primary btn-sm"
                        data-action="admin-edit-module"
                        data-course-id="${selected.id}"
                        data-module-id="${mod.id}"
                      >
                        Edit
                      </button>
                      <button
                        class="btn btn-danger btn-sm"
                        data-action="admin-delete-module"
                        data-course-id="${selected.id}"
                        data-module-id="${mod.id}"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                `;
                    })
                    .join("")
            }
          </div>

          ${
            editingModuleDraft && editingModuleDraft.courseId === selected.id
              ? renderModuleEditor(editingModuleDraft)
              : ""
          }
        </div>
      </div>
    `;
  }

  function renderAdminDashboard(user) {
    return `
      <div class="dashboard-shell">
        <aside id="dashboard-sidebar" class="sidebar">
          <div class="sidebar-brand">
            <span class="brand-mark">${Icons.logo}</span>
            <div>
              <div class="sidebar-brand-title">GlobalLearn</div>
              <span class="sidebar-role">Admin Studio</span>
            </div>
          </div>

          <nav class="sidebar-nav" aria-label="Admin Navigation">
            <button
              class="sidebar-link ${adminTab === "manage" ? "active" : ""}"
              data-action="admin-tab"
              data-tab="manage"
            >
              ${Icons.admin}
              <span>Courses &amp; Modules</span>
            </button>
            <button
              class="sidebar-link ${adminTab === "add-course" ? "active" : ""}"
              data-action="admin-tab"
              data-tab="add-course"
            >
              ${Icons.plus}
              <span>Add New Course</span>
            </button>
          </nav>

          <div class="sidebar-footer">
            <button class="sidebar-link" data-action="admin-reset-demo" style="font-size:0.84rem;">
              <span>↺ Reset Demo Data</span>
            </button>
            <div class="sidebar-user">
              <div class="avatar-circle">${escapeHtml(user.name.charAt(0).toUpperCase())}</div>
              <div style="min-width:0;">
                <div style="font-size:0.88rem;font-weight:600;">${escapeHtml(user.name)}</div>
                <div style="font-size:0.74rem;color:rgba(255,255,255,0.65);">Administrator</div>
              </div>
            </div>
            <button class="sidebar-link" data-action="sign-out" style="color:#fde047;">
              ${Icons.logout}
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <div class="dashboard-main">
          <header class="dashboard-topbar">
            <div style="display:flex;align-items:center;gap:0.75rem;">
              <button class="btn btn-outline btn-sm mobile-menu-btn" data-action="toggle-sidebar">☰ Menu</button>
              <div>
                <h1 style="font-size:1.15rem;">
                  ${adminTab === "add-course" ? "Add New Course" : "Admin Studio — Courses, Videos, Context & Quizzes"}
                </h1>
                <span style="font-size:0.78rem;color:var(--slate-500);">
                  Compulsory: Course Name, Language, Image URL, Module Video URL, Context &amp; Quizzes
                </span>
              </div>
            </div>
            <span class="badge badge-yellow">Admin Mode</span>
          </header>

          <main class="dashboard-content">
            ${adminTab === "add-course" ? renderAddCourseForm() : renderManageCourses()}
          </main>
        </div>
      </div>
    `;
  }

  global.GlobalLearnAdmin = {
    renderAdminDashboard,
    setAdminTab,
    selectCourse,
    startNewModule,
    startEditModule,
    cancelModuleDraft,
    getDraft,
    syncDraftFromDom,
    addQuizQuestionToDraft,
    removeQuizQuestionFromDraft,
    updateLiveVideoPreview,
    detectCategoryFromName
  };
})(window);
