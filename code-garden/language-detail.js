const progressKey = "code-garden-completed";
const courseProgressKey = "code-garden-course-reading-progress";
const language = document.body.dataset.languagePage;
const validLanguages = ["html", "css", "python"];
const completeButton = document.querySelector("#detail-complete");
const detailFeedback = document.querySelector(".detail-feedback");
const courseProgress = document.querySelector("#course-progress");
const courseProgressFill = document.querySelector("#course-progress-fill");
const courseProgressValue = document.querySelector("#course-progress-value");
const courseProgressNote = document.querySelector("#course-progress-note");
let savedCourseProgress = {};
let highestCourseProgress = 0;
let canSaveCourseProgress = true;

try {
    const saved = JSON.parse(localStorage.getItem(courseProgressKey) || "{}");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
        savedCourseProgress = saved;
        const savedValue = Number(saved[language]);
        if (Number.isFinite(savedValue)) {
            highestCourseProgress = Math.min(100, Math.max(0, Math.round(savedValue)));
        }
    } else {
        console.warn("Saved course progress has an invalid format.");
    }
} catch (error) {
    canSaveCourseProgress = false;
    console.warn("Could not read saved course progress.", error);
}

function readProgress() {
    try {
        const saved = JSON.parse(localStorage.getItem(progressKey) || "[]");
        return Array.isArray(saved) ? saved.filter((item) => validLanguages.includes(item)) : [];
    } catch (error) {
        console.warn("Could not read saved lesson progress.", error);
        return [];
    }
}

function renderProgress() {
    const completed = readProgress();
    const progressCount = document.querySelector("#progress-count");
    if (progressCount) progressCount.textContent = `${completed.length} of 3`;

    const isComplete = completed.includes(language);
    completeButton.classList.toggle("is-complete", isComplete);
    completeButton.setAttribute("aria-pressed", String(isComplete));
    completeButton.firstChild.textContent = isComplete
        ? `Completed ${language.toUpperCase()} guide — click to undo `
        : `Mark ${language.toUpperCase()} guide complete `;
}

function renderCourseProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress = maxScroll > 0
        ? Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)))
        : 0;
    const isComplete = readProgress().includes(language);
    const currentProgress = Math.max(highestCourseProgress, isComplete ? 100 : scrollProgress);

    if (currentProgress > highestCourseProgress) {
        highestCourseProgress = currentProgress;
        if (canSaveCourseProgress) {
            savedCourseProgress[language] = highestCourseProgress;
            try {
                localStorage.setItem(courseProgressKey, JSON.stringify(savedCourseProgress));
            } catch (error) {
                canSaveCourseProgress = false;
                console.warn("Could not save course progress.", error);
                courseProgressNote.textContent = "Reading progress couldn't be saved in this browser.";
            }
        }
    }

    courseProgressFill.style.width = `${currentProgress}%`;
    courseProgress.setAttribute("aria-valuenow", String(currentProgress));
    courseProgressValue.textContent = `${currentProgress}%`;
    if (!canSaveCourseProgress) {
        courseProgressNote.textContent = "Reading progress couldn't be saved in this browser.";
    } else if (currentProgress === 100) {
        courseProgressNote.textContent = "You've reached the end of this guide. Great work!";
    }
}

completeButton.addEventListener("click", () => {
    const completed = readProgress();
    const isComplete = completed.includes(language);
    const updated = isComplete
        ? completed.filter((item) => item !== language)
        : [...completed, language];

    try {
        localStorage.setItem(progressKey, JSON.stringify(updated));
        detailFeedback.textContent = isComplete
            ? "Guide marked incomplete."
            : "Nice work — your guide completion is saved.";
        renderProgress();
        renderCourseProgress();
    } catch (error) {
        console.warn("Could not save lesson progress.", error);
        detailFeedback.textContent = "Progress could not be saved in this browser.";
    }
});

document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
        const code = button.closest(".detail-code-card").querySelector("[data-snippet]").textContent;
        const feedback = button.closest(".detail-code-card").querySelector(".copy-feedback");
        try {
            await navigator.clipboard.writeText(code);
            feedback.textContent = "Code copied.";
        } catch (error) {
            console.warn("Could not copy the code example.", error);
            feedback.textContent = "Copy isn't available here. Select the code to copy it.";
        }
    });
});

renderProgress();
renderCourseProgress();

let progressUpdateScheduled = false;
function scheduleCourseProgressUpdate() {
    if (progressUpdateScheduled) return;
    progressUpdateScheduled = true;
    window.requestAnimationFrame(() => {
        progressUpdateScheduled = false;
        renderCourseProgress();
    });
}

window.addEventListener("scroll", scheduleCourseProgressUpdate, { passive: true });
window.addEventListener("resize", scheduleCourseProgressUpdate);
