const languages = new Set(["html", "css", "python"]);

const demoExamples = {
  html: {
    code: "<h1>Hello, world!</h1>\n<p>I'm learning to code.</p>",
    caption: "A tiny line of HTML can make a whole page.",
    kicker: "A LITTLE HELLO",
    title: "Hello, world!",
    description: "I'm learning to code.\nIt's nice to meet you.",
    previewClass: "",
  },
  css: {
    code: "h1 {\n  color: seagreen;\n  margin-bottom: 1rem;\n}",
    caption: "A few style rules can make a page feel like yours.",
    kicker: "A TOUCH OF STYLE",
    title: "A little more you.",
    description: "Try a new color.\nMake room to breathe.",
    previewClass: "preview-css",
  },
  python: {
    code: 'name = "maker"\nprint(f"Hello, {name}!")',
    caption: "Give your computer an instruction and see what happens.",
    kicker: "YOUR FIRST OUTPUT",
    title: "Hello, maker!",
    description: "That's Python saying hi.\nYou made that happen.",
    previewClass: "preview-python",
  },
};

const storageKey = "code-garden-completed";
const completeButton = document.querySelector("#complete-button");
const completeLabel = document.querySelector("#complete-label");
const lessonFeedback = document.querySelector("#lesson-feedback");
let activePath = "html";

function getCompletedLessons() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(stored) ? stored.filter((path) => languages.has(path)) : [];
  } catch (error) {
    console.warn("Could not read saved lesson progress.", error);
    return [];
  }
}

function renderProgress() {
  const completed = getCompletedLessons();
  const count = completed.length;
  document.querySelector("#progress-count").textContent = `${count} of 3`;
  document.querySelector("#mini-progress-fill").style.width = `${(count / 3) * 100}%`;

  document.querySelectorAll("[data-status]").forEach((status) => {
    const isComplete = completed.includes(status.dataset.status);
    status.textContent = isComplete ? "Lesson complete ✓" : "Ready when you are";
    status.classList.toggle("is-complete", isComplete);
  });

  const isActiveComplete = completed.includes(activePath);
  completeLabel.textContent = isActiveComplete ? "Completed — click to undo" : "Mark lesson complete";
  completeButton.classList.toggle("is-complete", isActiveComplete);
  completeButton.setAttribute("aria-pressed", String(isActiveComplete));
}

completeButton.addEventListener("click", () => {
  const completed = getCompletedLessons();
  const alreadyComplete = completed.includes(activePath);
  const updated = alreadyComplete
    ? completed.filter((path) => path !== activePath)
    : [...completed, activePath];

  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
    lessonFeedback.textContent = alreadyComplete
      ? "Lesson moved back to your list."
      : "Lovely work — your progress is saved.";
  } catch (error) {
    console.warn("Could not save lesson progress.", error);
    lessonFeedback.textContent = "Progress could not be saved in this browser.";
  }
  renderProgress();
});

function selectDemoTab(tab, shouldFocus = false) {
  const example = demoExamples[tab.dataset.demo];
  if (!example) return;

  document.querySelectorAll("[data-demo]").forEach((item) => {
    const isSelected = item === tab;
    item.classList.toggle("is-active", isSelected);
    item.setAttribute("aria-selected", String(isSelected));
    item.tabIndex = isSelected ? 0 : -1;
  });

  document.querySelector("#demo-code-panel").setAttribute("aria-labelledby", tab.id);
  document.querySelector("#demo-code").textContent = example.code;
  document.querySelector("#demo-line-numbers").textContent = example.code
    .split("\n")
    .map((_, index) => index + 1)
    .join("\n");
  document.querySelector("#demo-caption").textContent = example.caption;
  document.querySelector("#preview-kicker").textContent = example.kicker;
  document.querySelector("#preview-title").textContent = example.title;
  document.querySelector("#preview-description").textContent = example.description;
  document.querySelector("#browser-preview").className = `browser-preview ${example.previewClass}`.trim();
  document.querySelectorAll(".step-dots i").forEach((dot, index) => {
    dot.classList.toggle("selected", index === [...document.querySelectorAll("[data-demo]")].indexOf(tab));
  });
  document.querySelector("#copy-feedback").textContent = "";
  if (shouldFocus) tab.focus();
}

document.querySelectorAll("[data-demo]").forEach((tab) => {
  tab.addEventListener("click", () => selectDemoTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const tabs = [...document.querySelectorAll("[data-demo]")];
    const currentIndex = tabs.indexOf(tab);
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? tabs.length - 1
        : (currentIndex + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    selectDemoTab(tabs[nextIndex], true);
  });
});

document.querySelector("#copy-code").addEventListener("click", async () => {
  const code = document.querySelector("#demo-code").textContent;
  const feedback = document.querySelector("#copy-feedback");
  try {
    await navigator.clipboard.writeText(code);
    feedback.textContent = "Example copied.";
  } catch (error) {
    console.warn("Could not copy the code example.", error);
    feedback.textContent = "Copy isn't available here. Select the code to copy it.";
  }
});

document.querySelectorAll("[data-demo]").forEach((tab, index) => {
  if (index === 0) return;
  tab.tabIndex = -1;
});

renderProgress();

const billingOptions = document.querySelectorAll("[data-billing]");
const checkoutPanel = document.querySelector("#checkout-panel");
const checkoutForm = document.querySelector("#checkout-form");
const checkoutTitle = document.querySelector("#checkout-title");
const checkoutFeedback = document.querySelector("#checkout-feedback");
const checkoutPlan = document.querySelector("#checkout-plan");
const checkoutFrequency = document.querySelector("#checkout-frequency");
const checkoutAmount = document.querySelector("#checkout-amount");
const checkoutSubmit = document.querySelector(".checkout-submit");
const pricingFeedback = document.querySelector("#pricing-feedback");
const subscriptionKey = "code-garden-subscription";
let selectedPlan = null;

try {
  const activePlan = localStorage.getItem(subscriptionKey);
  if (["Maker", "Studio"].includes(activePlan)) {
    pricingFeedback.textContent = `${activePlan} demo subscription active in this browser.`;
  }
} catch (error) {
  console.warn("Could not read the demo subscription.", error);
}

function updateCheckoutSummary() {
  if (!selectedPlan) return;

  const billing = document.querySelector("[data-billing].is-active").dataset.billing;
  const price = selectedPlan.querySelector(".price-value");
  const monthlyAmount = Number(price.dataset[billing].replace("$", ""));
  const amountDue = billing === "yearly" ? monthlyAmount * 12 : monthlyAmount;
  const formattedAmount = `$${amountDue}`;
  const planName = selectedPlan.querySelector(".plan-name").textContent;

  checkoutPlan.textContent = planName;
  checkoutFrequency.textContent = billing === "yearly" ? "Billed yearly" : "Billed monthly";
  checkoutAmount.textContent = formattedAmount;
  checkoutSubmit.textContent = `Activate ${planName} demo subscription · ${formattedAmount}`;
}

billingOptions.forEach((option) => {
  option.addEventListener("click", () => {
    const billing = option.dataset.billing;
    billingOptions.forEach((item) => {
      const isSelected = item === option;
      item.classList.toggle("is-active", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
    });

    document.querySelectorAll(".price-value").forEach((price) => {
      price.textContent = price.dataset[billing];
    });
    document.querySelectorAll("[data-period]").forEach((period) => {
      period.textContent = billing === "yearly" ? "/ month, billed yearly" : "/ month";
    });
    updateCheckoutSummary();
  });
});

document.querySelectorAll("[data-plan]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedPlan = button.closest(".pricing-card");
    checkoutForm.reset();
    checkoutFeedback.textContent = "";
    updateCheckoutSummary();
    checkoutPanel.hidden = false;
    pricingFeedback.textContent = `${button.dataset.plan} selected. Complete the demo checkout below.`;
    checkoutPanel.scrollIntoView({ behavior: "smooth", block: "center" });
    checkoutTitle.focus({ preventScroll: true });
  });
});

document.querySelector("[data-checkout-close]").addEventListener("click", () => {
  const planButton = selectedPlan.querySelector("[data-plan]");
  checkoutPanel.hidden = true;
  checkoutForm.reset();
  checkoutFeedback.textContent = "";
  pricingFeedback.textContent = "Checkout preview closed.";
  selectedPlan = null;
  planButton.focus();
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const planName = checkoutPlan.textContent;
  checkoutForm.reset();
  try {
    localStorage.setItem(subscriptionKey, planName);
    checkoutFeedback.textContent = `${planName} demo subscription active. Full guides are now unlocked in this browser; no payment was processed.`;
    pricingFeedback.textContent = `${planName} demo subscription active in this browser.`;
  } catch (error) {
    console.warn("Could not activate the demo subscription.", error);
    checkoutFeedback.textContent = "The demo subscription could not be saved in this browser. No payment was processed.";
  }
});

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".path-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--card-rx", `${(0.5 - y) * 9}deg`);
      card.style.setProperty("--card-ry", `${(x - 0.5) * 9}deg`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--card-rx", "0deg");
      card.style.setProperty("--card-ry", "0deg");
    });
  });
}

const sectionNavLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
let pendingSectionHash = "";

function updateCurrentSection() {
  const activationOffset = document.querySelector(".site-header").offsetHeight + Math.min(window.innerHeight * 0.3, 280);
  const activationPosition = window.scrollY + activationOffset;
  let currentHash = "";

  if (pendingSectionHash) {
    const pendingSection = document.querySelector(pendingSectionHash);
    const pendingSectionTop = pendingSection
      ? pendingSection.getBoundingClientRect().top + window.scrollY
      : Number.POSITIVE_INFINITY;
    if (pendingSection && activationPosition < pendingSectionTop) {
      currentHash = pendingSectionHash;
    } else {
      pendingSectionHash = "";
    }
  }

  if (!pendingSectionHash) {
    sectionNavLinks.forEach((link) => {
      const section = document.querySelector(link.hash);
      const sectionTop = section ? section.getBoundingClientRect().top + window.scrollY : Number.POSITIVE_INFINITY;
      if (section && sectionTop <= activationPosition) {
        currentHash = link.hash;
      }
    });
  }

  sectionNavLinks.forEach((link) => {
    if (link.hash === currentHash) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

if (sectionNavLinks.length) {
  sectionNavLinks.forEach((link) => {
    link.addEventListener("click", () => {
      pendingSectionHash = link.hash;
      updateCurrentSection();
    });
  });

  const syncSectionFromHash = () => {
    const matchingLink = sectionNavLinks.find((link) => link.hash === window.location.hash);
    pendingSectionHash = matchingLink ? matchingLink.hash : "";
    updateCurrentSection();
  };

  window.addEventListener("scroll", updateCurrentSection, { passive: true });
  window.addEventListener("resize", updateCurrentSection);
  window.addEventListener("hashchange", syncSectionFromHash);
  window.addEventListener("wheel", (event) => {
    if (event.deltaY >= 0) return;
    pendingSectionHash = "";
    updateCurrentSection();
  }, { passive: true });
  window.addEventListener("touchstart", () => {
    pendingSectionHash = "";
    updateCurrentSection();
  }, { passive: true });
  syncSectionFromHash();
  updateCurrentSection();
}
