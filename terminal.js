const output = document.querySelector("#terminal-output");
const form = document.querySelector("#command-form");
const input = document.querySelector("#command-input");
const history = [];
let historyIndex = 0;

const projects = [
  { name: "canidev.tools", description: "Like caniuse, but for browser developer tools.", meta: "PRODUCT · WEB PLATFORM", href: "https://canidev.tools" },
  { name: "HYDE", description: "A Jekyll-style blog framework, built on Next.js.", meta: "OPEN SOURCE · FRAMEWORK", href: "https://github.com/pankajparashar/hyde" },
  { name: "ACSS", description: "A design system and toolkit for building on the web.", meta: "DESIGN SYSTEM · TOOLKIT", href: "https://acss.io" },
];

function addText(parent, tag, text, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

function addLink(parent, text, href, external = true) {
  const link = document.createElement("a");
  link.textContent = text;
  link.href = href;
  if (external) {
    link.target = "_blank";
    link.rel = "noreferrer";
  }
  parent.append(link);
  return link;
}

function addProjectList(parent) {
  const list = document.createElement("div");
  list.className = "result-list";
  for (const project of projects) {
    const item = document.createElement("div");
    item.className = "result-project";
    const name = document.createElement("span");
    name.className = "result-project-name";
    addLink(name, project.name, project.href);
    item.append(name);
    addText(item, "span", project.description, "result-project-description");
    addText(item, "span", project.meta, "result-project-meta");
    list.append(item);
  }
  parent.append(list);
}

function addContactLinks(parent) {
  const links = document.createElement("div");
  links.className = "result-contact";
  addLink(links, "Email Pankaj", "mailto:parashar.p.pankaj@gmail.com", false);
  addLink(links, "Twitter", "https://twitter.com/pankajparashar");
  addLink(links, "Personal site", "https://pankajparashar.com");
  parent.append(links);
}

function renderResult(command, entry) {
  const result = document.createElement("div");
  result.className = "entry-result";
  const [verb, ...args] = command.trim().split(/\s+/);
  const normalized = verb.toLowerCase();
  const argument = args.join(" ");

  switch (normalized) {
    case "help":
    case "man":
      addText(result, "p", "Available commands", "result-success");
      addText(result, "p", "about       whoami       projects       contact\nls          pwd          help           clear", "");
      addText(result, "p", "Try `cat about.md`, `open canidev.tools`, or use the file explorer.", "result-muted");
      break;
    case "about":
    case "cat":
      if (normalized === "cat" && argument && !["about.md", "README.md", "./about.md"].includes(argument)) {
        addText(result, "p", `cat: ${argument}: no such file in this portfolio. Try ` + "`ls`.", "result-error");
        break;
      }
      addText(result, "p", "Pankaj Parashar is a designer, developer, and writer based in Mumbai, India.");
      addText(result, "p", "He makes things for the web, writes about them, created canidev.tools, and maintains ACSS.");
      addText(result, "p", "A good day usually involves turning a complicated idea into something that feels simple.", "result-muted");
      break;
    case "projects":
    case "ls":
      if (normalized === "ls" && argument && !["projects", "projects.json", "./", "-la"].includes(argument)) {
        addText(result, "p", `ls: ${argument}: no such directory.`, "result-error");
        break;
      }
      if (normalized === "ls") addText(result, "p", "drwxr-xr-x  3 projects/", "result-muted");
      addProjectList(result);
      break;
    case "contact":
      addText(result, "p", "Have a thoughtful project, a curious question, or a good link to share?");
      addContactLinks(result);
      break;
    case "whoami":
      addText(result, "p", "pankajparashar — designer, developer, writer. Mumbai, India.", "result-success");
      break;
    case "pwd":
      addText(result, "p", "/home/pankaj/portfolio", "result-success");
      break;
    case "open": {
      const target = argument.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
      const destination = projects.find((project) => project.name.toLowerCase() === target || project.href.replace(/^https?:\/\//, "").replace(/\/$/, "") === target);
      if (destination) {
        addText(result, "p", `Opening ${destination.name} in a new tab…`, "result-success");
        addLink(result, destination.href, destination.href);
      } else if (["twitter.com", "@pankajparashar", "twitter"].includes(target)) {
        addText(result, "p", "Opening Twitter in a new tab…", "result-success");
        addLink(result, "twitter.com/pankajparashar", "https://twitter.com/pankajparashar");
      } else {
        addText(result, "p", `open: ${argument || ""} — no matching link. Try ` + "`projects` or `contact`.", "result-error");
      }
      break;
    }
    case "echo":
      addText(result, "p", argument || "", "result-success");
      break;
    default:
      addText(result, "p", `command not found: ${verb}. Type ` + "`help` to see what you can do.", "result-error");
  }

  entry.append(result);
}

function runCommand(value) {
  const command = value.trim();
  if (!command) return;
  if (["clear", "cls"].includes(command.toLowerCase())) {
    output.replaceChildren();
    input.value = "";
    historyIndex = history.length;
    input.focus();
    return;
  }

  history.push(command);
  historyIndex = history.length;
  const entry = document.createElement("section");
  entry.className = "command-entry";
  entry.setAttribute("aria-label", `Command: ${command}`);
  const commandLine = document.createElement("div");
  commandLine.className = "entry-command";
  addText(commandLine, "span", "❯", "prompt-symbol");
  addText(commandLine, "span", command, "prompt-command");
  entry.append(commandLine);
  renderResult(command, entry);
  output.append(entry);
  input.value = "";
  entry.scrollIntoView({ behavior: "smooth", block: "nearest" });
  input.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runCommand(input.value);
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.isComposing || event.keyCode === 229)) return;
  if (event.key === "Enter") {
    event.preventDefault();
    runCommand(input.value);
  }
  if (event.key === "ArrowUp" && history.length) {
    event.preventDefault();
    historyIndex = Math.max(0, historyIndex - 1);
    input.value = history[historyIndex];
    input.setSelectionRange(input.value.length, input.value.length);
  }
  if (event.key === "ArrowDown" && history.length) {
    event.preventDefault();
    historyIndex = Math.min(history.length, historyIndex + 1);
    input.value = history[historyIndex] || "";
  }
});

document.addEventListener("click", (event) => {
  const shortcut = event.target.closest("[data-command]");
  if (shortcut) runCommand(shortcut.dataset.command);
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    output.replaceChildren();
    input.value = "";
    input.focus();
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
