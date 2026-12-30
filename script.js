const $ = (s) => document.querySelector(s);

// La langue suit l’adresse de la page, y compris sans JavaScript.
const french = document.documentElement.lang === "fr";
const languageLink = $(".switch-language");
const messages = french
  ? {
      light: "Activer le thème clair",
      dark: "Activer le thème sombre",
      copied: "Adresse copiée",
      selected: "Adresse sélectionnée",
    }
  : {
      light: "Switch to light mode",
      dark: "Switch to dark mode",
      copied: "Email address copied",
      selected: "Email address selected",
    };

// Menu mobile
const menu = $("#menu");
const nav = $("#nav");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

// Thème mémorisé sur cet appareil
function theme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("#theme").setAttribute(
    "aria-label",
    dark ? messages.light : messages.dark,
  );
}
try {
  theme(localStorage.getItem("cv-theme") === "dark");
} catch {
  theme(false);
}
$("#theme").onclick = () => {
  theme(document.documentElement.dataset.theme !== "dark");
  try {
    localStorage.setItem("cv-theme", document.documentElement.dataset.theme);
  } catch {}
};

// Fiches de projet et liens de secours
for (const a of document.querySelectorAll("[data-detail]")) {
  const dialog = document.getElementById(a.dataset.detail);
  a.onclick = (e) => {
    if (!dialog.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    dialog.showModal();
  };
  dialog.onclick = (e) => {
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      dialog.close();
  };
}

// Copie de l’adresse de contact
$("#copy").onclick = async () => {
  const email = $(".email a");
  try {
    await navigator.clipboard.writeText(email.textContent);
    $("#feedback").textContent = messages.copied;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $("#feedback").textContent = messages.selected;
  }
  setTimeout(() => ($("#feedback").textContent = ""), 2500);
};

// Suivi de la section visible
const links = [...nav.querySelectorAll("a")];
function currentSection() {
  const active =
    window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      ? links.at(-1)
      : links.filter((a) => $(a.hash).getBoundingClientRect().top <= 135).at(-1);
  // Conserver la section consultée lors du changement de langue.
  const hash = active?.hash ?? "";
  if (languageLink.hash !== hash) languageLink.hash = hash;

  for (const a of links) {
    if (a === active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", currentSection, { passive: true });
window.addEventListener("resize", currentSection);
currentSection();
