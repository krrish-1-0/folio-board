/* Folio Board - all state is stored locally in the browser. */
(function () {
  "use strict";

  var KEY = "folio-board-v1";
  var defaults = {
    theme: "dark",
    links: [
      { name: "GitHub", url: "https://github.com" },
      { name: "Gmail", url: "https://mail.google.com" },
      { name: "YouTube", url: "https://youtube.com" }
    ],
    todos: [],
    note: ""
  };

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!saved) return JSON.parse(JSON.stringify(defaults));
      return {
        theme: saved.theme || defaults.theme,
        links: Array.isArray(saved.links) ? saved.links : defaults.links,
        todos: Array.isArray(saved.todos) ? saved.todos : [],
        note: typeof saved.note === "string" ? saved.note : ""
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(defaults));
    }
  }

  var state = load();
  var $ = function (id) { return document.getElementById(id); };

  function save() {
    localStorage.setItem(KEY, JSON.stringify(state));
    renderStats();
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function tick() {
    var now = new Date();
    $("clock").textContent = now.toLocaleTimeString();
    $("date").textContent = now.toLocaleDateString(undefined, {
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    });
    var hour = now.getHours();
    $("greeting").textContent = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  }

  function renderLinks() {
    var host = $("links");
    host.innerHTML = "";
    state.links.forEach(function (link, index) {
      var item = document.createElement("a");
      item.className = "link";
      item.href = link.url;
      item.target = "_blank";
      item.rel = "noopener noreferrer";
      var letter = (link.name || "?").charAt(0).toUpperCase();
      item.innerHTML = '<span class="favicon">' + escapeHtml(letter) + "</span>" +
        "<span>" + escapeHtml(link.name) + "</span>";
      var remove = document.createElement("button");
      remove.className = "remove";
      remove.textContent = "×";
      remove.title = "Remove link";
      remove.addEventListener("click", function (event) {
        event.preventDefault();
        state.links.splice(index, 1);
        save();
        renderLinks();
      });
      item.appendChild(remove);
      host.appendChild(item);
    });
  }

  function renderTodos() {
    var host = $("todos");
    host.innerHTML = "";
    state.todos.forEach(function (todo, index) {
      var row = document.createElement("li");
      row.className = "todo" + (todo.done ? " done" : "");
      var box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!todo.done;
      box.addEventListener("change", function () {
        state.todos[index].done = box.checked;
        save();
        renderTodos();
      });
      var label = document.createElement("span");
      label.textContent = todo.text;
      var remove = document.createElement("button");
      remove.className = "remove";
      remove.textContent = "×";
      remove.title = "Remove task";
      remove.addEventListener("click", function () {
        state.todos.splice(index, 1);
        save();
        renderTodos();
      });
      row.appendChild(box);
      row.appendChild(label);
      row.appendChild(remove);
      host.appendChild(row);
    });
    var open = state.todos.filter(function (t) { return !t.done; }).length;
    $("todoCounter").textContent = open + " left";
  }

  function renderStats() {
    $("statTasks").textContent = state.todos.filter(function (t) { return !t.done; }).length;
    $("statLinks").textContent = state.links.length;
    $("statChars").textContent = state.note.length;
  }

  function applyTheme() {
    document.body.classList.toggle("light", state.theme === "light");
  }

  $("themeBtn").addEventListener("click", function () {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    save();
  });

  $("addLinkBtn").addEventListener("click", function () {
    $("linkForm").classList.toggle("hidden");
    if (!$("linkForm").classList.contains("hidden")) $("linkName").focus();
  });
  $("cancelLink").addEventListener("click", function () {
    $("linkForm").classList.add("hidden");
    $("linkName").value = "";
    $("linkUrl").value = "";
  });
  $("linkForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var name = $("linkName").value.trim();
    var url = $("linkUrl").value.trim();
    if (!name || !url) return;
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    state.links.push({ name: name, url: url });
    save();
    renderLinks();
    $("linkForm").reset();
    $("linkForm").classList.add("hidden");
  });

  $("todoForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var text = $("todoInput").value.trim();
    if (!text) return;
    state.todos.unshift({ text: text, done: false });
    $("todoInput").value = "";
    save();
    renderTodos();
  });

  $("note").addEventListener("input", function () {
    state.note = $("note").value;
    save();
    $("noteStatus").textContent = "Saved";
  });

  $("note").value = state.note;
  applyTheme();
  renderLinks();
  renderTodos();
  renderStats();
  tick();
  setInterval(tick, 1000);
})();
