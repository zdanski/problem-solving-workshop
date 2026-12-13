/* THE LAST SHIFT
   A student game, built from the students' two sheets: the "Plan Your Game" worksheet (endings, variables)
   and their notes (prompt, idea, choices, conditions, flowchart).
   The students gave directions but no amounts, so the numbers below were proposed and approved by their teacher.
   People are named only by the roles the students gave them.

   To edit the story, change the words inside the quotation marks and reload the page.
   - Each choice's "fx" is [exhaustion, trust, energy] changes.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   Meters (0 to 100, all shown on screen): [exhaustion] starts at 40, [coworkerTrust] at 50, [energy] at 50.
   Conditions: exhaustion 80+ removes dialogue options and closes the part-time exit; exhaustion 100 ends the game.
   Trust 70+ means a nurse offers help; trust 30 or less means your coworker avoids you. */
(function () {
  const clamp = v => Math.max(0, Math.min(100, v));
  const sign = n => (n > 0 ? "+" : n < 0 ? "−" : "±") + Math.abs(n);
  // A choice that changes the three meters and notes the change for the recap
  function pick(label, fx, to, extra) {
    return Object.assign({ label, to, apply: s => {
      const before = [s.exhaustion, s.trust, s.energy];
      s.exhaustion = clamp(s.exhaustion + fx[0]);
      s.trust = clamp(s.trust + fx[1]);
      s.energy = clamp(s.energy + fx[2]);
      const d = [s.exhaustion - before[0], s.trust - before[1], s.energy - before[2]];
      s.log = (s.log || []).concat(label + ": exhaustion " + sign(d[0]) + ", trust " + sign(d[1]) + ", energy " + sign(d[2]) + ".");
    } }, extra || {});
  }
  // After each choice: if exhaustion has reached 100, the critical exhaustion event happens
  const next = to => [
    { when: s => s.exhaustion >= 100, label: "Keep going", to: "collapse" },
    { when: s => s.exhaustion < 100, label: "Next", to }
  ];

  const scenes = {};

  // ---------- Choice 1: the waiting room ----------
  scenes.c1 = {
    chapter: 1, at: 1, clock: "23:00",
    prompt: "Who do you see first?",
    text: [
      "You're an emergency room doctor at a modern hospital, starting another night shift. You've worked several nights in a row.",
      "The waiting room is full of patients waiting for a checkup. Some are serious, and they'll drain you. Some are less serious, and won't drain you as much."
    ],
    choices: [
      pick("Select the patient who looks more serious", [25, 10, -15], "c1-serious"),
      pick("Select the patient who looks less serious", [10, -15, -5], "c1-less"),
      pick("Sit on the couch and lower your exhaustion", [-15, -15, 10], "c1-couch")
    ]
  };
  scenes["c1-serious"] = { chapter: 1, at: 1, clock: "23:40", pass: true,
    text: ["You take the patient who looks worst. It's the right call, and the nurses notice. It also takes everything you have."],
    choices: next("c2") };
  scenes["c1-less"] = { chapter: 1, at: 1, clock: "23:40", pass: true,
    text: ["You take the easier case. It goes quickly, but a nurse glances at the patient still waiting and says nothing."],
    choices: next("c2") };
  scenes["c1-couch"] = { chapter: 1, at: 1, clock: "23:40", pass: true,
    text: ["You sit on the couch and close your eyes for a few minutes. You feel a little better. The waiting room doesn't get any emptier."],
    choices: next("c2") };

  // ---------- Choice 2: two serious patients ----------
  scenes.c2 = {
    chapter: 2, at: 2, clock: "01:30",
    prompt: "Who do you treat first?",
    text: [
      "There are two serious patients on hospital beds, side by side.",
      "One has a lung disease. The other is suffering from severe migraines."
    ],
    choices: [
      pick("Treat the lung disease patient first", [20, 10, -10], "c2-lung"),
      pick("Treat the migraine patient first", [15, -5, -10], "c2-migraine"),
      pick("Try to help both patients equally at the same time", [30, 0, -20], "c2-both")
    ]
  };
  scenes["c2-lung"] = { chapter: 2, at: 2, clock: "02:15", pass: true,
    text: ["You start with the patient who's struggling to breathe. The nurses move with you without being asked."],
    choices: next("c3") };
  scenes["c2-migraine"] = { chapter: 2, at: 2, clock: "02:15", pass: true,
    text: ["You start with the migraine patient. Behind you, the other patient's breathing gets louder, and a nurse steps in to cover."],
    choices: next("c3") };
  scenes["c2-both"] = { chapter: 2, at: 2, clock: "02:15", pass: true,
    text: ["You go back and forth between the two beds, trying to do everything at once. Both patients are stable by the end, and you're running on empty."],
    choices: next("c3") };

  // ---------- Choice 3: a coworker on break (their conditions decide which options appear) ----------
  const tired = s => s.exhaustion >= 80;
  const avoided = s => s.trust <= 30;
  scenes.c3 = {
    chapter: 3, at: 3, clock: "03:00",
    prompt: "What do you do?",
    text: [
      "After finishing up with the patients, you have time to relax and catch up with one of your coworkers in the employee break room.",
      { when: s => avoided(s), text: "But when you walk in, your coworker picks up their coffee and leaves. Nobody seems to want to talk to you tonight." },
      { when: s => !avoided(s) && tired(s), text: "Your coworker looks at you for a long moment. “Are you okay? You look terrible.” You try to answer, but the words won't line up." },
      { when: s => !avoided(s) && s.trust >= 70, text: "A nurse sits down next to you. “You've been carrying this whole shift. Let me cover your next patient.”" },
      { when: s => s.exhaustion < 80, text: "It's halfway through the night. You could also ask to switch to part-time and leave early." },
      { when: s => tired(s), text: "Halfway through the night, you think about asking to go part-time. You're too tired to work out how to say it." }
    ],
    choices: [
      pick("Talk about their personal life", [5, 20, -5], "c3-personal", { when: s => !avoided(s) && !tired(s) }),
      pick("Talk about work", [10, 10, 0], "c3-work", { when: s => !avoided(s) }),
      pick("Accept the nurse's help", [-20, 10, 0], "c3-help", { when: s => !avoided(s) && s.trust >= 70 }),
      pick("Don't interact with your coworker, and just get a drink of water", [-5, -10, 5], "c3-water"),
      { label: "Switch to part-time and leave work early", when: s => s.exhaustion < 80, to: "parttime",
        apply: s => { s.log = (s.log || []).concat("Switch to part-time and leave work early."); } }
    ]
  };
  scenes["c3-personal"] = { chapter: 3, at: 3, clock: "03:30", pass: true,
    text: ["You ask about their family. They show you photos, and for a few minutes you both laugh. It feels like a real break."],
    choices: next("c4") };
  scenes["c3-work"] = { chapter: 3, at: 3, clock: "03:30", pass: true,
    text: ["You talk through the night's cases together. It's useful, but it doesn't feel much like a break."],
    choices: next("c4") };
  scenes["c3-help"] = { chapter: 3, at: 3, clock: "03:30", pass: true,
    text: ["You say yes. The nurse takes your next patient, and you get a few quiet minutes to breathe."],
    choices: next("c4") };
  scenes["c3-water"] = { chapter: 3, at: 3, clock: "03:30", pass: true,
    text: ["You fill a cup at the water cooler and drink it standing up, not looking at anyone."],
    choices: next("c4") };

  // ---------- Choice 4: the vending machine ----------
  const drink = (name, energy) => pick(name, [0, 0, energy], "dawn");
  scenes.c4 = {
    chapter: 4, at: 4, clock: "05:00",
    prompt: "Which one do you want to purchase?",
    text: ["You approach a vending machine inside the office. It's stocked with different energy drinks."],
    choices: [drink("Red Bull", 15), drink("Monster", 20), drink("5-hour ENERGY", 25), drink("Hyde Xtreme", 30)]
  };

  // ---------- End of the night ----------
  scenes.dawn = {
    chapter: 5, at: 5, clock: "07:00", pass: true,
    text: ["The sky outside the ambulance bay turns gray, then pale. The day shift starts to arrive."],
    choices: [
      { when: s => s.energy >= 70, label: "Next", to: "double" },
      { when: s => s.energy < 70 && s.trust >= 70, label: "Next", to: "another" },
      { when: s => s.energy < 70 && s.trust < 70, label: "Next", to: "another-plain" }
    ]
  };
  scenes.collapse = {
    chapter: 5, at: 5, clock: "--:--", pass: true,
    text: ["The room tilts. You sit down for just a second, and the beeping of the monitors fades away."],
    choices: [{ label: "Next", to: "fired" }]
  };

  // ---------- Endings (from the students' Endings page) ----------
  scenes.fired = { ending: true, at: 5, clock: "--:--", mood: "fired", title: "Last Run",
    text: ["You've reached your maximum exhaustion level, and you fall asleep on the job. You're fired.",
      "*When you have high exhaustion levels in real life, it lowers your ability to choose the right decision.*"] };
  scenes.another = { ending: true, at: 5, clock: "07:00", mood: "dawn", title: "Another Day Left",
    text: ["You've made it through the night, and your coworkers trust you completely. They decide the test is over. You can come back to work again for another shift.",
      "*Earning your coworkers' trust helps you not only in your job, but in making new friends. Balancing your exhaustion level helps you make decisions.*"] };
  scenes["another-plain"] = { ending: true, at: 5, clock: "07:00", mood: "dawn", title: "Another Day Left",
    text: ["You've made it through the night. You can come back to work again for another shift.",
      "*Balancing your exhaustion level helps you make decisions.*"] };
  scenes.double = { ending: true, at: 5, clock: "07:00", mood: "day", title: "Double Shift",
    text: ["You have so much energy that you decide you're ready to take on another shift. You make it through the day shift too, and get paid overtime.",
      "*Hospital workers can be night and day animals, able to work two shifts, in the day and the night.*"] };
  scenes.parttime = { ending: true, at: 5, clock: "03:00", mood: "exit", title: "Switch to Part-Time",
    text: ["It's getting too tiring and hard. You decide to switch to part-time, and you leave work early.",
      "*People have their limits. They can tap out of their jobs and make them part-time.*"] };

  // ---------- After the ending ----------
  function summary(s, ending) {
    const why = {
      fired: "Your exhaustion reached 100, which triggers the critical exhaustion event.",
      another: "Your energy was under 70, and your trust was " + s.trust + " (70 or more).",
      "another-plain": "Your energy was under 70 and your trust was under 70. The students' endings don't cover this case, so you get a plainer version of Another Day Left.",
      double: "Your energy was " + s.energy + " (70 or more) at the end of the night.",
      parttime: "You took the part-time exit halfway through the night. It's only offered while exhaustion is under 80."
    }[ending];
    return [
      "You finished with exhaustion " + s.exhaustion + ", trust " + s.trust + ", and energy " + s.energy + ". " + why,
      "How each choice changed your meters:\n" + (s.log || []).join("\n"),
      "The students' idea mentions “a certain quota to reach” by the end of the night, but never says what it is, so the game doesn't track one."
    ];
  }

  // ---------- The monitor: meters, clock, and how tired the page looks (see theme.css) ----------
  function styleVars(s, scene) {
    return {
      "--ex": s.exhaustion, "--trust": s.trust, "--energy": s.energy,
      "--clock": "\"" + (scene.clock || "23:00") + "\""
    };
  }

  window.STORY = {
    summary, styleVars,
    id: "last-shift",
    version: 1,
    title: "The Last Shift",
    intro: ["You're an ER doctor starting another night shift after several in a row. Every patient costs you something. The more exhausted you get, the fewer choices you have."],
    note: "About three minutes. Your choices are final.",
    start: "c1",
    state: { exhaustion: 40, trust: 50, energy: 50, log: [] },
    chapters: { 1: "The Waiting Room", 2: "Side by Side", 3: "The Break Room", 4: "The Vending Machine", 5: "End of Shift" },
    scenes,
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSeU74TtHjMtxb3dnn2bV_4j6XPNzJCbYIccNtHpCANaTX_AiA/formResponse",
      title: "Before you go",
      intro: "Three quick questions for the people who made this game. Your answers are anonymous.",
      questions: [
        { entry: "entry.772700055", text: "How engaging was this game?", low: "Didn't keep my attention", high: "Very engaging" },
        { entry: "entry.1924740044", text: "How creative was this game?", low: "Not at all creative", high: "Very creative" },
        { entry: "entry.2105258618", text: "How well did this game achieve its purpose?",
          detail: "Its purpose: “A CYOA with an Exhaustion Counter that disables dialogue options and escape routes as it rises, teaching players about sleep deprivation's impact on decision-making in high-stakes professions.”",
          low: "Didn't teach me anything", high: "Taught me a lot" }
      ]
    }
  };
})();
