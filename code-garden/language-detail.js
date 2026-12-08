const progressKey = "code-garden-completed";
const subscriptionKey = "code-garden-subscription";
const language = document.body.dataset.languagePage;
const validLanguages = ["html", "css", "python"];
const completeButton = document.querySelector("#detail-complete");
const detailFeedback = document.querySelector(".detail-feedback");
const subscriptionGate = document.querySelector("#subscription-gate");
let activePlan = null;

try {
    activePlan = localStorage.getItem(subscriptionKey);
} catch (error) {
    console.warn("Could not read the demo subscription.", error);
}

if (activePlan !== "Maker" && activePlan !== "Studio") {
    document.querySelectorAll(".language-detail-main > :not(.detail-breadcrumb):not(#subscription-gate)")
        .forEach((section) => {
            section.hidden = true;
        });
    subscriptionGate.hidden = false;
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
