(() => {
  const STORAGE_KEY = "loyalty-wallet-cards";
  const form = document.querySelector("#card-form");
  const list = document.querySelector("#card-list");
  const search = document.querySelector("#search");
  const count = document.querySelector("#card-count");
  const emptyState = document.querySelector("#empty-state");
  const status = document.querySelector("#status");

  function readCards() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.filter((card) =>
        card &&
        typeof card.id === "string" &&
        typeof card.merchant === "string" &&
        typeof card.number === "string"
      );
    } catch {
      return [];
    }
  }

  let cards = readCards();

  function saveCards() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
      status.textContent = "";
      return true;
    } catch {
      status.textContent = "Could not save your changes. Check browser storage settings.";
      return false;
    }
  }

  function makeTextElement(tagName, className, text) {
    const element = document.createElement(tagName);
    element.className = className;
    element.textContent = text;
    return element;
  }

  function safeWalletUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function makeWalletLink(label, url) {
    const safeUrl = safeWalletUrl(url);
    if (!safeUrl) return null;
    const link = makeTextElement("a", "wallet-link", label);
    link.href = safeUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function renderCard(card) {
    const article = document.createElement("article");
    article.className = "loyalty-card";

    const main = document.createElement("div");
    main.className = "card-main";
    const mark = makeTextElement("span", "merchant-mark", card.merchant.trim().charAt(0).toUpperCase() || "?");
    mark.setAttribute("aria-hidden", "true");

    const info = document.createElement("div");
    info.className = "card-info";
    info.append(makeTextElement("h3", "", card.merchant));
    info.append(makeTextElement("p", "membership-number", card.number));
    if (card.notes) info.append(makeTextElement("p", "card-notes", card.notes));

    const remove = makeTextElement("button", "remove-button", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${card.merchant} card`);
    remove.addEventListener("click", () => {
      cards = cards.filter((item) => item.id !== card.id);
      saveCards();
      render();
    });

    main.append(mark, info, remove);
    article.append(main);

    const appleLink = makeWalletLink("Add to Apple Wallet", card.appleUrl);
    const googleLink = makeWalletLink("Save to Google Wallet", card.googleUrl);
    if (appleLink || googleLink) {
      const actions = document.createElement("div");
      actions.className = "card-actions";
      if (appleLink) actions.append(appleLink);
      if (googleLink) actions.append(googleLink);
      article.append(actions);
    }

    return article;
  }

  function render() {
    const query = search.value.trim().toLocaleLowerCase();
    const visibleCards = cards.filter((card) =>
      `${card.merchant} ${card.number} ${card.notes || ""}`.toLocaleLowerCase().includes(query)
    );
    list.replaceChildren(...visibleCards.map(renderCard));
    count.textContent = String(cards.length);
    emptyState.hidden = cards.length > 0;
    if (cards.length > 0 && visibleCards.length === 0) {
      emptyState.hidden = false;
      emptyState.querySelector("strong").textContent = "No matching cards";
      emptyState.lastElementChild.textContent = "Try another merchant name or card number.";
    } else {
      emptyState.querySelector("strong").textContent = "No cards yet";
      emptyState.lastElementChild.textContent = "Add your first loyalty card to get started.";
    }
  }

  function createId() {
    return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const merchant = String(data.get("merchant") || "").trim();
    const number = String(data.get("number") || "").trim();
    const appleUrl = String(data.get("appleUrl") || "").trim();
    const googleUrl = String(data.get("googleUrl") || "").trim();

    for (const [label, value] of [["Apple Wallet", appleUrl], ["Google Wallet", googleUrl]]) {
      if (value && !safeWalletUrl(value)) {
        status.textContent = `${label} pass links must use HTTPS.`;
        return;
      }
    }

    cards.unshift({
      id: createId(),
      merchant,
      number,
      notes: String(data.get("notes") || "").trim(),
      appleUrl,
      googleUrl
    });
    saveCards();
    form.reset();
    search.value = "";
    render();
  });

  search.addEventListener("input", render);
  render();
})();
