/* COMPETING DEMANDS
   A student game, built exactly from the student's worksheet ("Plan Your Game: Story and Logic").
   People are named only by the roles the student gave them.

   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - Each choice's "add" is its point changes from the worksheet's Choices page.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   Scores (all start at 0, shown on screen): [athletic], [academic], [social], [parents] (relationship with parents), [energy].
   The endings are checked in the worksheet's order; the first match wins. Nothing checks [energy]. */
(function () {
  const scenes = {};

  // ---------- Choice 1 ----------
  scenes.c1 = {
    chapter: 1, at: 1, mood: "c1",
    prompt: "What do you do?",
    text: [
      "You're a student athlete at a high school in Munich. You have to balance academics, your social life, your relationship with your parents, and athletics.",
      "It's time for your least favorite class. Your friend leans over: “Yo, do you wanna skip class?”"
    ],
    choices: [
      { label: "Skip class with your friend", add: { academic: -15, parents: -15, social: 15 }, to: "c2" },
      { label: "Go to class", add: { academic: 15 }, to: "c2" },
      { label: "Try to convince your friends not to skip class as well", add: { social: -10, academic: 20 }, to: "c2" }
    ]
  };

  // ---------- Choice 2 ----------
  scenes.c2 = {
    chapter: 2, at: 2, mood: "c2",
    prompt: "Where do you go?",
    text: [
      "Friday night. There's a huge party, and everyone from your school will be there.",
      "But you have a soccer game that night."
    ],
    choices: [
      { label: "Go to the soccer game", add: { athletic: 15, social: -15, energy: 10, parents: 10 }, to: "c3" },
      { label: "Go to the party", add: { social: 15, athletic: -15, energy: 10, parents: -10 }, to: "c3" },
      { label: "Go to both", add: { athletic: 10, social: 10, energy: -10 }, to: "c3" }
    ]
  };

  // ---------- Choice 3 ----------
  scenes.c3 = {
    chapter: 3, at: 3, mood: "c3",
    prompt: "What do you do?",
    text: [
      "You get in a fight with your parents about going out with your friends. They send you upstairs."
    ],
    choices: [
      { label: "Sneak out", add: { social: 15, parents: -15 }, to: "c4" },
      { label: "Study", add: { academic: 15 }, to: "c4" },
      { label: "Watch soccer videos", add: { athletic: 15 }, to: "c4" }
    ]
  };

  // ---------- Choice 4 ----------
  scenes.c4 = {
    chapter: 4, at: 4, mood: "c4",
    prompt: "Where do you spend the weekend?",
    text: [
      "It all lands on the same weekend.",
      "You could go to the game, where you could get scouted and recruited for college. You could take the Abitur exams. Or you could skip the test and the game, and go to the city with your friends for the weekend."
    ],
    choices: [
      { label: "Go to the soccer game", add: { athletic: 15 }, to: "later" },
      { label: "Go take the Abitur exams", add: { academic: 15 }, to: "later" },
      { label: "Go to the city with friends", add: { social: 15 }, to: "later" }
    ]
  };

  // ---------- Ending check: the worksheet's conditions, in order ----------
  const e1 = s => s.athletic >= 30;
  const e2 = s => !e1(s) && s.academic >= 35;
  const e3 = s => !e1(s) && !e2(s) && s.social >= 30 && s.parents <= -1;
  const e4 = s => !e1(s) && !e2(s) && !e3(s) && s.athletic >= 15 && s.academic >= 15 && s.social >= 15 && s.parents >= 0;
  const e5 = s => !e1(s) && !e2(s) && !e3(s) && !e4(s);
  scenes.later = {
    chapter: 5, at: 5, pass: true,
    text: ["Years go by. Every choice you made adds up."],
    choices: [
      { when: e1, label: "Five years later", to: "semipro" },
      { when: e2, label: "Five years later", to: "toptier" },
      { when: e3, label: "Five years later", to: "lowjob" },
      { when: e4, label: "Five years later", to: "juggle" },
      { when: e5, label: "Five years later", to: "homeless" }
    ]
  };

  // ---------- Endings (from the student's Endings page) ----------
  scenes.semipro = { ending: true, at: 5, mood: "athletic", title: "Semi-Pro Soccer Player",
    text: ["You're a semi-pro soccer player.",
      "*You chose to prioritize athletics over social life and school. This shows what can happen when you make certain decisions.*"] };
  scenes.toptier = { ending: true, at: 5, mood: "academic", title: "Top of the Class",
    text: ["You finish at the top of your class and get into a top university.",
      "*You chose to prioritize academics over sports and social life. This teaches how important choosing to focus on school can be.*"] };
  scenes.lowjob = { ending: true, at: 5, mood: "social", title: "No College",
    text: ["You don't go to college, and you end up in a low-paying job.",
      "*This shows what can happen when you prioritize social life over academics and sports.*"] };
  scenes.juggle = { ending: true, at: 5, mood: "balanced", title: "A Little of Everything",
    text: ["You play low-level college soccer. You have a lot of friends, and a good relationship with your parents.",
      "*This shows what happens when you try to juggle everything.*"] };
  scenes.homeless = { ending: true, at: 5, mood: "homeless", title: "Homeless",
    text: ["You have no home.",
      "*This shows the long-term effects of bad decisions.*"] };

  // ---------- After the ending ----------
  const sign = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);
  function summary(s, ending) {
    const why = {
      semipro: "Athletic was " + s.athletic + ", and 30 or more makes you a semi-pro soccer player. This rule is checked first.",
      toptier: "Athletic was under 30, and Academic was " + s.academic + ". 35 or more puts you at the top of the class.",
      lowjob: "Athletic was under 30 and Academic under 35. Social was " + s.social + " (30 or more) and Parents was " + s.parents + " (−1 or lower), so you didn't go to college.",
      juggle: "No single score was high enough for endings 1–3, but Athletic, Academic and Social were all 15 or more and Parents was 0 or more, so you juggled everything.",
      homeless: "Your scores didn't match any of the other four endings, so you ended up homeless."
    }[ending];
    // How close you came to each ending, in the order they're checked
    const mark = ok => (ok ? "✓ " : "✗ ");
    const near = [
      mark(s.athletic >= 30) + "Semi-Pro Soccer Player needs Athletic 30. You had " + s.athletic + ".",
      mark(s.academic >= 35) + "Top of the Class needs Academic 35. You had " + s.academic + ".",
      mark(s.social >= 30 && s.parents <= -1) + "No College needs Social 30 and Parents −1 or lower. You had Social " + s.social + " and Parents " + s.parents + ".",
      mark(s.athletic >= 15 && s.academic >= 15 && s.social >= 15 && s.parents >= 0) + "A Little of Everything needs Athletic, Academic and Social 15 each, and Parents 0 or more. You had " +
        s.athletic + ", " + s.academic + ", " + s.social + " and " + s.parents + ".",
      "Homeless is what's left if none of these match."
    ].join("\n");
    return [
      "Your final scores: Athletic " + sign(s.athletic) + ", Academic " + sign(s.academic) + ", Social " + sign(s.social) + ", Parents " + sign(s.parents) + ", Energy " + sign(s.energy) + ".",
      why,
      "How close you came to each ending, checked in this order:\n" + near,
      "The game also tracked [energy], but no ending ever checks it."
    ];
  }

  // ---------- The scoreboard (set as CSS variables; see theme.css) ----------
  const KEYS = ["athletic", "academic", "social", "parents", "energy"];
  let prev = null, flip = {};
  function styleVars(s, scene) {
    const v = { "--step": scene.ending ? 5 : (scene.chapter || 0) };
    KEYS.forEach(k => {
      const n = s[k] || 0;
      v["--" + k] = n;
      // Make a bar flash when its score changes
      if (prev && prev[k] !== n) flip[k] = !flip[k];
      v["--" + k + "-flash"] = prev && prev[k] !== n ? (flip[k] ? "flash-a" : "flash-b") : "none";
    });
    prev = scene.chapter || scene.ending ? Object.assign({}, s) : null;
    return v;
  }

  window.STORY = {
    summary, styleVars,
    id: "competing-demands",
    version: 1,
    title: "Competing Demands",
    intro: ["Your teacher, your parents, your coach and your friends all want your time. Four choices decide where you end up."],
    note: "About two minutes. Your choices are final.",
    start: "c1",
    state: { athletic: 0, academic: 0, social: 0, parents: 0, energy: 0 },
    chapters: { 1: "Class", 2: "Friday Night", 3: "Sent Upstairs", 4: "The Weekend", 5: "Five Years Later" },
    scenes,
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSfEMikWm2VqxOhQbkgimqJqSZIHIDVUGWs8xuhgoqUH6Ci0Iw/formResponse",
      title: "Before you go",
      intro: "Three quick questions for the people who made this game. Your answers are anonymous.",
      questions: [
        { entry: "entry.772700055", text: "How engaging was this game?", low: "Didn't keep my attention", high: "Very engaging" },
        { entry: "entry.1924740044", text: "How creative was this game?", low: "Not at all creative", high: "Very creative" },
        { entry: "entry.2105258618", text: "How well did this game achieve its purpose?",
          detail: "Its purpose: “A CYOA in which the main character is a high school student with competing demands from their teacher, parents, coach, and friends, where decisions affect time, energy, and trust meters that teaches players about prioritization, boundary-setting, and the opportunity costs of overcommitment when managing finite personal resources.”",
          low: "Didn't teach me anything", high: "Taught me a lot" }
      ]
    }
  };
})();
