/* Shared game engine. Each game supplies window.STORY (see last-broadcast/story.js).
   Progress is kept in localStorage only. The one exception is an optional exit poll
   (story.poll): when the player presses Send, their ratings go to that game's Google Form. */
(function () {
  "use strict";

  // ---------- Story logic (also used by tools/check.html) ----------
  function newGame(story) {
    return { version: story.version, scene: story.start, state: Object.assign({}, story.state) };
  }

  // A text entry is a string, or { when: s => bool, text: string | array }.
  function resolveText(entries, s) {
    var out = [];
    [].concat(entries).forEach(function (e) {
      if (typeof e === "string") out.push(e);
      else if (!e.when || e.when(s)) out = out.concat(resolveText(e.text, s));
    });
    return out;
  }

  function availableChoices(scene, s) {
    return (scene.choices || []).filter(function (c) { return !c.when || c.when(s); });
  }

  function applyChoice(story, game, choice) {
    var state = Object.assign({}, game.state, choice.set || {});
    Object.keys(choice.add || {}).forEach(function (k) { state[k] = (state[k] || 0) + choice.add[k]; });
    // Optional: choice.apply(state) changes the state in ways "set" and "add" can't (halving, limits, and so on).
    if (choice.apply) choice.apply(state);
    return { version: game.version, scene: choice.to, state: state };
  }

  // story.summary(state, endingId) returns paragraphs on how the player's choices led to the outcome.
  function summary(story, game) { return story.summary(game.state, game.scene); }

  window.Engine = { summary: summary, newGame: newGame, resolveText: resolveText, availableChoices: availableChoices, applyChoice: applyChoice };

  // ---------- Page ----------
  var root = document.getElementById("game");
  var story = window.STORY;
  if (!root || !story) return;

  var KEY = "cyoa:" + story.id;
  var game = null;

  // Storage can be blocked (private browsing, strict settings). The game still works without it.
  function load() {
    try {
      var g = JSON.parse(localStorage.getItem(KEY));
      if (g && g.version === story.version && story.scenes[g.scene] && g.state) return g;
    } catch (e) {}
    return null;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(game)); } catch (e) {} }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) rich(n, text);
    return n;
  }
  // *asterisks* become emphasis and apostrophes are curled; everything else is plain text.
  function rich(node, text) {
    text.replace(/'/g, "\u2019").split(/\*([^*]+)\*/).forEach(function (part, i) {
      if (!part) return;
      if (i % 2) { var em = document.createElement("em"); em.textContent = part; node.appendChild(em); }
      else node.appendChild(document.createTextNode(part));
    });
  }
  function button(label, cls, fn) {
    var b = el("button", cls, label);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function show(nodes, heading) {
    root.replaceChildren.apply(root, nodes.filter(Boolean));
    window.scrollTo(0, 0);
    // Move focus to the new heading so keyboard and screen reader users start at the top.
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }
  function progress(at) {
    if (at) document.documentElement.setAttribute("data-playing", "");
    else document.documentElement.removeAttribute("data-playing");
    document.documentElement.style.setProperty("--progress", at || 0);
  }

  // Optional: story.styleVars(state, scene) returns CSS variables that a theme can draw with.
  function styleVars(s, scene) {
    var v = story.styleVars ? story.styleVars(s, scene) : {};
    Object.keys(v).forEach(function (k) { document.documentElement.style.setProperty(k, v[k]); });
  }

  // A scene's "mood" lets the theme change its look partway through a story.
  function mood(m) { document.documentElement.setAttribute("data-mood", m || ""); }

  // Lines starting "> " are grouped into a letter. Lines starting ">> " are grouped into a
  // report, where "label | value" makes a row.
  function fillProse(prose, lines) {
    var box = null, kind = "";
    lines.forEach(function (line) {
      var k = line.indexOf(">> ") === 0 ? "report" : line.indexOf("> ") === 0 ? "letter" : "";
      if (k !== kind) { box = k ? el(k === "letter" ? "blockquote" : "dl", k) : null; if (box) prose.append(box); kind = k; }
      if (!k) return prose.append(el("p", "", line));
      if (k === "letter") return box.append(el("p", "", line.slice(2)));
      var row = line.slice(3).split(" | "), div = el("div");
      div.append(el("dt", "", row[0]), el("dd", "", row[1]));
      box.append(div);
    });
  }

  // Optional on-screen counter. story.meter(state, scene) returns { label, value, lights } or null.
  var lightsBefore = 0;
  function meter(scene, s) {
    var m = story.meter && story.meter(s, scene);
    if (!m) return null;
    var box = el("div", "meter"), jar = el("div", "jar");
    jar.setAttribute("aria-hidden", "true");
    for (var i = 0; i < m.lights; i++) {
      var light = el("i");
      if (i >= lightsBefore) { light.className = "new"; light.style.animationDelay = (i - lightsBefore) * Math.min(90, 1400 / (m.lights - lightsBefore)) + "ms"; }
      jar.append(light);
    }
    lightsBefore = m.lights;
    box.append(el("p", "", m.label + ": " + m.value), jar);
    return box;
  }

  function title(moveFocus) {
    var saved = load();
    progress(0);
    mood("");
    styleVars(story.state, {});
    var h = el("h1", "game-title", story.title);
    var box = el("div", "start");
    if (saved) {
      var finished = story.scenes[saved.scene].ending;
      box.append(
        button(finished ? "See your ending" : "Continue", "choice primary", function () { game = saved; render(); }),
        button("Start over", "choice", begin)
      );
    } else box.append(button("Begin", "choice primary", begin));
    var nodes = [h].concat(story.intro.map(function (p) { return el("p", "", p); }), box);
    if (story.note) nodes.push(el("p", "note", story.note));
    show(nodes, moveFocus && h);
  }

  function begin() { lightsBefore = 0; game = newGame(story); save(); render(); }

  function render() {
    var scene = story.scenes[game.scene];
    var s = game.state;
    progress(scene.at);
    mood(scene.mood);
    styleVars(s, scene);
    // Optional line above the heading, from story.status(state, scene), such as "Step 3 of 8".
    var status = story.status ? el("p", "status", story.status(s, scene)) : null;
    var h = el(scene.ending ? "h1" : "h2", scene.ending ? "ending-title" : "chapter", scene.ending ? "Your Ending: " + scene.title : story.chapters[scene.chapter]);
    var prose = el("div", scene.pass ? "prose pass" : "prose");
    fillProse(prose, resolveText(scene.text, s));
    if (scene.ending) return show([status, h, prose].concat(endMatter()), h);

    var list = el("div", "choices");
    list.setAttribute("role", "group");
    list.setAttribute("aria-label", scene.prompt ? scene.prompt : "What do you do?");
    var prompt = scene.prompt ? el("p", "prompt", scene.prompt) : null;
    availableChoices(scene, s).forEach(function (c) {
      list.append(button(c.label, "choice", function () {
        game = applyChoice(story, game, c);
        save();
        render();
      }));
    });
    show([status, h, prose, meter(scene, s), prompt, list], h);
  }

  function endMatter() {
    var recap = el("section", "recap");
    recap.append(el("h2", "", "How your choices shaped the story"));
    summary(story, game).forEach(function (p) { recap.append(el("p", "", p)); });
    return [recap, checklist(), poll(), button("Play again from the beginning", "choice", begin)];
  }

  // Optional debrief. story.checklist(state, endingId) returns { title, items: [{ name, note, state }] },
  // where state is "found", "missed" or "unreached" (the story ended before the player got there).
  var MARKS = { found: "Found", missed: "Missed", unreached: "Not reached" };
  function checklist() {
    var c = story.checklist && story.checklist(game.state, game.scene);
    if (!c) return null;
    var box = el("section", "checklist"), list = el("ul");
    box.append(el("h2", "", c.title));
    c.items.forEach(function (item) {
      var li = el("li", item.state);
      li.append(el("span", "mark", MARKS[item.state]), el("strong", "", item.name), el("span", "why", item.note));
      list.append(li);
    });
    var found = c.items.filter(function (i) { return i.state === "found"; }).length;
    box.append(el("p", "tally", "You found " + found + " of " + c.items.length + "."), list);
    return box;
  }

  // Optional exit poll. story.poll = { url, title, intro, questions: [{ entry, text, detail?, low, high }] }.
  // Each question is a 1-5 rating. Answers are posted to a Google Form's formResponse address.
  function poll() {
    var p = story.poll;
    if (!p) return null;
    var form = el("form", "poll");
    form.noValidate = true;
    form.append(el("h2", "", p.title || "Before you go"));
    if (p.intro) form.append(el("p", "poll-intro", p.intro));
    p.questions.forEach(function (q, i) {
      var set = el("fieldset", "rating");
      set.append(el("legend", "", q.text));
      if (q.detail) set.append(el("p", "rating-detail", q.detail));
      var scale = el("div", "scale");
      for (var v = 1; v <= 5; v++) {
        var label = el("label"), radio = document.createElement("input");
        radio.type = "radio"; radio.name = q.entry; radio.value = String(v);
        label.append(radio, el("span", "", String(v)));
        scale.append(label);
      }
      var ends = el("p", "scale-ends");
      ends.id = "poll-ends-" + i;
      ends.append(el("span", "", "1 = " + q.low), el("span", "", "5 = " + q.high));
      set.setAttribute("aria-describedby", ends.id);
      set.append(scale, ends);
      form.append(set);
    });
    var error = el("p", "poll-error");
    error.setAttribute("role", "alert");
    var send = el("button", "choice primary", "Send my answers");
    send.type = "submit";
    form.append(error, send);
    form.addEventListener("change", function () { error.textContent = ""; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new URLSearchParams(), missing = false;
      p.questions.forEach(function (q) {
        var picked = form.querySelector('input[name="' + q.entry + '"]:checked');
        if (picked) data.append(q.entry, picked.value); else missing = true;
      });
      if (missing) { error.textContent = "Please answer every question first."; return; }
      send.disabled = true;
      send.textContent = "Sending…";
      // Google Forms doesn't allow reading its reply from another site, so a sent request counts as success.
      fetch(p.url, { method: "POST", mode: "no-cors", body: data }).then(function () {
        var thanks = el("p", "poll-thanks", "Thank you! Your answers were sent to the game's makers.");
        form.replaceChildren(form.firstChild, thanks);
        thanks.tabIndex = -1;
        thanks.focus();
      }, function () {
        send.disabled = false;
        send.textContent = "Send my answers";
        error.textContent = "That didn't send. Check your internet connection and try again.";
      });
    });
    return form;
  }

  title(false);
})();
