document.documentElement.classList.add("has-js");

const cards = Array.from(document.querySelectorAll(".treat-card"));
const dots = Array.from(document.querySelectorAll(".carousel__dot"));
const images = Array.from(document.querySelectorAll(".treat-card__image"));
const previousButton = document.getElementById("previous");
const nextButton = document.getElementById("next");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (cards.length !== 5 || dots.length !== cards.length) {
  throw new Error("Le carrousel doit contenir exactement cinq miniardises et cinq indicateurs.");
}

if (images.length !== cards.length) {
  throw new Error("Chaque miniardise doit avoir un emplacement photo.");
}

if (!(previousButton instanceof HTMLButtonElement) || !(nextButton instanceof HTMLButtonElement)) {
  throw new Error("Les commandes du carrousel sont introuvables.");
}

images.forEach((image) => {
  const placeholder = image.nextElementSibling;

  if (!(placeholder instanceof HTMLElement)) {
    throw new Error("L'emplacement photo doit avoir son texte de remplacement.");
  }

  const showPlaceholder = () => {
    image.hidden = true;
    placeholder.classList.remove("is-hidden");
  };

  const showImage = () => {
    image.hidden = false;
    placeholder.classList.add("is-hidden");
  };

  image.addEventListener("error", showPlaceholder);
  image.addEventListener("load", showImage);

  if (image.complete) {
    image.naturalWidth > 0 ? showImage() : showPlaceholder();
  }
});

let activeIndex = 0;
let rotationTimer;

function getPosition(index) {
  const offset = (index - activeIndex + cards.length) % cards.length;

  if (offset === 0) return "center";
  if (offset === 1) return "right";
  if (offset === 2) return "far-right";
  if (offset === 3) return "far-left";
  return "left";
}

function showSlide(index) {
  activeIndex = (index + cards.length) % cards.length;

  cards.forEach((card, cardIndex) => {
    const isActive = cardIndex === activeIndex;
    card.dataset.position = getPosition(cardIndex);
    card.classList.toggle("is-active", isActive);

    if (isActive) {
      card.setAttribute("aria-current", "true");
      card.removeAttribute("aria-hidden");
    } else {
      card.removeAttribute("aria-current");
      card.setAttribute("aria-hidden", "true");
    }
  });

  dots.forEach((dot, dotIndex) => {
    const isActive = dotIndex === activeIndex;
    dot.classList.toggle("is-active", isActive);

    if (isActive) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

function stopRotation() {
  window.clearInterval(rotationTimer);
}

function startRotation() {
  stopRotation();

  if (!reducedMotion.matches && !document.hidden) {
    rotationTimer = window.setInterval(() => showSlide(activeIndex + 1), 3000);
  }
}

previousButton.addEventListener("click", () => {
  showSlide(activeIndex - 1);
  startRotation();
});

nextButton.addEventListener("click", () => {
  showSlide(activeIndex + 1);
  startRotation();
});

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    showSlide(Number(dot.dataset.goTo));
    startRotation();
  });
});

document.addEventListener("visibilitychange", startRotation);
reducedMotion.addEventListener("change", startRotation);

showSlide(activeIndex);
startRotation();

const pubFeatures = Array.from(document.querySelectorAll(".pub-feature"));
const orderStory = document.querySelector(".order-story");

if (pubFeatures.length !== 3) {
  throw new Error("La section pub doit contenir exactement trois mises en avant.");
}

if (!(orderStory instanceof HTMLElement)) {
  throw new Error("La section de commande est introuvable.");
}

if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  pubFeatures.forEach((feature) => feature.classList.add("is-visible"));
  orderStory.classList.add("is-visible");
} else {
  const pubObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 },
  );

  pubFeatures.forEach((feature) => pubObserver.observe(feature));

  const orderStoryObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.22 },
  );

  orderStoryObserver.observe(orderStory);
}

const boxShowcase = document.querySelector(".box-showcase");
const boxSticky = document.getElementById("boxes-sticky");
const boxCloud = document.getElementById("boxes-cloud");
const boxContent = document.getElementById("boxes-content");
const boxTrack = document.getElementById("boxes-track");
const boxCards = Array.from(document.querySelectorAll(".box-card"));
const boxOrderButtons = Array.from(document.querySelectorAll(".box-card__order"));
const boxPreviousButton = document.getElementById("boxes-previous");
const boxNextButton = document.getElementById("boxes-next");
const boxStatus = document.getElementById("boxes-status");
const cartDialog = document.getElementById("cart-dialog");
const cartToggle = document.getElementById("cart-toggle");
const cartClose = document.getElementById("cart-close");
const cartItemsElement = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const checkoutForm = document.getElementById("checkout-form");
const checkoutStatus = document.getElementById("checkout-status");

if (
  !(boxShowcase instanceof HTMLElement) ||
  !(boxSticky instanceof HTMLElement) ||
  !(boxCloud instanceof HTMLElement) ||
  !(boxContent instanceof HTMLElement) ||
  !(boxTrack instanceof HTMLElement) ||
  boxCards.length !== 3 ||
  boxOrderButtons.length !== boxCards.length ||
  !(boxPreviousButton instanceof HTMLButtonElement) ||
  !(boxNextButton instanceof HTMLButtonElement) ||
  !(boxStatus instanceof HTMLElement) ||
  !(cartDialog instanceof HTMLDialogElement) ||
  !(cartToggle instanceof HTMLButtonElement) ||
  !(cartClose instanceof HTMLButtonElement) ||
  !(cartItemsElement instanceof HTMLUListElement) ||
  !(cartEmpty instanceof HTMLElement) ||
  !(cartCount instanceof HTMLElement) ||
  !(cartTotal instanceof HTMLElement) ||
  !(checkoutForm instanceof HTMLFormElement) ||
  !(checkoutStatus instanceof HTMLElement)
) {
  throw new Error("Le carrousel de box et le panier doivent contenir leurs commandes.");
}

const cart = new Map();
const formatCurrency = (amount) => `${amount.toLocaleString("fr-FR")} FCFA`;

function renderCart() {
  cartItemsElement.replaceChildren();
  let total = 0;
  let itemCount = 0;

  cart.forEach((item, key) => {
    const lineTotal = item.quantity * item.price;
    total += lineTotal;
    itemCount += item.quantity;

    const row = document.createElement("li");
    row.className = "cart-item";
    const description = document.createElement("div");
    description.className = "cart-item__description";
    const name = document.createElement("strong");
    name.textContent = item.name;
    const details = document.createElement("span");
    details.textContent = `${item.quantity} ${item.unitLabel} · ${formatCurrency(item.price)} / ${item.unitLabel}`;
    description.append(name, details);

    if (item.composition) {
      const composition = document.createElement("small");
      composition.textContent = item.composition;
      description.append(composition);
    }

    const actions = document.createElement("div");
    actions.className = "cart-item__actions";
    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Retirer une unité de ${item.name}`);
    decrease.addEventListener("click", () => changeCartQuantity(key, -1));
    const quantity = document.createElement("span");
    quantity.textContent = String(item.quantity);
    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Ajouter une unité de ${item.name}`);
    increase.addEventListener("click", () => changeCartQuantity(key, 1));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cart-item__remove";
    remove.textContent = "Retirer";
    remove.setAttribute("aria-label", `Retirer ${item.name} du panier`);
    remove.addEventListener("click", () => {
      cart.delete(key);
      renderCart();
    });
    actions.append(decrease, quantity, increase, remove);

    const linePrice = document.createElement("strong");
    linePrice.className = "cart-item__total";
    linePrice.textContent = formatCurrency(lineTotal);
    row.append(description, actions, linePrice);
    cartItemsElement.append(row);
  });

  cartCount.textContent = String(itemCount);
  cartTotal.textContent = formatCurrency(total);
  cartEmpty.hidden = cart.size > 0;
  checkoutForm.classList.toggle("is-disabled", cart.size === 0);
  checkoutForm.querySelectorAll("input, textarea, button").forEach((field) => {
    field.disabled = cart.size === 0;
  });
  checkoutStatus.textContent = "";
  updateComposerSummary();
}

function changeCartQuantity(key, change, item) {
  const current = cart.get(key);
  const nextQuantity = (current?.quantity || 0) + change;

  if (nextQuantity <= 0) {
    cart.delete(key);
  } else if (current) {
    cart.set(key, { ...current, quantity: nextQuantity });
  } else if (item) {
    cart.set(key, { ...item, quantity: nextQuantity });
  }

  renderCart();
}

cartToggle.addEventListener("click", () => cartDialog.showModal());
cartClose.addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) {
    cartDialog.close();
  }
});

let boxScrollFrame = 0;

function updateBoxReveal() {
  boxScrollFrame = 0;

  if (reducedMotion.matches) {
    boxContent.classList.add("is-visible");
    return;
  }

  const scrollRange = boxShowcase.offsetHeight - boxSticky.offsetHeight;
  const progress = scrollRange > 0
    ? Math.max(0, Math.min(-boxShowcase.getBoundingClientRect().top / scrollRange, 1))
    : 1;
  const reveal = Math.max(0, Math.min(progress / 0.58, 1));
  const easedReveal = 1 - (1 - reveal) ** 3;
  const maxScale = (Math.max(window.innerWidth, window.innerHeight) * 1.35) / 210;
  const scale = 0.16 + easedReveal * (maxScale - 0.16);

  boxCloud.style.transform = `translate(-50%, -50%) scale(${scale})`;
  boxContent.classList.toggle("is-visible", progress >= 0.43);
}

function queueBoxReveal() {
  if (boxScrollFrame === 0) {
    boxScrollFrame = window.requestAnimationFrame(updateBoxReveal);
  }
}

function scrollBoxCards(direction) {
  const cardGap = Number.parseFloat(window.getComputedStyle(boxTrack).columnGap) || 0;

  boxTrack.scrollBy({
    left: direction * (boxCards[0].getBoundingClientRect().width + cardGap),
    behavior: reducedMotion.matches ? "instant" : "smooth",
  });
}

boxOrderButtons.forEach((button) => {
  button.addEventListener("click", () => {
    boxOrderButtons.forEach((orderButton) => {
      orderButton.classList.remove("is-selected");
      orderButton.setAttribute("aria-pressed", "false");
    });

    button.classList.add("is-selected");
    button.setAttribute("aria-pressed", "true");
    boxStatus.textContent = `${button.dataset.boxName} ajoutée au panier.`;
    const box = button.closest(".box-card");
    const boxPrice = Number(box?.dataset.boxPrice);
    const composition = Array.from(box?.querySelectorAll(".box-card__contents li") || [])
      .map((item) => item.textContent?.trim())
      .filter(Boolean)
      .join(", ");

    if (!box || !Number.isFinite(boxPrice)) {
      throw new Error("Le prix de cette box est introuvable.");
    }

    changeCartQuantity(
      `box:${button.dataset.boxName}`,
      1,
      {
        name: button.dataset.boxName || "Box",
        price: boxPrice,
        unitLabel: "box",
        composition,
      },
    );
  });
});

boxPreviousButton.addEventListener("click", () => scrollBoxCards(-1));
boxNextButton.addEventListener("click", () => scrollBoxCards(1));
window.addEventListener("scroll", queueBoxReveal, { passive: true });
window.addEventListener("resize", queueBoxReveal);
reducedMotion.addEventListener("change", queueBoxReveal);

updateBoxReveal();

const composerStage = document.getElementById("composer-stage");
const composerSection = document.getElementById("composer-box");
const composerSticky = document.getElementById("composer-sticky");
const composerTrack = document.getElementById("composer-track");
const composerProducts = Array.from(document.querySelectorAll("[data-product]"));
const composerSummary = document.getElementById("composer-summary");
const composerPreviousButton = document.getElementById("composer-previous");
const composerNextButton = document.getElementById("composer-next");

if (
  !(composerStage instanceof HTMLElement) ||
  !(composerSection instanceof HTMLElement) ||
  !(composerSticky instanceof HTMLElement) ||
  !(composerTrack instanceof HTMLElement) ||
  composerProducts.length !== 5 ||
  !(composerSummary instanceof HTMLElement) ||
  !(composerPreviousButton instanceof HTMLButtonElement) ||
  !(composerNextButton instanceof HTMLButtonElement)
) {
  throw new Error("La composition de box doit contenir cinq produits et ses commandes.");
}

function updateComposerSummary() {
  let lotCount = 0;
  let totalPieces = 0;
  let totalCartPrice = 0;
  const selectedProducts = [];

  composerProducts.forEach((product) => {
    const price = Number(product.dataset.price);
    const quantity = product.querySelector("[data-quantity]");

    if (!(quantity instanceof HTMLOutputElement) || !Number.isFinite(price)) {
      throw new Error("La quantité et le prix de chaque produit doivent être renseignés.");
    }

    const item = cart.get(`product:${product.dataset.name}`);
    const lots = item?.quantity || 0;
    quantity.value = `${lots} ${lots === 1 ? "lot" : "lots"}`;

    if (lots) {
      lotCount += lots;
      totalPieces += lots * 5;
      selectedProducts.push(`${lots * 5} ${product.dataset.name || "pièces"}`);
    }
  });

  cart.forEach((item, key) => {
    totalCartPrice += item.quantity * item.price;
  });

  composerSummary.textContent = lotCount === 0
    ? `Choisissez vos produits par lots de 5 · Panier : ${formatCurrency(totalCartPrice)}`
    : `${selectedProducts.join(" · ")} · ${totalPieces} pièces · Panier : ${formatCurrency(totalCartPrice)}`;
}

renderCart();

composerProducts.forEach((product) => {
  const buttons = Array.from(product.querySelectorAll("[data-quantity-change]"));

  if (buttons.length !== 2 || buttons.some((button) => !(button instanceof HTMLButtonElement))) {
    throw new Error("Chaque produit doit avoir ses boutons d'ajout et de retrait.");
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const change = Number(button.dataset.quantityChange);
      const name = product.dataset.name;
      const price = Number(product.dataset.price);

      if (!name || !Number.isFinite(price)) {
        throw new Error("Le nom et le prix du produit doivent être renseignés.");
      }

      changeCartQuantity(`product:${name}`, change, {
        name,
        price,
        unitLabel: "lot de 5",
        composition: "5 pièces par lot",
      });
    });
  });
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (cart.size === 0) {
    checkoutStatus.textContent = "Ajoutez au moins un article avant de préparer votre commande.";
    return;
  }

  const formData = new FormData(checkoutForm);
  const customerName = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const city = String(formData.get("city") || "").trim();

  checkoutStatus.textContent = `Récapitulatif préparé pour ${customerName} (${phone}), livraison à ${address}, ${city}. Total : ${cartTotal.textContent}. La commande n’a pas été envoyée : le site doit être relié à un canal de réception.`;
});

function scrollComposerProducts(direction) {
  const cardGap = Number.parseFloat(window.getComputedStyle(composerTrack).columnGap) || 0;

  composerTrack.scrollBy({
    left: direction * (composerProducts[0].getBoundingClientRect().width + cardGap),
    behavior: reducedMotion.matches ? "instant" : "smooth",
  });
}

composerPreviousButton.addEventListener("click", () => scrollComposerProducts(-1));
composerNextButton.addEventListener("click", () => scrollComposerProducts(1));

function revealComposer() {
  composerSection.classList.add("is-revealed");
  composerSection.inert = false;
}

composerSection.inert = true;

if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  revealComposer();
} else {
  const composerObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealComposer();
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -99% 0px", threshold: 0 },
  );

  composerObserver.observe(composerSticky);
}
