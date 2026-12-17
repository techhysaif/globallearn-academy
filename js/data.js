/* ==========================================================================
   GlobalLearn — Seed Data, Icons & Persistent Store (localStorage)
   ========================================================================== */

(function (global) {
  const STORAGE_KEY = "globallearn_academy_v1";

  const Icons = {
    logo: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    progress: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    courses: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    certificate: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
    admin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    plus: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    play: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    check: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    globe: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    video: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>`,
    logout: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
  };

  function createDefaultCourses() {
    return [
      {
        id: "course-excel",
        title: "Advanced Excel",
        category: "Data & Excel",
        topic: "Spreadsheets, Formulas & Dashboards",
        language: "English",
        level: "Beginner to Pro",
        instructor: "Dr. Elena Vance",
        duration: "4 Modules • 3h 20m",
        imageUrl: "assets/course-excel.svg",
        description: "Master Microsoft Excel step-by-step from workspace basics and core formulas to lookup functions, Pivot Tables, and executive dashboards.",
        featured: true,
        modules: [
          {
            id: "mod-excel-1",
            label: "Module I",
            title: "Introduction of Excel",
            duration: "14 mins",
            videoUrl: "",
            context:
              "Welcome to Module I: Introduction of Excel.\n\n" +
              "1. Understanding the Workbook & Worksheet:\n" +
              "An Excel file is called a Workbook (.xlsx), and inside it are individual grid pages called Worksheets (tabs at the bottom). Each sheet consists of vertical Columns (labeled A, B, C...) and horizontal Rows (numbered 1, 2, 3...).\n\n" +
              "2. Cells, Addresses & Ranges:\n" +
              "Where a column and row intersect is a Cell (for example, B4). A group of adjacent cells is called a Range, written with a colon like A1:C10.\n\n" +
              "3. Key Workspace Areas:\n" +
              "• Ribbon: Tabs such as Home, Insert, Formulas, Data, and View.\n" +
              "• Formula Bar: Displays and lets you edit the raw value or formula inside the selected cell.\n" +
              "• Name Box: Shows the active cell address or lets you jump directly to a named range.",
            quiz: [
              {
                id: "q-ex-1-1",
                question: "What is an entire Excel file (.xlsx) called?",
                options: ["Worksheet", "Workbook", "Cell Range", "Pivot Sheet"],
                correctIndex: 1
              },
              {
                id: "q-ex-1-2",
                question: "How is a range from cell A1 through cell C5 written in Excel?",
                options: ["A1-C5", "A1/C5", "A1:C5", "A1..C5"],
                correctIndex: 2
              },
              {
                id: "q-ex-1-3",
                question: "Which bar displays the underlying formula of the currently selected cell?",
                options: ["Status Bar", "Formula Bar", "Scroll Bar", "Title Bar"],
                correctIndex: 1
              }
            ]
          },
          {
            id: "mod-excel-2",
            label: "Module II",
            title: "Basic About Excel",
            duration: "18 mins",
            videoUrl: "",
            context:
              "Welcome to Module II: Basic About Excel.\n\n" +
              "1. Entering & Formatting Data:\n" +
              "Excel handles text (left-aligned by default), numbers/dates (right-aligned by default), and formulas. Use Home → Number Format to switch cleanly between Currency, Percentage, and Short Date.\n\n" +
              "2. Essential Starter Functions:\n" +
              "Every formula in Excel begins with an equals sign (=).\n" +
              "• =SUM(B2:B10) — Adds all numbers in the range.\n" +
              "• =AVERAGE(B2:B10) — Calculates the arithmetic mean.\n" +
              "• =COUNT(B2:B10) — Counts cells containing numeric values.\n\n" +
              "3. Relative vs. Absolute Cell References:\n" +
              "Relative references (A2) shift automatically when copied down a column. Absolute references ($A$2) lock the row and column with dollar signs so a tax rate or constant never shifts.",
            quiz: [
              {
                id: "q-ex-2-1",
                question: "Which character must every Excel formula start with?",
                options: ["#", "@", "=", "$"],
                correctIndex: 2
              },
              {
                id: "q-ex-2-2",
                question: "Which symbol locks a column or row into an absolute reference?",
                options: ["$", "%", "&", "!"],
                correctIndex: 0
              },
              {
                id: "q-ex-2-3",
                question: "What does =COUNT(A1:A10) count?",
                options: ["Blank cells only", "Text cells only", "Numeric cells only", "All formatted cells"],
                correctIndex: 2
              }
            ]
          },
          {
            id: "mod-excel-3",
            label: "Module III",
            title: "Lookup & Logical Formulas",
            duration: "22 mins",
            videoUrl: "",
            context:
              "Welcome to Module III: Lookup & Logical Formulas.\n\n" +
              "1. Conditional Logic with IF & IFS:\n" +
              "=IF(C2>=70, \"Pass\", \"Review\") evaluates a condition and returns one value if true, another if false.\n\n" +
              "2. VLOOKUP & XLOOKUP:\n" +
              "• VLOOKUP(lookup_value, table_array, col_index, FALSE) searches the leftmost column and returns a matching value to the right.\n" +
              "• XLOOKUP(lookup_value, lookup_array, return_array) works in any direction and handles missing matches cleanly without breaking when columns move.",
            quiz: [
              {
                id: "q-ex-3-1",
                question: "In VLOOKUP, what does the fourth argument FALSE specify?",
                options: ["Approximate match", "Exact match", "Case-sensitive match", "Reverse sort"],
                correctIndex: 1
              },
              {
                id: "q-ex-3-2",
                question: "Which function lets you look up values to the left OR right without column index numbers?",
                options: ["HLOOKUP", "SUMIF", "XLOOKUP", "CONCAT"],
                correctIndex: 2
              }
            ]
          },
          {
            id: "mod-excel-4",
            label: "Module IV",
            title: "Pivot Tables & Dashboards",
            duration: "24 mins",
            videoUrl: "",
            context:
              "Welcome to Module IV: Pivot Tables & Dashboards.\n\n" +
              "1. Why Pivot Tables Matter:\n" +
              "Pivot Tables summarize thousands of raw transaction rows in seconds without writing complex formulas.\n\n" +
              "2. Four Pivot Areas:\n" +
              "• Rows & Columns: Group categories (e.g., Region, Quarter).\n" +
              "• Values: Aggregate numbers using Sum, Count, or Average.\n" +
              "• Filters & Slicers: Let executives interactively filter charts and KPI cards with one click.",
            quiz: [
              {
                id: "q-ex-4-1",
                question: "Which Pivot Table area performs Sum, Count, or Average calculations?",
                options: ["Filters", "Rows", "Values", "Columns"],
                correctIndex: 2
              },
              {
                id: "q-ex-4-2",
                question: "What visual control lets dashboard users filter Pivot Tables with clickable buttons?",
                options: ["Slicer", "Cell Border", "Goal Seek", "Freeze Panes"],
                correctIndex: 0
              }
            ]
          }
        ]
      },
      {
        id: "course-python",
        title: "Python for Data Analytics",
        category: "Technology",
        topic: "Python Programming & Data Cleaning",
        language: "English",
        level: "Beginner",
        instructor: "Prof. Aarav Mehta",
        duration: "3 Modules • 2h 45m",
        imageUrl: "assets/course-python.svg",
        description: "Learn Python fundamentals, lists and dictionaries, and real-world data analysis using clean, practical workflows.",
        featured: true,
        modules: [
          {
            id: "mod-py-1",
            label: "Module I",
            title: "Introduction to Python",
            duration: "15 mins",
            videoUrl: "",
            context:
              "Module I covers Python variables, clean indentation rules, numbers, strings, and writing your first automated script.\n\n" +
              "Key Example:\n" +
              "learner_name = 'Maya'\n" +
              "completed = 4\n" +
              "print(f'{learner_name} completed {completed} modules.')",
            quiz: [
              {
                id: "q-py-1-1",
                question: "What defines code blocks (like loops and functions) in Python?",
                options: ["Curly braces {}", "Semicolons ;", "Indentation", "Parentheses ()"],
                correctIndex: 2
              },
              {
                id: "q-py-1-2",
                question: "Which function displays output to the console in Python?",
                options: ["echo()", "print()", "console.log()", "write()"],
                correctIndex: 1
              }
            ]
          },
          {
            id: "mod-py-2",
            label: "Module II",
            title: "Lists, Dictionaries & Loops",
            duration: "20 mins",
            videoUrl: "",
            context:
              "Module II explores Python's core data containers:\n" +
              "• Lists: Ordered, mutable collections like scores = [88, 92, 95].\n" +
              "• Dictionaries: Key-value records like {'course': 'Python', 'free': True}.\n" +
              "• For-loops: Iterate cleanly over every item in a dataset.",
            quiz: [
              {
                id: "q-py-2-1",
                question: "Which Python structure stores data as key-value pairs?",
                options: ["List", "Tuple", "Dictionary", "Set"],
                correctIndex: 2
              }
            ]
          },
          {
            id: "mod-py-3",
            label: "Module III",
            title: "Cleaning & Summarizing Data",
            duration: "22 mins",
            videoUrl: "",
            context:
              "Module III introduces tabular analysis: removing duplicate records, handling missing values, grouping by category, and exporting clean summary reports.",
            quiz: [
              {
                id: "q-py-3-1",
                question: "Why do analysts clean missing or duplicate rows before visualizing data?",
                options: [
                  "To prevent skewed averages and inaccurate counts",
                  "To increase file size",
                  "To disable filtering",
                  "To remove column headers"
                ],
                correctIndex: 0
              }
            ]
          }
        ]
      },
      {
        id: "course-uiux",
        title: "Minimal UI/UX Design Systems",
        category: "Design",
        topic: "Visual Hierarchy & Component Systems",
        language: "English",
        level: "All Levels",
        instructor: "Clara Lindqvist",
        duration: "2 Modules • 1h 50m",
        imageUrl: "assets/course-uiux.svg",
        description: "Design clean, accessible interfaces using color hierarchy, typography scales, spacing grids, and responsive component patterns.",
        featured: true,
        modules: [
          {
            id: "mod-ux-1",
            label: "Module I",
            title: "Visual Hierarchy & Color Contrast",
            duration: "16 mins",
            videoUrl: "",
            context:
              "Great interfaces guide the user's eye effortlessly.\n\n" +
              "• 60-30-10 Rule: 60% clean neutral canvas (white/slate), 30% primary structural color (deep blue), 10% high-attention accent (warm yellow).\n" +
              "• Accessibility: Always maintain strong text contrast so learners on every screen can read comfortably.",
            quiz: [
              {
                id: "q-ux-1-1",
                question: "In the 60-30-10 UI color rule, what is the 10% color typically used for?",
                options: ["Page margins", "Primary accents and key CTAs", "Body paragraphs", "Background borders"],
                correctIndex: 1
              }
            ]
          },
          {
            id: "mod-ux-2",
            label: "Module II",
            title: "Spacing Grids & Reusable Components",
            duration: "18 mins",
            videoUrl: "",
            context:
              "Consistent 8px spacing multiples, clean card alignment, and predictable navigation sidebars reduce cognitive load and make learning platforms feel effortless.",
            quiz: [
              {
                id: "q-ux-2-1",
                question: "Why do design systems standardize spacing on an 8px scale?",
                options: [
                  "To create predictable visual rhythm across screens",
                  "To force larger fonts",
                  "To hide navigation menus",
                  "To disable mobile responsiveness"
                ],
                correctIndex: 0
              }
            ]
          }
        ]
      },
      {
        id: "course-biz",
        title: "Global Business & Career Strategy",
        category: "Business & Management",
        topic: "Problem Solving & Executive KPIs",
        language: "English",
        level: "Beginner",
        instructor: "Marcus Sterling",
        duration: "2 Modules • 1h 40m",
        imageUrl: "assets/course-business.svg",
        description: "Build practical communication, structured problem-solving, and KPI planning skills for modern global teams.",
        featured: true,
        modules: [
          {
            id: "mod-biz-1",
            label: "Module I",
            title: "Structured Problem Solving",
            duration: "14 mins",
            videoUrl: "",
            context:
              "Break ambiguous business challenges into clear problem statements, root causes, measurable hypotheses, and prioritized action plans.",
            quiz: [
              {
                id: "q-biz-1-1",
                question: "What is the first step in structured problem solving?",
                options: [
                  "Skip directly to software tools",
                  "Define a clear, measurable problem statement",
                  "Wait for quarterly reviews",
                  "Ignore stakeholder constraints"
                ],
                correctIndex: 1
              }
            ]
          },
          {
            id: "mod-biz-2",
            label: "Module II",
            title: "Executive Communication & KPIs",
            duration: "17 mins",
            videoUrl: "",
            context:
              "Lead with the recommendation, back it up with 2–3 clear metrics, and align every team member on next steps and ownership.",
            quiz: [
              {
                id: "q-biz-2-1",
                question: "What makes executive updates crisp and actionable?",
                options: [
                  "Leading with the recommendation and key metrics",
                  "Burying the conclusion on page 10",
                  "Avoiding measurable targets",
                  "Using unformatted raw logs"
                ],
                correctIndex: 0
              }
            ]
          }
        ]
      }
    ];
  }

  function createDefaultState() {
    return {
      courses: createDefaultCourses(),
      users: [
        {
          id: "user-student-demo",
          name: "Alex Rivera",
          email: "student@globallearn.org",
          password: "learn123",
          role: "student"
        },
        {
          id: "user-admin-demo",
          name: "Academy Admin",
          email: "admin@globallearn.org",
          password: "admin123",
          role: "admin"
        }
      ],
      sessionUserId: null,
      progressByUser: {
        "user-student-demo": {
          enrolledCourseIds: ["course-excel", "course-python"],
          completedModules: {
            "course-excel": ["mod-excel-1"]
          },
          quizScores: {
            "mod-excel-1": { score: 3, total: 3, passed: true }
          },
          certificates: {},
          lastAccessed: {
            courseId: "course-excel",
            moduleId: "mod-excel-2"
          }
        }
      }
    };
  }

  const DEFAULT_THUMB_BY_CAT = {
    "Data & Excel": "assets/course-excel.svg",
    "Technology": "assets/course-python.svg",
    "Design": "assets/course-uiux.svg",
    "Business & Management": "assets/course-business.svg"
  };

  function getCourseImage(course) {
    if (course && course.imageUrl && course.imageUrl.trim()) {
      return course.imageUrl.trim();
    }
    return DEFAULT_THUMB_BY_CAT[course?.category] || "assets/course-excel.svg";
  }

  function migrateState(parsed) {
    const defaults = createDefaultCourses();
    parsed.courses = parsed.courses.map((c) => {
      const def = defaults.find((d) => d.id === c.id);
      return {
        ...c,
        topic: c.topic || (def ? def.topic : c.category || "Core Concepts"),
        language: c.language || "English",
        imageUrl: c.imageUrl || (def ? def.imageUrl : getCourseImage(c))
      };
    });
    if (parsed.progressByUser) {
      Object.keys(parsed.progressByUser).forEach((uidKey) => {
        const p = parsed.progressByUser[uidKey];
        if (!p.videoProgress) p.videoProgress = {};
        // Ensure legacy completed demo module has 100% watch progress
        Object.keys(p.quizScores || {}).forEach((modId) => {
          const q = p.quizScores[modId];
          if (q && q.total > 0 && typeof q.pct !== "number") {
            q.pct = Math.round((q.score / q.total) * 100);
            q.passed = q.pct >= 85;
          }
          if (q && q.passed && !p.videoProgress[modId]) {
            p.videoProgress[modId] = 100;
          }
        });
      });
    }
    return parsed;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.courses) || !Array.isArray(parsed.users)) {
        const fresh = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      return migrateState(parsed);
    } catch (err) {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Unable to persist state:", err);
    }
  }

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function ensureUserProgress(userId) {
    if (!state.progressByUser[userId]) {
      state.progressByUser[userId] = {
        enrolledCourseIds: ["course-excel"],
        completedModules: {},
        videoProgress: {},
        quizScores: {},
        certificates: {},
        lastAccessed: null
      };
    }
    if (!state.progressByUser[userId].videoProgress) {
      state.progressByUser[userId].videoProgress = {};
    }
    return state.progressByUser[userId];
  }

  const Store = {
    getState() {
      return state;
    },

    getCurrentUser() {
      if (!state.sessionUserId) return null;
      return state.users.find((u) => u.id === state.sessionUserId) || null;
    },

    getUserProgress(userId) {
      return ensureUserProgress(userId);
    },

    signIn(email, password) {
      const normalized = email.trim().toLowerCase();
      const user = state.users.find(
        (u) => u.email.toLowerCase() === normalized && u.password === password
      );
      if (!user) {
        return { ok: false, error: "Invalid email or password." };
      }
      state.sessionUserId = user.id;
      ensureUserProgress(user.id);
      saveState();
      return { ok: true, user };
    },

    quickDemoLogin(role) {
      const target = state.users.find((u) => u.role === role);
      if (!target) return { ok: false, error: "Demo account not found." };
      state.sessionUserId = target.id;
      ensureUserProgress(target.id);
      saveState();
      return { ok: true, user: target };
    },

    signUp({ name, email, password, role }) {
      const normalized = email.trim().toLowerCase();
      if (!name.trim() || !normalized || !password) {
        return { ok: false, error: "Please complete all required fields." };
      }
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: "An account with this email already exists." };
      }
      const user = {
        id: uid("user"),
        name: name.trim(),
        email: normalized,
        password,
        role: role === "admin" ? "admin" : "student"
      };
      state.users.push(user);
      state.sessionUserId = user.id;
      ensureUserProgress(user.id);
      saveState();
      return { ok: true, user };
    },

    signOut() {
      state.sessionUserId = null;
      saveState();
    },

    enrollCourse(userId, courseId) {
      const prog = ensureUserProgress(userId);
      if (!prog.enrolledCourseIds.includes(courseId)) {
        prog.enrolledCourseIds.push(courseId);
      }
      const course = state.courses.find((c) => c.id === courseId);
      if (course && course.modules.length > 0) {
        prog.lastAccessed = { courseId, moduleId: course.modules[0].id };
      }
      saveState();
    },

    setLastAccessed(userId, courseId, moduleId) {
      const prog = ensureUserProgress(userId);
      prog.lastAccessed = { courseId, moduleId };
      if (!prog.enrolledCourseIds.includes(courseId)) {
        prog.enrolledCourseIds.push(courseId);
      }
      saveState();
    },

    getVideoProgress(userId, moduleId) {
      const prog = ensureUserProgress(userId);
      return Math.min(100, Math.max(0, Math.round(prog.videoProgress[moduleId] || 0)));
    },

    updateVideoProgress(userId, moduleId, pct) {
      const prog = ensureUserProgress(userId);
      const prev = prog.videoProgress[moduleId] || 0;
      const clamped = Math.min(100, Math.max(prev, Math.round(pct)));
      const justUnlocked = prev < 75 && clamped >= 75;
      if (clamped !== prev) {
        prog.videoProgress[moduleId] = clamped;
        saveState();
      }
      return { pct: clamped, quizUnlocked: clamped >= 75, justUnlocked };
    },

    recordQuizAttempt(userId, moduleId, score, total) {
      const prog = ensureUserProgress(userId);
      const pct = total === 0 ? 100 : Math.round((score / total) * 100);
      const passed = pct >= 85;
      prog.quizScores[moduleId] = { score, total, pct, passed };
      saveState();
      return prog.quizScores[moduleId];
    },

    isModuleUnlocked(userId, moduleId) {
      return this.getVideoProgress(userId, moduleId) >= 75;
    },

    isCourseEligibleForCertificate(userId, course) {
      if (!course || !course.modules.length) return false;
      const prog = ensureUserProgress(userId);
      return course.modules.every((m) => {
        const watched = (prog.videoProgress[m.id] || 0) >= 75;
        const quiz = prog.quizScores[m.id];
        const passedQuiz = m.quiz.length === 0 ? true : Boolean(quiz && quiz.pct >= 85);
        return watched && passedQuiz;
      });
    },

    generateCertificate(userId, courseId) {
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return { ok: false, error: "Course not found." };
      if (!this.isCourseEligibleForCertificate(userId, course)) {
        return {
          ok: false,
          error: "Complete at least 75% video watch and 85% quiz score in all modules first."
        };
      }
      const prog = ensureUserProgress(userId);
      if (!prog.certificates[courseId]) {
        prog.certificates[courseId] = {
          certId: "GL-" + new Date().getFullYear() + "-" + Math.random().toString(36).slice(2, 7).toUpperCase(),
          issuedAt: new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric"
          })
        };
        saveState();
      }
      return { ok: true, cert: prog.certificates[courseId] };
    },

    completeModule(userId, courseId, moduleId) {
      const prog = ensureUserProgress(userId);
      const course = state.courses.find((c) => c.id === courseId);
      const mod = course?.modules.find((m) => m.id === moduleId);
      const watched = (prog.videoProgress[moduleId] || 0) >= 75;
      const quiz = prog.quizScores[moduleId];
      const passedQuiz = !mod || mod.quiz.length === 0 ? true : Boolean(quiz && quiz.pct >= 85);

      if (!watched || !passedQuiz) {
        return { ok: false, eligibleForCert: false };
      }

      if (!prog.enrolledCourseIds.includes(courseId)) {
        prog.enrolledCourseIds.push(courseId);
      }
      if (!prog.completedModules[courseId]) {
        prog.completedModules[courseId] = [];
      }
      if (!prog.completedModules[courseId].includes(moduleId)) {
        prog.completedModules[courseId].push(moduleId);
      }
      saveState();
      const eligibleForCert = this.isCourseEligibleForCertificate(userId, course);
      return { ok: true, eligibleForCert };
    },

    getCourseCompletion(userId, course) {
      const prog = ensureUserProgress(userId);
      const completedIds = prog.completedModules[course.id] || [];
      const total = course.modules.length;
      const done = course.modules.filter((m) => completedIds.includes(m.id)).length;
      const pct = total === 0 ? 0 : Math.round((done / total) * 100);
      return { done, total, pct, completedIds };
    },

    // Admin CRUD
    addCourse(courseInput) {
      const category = courseInput.category || "Data & Excel";
      const course = {
        id: uid("course"),
        title: (courseInput.title || "").trim(),
        category,
        topic: (courseInput.topic || "").trim() || category,
        language: (courseInput.language || "").trim() || "English",
        level: courseInput.level || "Beginner",
        instructor: (courseInput.instructor || "").trim() || "GlobalLearn Faculty",
        duration: (courseInput.duration || "").trim() || "Self-Paced",
        imageUrl: (courseInput.imageUrl || "").trim() || DEFAULT_THUMB_BY_CAT[category] || "assets/course-excel.svg",
        description: (courseInput.description || "").trim(),
        featured: true,
        modules: []
      };
      if (courseInput.starterVideoUrl && courseInput.starterVideoUrl.trim()) {
        course.modules.push({
          id: uid("mod"),
          label: "Module I",
          title: `Introduction to ${course.title}`,
          duration: "15 mins",
          videoUrl: courseInput.starterVideoUrl.trim(),
          context: course.description || `Welcome to ${course.title} (${course.topic}).`,
          quiz: []
        });
        course.duration = "1 Module • Self-Paced";
      }
      state.courses.push(course);
      saveState();
      return course;
    },

    updateCourse(courseId, updates) {
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return null;
      Object.assign(course, updates);
      saveState();
      return course;
    },

    deleteCourse(courseId) {
      state.courses = state.courses.filter((c) => c.id !== courseId);
      saveState();
    },

    addModule(courseId, moduleInput) {
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return null;
      const index = course.modules.length + 1;
      const mod = {
        id: uid("mod"),
        label: (moduleInput.label || "").trim() || "Module " + toRoman(index),
        title: moduleInput.title.trim(),
        duration: (moduleInput.duration || "").trim() || "15 mins",
        videoUrl: (moduleInput.videoUrl || "").trim(),
        context: (moduleInput.context || "").trim(),
        quiz: Array.isArray(moduleInput.quiz) ? moduleInput.quiz : []
      };
      course.modules.push(mod);
      course.duration = `${course.modules.length} Module${course.modules.length === 1 ? "" : "s"} • Self-Paced`;
      saveState();
      return mod;
    },

    updateModule(courseId, moduleId, updates) {
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return null;
      const mod = course.modules.find((m) => m.id === moduleId);
      if (!mod) return null;
      Object.assign(mod, updates);
      saveState();
      return mod;
    },

    deleteModule(courseId, moduleId) {
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return;
      course.modules = course.modules.filter((m) => m.id !== moduleId);
      course.duration = `${course.modules.length} Module${course.modules.length === 1 ? "" : "s"} • Self-Paced`;
      saveState();
    },

    moveModule(courseId, moduleId, direction) {
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return;
      const idx = course.modules.findIndex((m) => m.id === moduleId);
      const nextIdx = idx + direction;
      if (idx < 0 || nextIdx < 0 || nextIdx >= course.modules.length) return;
      const temp = course.modules[idx];
      course.modules[idx] = course.modules[nextIdx];
      course.modules[nextIdx] = temp;
      saveState();
    },

    resetDemoData() {
      const currentSession = state.sessionUserId;
      state = createDefaultState();
      if (state.users.some((u) => u.id === currentSession)) {
        state.sessionUserId = currentSession;
      }
      saveState();
    }
  };

  function toRoman(num) {
    const map = [
      [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
    ];
    let n = num;
    let out = "";
    for (const [val, sym] of map) {
      while (n >= val) {
        out += sym;
        n -= val;
      }
    }
    return out || String(num);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function resolveVideoSource(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url) {
      return { kind: "interactive", provider: "GlobalLearn Interactive Stage" };
    }

    // 1. Direct HTML5 Video Files
    if (/\.(mp4|webm|ogg|m4v|mov)(\?.*)?$/i.test(url)) {
      return { kind: "html5", provider: "Direct Video Stream", src: url };
    }

    // 2. YouTube (watch, youtu.be, shorts, live, embed)
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
    );
    if (ytMatch) {
      const videoId = ytMatch[1];
      const isHttp = typeof window !== "undefined" && /^https?:$/i.test(window.location.protocol);
      const apiParams = isHttp
        ? `&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`
        : "";
      return {
        kind: "youtube",
        provider: "YouTube (On-Site Player)",
        videoId,
        isHttp,
        embedUrl:
          `https://www.youtube.com/embed/${videoId}` +
          `?rel=0&modestbranding=1&iv_load_policy=3&playsinline=1${apiParams}`
      };
    }

    // 3. Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    if (vimeoMatch) {
      return {
        kind: "iframe",
        provider: "Vimeo (On-Site Embed)",
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?dnt=1&title=0&byline=0&portrait=0`
      };
    }

    // 4. Loom
    const loomMatch = url.match(/loom\.com\/(?:share|embed)\/([A-Za-z0-9]+)/i);
    if (loomMatch) {
      return {
        kind: "iframe",
        provider: "Loom (On-Site Embed)",
        embedUrl: `https://www.loom.com/embed/${loomMatch[1]}`
      };
    }

    // 5. Dailymotion
    const dmMatch = url.match(/(?:dailymotion\.com\/video\/|dai\.ly\/)([A-Za-z0-9]+)/i);
    if (dmMatch) {
      return {
        kind: "iframe",
        provider: "Dailymotion (On-Site Embed)",
        embedUrl: `https://www.dailymotion.com/embed/video/${dmMatch[1]}`
      };
    }

    // 6. Google Drive
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i);
    if (driveMatch) {
      return {
        kind: "iframe",
        provider: "Google Drive (On-Site Preview)",
        embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`
      };
    }

    // 7. Udemy course/lecture web pages (browser X-Frame-Options note + safe fallback)
    if (/udemy\.com/i.test(url) && !/\.mp4(\?.*)?$/i.test(url)) {
      return {
        kind: "external-restricted",
        provider: "Udemy Page URL",
        originalUrl: url,
        note:
          "Udemy web pages block third-party iframe embedding via X-Frame-Options. For seamless on-site playback inside GlobalLearn without redirecting, paste a YouTube, Vimeo, Loom, Google Drive, or direct .mp4 video URL."
      };
    }

    // 8. Any other embeddable video URL (kept inside non-redirecting sandbox iframe)
    if (/^https?:\/\//i.test(url)) {
      return {
        kind: "iframe",
        provider: "External Video Embed (Sandboxed)",
        embedUrl: url
      };
    }

    return { kind: "interactive", provider: "GlobalLearn Interactive Stage" };
  }

  function detectCategoryFromName(name) {
    const text = String(name || "").toLowerCase();
    if (/(excel|spreadsheet|power\s*bi|tableau|sql|data|analytics|statistics|accounting|finance)/i.test(text)) {
      return "Data & Excel";
    }
    if (/(python|java|javascript|html|css|react|node|web|coding|software|ai|machine\s*learning|cloud|cyber)/i.test(text)) {
      return "Technology";
    }
    if (/(ui|ux|design|figma|photoshop|illustrator|graphic|product\s*design|canva)/i.test(text)) {
      return "Design";
    }
    if (/(business|marketing|seo|management|leadership|strategy|sales|hr|communication|startup|mba)/i.test(text)) {
      return "Business & Management";
    }
    return "Technology";
  }

  global.GlobalLearn = {
    Icons,
    Store,
    escapeHtml,
    uid,
    getCourseImage,
    resolveVideoSource,
    detectCategoryFromName
  };
})(window);
