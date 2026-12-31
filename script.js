// Fills the page from info.js. You should not need to edit this file.
const $ = (s) => document.querySelector(s);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", "#i-" + name);
  svg.append(use);
  return svg;
}

// With an empty url the icon has no href, and style.css hides it.
function iconLink(name, url, label) {
  const a = el("a", { title: label }, icon(name));
  a.setAttribute("aria-label", label);
  if (url) Object.assign(a, { href: url, target: "_blank", rel: "noopener" });
  return a;
}

const chips = (list) => el("div", { className: "chips" }, ...list.map((t) => el("span", { className: "chip" }, t)));

function carousel(project) {
  const box = el("div", { className: "carousel" });
  if (!project.images.length) {
    box.append(el("span", { className: "empty" }, project.title));
    return box;
  }
  const imgs = project.images.map((src, i) =>
    el("img", { src, alt: `${project.title} screenshot ${i + 1}`, className: i ? "" : "on" }));
  box.append(...imgs);
  if (imgs.length < 2) return box;

  let at = 0;
  const go = (step) => {
    imgs[at].classList.remove("on");
    at = (at + step + imgs.length) % imgs.length;
    imgs[at].classList.add("on");
  };
  for (const [cls, step, label] of [["prev", -1, "Previous"], ["next", 1, "Next"]]) {
    const b = el("button", { type: "button", className: cls, onclick: () => go(step) }, icon("arrow"));
    b.setAttribute("aria-label", label + " screenshot");
    box.append(b);
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => { if (!box.matches(":hover, :focus-within")) go(1); }, 5000);
  }
  return box;
}

document.title = `${INFO.name} | Portfolio`;
$("#logo").append(INFO.logo ? el("img", { src: INFO.logo, alt: INFO.name }) : el("span", {}, INFO.name.trim().charAt(0).toUpperCase()));
$("#name").textContent = INFO.name.toUpperCase();
$("#titles").textContent = INFO.titles.join(" || ");
$("#bio").textContent = INFO.about;
$("#photo").append(INFO.photo ? el("img", { src: INFO.photo, alt: INFO.name }) : el("span", { className: "empty" }, "Your photo"));
$("#copyright").textContent = `Copyright © ${new Date().getFullYear()} | ${INFO.name}`;
$("#place").textContent = INFO.location;

document.querySelectorAll("[data-resume]").forEach((a) => {
  if (INFO.resume) Object.assign(a, { href: INFO.resume, download: `${INFO.name} Resume.pdf` });
});
document.querySelectorAll("[data-social]").forEach((box) => {
  box.append(
    iconLink("github", INFO.social.github, "GitHub"),
    iconLink("linkedin", INFO.social.linkedin, "LinkedIn"),
    iconLink("youtube", INFO.social.youtube, "YouTube"));
});

$("#projects").append(...INFO.projects.map((p) =>
  el("article", { className: "project" },
    carousel(p),
    el("div", {},
      el("h3", {}, p.title, el("span", { className: "links" },
        iconLink("code", p.code, `${p.title} source code`),
        iconLink("live", p.live, `${p.title} live site`))),
      el("p", {}, p.description),
      el("ul", {}, ...p.features.map((f) => el("li", {}, f))),
      chips(p.tech)))));

$("#skill-groups").append(...Object.entries(INFO.skills).map(([title, list]) =>
  el("div", { className: "skill" }, el("h3", {}, title + ":"), chips(list))));

$("#education").append(...INFO.education.map((e) =>
  el("div", {}, el("h3", {}, e.degree + ",", el("br"), e.school), el("p", {}, e.years))));

// No server here, so Send opens the visitor's own email app with the message filled in.
$("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!INFO.email) {
    $("#form-note").textContent = "This form is not connected yet: add an email in info.js.";
    return;
  }
  const f = new FormData(event.target);
  const subject = encodeURIComponent(`Portfolio message from ${f.get("name")}`);
  const body = encodeURIComponent(`${f.get("message")}\n\n${f.get("name")}\n${f.get("email")}`);
  location.href = `mailto:${INFO.email}?subject=${subject}&body=${body}`;
  $("#form-note").textContent = "Your email app should open now. Press send there to finish.";
});
