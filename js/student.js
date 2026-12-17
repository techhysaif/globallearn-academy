/* ==========================================================================
   GlobalLearn — Clean Minimal Student Dashboard
   Left Sidebar: Home, Progress, Courses, Certificates
   Real-Time 75% Video Watch Gate -> Unlocks Quiz -> 85% Quiz Pass -> Generate Certificate
   ========================================================================== */

(function (global) {
  const { Icons, Store, escapeHtml, getCourseImage, resolveVideoSource } = global.GlobalLearn;

  let activeTab = "home"; // home | progress | courses | certificates
  let activeCourseId = null;
  let activeModuleId = null;
  let courseSearch = "";
  let lastQuizResult = null;

  // Custom Video Player runtime handles
  let ytPlayerInstance = null;
  let ytProgressTimer = null;
  let interactiveWatchTimer = null;
  let ytApiRequested = false;

  function destroyActivePlayer() {
    if (ytProgressTimer) {
      clearInterval(ytProgressTimer);
      ytProgressTimer = null;
    }
    if (interactiveWatchTimer) {
      clearInterval(interactiveWatchTimer);
      interactiveWatchTimer = null;
    }
    if (ytPlayerInstance && typeof ytPlayerInstance.destroy === "function") {
      try {
        ytPlayerInstance.destroy();
      } catch (_) {}
    }
    ytPlayerInstance = null;
  }

  function setTab(tab) {
    destroyActivePlayer();
    activeTab = tab;
    if (tab !== "courses") {
      activeCourseId = null;
      activeModuleId = null;
      lastQuizResult = null;
    }
  }

  function openCourse(courseId, moduleId) {
    destroyActivePlayer();
    const course = Store.getState().courses.find((c) => c.id === courseId);
    if (!course) return;
    const user = Store.getCurrentUser();
    if (user) {
      Store.enrollCourse(user.id, courseId);
    }
    activeTab = "courses";
    activeCourseId = courseId;
    const targetMod =
      (moduleId && course.modules.find((m) => m.id === moduleId)) ||
      course.modules[0] ||
      null;
    activeModuleId = targetMod ? targetMod.id : null;
    lastQuizResult = null;
    if (user && activeModuleId) {
      Store.setLastAccessed(user.id, courseId, activeModuleId);
    }
  }

  function selectModule(moduleId) {
    destroyActivePlayer();
    activeModuleId = moduleId;
    lastQuizResult = null;
    const user = Store.getCurrentUser();
    if (user && activeCourseId) {
      Store.setLastAccessed(user.id, activeCourseId, moduleId);
    }
  }

  function setCourseSearch(val) {
    courseSearch = val;
  }

  function setQuizResult(result) {
    lastQuizResult = result;
  }

  function getActiveState() {
    return { activeTab, activeCourseId, activeModuleId, courseSearch, lastQuizResult };
  }

  function formatSec(totalSec) {
    const s = Math.max(0, Math.floor(totalSec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? "0" : ""}${rem}`;
  }

  function renderQuizSectionHtml(user, course, mod) {
    const watchPct = Store.getVideoProgress(user.id, mod.id);
    const unlocked = watchPct >= 75;
    const progress = Store.getUserProgress(user.id);
    const savedAttempt = progress.quizScores[mod.id];
    const quizResult = lastQuizResult && lastQuizResult.moduleId === mod.id ? lastQuizResult : null;
    const modIndex = course.modules.findIndex((m) => m.id === mod.id);
    const nextMod = course.modules[modIndex + 1] || null;

    if (!unlocked) {
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:0.85rem;flex-wrap:wrap;">
          <div>
            <span class="badge badge-yellow">Locked Until 75% Watched</span>
            <h3 style="font-size:1.15rem;margin-top:0.3rem;">${escapeHtml(mod.label)} Quiz</h3>
          </div>
          <span class="badge badge-blue" id="quiz-lock-pct">${watchPct}% / 75% Watched</span>
        </div>
        <div class="quiz-locked-banner">
          <div style="font-weight:700;color:var(--blue-950);">
            Watch at least 75% of the module video above to unlock this quiz.
          </div>
          <p style="font-size:0.88rem;color:var(--slate-700);">
            Your real-time progress updates automatically as you watch. Once you reach 75%, the quiz opens here immediately—and you need <strong>85% or higher</strong> on the quiz to pass this module.
          </p>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.min(100, Math.round((watchPct / 75) * 100))}%;"></div>
          </div>
        </div>
      `;
    }

    const displayScore = quizResult || savedAttempt;
    const scorePct = displayScore
      ? (typeof displayScore.pct === "number"
          ? displayScore.pct
          : displayScore.total
            ? Math.round((displayScore.score / displayScore.total) * 100)
            : 100)
      : null;

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;">
        <div>
          <span class="badge badge-green">Quiz Unlocked (75%+ Watched)</span>
          <h3 style="font-size:1.15rem;margin-top:0.3rem;">${escapeHtml(mod.label)} Quiz (85% Required to Pass)</h3>
        </div>
        ${
          displayScore
            ? `<span class="badge ${scorePct >= 85 ? "badge-green" : "badge-yellow"}">
                Score: ${displayScore.score}/${displayScore.total} (${scorePct}%) ${scorePct >= 85 ? "• Passed" : "• Need 85%"}
              </span>`
            : ""
        }
      </div>

      ${
        mod.quiz.length === 0
          ? `<p style="color:var(--slate-600);font-size:0.92rem;">No quiz questions in this module.</p>`
          : `
        <form id="module-quiz-form" data-course-id="${course.id}" data-module-id="${mod.id}">
          ${mod.quiz
            .map((q, qIdx) => {
              return `
                <div class="quiz-question">
                  <div style="font-weight:600;color:var(--blue-950);font-size:0.95rem;">
                    ${qIdx + 1}. ${escapeHtml(q.question)}
                  </div>
                  <div class="quiz-options">
                    ${q.options
                      .map((opt, optIdx) => {
                        let cls = "";
                        let checked = "";
                        if (quizResult) {
                          const userChoice = quizResult.selectedAnswers[qIdx];
                          if (userChoice === optIdx) checked = "checked";
                          if (optIdx === q.correctIndex) cls = "correct";
                          else if (userChoice === optIdx && optIdx !== q.correctIndex) cls = "wrong";
                        }
                        return `
                          <label class="quiz-option-label ${cls}">
                            <input type="radio" name="q_${qIdx}" value="${optIdx}" ${checked} required />
                            <span>${escapeHtml(opt)}</span>
                          </label>
                        `;
                      })
                      .join("")}
                  </div>
                </div>
              `;
            })
            .join("")}
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary">
              ${displayScore && scorePct < 85 ? "Retake & Submit Quiz" : "Submit Quiz"}
            </button>
            ${
              nextMod
                ? `<button type="button" class="btn btn-yellow" data-action="select-module" data-module-id="${nextMod.id}">
                    Next: ${escapeHtml(nextMod.label)} →
                  </button>`
                : ""
            }
          </div>
        </form>
      `
      }
    `;
  }

  function renderVideoStage(user, course, mod) {
    const resolved = resolveVideoSource(mod.videoUrl);
    const watchPct = Store.getVideoProgress(user.id, mod.id);
    const isFileProtocol = typeof window !== "undefined" && window.location.protocol === "file:";

    let playerHtml = "";

    if (resolved.kind === "youtube") {
      playerHtml = `
        <div class="video-shell" data-player-kind="youtube" data-video-id="${escapeHtml(resolved.videoId)}" data-course-id="${course.id}" data-module-id="${mod.id}">
          <div class="video-shell-header">
            <span><strong>${escapeHtml(mod.label)}:</strong> ${escapeHtml(mod.title)}</span>
            <span class="badge badge-yellow">YouTube On-Site • ${escapeHtml(course.language || "English")}</span>
          </div>
          <div class="video-viewport" id="video-viewport-box">
            <div id="yt-player-host">
              <iframe
                id="yt-fallback-iframe"
                src="${escapeHtml(resolved.embedUrl)}"
                title="${escapeHtml(mod.title)}"
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen
              ></iframe>
            </div>
          </div>
          ${
            isFileProtocol
              ? `
            <div style="background:#fef9c3;color:#071d3a;padding:0.55rem 1rem;font-size:0.8rem;border-top:1px solid #fde047;">
              <strong>Note:</strong> YouTube blocks <code>file://</code> pages (Error 153). Run <code>Start-GlobalLearn.bat</code> in the project folder to open via <code>http://localhost:8080</code> so YouTube plays cleanly, or use the watch timer below.
            </div>
          `
              : ""
          }
          <div class="video-controls-bar" style="justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:0.65rem;flex:1;min-width:220px;">
              <span class="video-time" id="player-watch-label">Watch Progress: ${watchPct}% (75% unlocks quiz)</span>
              <div class="progress-track" style="max-width:220px;background:rgba(255,255,255,0.18);">
                <div class="progress-fill" id="player-watch-fill" style="width:${watchPct}%;"></div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.5rem;">
              <button type="button" class="video-ctrl-btn" id="player-speed-btn" data-action="player-speed">1x</button>
              <button type="button" class="video-ctrl-btn" data-action="player-fullscreen">Fullscreen</button>
            </div>
          </div>
        </div>
      `;
    } else if (resolved.kind === "html5") {
      playerHtml = `
        <div class="video-shell" data-player-kind="html5" data-course-id="${course.id}" data-module-id="${mod.id}">
          <div class="video-shell-header">
            <span><strong>${escapeHtml(mod.label)}:</strong> ${escapeHtml(mod.title)}</span>
            <span class="badge badge-yellow">On-Site Video • ${escapeHtml(course.language || "English")}</span>
          </div>
          <div class="video-viewport" id="video-viewport-box">
            <video id="gl-html5-video" src="${escapeHtml(resolved.src)}" playsinline></video>
            <div class="video-click-shield" data-action="player-toggle"></div>
            <button type="button" class="video-center-play" id="player-center-btn" data-action="player-toggle" aria-label="Play Video">
              ${Icons.play}
            </button>
          </div>
          <div class="video-controls-bar">
            <button type="button" class="video-ctrl-btn" id="player-play-btn" data-action="player-toggle">▶ Play</button>
            <input type="range" class="video-scrubber" id="player-scrubber" min="0" max="100" value="0" />
            <span class="video-time" id="player-time">0:00 / 0:00</span>
            <span class="video-time" id="player-watch-label">Watched: ${watchPct}%</span>
            <button type="button" class="video-ctrl-btn" id="player-speed-btn" data-action="player-speed">1x</button>
            <button type="button" class="video-ctrl-btn" id="player-mute-btn" data-action="player-mute">Mute</button>
            <button type="button" class="video-ctrl-btn" data-action="player-fullscreen">Fullscreen</button>
          </div>
        </div>
      `;
    } else if (resolved.kind === "iframe") {
      playerHtml = `
        <div class="video-shell" data-player-kind="iframe" data-course-id="${course.id}" data-module-id="${mod.id}">
          <div class="video-shell-header">
            <span><strong>${escapeHtml(mod.label)}:</strong> ${escapeHtml(mod.title)}</span>
            <span class="badge badge-yellow">${escapeHtml(resolved.provider)} • On-Site Frame</span>
          </div>
          <div class="video-viewport" id="video-viewport-box">
            <iframe
              src="${escapeHtml(resolved.embedUrl)}"
              title="${escapeHtml(mod.title)}"
              referrerpolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation"
              allow="autoplay; fullscreen; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
          <div class="video-controls-bar" style="justify-content:space-between;">
            <span class="video-time" id="player-watch-label">Watch Progress: ${watchPct}% (75% unlocks quiz)</span>
            <div class="progress-track" style="max-width:200px;background:rgba(255,255,255,0.18);">
              <div class="progress-fill" id="player-watch-fill" style="width:${watchPct}%;"></div>
            </div>
            <button type="button" class="video-ctrl-btn" data-action="player-fullscreen">Fullscreen</button>
          </div>
        </div>
      `;
    } else {
      // Interactive built-in lesson stage (also used when Udemy URL is pasted or no video URL set)
      const noteMsg =
        resolved.kind === "external-restricted"
          ? resolved.note
          : `Instructor: ${course.instructor} • Press "Start Lesson Playback" below to study this module in real time and unlock the quiz at 75%.`;

      playerHtml = `
        <div class="video-shell" data-player-kind="interactive" data-course-id="${course.id}" data-module-id="${mod.id}">
          <div class="video-shell-header">
            <span><strong>${escapeHtml(mod.label)}:</strong> ${escapeHtml(mod.title)}</span>
            <span class="badge badge-yellow">${escapeHtml(course.language || "English")} • ${escapeHtml(mod.duration)}</span>
          </div>
          <div class="video-stage" style="margin-bottom:0;border:0;border-radius:0;">
            <div class="lesson-sim-player">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;">
                <span class="badge badge-yellow">${escapeHtml(mod.label)} • ${escapeHtml(mod.duration)}</span>
                <span style="font-size:0.8rem;opacity:0.85;">${escapeHtml(course.title)}</span>
              </div>

              <div style="max-width:590px;">
                <div style="font-size:0.82rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--yellow-300);font-weight:700;margin-bottom:0.45rem;">
                  Interactive Lesson Stage
                </div>
                <h2 style="color:#fff;font-size:clamp(1.35rem,2.4vw,1.95rem);margin-bottom:0.55rem;">
                  ${escapeHtml(mod.label)}: ${escapeHtml(mod.title)}
                </h2>
                <p style="font-size:0.92rem;color:rgba(255,255,255,0.86);">
                  ${escapeHtml(noteMsg)}
                </p>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-yellow btn-sm" id="interactive-play-btn" data-action="player-toggle">
                  ${Icons.play} ${watchPct >= 75 ? "Resume Lesson Playback" : "Start Lesson Playback"}
                </button>
                <span class="video-time" id="player-watch-label">Watched: ${watchPct}% (75% unlocks quiz)</span>
              </div>
            </div>
          </div>
          <div class="video-controls-bar" style="justify-content:space-between;">
            <span style="font-size:0.8rem;color:rgba(255,255,255,0.85);">Real-Time Module Watch Progress</span>
            <div class="progress-track" style="max-width:240px;background:rgba(255,255,255,0.18);">
              <div class="progress-fill" id="player-watch-fill" style="width:${watchPct}%;"></div>
            </div>
          </div>
        </div>
      `;
    }

    return playerHtml;
  }

  function applyRealTimeWatchUpdate(user, courseId, moduleId, nextPct) {
    const res = Store.updateVideoProgress(user.id, moduleId, nextPct);

    const fill = document.getElementById("player-watch-fill");
    const label = document.getElementById("player-watch-label");
    const lockPct = document.getElementById("quiz-lock-pct");

    if (fill) fill.style.width = res.pct + "%";
    if (label) {
      label.textContent =
        res.pct >= 75
          ? `Watched: ${res.pct}% — Quiz Unlocked!`
          : `Watch Progress: ${res.pct}% (75% unlocks quiz)`;
    }
    if (lockPct) lockPct.textContent = `${res.pct}% / 75% Watched`;

    // Update top course completion / real-time indicator if quiz just unlocked
    if (res.justUnlocked) {
      const course = Store.getState().courses.find((c) => c.id === courseId);
      const mod = course?.modules.find((m) => m.id === moduleId);
      const quizCard = document.getElementById("module-quiz-card");
      if (course && mod && quizCard) {
        quizCard.innerHTML = renderQuizSectionHtml(user, course, mod);
      }
      if (typeof global.GlobalLearnToast === "function") {
        global.GlobalLearnToast("75% video watched! Module quiz is now unlocked.");
      }
    }
  }

  function mountVideoControls() {
    const shell = document.querySelector(".video-shell[data-player-kind]");
    if (!shell) return;
    const user = Store.getCurrentUser();
    if (!user) return;

    const kind = shell.getAttribute("data-player-kind");
    const courseId = shell.getAttribute("data-course-id");
    const moduleId = shell.getAttribute("data-module-id");

    const playBtn = document.getElementById("player-play-btn");
    const centerBtn = document.getElementById("player-center-btn");
    const scrubber = document.getElementById("player-scrubber");
    const timeLabel = document.getElementById("player-time");
    const speedBtn = document.getElementById("player-speed-btn");
    const muteBtn = document.getElementById("player-mute-btn");
    const viewport = document.getElementById("video-viewport-box");

    const speeds = [1, 1.25, 1.5, 2];
    let speedIdx = 0;

    function updateHtml5Ui(isPlaying, cur, dur, isMuted) {
      if (playBtn) playBtn.textContent = isPlaying ? "⏸ Pause" : "▶ Play";
      if (centerBtn) centerBtn.classList.toggle("hidden", isPlaying);
      if (muteBtn) muteBtn.textContent = isMuted ? "Unmute" : "Mute";
      if (scrubber && dur > 0) {
        scrubber.value = String(Math.round((cur / dur) * 100));
      }
      if (timeLabel) {
        timeLabel.textContent = `${formatSec(cur)} / ${formatSec(dur)}`;
      }
      if (dur > 0) {
        const pct = Math.round((cur / dur) * 100);
        applyRealTimeWatchUpdate(user, courseId, moduleId, pct);
      }
    }

    if (kind === "html5") {
      const video = document.getElementById("gl-html5-video");
      if (!video) return;

      video.addEventListener("timeupdate", () => {
        updateHtml5Ui(!video.paused, video.currentTime, video.duration || 0, video.muted);
      });
      video.addEventListener("play", () => updateHtml5Ui(true, video.currentTime, video.duration || 0, video.muted));
      video.addEventListener("pause", () => updateHtml5Ui(false, video.currentTime, video.duration || 0, video.muted));

      if (scrubber) {
        scrubber.addEventListener("input", () => {
          if (video.duration) {
            video.currentTime = (parseFloat(scrubber.value) / 100) * video.duration;
          }
        });
      }

      shell._controller = {
        toggle() {
          if (video.paused) video.play().catch(() => {});
          else video.pause();
        },
        cycleSpeed() {
          speedIdx = (speedIdx + 1) % speeds.length;
          video.playbackRate = speeds[speedIdx];
          if (speedBtn) speedBtn.textContent = speeds[speedIdx] + "x";
        },
        toggleMute() {
          video.muted = !video.muted;
          updateHtml5Ui(!video.paused, video.currentTime, video.duration || 0, video.muted);
        },
        fullscreen() {
          if (viewport && viewport.requestFullscreen) viewport.requestFullscreen();
        }
      };
      return;
    }

    if (kind === "youtube") {
      const videoId = shell.getAttribute("data-video-id");
      const host = document.getElementById("yt-player-host");
      const isHttp = /^https?:$/i.test(window.location.protocol);

      // On http://localhost, use official YT.Player API for exact playback & real-time currentTime/duration
      if (isHttp) {
        function attachYtPlayer() {
          if (!window.YT || !window.YT.Player || !host) return;
          host.innerHTML = `<div id="yt-api-node"></div>`;
          ytPlayerInstance = new window.YT.Player("yt-api-node", {
            videoId,
            playerVars: {
              rel: 0,
              modestbranding: 1,
              iv_load_policy: 3,
              playsinline: 1,
              origin: window.location.origin
            },
            events: {
              onReady: () => {
                ytProgressTimer = setInterval(() => {
                  if (!ytPlayerInstance || typeof ytPlayerInstance.getCurrentTime !== "function") return;
                  const state = ytPlayerInstance.getPlayerState();
                  if (state === window.YT.PlayerState.PLAYING) {
                    const dur = ytPlayerInstance.getDuration();
                    const cur = ytPlayerInstance.getCurrentTime();
                    if (dur > 0) {
                      applyRealTimeWatchUpdate(user, courseId, moduleId, Math.round((cur / dur) * 100));
                    }
                  }
                }, 800);
              }
            }
          });
        }

        if (window.YT && window.YT.Player) {
          attachYtPlayer();
        } else if (!ytApiRequested) {
          ytApiRequested = true;
          const prevReady = window.onYouTubeIframeAPIReady;
          window.onYouTubeIframeAPIReady = () => {
            if (typeof prevReady === "function") prevReady();
            attachYtPlayer();
          };
          const tag = document.createElement("script");
          tag.src = "https://www.youtube.com/iframe_api";
          tag.onerror = () => {};
          document.head.appendChild(tag);
        }
      }

      // Passive active-view timer fallback (when on file:// or while YT API loads)
      let activePct = Store.getVideoProgress(user.id, moduleId);
      ytProgressTimer = ytProgressTimer || setInterval(() => {
        if (ytPlayerInstance && typeof ytPlayerInstance.getPlayerState === "function") return;
        if (activePct < 100) {
          activePct = Math.min(100, activePct + 5);
          applyRealTimeWatchUpdate(user, courseId, moduleId, activePct);
        }
      }, 1500);

      shell._controller = {
        cycleSpeed() {
          speedIdx = (speedIdx + 1) % speeds.length;
          if (ytPlayerInstance && typeof ytPlayerInstance.setPlaybackRate === "function") {
            ytPlayerInstance.setPlaybackRate(speeds[speedIdx]);
          }
          if (speedBtn) speedBtn.textContent = speeds[speedIdx] + "x";
        },
        fullscreen() {
          if (viewport && viewport.requestFullscreen) viewport.requestFullscreen();
        }
      };
      return;
    }

    if (kind === "iframe") {
      let activePct = Store.getVideoProgress(user.id, moduleId);
      interactiveWatchTimer = setInterval(() => {
        if (activePct < 100) {
          activePct = Math.min(100, activePct + 5);
          applyRealTimeWatchUpdate(user, courseId, moduleId, activePct);
        }
      }, 1200);

      shell._controller = {
        fullscreen() {
          if (viewport && viewport.requestFullscreen) viewport.requestFullscreen();
        }
      };
      return;
    }

    if (kind === "interactive") {
      const btn = document.getElementById("interactive-play-btn");
      let playing = false;
      let activePct = Store.getVideoProgress(user.id, moduleId);

      shell._controller = {
        toggle() {
          playing = !playing;
          if (btn) btn.textContent = playing ? "⏸ Pause Lesson Playback" : "▶ Resume Lesson Playback";
          if (playing && !interactiveWatchTimer) {
            interactiveWatchTimer = setInterval(() => {
              if (!playing) return;
              activePct = Math.min(100, activePct + 10);
              applyRealTimeWatchUpdate(user, courseId, moduleId, activePct);
              if (activePct >= 100) {
                playing = false;
                clearInterval(interactiveWatchTimer);
                interactiveWatchTimer = null;
                if (btn) btn.textContent = "✓ Lesson Watched (100%)";
              }
            }, 900);
          } else if (!playing && interactiveWatchTimer) {
            clearInterval(interactiveWatchTimer);
            interactiveWatchTimer = null;
          }
        }
      };
    }
  }

  function handlePlayerAction(action) {
    const shell = document.querySelector(".video-shell[data-player-kind]");
    const ctrl = shell && shell._controller;
    if (!ctrl) return;
    if (action === "player-toggle" && ctrl.toggle) ctrl.toggle();
    if (action === "player-speed" && ctrl.cycleSpeed) ctrl.cycleSpeed();
    if (action === "player-mute" && ctrl.toggleMute) ctrl.toggleMute();
    if (action === "player-fullscreen" && ctrl.fullscreen) ctrl.fullscreen();
  }

  function renderHome(user, progress, courses) {
    const enrolledCourses = courses.filter((c) => progress.enrolledCourseIds.includes(c.id));
    const totalCompletedModules = Object.values(progress.completedModules).reduce(
      (sum, arr) => sum + arr.length,
      0
    );
    const quizEntries = Object.values(progress.quizScores || {});
    const passedQuizzes = quizEntries.filter((q) => q.passed).length;
    const certCount = Object.keys(progress.certificates || {}).length;

    let resumeCourse =
      (progress.lastAccessed &&
        courses.find((c) => c.id === progress.lastAccessed.courseId)) ||
      enrolledCourses[0] ||
      courses[0];
    let resumeModule =
      resumeCourse &&
      ((progress.lastAccessed &&
        resumeCourse.modules.find((m) => m.id === progress.lastAccessed.moduleId)) ||
        resumeCourse.modules[0]);

    return `
      <div class="welcome-banner">
        <div>
          <span class="showcase-eyebrow">Global Free Self-Learning</span>
          <h2>Welcome back, ${escapeHtml(user.name)}</h2>
          <p>Watch 75%+ of each module video and score 85%+ on quizzes to generate your verified certificate.</p>
        </div>
        ${
          resumeCourse
            ? `
          <button
            class="btn btn-yellow"
            data-action="open-course"
            data-course-id="${resumeCourse.id}"
            data-module-id="${resumeModule ? resumeModule.id : ""}"
          >
            ${Icons.play} Continue: ${escapeHtml(resumeCourse.title)}
          </button>
        `
            : ""
        }
      </div>

      <div class="stats-row">
        <div class="stat-box">
          <div class="stat-label">Enrolled Courses</div>
          <div class="stat-value">${enrolledCourses.length}</div>
          <div class="stat-hint">${courses.length} total free courses</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Modules Completed</div>
          <div class="stat-value">${totalCompletedModules}</div>
          <div class="stat-hint">75% video + 85% quiz</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Quizzes Passed (85%+)</div>
          <div class="stat-value">${passedQuizzes}</div>
          <div class="stat-hint">${quizEntries.length} total attempts</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Certificates</div>
          <div class="stat-value">${certCount}</div>
          <div class="stat-hint">Verified &amp; printable</div>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;gap:1rem;flex-wrap:wrap;">
        <h3 style="font-size:1.18rem;">Your Active Learning</h3>
        <button class="btn btn-outline btn-sm" data-action="student-tab" data-tab="courses">
          Browse All Free Courses
        </button>
      </div>

      <div class="courses-grid">
        ${(enrolledCourses.length ? enrolledCourses : courses.slice(0, 2))
          .map((course) => {
            const comp = Store.getCourseCompletion(user.id, course);
            return `
              <div class="course-card">
                <div class="course-media-wrap" style="height:132px;">
                  <img
                    class="course-media-img"
                    src="${escapeHtml(getCourseImage(course))}"
                    alt="${escapeHtml(course.title)}"
                    onerror="this.src='assets/course-excel.svg'"
                  />
                  <div class="course-media-overlay">
                    <div class="course-thumb-top">
                      <span class="course-lang-pill">${escapeHtml(course.language || "English")}</span>
                      <span class="course-free-tag">${comp.pct}% DONE</span>
                    </div>
                    <strong style="font-family:var(--font-display);font-size:1.05rem;">${escapeHtml(course.title)}</strong>
                  </div>
                </div>
                <div class="course-body">
                  <p style="font-size:0.86rem;color:var(--slate-600);">${comp.done} of ${comp.total} modules completed</p>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${comp.pct}%;"></div>
                  </div>
                </div>
                <div class="course-footer">
                  <button
                    class="btn btn-primary btn-sm"
                    style="width:100%;"
                    data-action="open-course"
                    data-course-id="${course.id}"
                  >
                    Open Modules
                  </button>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderProgress(user, progress, courses) {
    const enrolled = courses.filter((c) => progress.enrolledCourseIds.includes(c.id));
    if (!enrolled.length) {
      return `
        <div class="panel-card" style="text-align:center;padding:3rem 1.5rem;">
          <h3 style="margin-bottom:0.5rem;">No Enrolled Courses Yet</h3>
          <p style="color:var(--slate-600);margin-bottom:1.2rem;">Enroll in any free course to start tracking real-time video and quiz progress.</p>
          <button class="btn btn-primary" data-action="student-tab" data-tab="courses">Explore Courses</button>
        </div>
      `;
    }

    return `
      <div style="display:grid;gap:1.25rem;">
        ${enrolled
          .map((course) => {
            const comp = Store.getCourseCompletion(user.id, course);
            const eligible = Store.isCourseEligibleForCertificate(user.id, course);
            const hasCert = Boolean(progress.certificates[course.id]);
            return `
              <div class="panel-card">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:0.9rem;">
                  <div>
                    <div style="display:flex;gap:0.4rem;margin-bottom:0.35rem;">
                      <span class="badge badge-blue">${escapeHtml(course.category)}</span>
                      <span class="badge badge-yellow">${escapeHtml(course.language || "English")}</span>
                    </div>
                    <h3 style="font-size:1.15rem;">${escapeHtml(course.title)}</h3>
                  </div>
                  <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
                    <strong style="color:var(--blue-900);">${comp.done}/${comp.total} Modules (${comp.pct}%)</strong>
                    ${
                      eligible
                        ? `<button class="btn btn-yellow btn-sm" data-action="${hasCert ? "view-certificate" : "generate-certificate"}" data-course-id="${course.id}">
                            ${Icons.certificate} ${hasCert ? "View Certificate" : "Generate Certificate"}
                          </button>`
                        : `<button class="btn btn-primary btn-sm" data-action="open-course" data-course-id="${course.id}">Resume</button>`
                    }
                  </div>
                </div>

                <div class="progress-track" style="margin-bottom:1rem;">
                  <div class="progress-fill" style="width:${comp.pct}%;"></div>
                </div>

                <div style="display:grid;gap:0.55rem;">
                  ${course.modules
                    .map((mod) => {
                      const isDone = comp.completedIds.includes(mod.id);
                      const watchPct = Store.getVideoProgress(user.id, mod.id);
                      const qScore = progress.quizScores[mod.id];
                      const qPct = qScore ? (typeof qScore.pct === "number" ? qScore.pct : Math.round((qScore.score / qScore.total) * 100)) : null;
                      return `
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;padding:0.65rem 0.9rem;background:var(--slate-50);border:1px solid var(--slate-200);border-radius:var(--radius-sm);flex-wrap:wrap;">
                          <div style="display:flex;align-items:center;gap:0.65rem;">
                            <span class="module-status-dot ${isDone ? "done" : ""}">
                              ${isDone ? Icons.check : "•"}
                            </span>
                            <div>
                              <strong style="font-size:0.9rem;color:var(--blue-900);">${escapeHtml(mod.label)}: ${escapeHtml(mod.title)}</strong>
                              <div style="font-size:0.78rem;color:var(--slate-500);">Video Watched: ${watchPct}% (min 75%)</div>
                            </div>
                          </div>
                          <div style="display:flex;align-items:center;gap:0.6rem;">
                            ${
                              qScore
                                ? `<span class="badge ${qPct >= 85 ? "badge-green" : "badge-yellow"}">Quiz: ${qPct}% (${qScore.score}/${qScore.total})</span>`
                                : `<span class="badge badge-blue">${watchPct >= 75 ? "Quiz Ready" : "Watch 75% First"}</span>`
                            }
                            <button
                              class="btn btn-outline btn-sm"
                              data-action="open-course"
                              data-course-id="${course.id}"
                              data-module-id="${mod.id}"
                            >
                              ${isDone ? "Review" : "Open"}
                            </button>
                          </div>
                        </div>
                      `;
                    })
                    .join("")}
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderCoursePlayer(user, progress, course) {
    if (!course.modules.length) {
      return `
        <div class="panel-card">
          <button class="btn btn-outline btn-sm" data-action="back-to-courses" style="margin-bottom:1rem;">← Back to Courses</button>
          <h3>${escapeHtml(course.title)}</h3>
          <p style="color:var(--slate-600);margin-top:0.5rem;">No modules have been added to this course yet. An admin can add modules anytime from the Admin Panel.</p>
        </div>
      `;
    }

    const mod = course.modules.find((m) => m.id === activeModuleId) || course.modules[0];
    activeModuleId = mod.id;
    const comp = Store.getCourseCompletion(user.id, course);
    const eligibleForCert = Store.isCourseEligibleForCertificate(user.id, course);
    const hasCert = Boolean(progress.certificates[course.id]);

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.15rem;">
        <div style="display:flex;align-items:center;gap:0.8rem;">
          <button class="btn btn-outline btn-sm" data-action="back-to-courses">← All Courses</button>
          <div>
            <h2 style="font-size:1.3rem;">${escapeHtml(course.title)}</h2>
            <span style="font-size:0.82rem;color:var(--slate-500);">
              ${escapeHtml(course.language || "English")} • ${comp.done} of ${comp.total} modules completed (${comp.pct}%)
            </span>
          </div>
        </div>
      </div>

      ${
        eligibleForCert
          ? `
        <div class="cert-unlock-cta">
          <div>
            <span class="showcase-eyebrow">All Requirements Met (75%+ Video &amp; 85%+ Quizzes)</span>
            <h3 style="color:#fff;font-size:1.2rem;margin-bottom:0.2rem;">Congratulations! You completed ${escapeHtml(course.title)}</h3>
            <p style="color:rgba(255,255,255,0.88);font-size:0.88rem;">Generate your official GlobalLearn completion certificate right now.</p>
          </div>
          <button
            class="btn btn-yellow"
            data-action="${hasCert ? "view-certificate" : "generate-certificate"}"
            data-course-id="${course.id}"
          >
            ${Icons.certificate} ${hasCert ? "View Course Certificate" : "Generate Course Complete Certificate"}
          </button>
        </div>
      `
          : ""
      }

      <div class="player-layout">
        <aside class="module-list-card">
          <div class="module-list-header">
            <div style="font-weight:700;color:var(--blue-900);font-size:0.95rem;">Course Modules</div>
            <div class="progress-track" style="margin-top:0.55rem;">
              <div class="progress-fill" style="width:${comp.pct}%;"></div>
            </div>
          </div>
          <div>
            ${course.modules
              .map((m, idx) => {
                const done = comp.completedIds.includes(m.id);
                const wPct = Store.getVideoProgress(user.id, m.id);
                const isActive = m.id === mod.id;
                return `
                  <button
                    class="module-item-btn ${isActive ? "active" : ""}"
                    data-action="select-module"
                    data-module-id="${m.id}"
                  >
                    <span class="module-status-dot ${done ? "done" : ""}">
                      ${done ? Icons.check : idx + 1}
                    </span>
                    <div>
                      <div style="font-size:0.74rem;font-weight:700;color:var(--blue-700);text-transform:uppercase;">
                        ${escapeHtml(m.label)}
                      </div>
                      <div style="font-size:0.9rem;font-weight:600;color:var(--slate-900);">
                        ${escapeHtml(m.title)}
                      </div>
                      <div style="font-size:0.76rem;color:var(--slate-500);">
                        Video: ${wPct}% • ${m.quiz.length} Quiz Qs
                      </div>
                    </div>
                  </button>
                `;
              })
              .join("")}
          </div>
        </aside>

        <div>
          ${renderVideoStage(user, course, mod)}

          <div id="lesson-context-box" class="context-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:0.85rem;">
              <div>
                <span class="badge badge-blue" style="margin-bottom:0.35rem;">${escapeHtml(mod.label)} Context</span>
                <h3 style="font-size:1.2rem;">${escapeHtml(mod.title)}</h3>
              </div>
              <span class="badge ${comp.completedIds.includes(mod.id) ? "badge-green" : "badge-blue"}">
                ${comp.completedIds.includes(mod.id) ? "✓ Module Passed" : "Watch 75% + Pass Quiz 85%"}
              </span>
            </div>
            <div class="context-body">${escapeHtml(mod.context || "No reading context added for this module yet.")}</div>
          </div>

          <div class="quiz-card" id="module-quiz-card">
            ${renderQuizSectionHtml(user, course, mod)}
          </div>
        </div>
      </div>
    `;
  }

  function renderCoursesCatalog(user, progress, courses) {
    if (activeCourseId) {
      const course = courses.find((c) => c.id === activeCourseId);
      if (course) {
        return renderCoursePlayer(user, progress, course);
      }
      activeCourseId = null;
    }

    const q = courseSearch.trim().toLowerCase();
    const visibleCourses = q
      ? courses.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            (c.topic || "").toLowerCase().includes(q) ||
            (c.language || "").toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q)
        )
      : courses;

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.35rem;">
        <div>
          <h2 style="font-size:1.35rem;">Free Courses Catalog</h2>
          <p style="font-size:0.88rem;color:var(--slate-600);">Search by course, category, or language. Watch 75% video &amp; score 85%+ on quizzes to earn certificates.</p>
        </div>
        <input
          type="search"
          id="student-course-search"
          class="form-input"
          style="max-width:300px;"
          placeholder="Search course, topic, or language..."
          value="${escapeHtml(courseSearch)}"
        />
      </div>

      <div class="courses-grid">
        ${visibleCourses
          .map((course) => {
            const comp = Store.getCourseCompletion(user.id, course);
            const isEnrolled = progress.enrolledCourseIds.includes(course.id);
            return `
              <article class="course-card">
                <div class="course-media-wrap">
                  <img
                    class="course-media-img"
                    src="${escapeHtml(getCourseImage(course))}"
                    alt="${escapeHtml(course.title)}"
                    onerror="this.src='assets/course-excel.svg'"
                  />
                  <div class="course-media-overlay">
                    <div class="course-thumb-top">
                      <span class="course-lang-pill">${escapeHtml(course.language || "English")}</span>
                      <span class="course-free-tag">${isEnrolled ? comp.pct + "% DONE" : "FREE"}</span>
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
                    class="btn btn-primary btn-sm"
                    style="flex:1;"
                    data-action="open-course"
                    data-course-id="${course.id}"
                  >
                    ${isEnrolled ? "Continue Learning" : "Enroll & Start Free"}
                  </button>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderCertificates(user, progress, courses) {
    const earnedIds = Object.keys(progress.certificates || {});
    const earnedCourses = courses.filter((c) => earnedIds.includes(c.id));
    const readyToGenerate = courses.filter(
      (c) => !earnedIds.includes(c.id) && Store.isCourseEligibleForCertificate(user.id, c)
    );
    const inProgress = courses.filter(
      (c) => !earnedIds.includes(c.id) && !Store.isCourseEligibleForCertificate(user.id, c)
    );

    return `
      <div style="margin-bottom:1.5rem;">
        <h2 style="font-size:1.35rem;margin-bottom:0.25rem;">Your Verified Certificates</h2>
        <p style="font-size:0.88rem;color:var(--slate-600);">
          Watch 75%+ of every module's video and score 85%+ on all module quizzes to unlock certificate generation.
        </p>
      </div>

      ${
        readyToGenerate.length
          ? `
        <div style="display:grid;gap:0.85rem;margin-bottom:1.5rem;">
          ${readyToGenerate
            .map(
              (c) => `
            <div class="cert-unlock-cta" style="margin-bottom:0;">
              <div>
                <span class="showcase-eyebrow">Ready to Generate</span>
                <h3 style="color:#fff;font-size:1.15rem;">${escapeHtml(c.title)}</h3>
                <p style="color:rgba(255,255,255,0.85);font-size:0.86rem;">You passed all video &amp; quiz requirements!</p>
              </div>
              <button class="btn btn-yellow" data-action="generate-certificate" data-course-id="${c.id}">
                ${Icons.certificate} Generate Course Complete Certificate
              </button>
            </div>
          `
            )
            .join("")}
        </div>
      `
          : ""
      }

      ${
        earnedCourses.length
          ? `
        <div class="courses-grid" style="margin-bottom:2rem;">
          ${earnedCourses
            .map((course) => {
              const cert = progress.certificates[course.id];
              return `
                <div class="panel-card" style="border-top:4px solid var(--yellow-400);">
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
                    <span class="badge badge-green">Earned</span>
                    <span style="font-size:0.76rem;color:var(--slate-500);">${escapeHtml(cert.certId)}</span>
                  </div>
                  <h3 style="font-size:1.12rem;margin-bottom:0.35rem;">${escapeHtml(course.title)}</h3>
                  <p style="font-size:0.85rem;color:var(--slate-600);margin-bottom:1rem;">
                    Issued to <strong>${escapeHtml(user.name)}</strong> on ${escapeHtml(cert.issuedAt)}
                  </p>
                  <button
                    class="btn btn-yellow btn-sm"
                    style="width:100%;"
                    data-action="view-certificate"
                    data-course-id="${course.id}"
                  >
                    ${Icons.certificate} View &amp; Print Certificate
                  </button>
                </div>
              `;
            })
            .join("")}
        </div>
      `
          : `
        <div class="panel-card" style="margin-bottom:1.75rem;background:var(--blue-50);border-color:#bfdbfe;">
          <strong style="color:var(--blue-900);">No certificates generated yet.</strong>
          <p style="font-size:0.88rem;color:var(--slate-600);margin-top:0.25rem;">
            Complete 75% video watch and 85%+ quiz score across all modules in a course to generate your certificate.
          </p>
        </div>
      `
      }

      <h3 style="font-size:1.05rem;margin-bottom:0.85rem;">Courses In Progress</h3>
      <div style="display:grid;gap:0.75rem;">
        ${inProgress
          .map((course) => {
            const comp = Store.getCourseCompletion(user.id, course);
            return `
              <div class="panel-card" style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;padding:1rem 1.25rem;">
                <div style="min-width:220px;flex:1;">
                  <strong style="color:var(--blue-900);">${escapeHtml(course.title)}</strong>
                  <div style="font-size:0.82rem;color:var(--slate-500);margin-bottom:0.4rem;">
                    ${comp.done} of ${comp.total} modules complete (75% video + 85% quiz each)
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${comp.pct}%;"></div>
                  </div>
                </div>
                <button class="btn btn-outline btn-sm" data-action="open-course" data-course-id="${course.id}">
                  Continue Course
                </button>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderStudentDashboard(user) {
    const courses = Store.getState().courses;
    const progress = Store.getUserProgress(user.id);

    const navItems = [
      { id: "home", label: "Home", icon: Icons.home },
      { id: "progress", label: "Progress", icon: Icons.progress },
      { id: "courses", label: "Courses", icon: Icons.courses },
      { id: "certificates", label: "Certificates", icon: Icons.certificate }
    ];

    let contentHtml = "";
    if (activeTab === "home") contentHtml = renderHome(user, progress, courses);
    else if (activeTab === "progress") contentHtml = renderProgress(user, progress, courses);
    else if (activeTab === "courses") contentHtml = renderCoursesCatalog(user, progress, courses);
    else if (activeTab === "certificates") contentHtml = renderCertificates(user, progress, courses);

    const currentTitle = navItems.find((n) => n.id === activeTab)?.label || "Home";

    return `
      <div class="dashboard-shell">
        <aside id="dashboard-sidebar" class="sidebar">
          <div class="sidebar-brand">
            <span class="brand-mark">${Icons.logo}</span>
            <div>
              <div class="sidebar-brand-title">GlobalLearn</div>
              <span class="sidebar-role">Learner Portal</span>
            </div>
          </div>

          <nav class="sidebar-nav" aria-label="Student Dashboard">
            ${navItems
              .map(
                (item) => `
              <button
                class="sidebar-link ${activeTab === item.id ? "active" : ""}"
                data-action="student-tab"
                data-tab="${item.id}"
              >
                ${item.icon}
                <span>${item.label}</span>
              </button>
            `
              )
              .join("")}
          </nav>

          <div class="sidebar-footer">
            <div class="sidebar-user">
              <div class="avatar-circle">${escapeHtml(user.name.charAt(0).toUpperCase())}</div>
              <div style="min-width:0;">
                <div style="font-size:0.88rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${escapeHtml(user.name)}
                </div>
                <div style="font-size:0.74rem;color:rgba(255,255,255,0.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${escapeHtml(user.email)}
                </div>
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
                <h1 style="font-size:1.15rem;">${currentTitle}</h1>
                <span style="font-size:0.78rem;color:var(--slate-500);">Global Free Self-Learning Dashboard</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.6rem;">
              <span class="badge badge-yellow">Free Learner Access</span>
            </div>
          </header>

          <main class="dashboard-content">
            ${contentHtml}
          </main>
        </div>
      </div>
    `;
  }

  global.GlobalLearnStudent = {
    renderStudentDashboard,
    mountVideoControls,
    handlePlayerAction,
    setTab,
    openCourse,
    selectModule,
    setCourseSearch,
    setQuizResult,
    getActiveState
  };
})(window);
