/* HOW TO HAUNT
   A student game, built from the students' "Plan Your Game" worksheet. Decisions made with the teacher
   fill the gaps (the three Night 1 scares, the yes/no question, no randomness, no rumor counter).

   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   Variables:
   - victim = [natalieOrAlex], the player's first path: "natalie" or "alex".
   - scare = which of the three Night 1 scares: "pipes", "boo" or "shoe".
   - again = on Natalie's path, "yes" or "no" to scaring her again. On Alex's path, you're forced to scare.
   - lit = whose window lights up in the picture (natalie, alex, olga, boris).
   Conditions:
   - Night 2: face in the mirror means an early exorcism (which one depends on victim). Shaking Sister Olga's bed means Night 3.
   - Night 3: Alex's hair loss means exorcism. Boris and the mirror means you win. */
(function () {
  const scenes = {};
  const nat = s => s.victim === "natalie";
  const alex = s => s.victim === "alex";

  scenes.opening = {
    chapter: 0, at: 1, pass: true,
    text: [
      "You are a ghost. You've haunted St. Nicholas Catholic Boarding School, in the snowy hills outside St. Petersburg, for about a hundred years.",
      "Lately, you're out of practice.",
      "Here's the problem with being a ghost: if nobody is afraid of you, you slowly fade away. You've already lost most of your left foot.",
      "Here's the other problem: if you scare people too much, they call Father Dmitri. Father Dmitri performs exorcisms. He *loves* performing exorcisms.",
      "So, scare them enough. Just not too much.",
      "It's midnight. Snow ticks against the windows, and the long dark hallways are silent. Somewhere below, a floorboard creaks. For once, it isn't you."
    ],
    choices: [{ label: "Float upstairs", to: "victim" }]
  };

  scenes.victim = {
    chapter: 1, at: 1, prompt: "Who do you haunt?",
    text: [
      "Two doors stand out on the third floor.",
      "Behind the first is Natalie, top of her class, who has a scientific explanation for everything. She once explained thunder to a priest during a thunderstorm.",
      "Behind the second is Alex, who is nervous about everything and has never kept a secret in his life."
    ],
    choices: [
      { label: "Haunt Natalie", set: { victim: "natalie", lit: "natalie" }, to: "scare" },
      { label: "Haunt Alex", set: { victim: "alex", lit: "alex" }, to: "scare" }
    ]
  };

  scenes.scare = {
    chapter: 1, at: 1, prompt: "How do you scare them?",
    text: [
      { when: nat, text: "Natalie is asleep with a chemistry textbook on her chest." },
      { when: alex, text: "Alex is asleep with the blanket pulled up to his nose, even though it's not cold. Well, not cold yet." },
      "You crack your knuckles. Ghost knuckles don't make any noise, but it feels professional."
    ],
    choices: [
      { label: "Moan through the old radiator pipes", set: { scare: "pipes" }, to: "after-scare" },
      { label: "Write “BOO” on the fogged-up window", set: { scare: "boo" }, to: "after-scare" },
      { label: "Hide one of their shoes", set: { scare: "shoe" }, to: "after-scare" }
    ]
  };

  scenes["after-scare"] = {
    chapter: 1, at: 1, pass: true,
    text: [
      { when: s => s.scare === "pipes", text: "You pour a hundred years of sorrow into the radiator. It comes out sounding like the pipes have indigestion." },
      { when: s => s.scare === "boo", text: "You drag one cold finger across the window. *BOO.* You stand back. It's your best work in decades." },
      { when: s => s.scare === "shoe", text: "You take one shoe and put it on top of the wardrobe. A classic. Your grandmother would be proud, if she weren't also a ghost somewhere." },
      { when: nat, text: [
        "Natalie opens one eye. She doesn't scream. She takes out a notebook.",
        "*Probably air in the pipes, or condensation, or Alex,* she writes. *Investigate in the morning.* Then she goes back to sleep.",
        "Natalie barely flinched."
      ] },
      { when: alex, text: [
        "Alex sits bolt upright. And then, for half a second, he looks straight at you.",
        "He saw you. He definitely saw you. And by breakfast, Alex will have told everyone he's ever met, unless you make sure he's too scared to talk."
      ] }
    ],
    choices: [
      { when: nat, label: "Next", to: "natalie-again" },
      { when: alex, label: "Next", to: "alex-forced" }
    ]
  };

  // Natalie's path: yes or no
  scenes["natalie-again"] = {
    chapter: 1, at: 1, prompt: "Scare her again tonight?",
    text: ["Natalie is snoring now. Smugly, somehow.", "You could try again. Or you could play it safe, and save your energy."],
    choices: [
      { label: "Yes, go bigger", set: { again: "yes" }, to: "natalie-yes" },
      { label: "No, keep it small", set: { again: "no" }, to: "natalie-no" }
    ]
  };
  scenes["natalie-yes"] = {
    chapter: 1, at: 1, prompt: "How do you go bigger?",
    text: ["No more pipes. No more notebooks. This time, she's going to feel it."],
    choices: [
      { label: "Yank off her blanket", set: { scare2: "blanket" }, to: "night1-end" },
      { label: "Make the dormitory lights flicker", set: { scare2: "lights" }, to: "night1-end" }
    ]
  };
  scenes["natalie-no"] = {
    chapter: 1, at: 1, prompt: "What small thing do you do?",
    text: ["You decide to be subtle. Subtle is very in right now."],
    choices: [
      { label: "Leave a cold spot on her pillow", set: { scare2: "cold" }, to: "night1-end" },
      { label: "Knock three times on the wall", set: { scare2: "knock" }, to: "night1-end" }
    ]
  };
  // Alex's path: forced to scare
  scenes["alex-forced"] = {
    chapter: 1, at: 1, prompt: "How do you make sure he doesn't talk?",
    text: ["Alex is whispering a prayer. He's also whispering the names of everyone he's going to tell in the morning."],
    choices: [
      { label: "Rattle the crucifix on his wall", set: { scare2: "crucifix" }, to: "night1-end" },
      { label: "Whisper his name from under his bed", set: { scare2: "bed" }, to: "night1-end" }
    ]
  };

  scenes["night1-end"] = {
    chapter: 1, at: 1, pass: true,
    text: [
      { when: s => s.scare2 === "blanket", text: "You yank the blanket clean off the bed. Natalie shrieks, a short, very surprised shriek, then glares at the empty room. She writes *DRAFT??* in her notebook, underlined three times." },
      { when: s => s.scare2 === "lights", text: "The lights flicker on and off down the whole hallway. Natalie sits up, counts the flickers, and writes *Faulty wiring. 1932 building.* But her pen is shaking." },
      { when: s => s.scare2 === "cold", text: "Natalie rolls over onto the cold spot, and her eyes snap open. She lies very, very still. She does not write anything down." },
      { when: s => s.scare2 === "knock", text: "Knock. Knock. Knock. Natalie holds her breath. After a long time, she whispers, “Pipes,” in a voice that doesn't believe it." },
      { when: s => s.scare2 === "crucifix", text: "The crucifix rattles against the wall. Alex dives under the blanket and stays there. You can hear him promising God that he'll never tell anyone anything ever again." },
      { when: s => s.scare2 === "bed", text: "“Aaaalex,” you whisper from under the bed. Alex makes a noise like a kettle. He stays awake until sunrise, holding his pillow like a shield." },
      "You float back up to the attic, feeling a little more solid. Your left foot is back."
    ],
    choices: [{ label: "The next night", to: "night2" }]
  };

  scenes.night2 = {
    chapter: 2, at: 2, prompt: "Who do you scare tonight?",
    text: [
      { when: nat, text: "In the morning, Natalie pins a list to the common-room board: *SEVEN SCIENTIFIC EXPLANATIONS FOR LAST NIGHT.* Four of them blame Alex." },
      { when: alex, text: "Alex lasted until breakfast. By lunch, the whole school had heard about the ghost. By dinner, the story had a ghost with three heads." },
      "People are whispering in the hallways. You need to keep them scared, but carefully.",
      "Tonight, there are two places to haunt.",
      { when: nat, text: "In the girls' washroom, there's a big, old mirror. Natalie brushes her teeth there every night at exactly 10:15." },
      { when: alex, text: "In the boys' washroom, there's a big, old mirror. Alex brushes his teeth there every night, with the lights on and a friend standing guard." },
      "And at the end of the hall sleeps Sister Olga, the dormitory supervisor, who is afraid of nothing and keeps a ruler under her pillow."
    ],
    choices: [
      { label: "Show your face in the washroom mirror", set: { night2: "mirror" }, to: "early" },
      { label: "Shake Sister Olga's bed", set: { night2: "olga", lit: "olga" }, to: "olga" }
    ]
  };

  // Early exorcisms: which one depends on whose route you took
  scenes.early = {
    chapter: 2, at: 2, pass: true,
    text: [
      { when: nat, text: "At 10:15, Natalie looks up from the sink. You look back at her from inside the mirror, and you wave." },
      { when: alex, text: "Alex looks up from the sink. You look back at him from inside the mirror, and you open your mouth very, very wide." }
    ],
    choices: [
      { when: nat, label: "Next", to: "early-natalie" },
      { when: alex, label: "Next", to: "early-alex" }
    ]
  };

  scenes.olga = {
    chapter: 2, at: 2, pass: true,
    text: [
      "You grab the bedposts and shake. The whole bed rattles like a tram.",
      "Sister Olga sits up, ruler in hand, ready for battle.",
      "There is nobody there to hit. She glares into the dark for a long time.",
      "In the morning, she tells everyone the noise was the trains. Sister Olga would rather eat her ruler than admit she was scared, so Father Dmitri never hears a word about it.",
      "You feel wonderful. You've got both feet back, and some of your knees."
    ],
    choices: [{ label: "The next night", to: "night3" }]
  };

  scenes.night3 = {
    chapter: 3, at: 3, prompt: "Who do you scare tonight?",
    text: [
      "By now, the whole school is whispering about the ghost. Father Dmitri has started carrying his holy water everywhere. He's polished the bottle twice.",
      "You need one more good scare to get through the winter.",
      "Tomorrow morning, the whole school will be at assembly, three hundred students in one hall. Alex will be in the front row. Alex is very proud of his hair.",
      "Or tonight, at 3 a.m., Boris the janitor will be alone in the boiler room, mopping and chatting with his mop. Last month, Boris told everyone the mop sang him a song. Nobody believes a word Boris says."
    ],
    choices: [
      { label: "Make Alex's hair fall out at assembly", set: { night3: "hair", lit: "alex" }, to: "exorcism" },
      { label: "Show your face in the boiler-room mirror to Boris", set: { night3: "boris", lit: "boris" }, to: "win" }
    ]
  };

  // ---------- Endings ----------
  scenes["early-natalie"] = {
    ending: true, at: 4, mood: "holy", title: "Early Exorcism: Natalie's Report",
    text: [
      "Natalie doesn't scream. She takes a photo.",
      "By morning, she's handed Father Dmitri a four-page report with diagrams, timestamps, and a section called *Ruling Out Alex.* There is no scientific explanation for a face in a mirror, and Natalie hates that more than she hates ghosts.",
      "Father Dmitri reads the report twice, smiles the widest smile of his life, and fetches his holy water.",
      "By lunchtime, you're gone. You scared Natalie too much, and Natalie is very, very thorough."
    ]
  };
  scenes["early-alex"] = {
    ending: true, at: 4, mood: "holy", title: "Early Exorcism: Alex Tells Everyone",
    text: [
      "Alex screams so loudly that the whole floor wakes up. Then the floor below. Then Father Dmitri, who arrives in his pajamas, already holding the holy water. He must sleep with it.",
      "You thought you weren't scary anymore, so you went all out. It turns out you were plenty scary.",
      "The exorcism is over by 11 p.m. Father Dmitri says it was his best one yet. Alex tells everyone about it for the next sixty years."
    ]
  };
  scenes.exorcism = {
    ending: true, at: 4, mood: "holy", title: "Exorcism",
    text: [
      "In the middle of the morning prayer, in front of three hundred students, Alex's hair slides gently off his head and lands on the floor.",
      "Nobody says anything. Then everyone says everything.",
      "After a week of whispers, the whole school has finally *seen* something. Father Dmitri doesn't even finish the prayer. He gets his holy water right then and there.",
      "You were sure the mirror was the risky one. But with the rumors already so high, a scare in front of everyone was the one thing the school couldn't ignore.",
      "Alex's hair grows back by spring. You don't."
    ]
  };
  scenes.win = {
    ending: true, at: 4, mood: "win", title: "Still Haunting",
    text: [
      "At 3 a.m., Boris looks up from his mop and sees your face in the boiler-room mirror.",
      "He screams. He drops the mop. He runs up four flights of stairs and tells everyone he meets.",
      "Nobody believes him. Last month it was the singing mop. Sister Olga tells him to go back to bed.",
      "One person was truly terrified, and nobody else believed a word. It was the perfect scare.",
      "You float back up to the attic, solid from head to toe for the first time in years. Winter is long at St. Nicholas, and you're not going anywhere."
    ]
  };

  // ---------- After the ending ----------
  const SCARES = { pipes: "moaned through the radiator pipes", boo: "wrote “BOO” on the window", shoe: "hid a shoe" };
  const SECOND = {
    blanket: "went bigger and yanked off her blanket", lights: "went bigger and flickered the lights",
    cold: "kept it small with a cold spot on her pillow", knock: "kept it small and knocked on the wall",
    crucifix: "had to scare him again, so you rattled his crucifix", bed: "had to scare him again, so you whispered from under his bed"
  };
  function summary(s, ending) {
    const who = s.victim === "natalie" ? "Natalie" : "Alex";
    const night1 = "On Night 1, you chose [natalieOrAlex] = " + who + ". You " + SCARES[s.scare] + ", then you " + SECOND[s.scare2] + ".";
    const out = ["Every ghost has to balance two things: scare people enough to stay strong, but not so much that someone calls Father Dmitri.", night1];
    if (ending === "early-natalie" || ending === "early-alex") {
      out.push("On Night 2, you showed your face in the mirror. That was too obvious, so it led to an early exorcism, whoever you had been haunting.");
      out.push("Lesson: a scare can be too good. When there's no way to explain it away, people go looking for help.");
    } else {
      out.push("On Night 2, you shook Sister Olga's bed. She was scared, but too proud to tell anyone, so it got you to Night 3.");
      if (ending === "exorcism") {
        out.push("On Night 3, you made Alex's hair fall out in front of the whole school. With the rumors already high, that was one scare too many.");
        out.push("Lesson: the same scare can be fine one night and a disaster the next. Unintended consequences pile up.");
      } else {
        out.push("On Night 3, you scared Boris, alone, where nobody would believe him. One terrified person, and no panic.");
        out.push("Lesson: balance. You scared people enough to stay strong, and never so much that the whole school had to act.");
      }
    }
    return out;
  }

  // Whose window is lit, and how far the moon has moved
  const WINDOWS = ["natalie", "alex", "olga", "boris"];
  function styleVars(s, scene) {
    const lit = {};
    const seen = [s.victim, s.night2 === "olga" ? "olga" : null, s.lit].filter(Boolean);
    WINDOWS.forEach(w => { lit["--w-" + w] = seen.includes(w) ? 1 : 0; });
    return lit;
  }

  window.STORY = {
    summary, styleVars,
    id: "how-to-haunt",
    version: 1,
    title: "How to Haunt",
    intro: ["A guide for the modern ghost. Scare them enough to stay strong. Not so much that they call the priest."],
    note: "About four minutes. Your choices are final.",
    start: "opening",
    state: {},
    chapters: { 0: "Before You Begin", 1: "Lesson 1: Pick Your Victim", 2: "Lesson 2: Don't Overdo It", 3: "Lesson 3: Choose Your Witness" },
    scenes,
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSf273jDyroJEZuWCDicM19h900WLkOQXXMX70In4SXcoldDwA/formResponse",
      title: "Before you go",
      intro: "Three quick questions for the people who made this game. Your answers are anonymous.",
      questions: [
        { entry: "entry.772700055", text: "How engaging was this game?", low: "Didn't keep my attention", high: "Very engaging" },
        { entry: "entry.1924740044", text: "How creative was this game?", low: "Not at all creative", high: "Very creative" },
        { entry: "entry.2105258618", text: "How well did this game achieve its purpose?",
          detail: "Its purpose: “A CYOA in which the player is a ghost haunting a high school who must scare students enough to maintain their ghostly powers but not so much that the building gets exorcised, teaching players about balance and unintended consequences.”",
          low: "Didn't teach me anything", high: "Taught me a lot" }
      ]
    }
  };
})();
