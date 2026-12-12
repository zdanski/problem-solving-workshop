/* DANIEL AND RUTH: FACE TO FACE
   A student game, built from the students' "Plan Your Game" worksheet. Decisions made with the
   teacher fill the gaps (Preparation is a scene, Grace's pauses let Daniel correct himself, and so on).

   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - Each choice has a "result" (what happens right after it) and "open" (points added to openness).
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   Variables:
   - open = [openness], how open Ruth is to Daniel. Starts at 0. Strong answer +2, fixing a mistake +1,
     weak answer -1, worst answer -2. Shown on screen as how close Ruth's chair is to the table.
   - The restorative justice principles found are worked out from the choices (see "principles").
   - [sceneNumber] is each scene's "step", shown as "Step 4 of 8".
   Conditions (checked when Grace closes the meeting):
   - IF open >= 9, She'll Sleep Tonight. ELSE IF open >= 3, Some of What She Came For. ELSE She Leaves with Little.
   - Saying Marcus reached for the alarm ends the meeting at once. Saying "Not yet" to the letter ends the game. */
(function () {
  const STEPS = 8;
  const scenes = {};
  // Adds a scene, plus one short "what happened" page for each of its choices
  function scene(id, opts, choices) {
    scenes[id] = Object.assign({ at: opts.step }, opts, {
      choices: choices.map((c, i) => {
        const after = id + "-" + (i + 1);
        scenes[after] = { chapter: opts.chapter, step: opts.step, at: opts.step, pass: true, text: c.result, choices: [{ label: "Next", to: c.to }] };
        return { label: c.label, set: c.set, add: { open: c.open || 0 }, to: after };
      })
    });
  }

  const told = s => s.last === "truth" || s.lastFix === "fix";
  const tookBack = s => s.anger === "right" || s.angerFix === "fix";
  const signed = s => s.amends === "specific";

  scene("letter", { chapter: 1, step: 1, prompt: "What do you tell Grace?", text: [
    "The letter comes through Grace Okafor, a mediator with the state's victim-offender dialogue program.",
    "Ruth Hale has asked to meet you.",
    "You are Daniel Reyes. You're 34. Eleven years ago, you walked into a corner store with a gun. Marcus Hale, 19, was working the register. He handed you the money. You shot him anyway.",
    "Ruth is his mother.",
    "Grace's note says: *This is completely voluntary. You can say yes, or not yet, and nothing changes for you either way. Ruth has questions that only you can answer.*"
  ] }, [
    { label: "Agree to meet Ruth", set: { letter: "yes" }, to: "preparation",
      result: ["You write *yes* on the form, and then sit with your hand on it for a long time."] },
    { label: "Not yet", set: { letter: "no" }, to: "notyet",
      result: ["You write *not yet* on the form, and fold it before you can change your mind."] }
  ]);

  scenes.preparation = {
    chapter: 2, step: 2, at: 2, pass: true,
    text: [
      "Grace visits you three times before the meeting. She doesn't tell you what to say. She asks questions, and then she waits.",
      "“Ruth isn't coming to hear that you're a good person now,” she says. “She's coming for answers. Some of them will be hard to give. Write down the truth, even the parts that make you look bad.”",
      "You fill four index cards. You cross out more than you keep.",
      "“You can bring those in,” says Grace. “Read from them if you need to.”"
    ],
    choices: [{ label: "Go to the meeting", to: "photo" }]
  };

  scene("photo", { chapter: 3, step: 3, prompt: "What do you do?", text: [
    "The meeting room has cinderblock walls the color of mint gum and one window, too high to see out of. There's a table, three chairs, and a box of tissues nobody has opened.",
    "Ruth Hale is smaller than you remember from the trial. Her hair has gone gray. She doesn't look at you.",
    "Grace goes over the ground rules. Anyone can ask for a break. Anyone can end the meeting.",
    "Then Ruth takes a photograph out of her purse and puts it on the table, facing you. It's Marcus in a cap and gown, laughing at something outside the frame."
  ] }, [
    { label: "Listen while Ruth talks about Marcus", set: { photo: "listen" }, open: 2, to: "lastwords",
      result: [
        "You leave your cards where they are. Ruth tells you about Marcus. He was the first in the family to finish high school. He wanted to be a nurse. He did terrible impressions of his little sister Tasha, and Tasha did better ones of him.",
        "She talks for eleven minutes. When she stops, she looks at you for the first time."] },
    { label: "Speak first, and tell her what you've prepared", set: { photo: "speak" }, open: -1, to: "lastwords",
      result: [
        "“Mrs. Hale, I've thought a lot about what I want to say to you,” you begin.",
        "Ruth turns the photo a little further toward you. “This is my son,” she says. “You can talk in a minute.”"] }
  ]);

  scene("lastwords", { chapter: 4, step: 4, prompt: "What do you tell her?", text: [
    "“I need to know something,” Ruth says. “Nobody could tell me. Not the police, not the lawyers. You're the only one who was there.”",
    "“What did Marcus say? Before.”"
  ] }, [
    { label: "Tell her the painful truth", set: { last: "truth" }, open: 2, to: "why",
      result: [
        "“He said, ‘Please, man. I gave you the money. I have a little sister.’”",
        "Ruth makes a sound you'll hear for the rest of your life. Grace slides the tissues across the table. Ruth takes one, and nods.",
        "“That's him,” she says. “Thinking about Tasha.”"] },
    { label: "“He didn't suffer.”", set: { last: "comfort" }, open: -1, to: "why",
      result: [
        "Ruth looks up sharply. “You don't know that,” she says. “You ran.”",
        "She's right. You did."] },
    { label: "“I don't remember.”", set: { last: "lie" }, open: -2, to: "pause-last",
      result: [
        "Ruth stares at you. She waited eleven years to ask that question.",
        "Grace puts her hand flat on the table. “Let's take a moment,” she says."] }
  ]);

  // Grace pauses the meeting. Daniel can fix his mistake (+1).
  scene("pause-last", { chapter: 4, step: 4, prompt: "What do you tell Grace?", text: [
    "Grace walks you out into the hallway and closes the door behind you.",
    "“Daniel,” she says quietly. “Is that true?”"
  ] }, [
    { label: "“No. I remember. I'll tell her.”", set: { lastFix: "fix" }, open: 1, to: "why",
      result: [
        "Back in the room, you tell Ruth what Marcus said: “Please, man. I gave you the money. I have a little sister.”",
        "Ruth closes her eyes. “Why did you lie?”",
        "“Because I didn't want to be the one who said it.”"] },
    { label: "“I don't remember anything.”", set: { lastFix: "stand" }, to: "why",
      result: [
        "Grace looks at you for a long moment. Then she opens the door.",
        "Ruth has put her coat on her lap, ready to go."] }
  ]);

  scene("why", { chapter: 5, step: 5, prompt: "What do you tell her?", text: [
    "Ruth's voice is steadier than yours.",
    "“He gave you the money,” she says. “The police said the drawer was empty. He did everything you asked. So why did you shoot him?”"
  ] }, [
    { label: "Own it, with no excuses", set: { why: "own" }, open: 2, to: "anger",
      result: [
        "“There isn't a reason good enough,” you say. “He did everything right. I chose to pull the trigger. It's the worst thing I've ever done, and I did it.”",
        "Ruth stares at you. “Eleven years,” she says quietly. “Eleven years I've waited for somebody to just say that.”"] },
    { label: "Explain your hard childhood", set: { why: "childhood" }, open: -1, to: "anger",
      result: [
        "You tell her about your father, the foster homes, and the first time somebody put a gun in your hand. It's all true.",
        "“Marcus had a hard childhood too,” Ruth says. “His father left when he was four. He didn't shoot anybody.”"] },
    { label: "Say that Marcus reached for the alarm", set: { why: "blame" }, to: "early",
      result: [
        "“He reached for something under the counter,” you say. “I thought it was the alarm.”",
        "Ruth stands up so fast that her chair falls over. “The camera showed his hands,” she says. “His hands were *up*.”"] }
  ]);

  scene("anger", { chapter: 6, step: 6, prompt: "What do you say?", text: [
    "Ruth is quiet for a while. When she speaks again, she's looking at the photo, not at you.",
    "“I've hated you for eleven years,” she says. “I hated you at Marcus's funeral. I hated you at Tasha's graduation, because he should have been there. I hated you this morning, in the parking lot.”"
  ] }, [
    { label: "“You have every right to.”", set: { anger: "right" }, open: 2, to: "apology",
      result: [
        "Ruth lets out a breath that she seems to have been holding since she sat down. Her shoulders come down an inch.",
        "“I thought you'd argue,” she says."] },
    { label: "“I've changed, ma'am.”", set: { anger: "changed" }, open: -1, to: "apology",
      result: [
        "You tell her about your GED, the anger management classes, and your job in the prison kitchen.",
        "“Good for you,” Ruth says flatly. “Marcus doesn't get to change.”"] },
    { label: "“Could you ever forgive me?”", set: { anger: "forgive" }, open: -2, to: "pause-anger",
      result: ["Ruth looks as if you've slapped her."] }
  ]);

  // Grace steps in. Daniel can fix his mistake (+1).
  scene("pause-anger", { chapter: 6, step: 6, prompt: "What do you say?", text: [
    "Grace leans in before Ruth can answer.",
    "“Daniel,” she says gently. “Nobody owes you forgiveness here. That isn't what this meeting is for. Do you want to take that back?”"
  ] }, [
    { label: "“I'm sorry. I shouldn't have asked you that.”", set: { angerFix: "fix" }, open: 1, to: "apology",
      result: ["Ruth nods, once. “No,” she says. “You shouldn't have.” But she stays in her chair."] },
    { label: "“I just need to know.”", set: { angerFix: "stand" }, to: "apology",
      result: ["“Then you'll have to keep needing,” Ruth says."] }
  ]);

  scene("apology", { chapter: 7, step: 7, prompt: "How do you apologize?", text: [
    "Grace asks whether there's anything you want to say to Ruth.",
    "You look down at your last index card. It says SORRY, underlined twice."
  ] }, [
    { label: "Name exactly what you took from her", set: { apology: "specific" }, open: 2, to: "whatnow",
      result: [
        "“I'm sorry I killed your son,” you say. “I took Marcus's whole life. I took him from you, and from Tasha. I took eleven years of your sleep. I can't give any of it back, and I'm sorry.”",
        "Ruth doesn't say it's okay. She doesn't say anything. But she keeps looking at you."] },
    { label: "“I'm sorry, but…”", set: { apology: "but" }, open: -1, to: "whatnow",
      result: [
        "“I'm sorry, Mrs. Hale. I really am. But I was a different person back then. I was just a kid myself.”",
        "Ruth's mouth tightens. “Everything before the *but* doesn't count,” she says. “My mother taught me that.”"] }
  ]);

  scene("whatnow", { chapter: 8, step: 8, prompt: "What do you tell her?", text: [
    "“So what now?” Ruth asks. “You'll get out someday. What are you going to do to make any of this right?”"
  ] }, [
    { label: "Offer specific amends, and let her choose", set: { amends: "specific" }, open: 2, to: "close",
      result: [
        "You tell her what you can do. You can write Tasha a letter, if she ever wants one. You can tell the parole board everything you've told Ruth today. And the money from your kitchen job can go to the nursing scholarship the family started in Marcus's name.",
        "“Not the letter,” says Ruth. “Not yet. The rest, yes.”",
        "Grace writes it all down, and you both sign."] },
    { label: "“Whatever you want.”", set: { amends: "whatever" }, open: -1, to: "close",
      result: ["Ruth sighs. “I don't know what I want,” she says. “That's the whole problem. I came here so you could tell me something.”"] },
    { label: "“I'm already doing my time.”", set: { amends: "time" }, open: -2, to: "close",
      result: ["“Your time is what the state wanted,” Ruth says. “I'm asking what *you* owe *me*.”", "You don't have an answer."] }
  ]);

  // The openness check: one condition decides how Ruth leaves.
  scenes.close = {
    chapter: 8, step: 8, at: 8, pass: true,
    text: ["Grace thanks you both, and says that the meeting is over.", "Ruth puts the photo back in her purse."],
    choices: [
      { when: s => s.open >= 9, label: "Next", to: "sleep" },
      { when: s => s.open >= 3 && s.open < 9, label: "Next", to: "some" },
      { when: s => s.open < 3, label: "Next", to: "little" }
    ]
  };

  // ---------- Endings ----------
  scenes.sleep = {
    ending: true, at: 9, chapter: 9, mood: "warm", title: "She'll Sleep Tonight",
    text: [
      "At the door, Ruth stops.",
      "“I don't forgive you,” she says. “I want you to know that. Maybe I never will.”",
      "“But I know what happened now. I know what he said.” She holds her purse a little tighter. “I think I'll sleep tonight. I haven't, really. Not in eleven years.”",
      { when: signed, text: "Two months later, Grace sends you a note. *Ruth asked me to tell you that the scholarship has its first student.*" },
      "You never see Ruth Hale again. You think about her every day."
    ]
  };
  scenes.some = {
    ending: true, at: 9, chapter: 9, title: "Some of What She Came For",
    text: [
      "Ruth gathers her things slowly.",
      "“Thank you for meeting me,” she says. It sounds like she means about half of it.",
      "She got some of the answers she came for, but not all of them. On the drive home, she'll keep returning to the questions you didn't really answer.",
      { when: signed, text: "At least you signed the agreement. That's something you can do." },
      "Grace tells you later that Ruth might want to meet again someday. She doesn't promise."
    ]
  };
  scenes.little = {
    ending: true, at: 9, chapter: 9, mood: "cold", title: "She Leaves with Little",
    text: [
      "Ruth stands up before Grace has finished speaking.",
      "“I don't know why I came,” she says, to no one in particular.",
      "Ruth came for the truth and an apology. What she got was a man protecting himself. After eleven years, she still has to carry all of it on her own."
    ]
  };
  scenes.early = {
    ending: true, at: 9, chapter: 5, mood: "cold", title: "The Meeting Ends Early",
    text: [
      "Grace ends the meeting. Ruth is already in the hallway.",
      "Through the door you can hear her crying, and then you can't.",
      "There won't be a second meeting. Grace says Ruth asked her to pass on one thing: *His hands were up.*",
      "You blamed the person you hurt. That's the one thing a meeting like this can't survive."
    ]
  };
  scenes.notyet = {
    ending: true, at: 9, chapter: 1, mood: "cold", title: "Not Yet",
    text: [
      "Grace doesn't argue. “That's a real answer,” she says. “It's yours to give. If it ever changes, write to me.”",
      "Somewhere across the city, Ruth Hale gets a phone call. She puts the photo back in a drawer.",
      "Restorative justice only works when both people choose it. Today, you didn't. Maybe someday you will."
    ]
  };

  // ---------- After the ending ----------
  const points = n => n > 0 ? "+" + n : n === 0 ? "no change" : String(n).replace("-", "−");
  function summary(s, ending) {
    if (ending === "notyet") return [
      "You chose not to meet Ruth. That was allowed: the meeting only happens if both people agree to it.",
      "Because the meeting never happened, Ruth's questions are still unanswered, and none of your other choices were tested."
    ];
    const lines = [];
    lines.push({ listen: "You listened while Ruth talked about Marcus (" + points(2) + ").", speak: "You spoke before Ruth had finished showing you her son (" + points(-1) + ")." }[s.photo]);
    lines.push({ truth: "You told her Marcus's last words (" + points(2) + ").", comfort: "You told her he didn't suffer, which you couldn't know (" + points(-1) + ").", lie: "You said you didn't remember Marcus's last words (" + points(-2) + ")." }[s.last]);
    if (s.lastFix) lines.push(s.lastFix === "fix" ? "When Grace paused the meeting, you corrected yourself and told the truth (" + points(1) + ")." : "When Grace paused the meeting, you stood by the lie (no change).");
    if (s.why === "blame") return [
      "The game was tracking [openness], how open Ruth was to you. It was shown by how close her chair was to the table, and it went up with honest answers and down with excuses.",
      lines.join(" "),
      "Then you said Marcus reached for the alarm. Blaming the person you hurt ended the meeting at once, before Ruth could ask anything else."
    ];
    lines.push({ own: "You owned the shooting, with no excuses (" + points(2) + ").", childhood: "You explained it with your childhood, which sounded like an excuse (" + points(-1) + ")." }[s.why]);
    lines.push({ right: "You told Ruth she had every right to hate you (" + points(2) + ").", changed: "You answered her anger by talking about how you've changed (" + points(-1) + ").", forgive: "You asked Ruth to forgive you (" + points(-2) + ")." }[s.anger]);
    if (s.angerFix) lines.push(s.angerFix === "fix" ? "When Grace stepped in, you took it back (" + points(1) + ")." : "When Grace stepped in, you asked again (no change).");
    lines.push({ specific: "You apologized for exactly what you took from her (" + points(2) + ").", but: "You said “I'm sorry, but…” (" + points(-1) + ")." }[s.apology]);
    lines.push({ specific: "You offered specific amends and let her choose (" + points(2) + ").", whatever: "You told her “whatever you want”, which handed the work back to her (" + points(-1) + ").", time: "You said you were already doing your time (" + points(-2) + ")." }[s.amends]);
    const result = {
      sleep: "Ruth's openness ended at " + String(s.open).replace("-", "\u2212") + ". It needed to be 9 or more for her to leave with what she came for.",
      some: "Ruth's openness ended at " + String(s.open).replace("-", "\u2212") + ". That's 3 or more, so she left with some answers, but she needed 9 or more for all of them.",
      little: "Ruth's openness ended at " + String(s.open).replace("-", "\u2212") + ". It needed to be at least 3 for her to leave with any of what she came for."
    }[ending];
    return ["The game was tracking [openness], how open Ruth was to you. It was shown by how close her chair was to the table, and it went up with honest answers and down with excuses.", lines.join(" "), result];
  }

  // The debrief: which restorative justice principles the player's choices revealed.
  const PRINCIPLES = [
    { name: "Participation is voluntary", found: s => !!s.letter, reached: () => true,
      note: "A meeting only works if both people choose it. Saying yes and saying not yet are both real answers." },
    { name: "Listen to the person harmed", found: s => s.photo === "listen", reached: s => !!s.photo,
      note: "The meeting starts with Ruth and Marcus, not with what Daniel wants to say." },
    { name: "The person harmed needs the truth", found: told, reached: s => !!s.last,
      note: "Ruth came for answers only Daniel could give, even painful ones." },
    { name: "Take responsibility, without excuses", found: s => s.why === "own", reached: s => !!s.why,
      note: "Explanations can be true and still sound like excuses. Owning the choice means not shifting any of it." },
    { name: "Forgiveness isn't owed", found: tookBack, reached: s => !!s.anger,
      note: "Ruth's anger is hers. Asking her to forgive puts a new burden on the person who was harmed." },
    { name: "Name the harm", found: s => s.apology === "specific", reached: s => !!s.apology,
      note: "A real apology says exactly what was taken, with no “but”." },
    { name: "Repair the harm", found: signed, reached: s => !!s.amends,
      note: "Making things right means offering specific actions, and letting the person harmed choose." }
  ];
  function checklist(s) {
    return {
      title: "Restorative justice principles",
      items: PRINCIPLES.map(p => ({ name: p.name, note: p.note, state: p.found(s) ? "found" : p.reached(s) ? "missed" : "unreached" }))
    };
  }

  // Where Ruth is, in words, for the status line (the picture shows the same thing)
  function posture(s) {
    if (s.open >= 9) return "Ruth is leaning in";
    if (s.open >= 3) return "Ruth is listening";
    if (s.open >= 0) return "Ruth is guarded";
    return "Ruth is pulling away";
  }
  const clamp = n => Math.max(0, Math.min(1, n));

  window.STORY = {
    summary, checklist,
    id: "daniel-and-ruth",
    version: 1,
    title: "Daniel and Ruth: Face to Face",
    intro: ["Eleven years after he killed her son, Daniel Reyes has been asked to sit across a table from Ruth Hale."],
    note: "About five minutes. Your choices are final.",
    start: "letter",
    state: { open: 0 },
    chapters: { 1: "The Letter", 2: "Preparation", 3: "The Photo", 4: "Last Words", 5: "Why?", 6: "Ruth's Anger", 7: "Apology", 8: "What Now?", 9: "After" },
    // The agenda line above each scene
    status: (s, scene) => scene.ending ? "Meeting closed"
      : "Step " + scene.step + " of " + STEPS + (scene.step >= 3 ? " · " + posture(s) : ""),
    // Drives the picture of the room: how close Ruth sits, how warm the light is, whether she and the photo are there
    styleVars: (s, scene) => ({
      "--close": scene.mood === "cold" ? 0 : clamp((s.open + 3) / 12),
      "--warm": scene.mood === "warm" ? 1 : scene.mood === "cold" ? 0 : clamp(s.open / 12),
      "--present": scene.chapter >= 3 && scene.chapter <= 8 ? 1 : 0,
      "--photo": scene.chapter >= 3 && scene.chapter <= 8 ? 1 : 0
    }),
    scenes,
    // The exit poll, sent to the class's Google Form
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSfg_iRWqARDGOhqDhHVtNej0upar06es_y2MaBcoeBAEXRaZQ/formResponse",
      title: "Before you go",
      intro: "Three quick questions for the people who made this game. Your answers are anonymous.",
      questions: [
        { entry: "entry.772700055", text: "How engaging was this game?", low: "Didn't keep my attention", high: "Very engaging" },
        { entry: "entry.1924740044", text: "How creative was this game?", low: "Not at all creative", high: "Very creative" },
        { entry: "entry.2105258618", text: "How well did this game achieve its purpose?",
          detail: "Its purpose: to put you in the place of someone who has committed a crime and is given a mediated chance to talk to the victim's family, and to teach you about restorative justice principles.",
          low: "Didn't teach me anything", high: "Taught me a lot" }
      ]
    }
  };
})();
