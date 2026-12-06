/* Shared game engine. Each game supplies window.STORY (see last-broadcast/story.js).
   Nothing leaves the player's browser: progress is kept in localStorage only. */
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
    var h = el(scene.ending ? "h1" : "h2", scene.ending ? "ending-title" : "chapter", scene.ending ? "Your Ending: " + scene.title : story.chapters[scene.chapter]);
    var prose = el("div", "prose");
    fillProse(prose, resolveText(scene.text, s));
    if (scene.ending) return show([h, prose].concat(endMatter(scene)), h);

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
    show([h, prose, meter(scene, s), prompt, list], h);
  }

  function endMatter(scene) {
    var recap = el("section", "recap");
    recap.append(el("h2", "", "How your choices shaped the story"));
    summary(story, game).forEach(function (p) { recap.append(el("p", "", p)); });
    var talk = el("section", "talk");
    talk.append(el("h2", "", "To discuss"));
    var ol = el("ol");
    scene.questions.concat(story.questions).forEach(function (q) { ol.append(el("li", "", q)); });
    talk.append(ol);
    return [recap, talk, button("Play again from the beginning", "choice", begin)];
  }

  title(false);
})();
