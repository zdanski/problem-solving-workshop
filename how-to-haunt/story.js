/* HOW TO HAUNT
   A student game, built from the students' worksheet and their notebook plan (the notebook wins where they differ).

   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   Variables:
   - victim = [natalieOrAlex], the player's first path: "natalie" or "alex".
   - scare = [firstScare], the Night 1 scare: "wind", "books" or "crickets".
   - night2 = what you did on Night 2: "mirror", "bell" or "bed".
   Conditions:
   - After Night 1: IF (Natalie and wind or books) OR (Alex and wind), the rumors spread, and you choose
     whether to scare again. ELSE nobody was scared, your powers are fading, and you're forced to scare.
   - Night 2: face in the mirror = exorcised. Ring the school bell, or shake Sister Olga's bed = Night 3.
   - Night 3: Alex's hair loss = exorcised. Boris and the mirror = you win. */
(function () {
  const scenes = {};
  const nat = s => s.victim === "natalie";
  const alex = s => s.victim === "alex";
  // Did the Night 1 scare work?
  const worked = s => (nat(s) && s.scare !== "crickets") || (alex(s) && s.scare === "wind");

  scenes.opening = {
    chapter: 0, at: 1, pass: true,
    text: [
      "Your name is Victor. A hundred years ago, you were a student at St. Nicholas Catholic Boarding School, in the snowy hills outside St. Petersburg.",
      "One winter night, you walked into the forest behind the school, and you never walked back out. Nobody knows why. Not even you.",
      "You've haunted the school ever since. But lately, your powers are fading. A ghost who doesn't scare anyone slowly disappears.",
      "There's one danger: Father Johan, the school priest. He's the only one who can perform an exorcism, and he's been waiting a long time for a reason to try.",
      "So, scare them enough to stay strong. Just not so much that someone fetches Father Johan.",
      "It's midnight. Snow ticks against the windows, and the long dark hallways are silent. Somewhere below, a floorboard creaks. For once, it isn't you."
    ],
    choices: [{ label: "Float upstairs", to: "victim" }]
  };

  scenes.victim = {
    chapter: 1, at: 1, prompt: "Who do you haunt?",
    text: [
      "Two doors stand out on the third floor.",
      "Behind the first is Natalie, a nerd who believes in ghosts, is sure that something is always off, and tells everyone about it.",
      "Behind the second is Alex, who brags to anyone who'll listen that ghosts aren't real. He says it a lot, for someone who doesn't believe in you."
    ],
    choices: [
      { label: "Haunt Natalie", set: { victim: "natalie" }, to: "scare" },
      { label: "Haunt Alex", set: { victim: "alex" }, to: "scare" }
    ]
  };

  scenes.scare = {
    chapter: 1, at: 1, prompt: "How do you haunt tonight?",
    text: [
      { when: nat, text: "Natalie is asleep with a book called *Ghosts Are Real (And Here's Proof)* open on her chest." },
      { when: alex, text: "Alex is asleep, snoring loudly, with a sign over his bed that says *NO GHOSTS ALLOWED*. He made it himself, as a joke. Mostly as a joke." },
      "You crack your knuckles. Ghost knuckles don't make any noise, but it feels professional."
    ],
    choices: [
      { label: "Open the window and blow the wind inside", set: { scare: "wind" }, to: "after-scare" },
      { label: "Drop books on the floor, one at a time", set: { scare: "books" }, to: "after-scare" },
      { label: "Fill the room with crickets", set: { scare: "crickets" }, to: "after-scare" }
    ]
  };

  scenes["after-scare"] = {
    chapter: 1, at: 1, pass: true,
    text: [
      { when: s => s.scare === "wind", text: "The window swings open by itself. A howling blast of Russian winter pours in, flapping the curtains and scattering papers." },
      { when: s => s.scare === "books", text: "One book hits the floor. *Thump.* A long pause. *Thump.* Another pause. *Thump.* You have excellent timing." },
      { when: s => s.scare === "crickets", text: "You fill the room with crickets. Dozens of them. They chirp. That's mostly all they do." },
      // It worked: the rumors spread
      { when: s => nat(s) && s.scare !== "crickets", text: [
        "Natalie sits up and gasps. “I *knew* it,” she whispers, delighted and terrified at the same time.",
        "By breakfast, she has told every student at St. Nicholas that the school is haunted."
      ] },
      { when: s => alex(s) && s.scare === "wind", text: [
        "Alex shoots out of bed and slams the window shut with both hands. He doesn't say anything. He doesn't go back to sleep, either.",
        "By breakfast, he's telling everyone it was *just the wind*. He tells them so many times that everyone starts to wonder."
      ] },
      // It didn't work: nobody was scared
      { when: s => nat(s) && s.scare === "crickets", text: [
        "Natalie wakes up, smiles, and starts naming the crickets.",
        "Nobody is scared. You feel yourself fade a little."
      ] },
      { when: s => alex(s) && s.scare !== "wind", text: [
        { when: s => s.scare === "books", text: "Alex opens one eye. “Nice try, gravity,” he mumbles, and goes back to sleep." },
        { when: s => s.scare === "crickets", text: "Alex rolls over. “Crickets,” he mumbles. “In winter. Weird.” And he goes back to sleep." },
        "Nobody is scared. You feel yourself fade a little."
      ] }
    ],
    choices: [
      { when: worked, label: "The next night", to: "rumors" },
      { when: s => !worked(s), label: "The next night", to: "fading" }
    ]
  };

  // Night 2, if Night 1 worked: the rumors have spread
  scenes.rumors = {
    chapter: 2, at: 2, prompt: "Will you scare tonight?",
    text: [
      "The rumors have spread. Everywhere you float, students are whispering about the ghost. Somebody has drawn a very unflattering picture of you on the chalkboard.",
      "You feel strong. Stronger than you have in years.",
      "But Sister Olga, the strict history teacher, has started writing down everything that's even slightly off. She reports all of it. Father Johan has started reading her reports."
    ],
    choices: [
      { label: "Yes, scare again", set: { again: "yes" }, to: "rumors-how" },
      { label: "No, lie low tonight", set: { again: "no" }, to: "lie-low" }
    ]
  };
  scenes["rumors-how"] = {
    chapter: 2, at: 2, prompt: "How do you haunt tonight?",
    text: ["Everyone is already on edge. You could make this one really count."],
    choices: [
      { label: "Show your face in the washroom mirror", set: { night2: "mirror" }, to: "early" },
      { label: "Ring the school bell, and wake everyone up", set: { night2: "bell" }, to: "bell" }
    ]
  };
  // Saying no drops you to the less-scary path, where you've still got to scare someone
  scenes["lie-low"] = {
    chapter: 2, at: 2, pass: true,
    text: [
      "You stay in the attic all night, quiet as dust.",
      "By morning, everyone has stopped whispering. Natalie's ghost club has two members, and one of them has left. You feel yourself fading again.",
      "You're going to have to scare somebody after all."
    ],
    choices: [{ label: "The next night", to: "fading" }]
  };

  // Night 2, if Night 1 didn't work: your powers are fading
  scenes.fading = {
    chapter: 2, at: 2, prompt: "How do you haunt tonight?",
    text: [
      { when: s => s.again !== "no", text: "Nobody is scared of you. Nobody is even talking about you." },
      "Your powers are fading fast. Your left hand is gone, and your right one is looking a bit see-through.",
      "You have to scare someone tonight."
    ],
    choices: [
      { label: "Show your face in the washroom mirror", set: { night2: "mirror" }, to: "early" },
      { label: "Shake Sister Olga's bed", set: { night2: "bed" }, to: "olga" }
    ]
  };

  scenes.bell = {
    chapter: 2, at: 2, pass: true,
    text: [
      "At 3 a.m., the school bell starts ringing. And ringing. And ringing.",
      "Two hundred students stumble into the hallways in their pajamas. Sister Olga stands at the top of the stairs, taking notes.",
      "Nobody sees you. Nobody sees anything. Everyone is terrified, and everyone blames Boris, the clumsy janitor, who was asleep in the boiler room the whole time.",
      "You feel wonderful. You haven't been this solid since 1925."
    ],
    choices: [{ label: "The next night", to: "night3" }]
  };
  scenes.olga = {
    chapter: 2, at: 2, pass: true,
    text: [
      "You grab Sister Olga's bedposts and shake. The whole bed rattles like a tram.",
      "Sister Olga sits up, absolutely furious, and writes it down.",
      "In the morning, she reports it, of course. She reports it to Boris, the janitor: *Bed loose. Rattles at night. Fix immediately.*",
      "Boris fixes the bed, very carefully, and very nervously. Father Johan never hears a word.",
      "You feel a lot better. Your hand is back."
    ],
    choices: [{ label: "The next night", to: "night3" }]
  };

  scenes.early = {
    chapter: 2, at: 2, pass: true,
    text: [
      { when: nat, text: "Natalie looks up from the sink. You look back at her from inside the mirror, and you wave." },
      { when: alex, text: "Alex looks up from the sink. You look back at him from inside the mirror, and you open your mouth very, very wide." }
    ],
    choices: [
      { when: nat, label: "Next", to: "early-natalie" },
      { when: alex, label: "Next", to: "early-alex" }
    ]
  };

  scenes.night3 = {
    chapter: 3, at: 3, prompt: "Who do you scare tonight?",
    text: [
      "Something happened today. You're not sure what, but you're feeling really weak. You need to scare someone.",
      "But the rumors are already high. Sister Olga's reports are three pages long. Father Johan has started carrying his holy water everywhere.",
      "There are two choices.",
      "Alex is giving a presentation in front of the whole class tomorrow morning. Alex is very proud of his hair.",
      "Or tonight, Boris the janitor will be cleaning the bathroom, all by himself. Boris is scared of everything, including mops, mirrors, and the dark. Nobody ever believes a word he says."
    ],
    choices: [
      { label: "Make Alex's hair fall out in front of the whole class", set: { night3: "hair" }, to: "exorcism" },
      { label: "Put on your scariest face in the bathroom mirror for Boris", set: { night3: "boris" }, to: "win" }
    ]
  };

  // ---------- Endings ----------
  scenes["early-natalie"] = {
    ending: true, at: 4, mood: "holy", title: "Early Exorcism: Natalie Tells Everyone",
    text: [
      "Natalie screams, then takes a photo, then screams again.",
      "By breakfast, the photo is everywhere. Sister Olga staples it to a report. Father Johan reads it, smiles the widest smile of his life, and fetches his holy water.",
      "By lunchtime, you're gone. A face in the mirror was too obvious, and Natalie was never going to keep quiet."
    ]
  };
  scenes["early-alex"] = {
    ending: true, at: 4, mood: "holy", title: "Early Exorcism: Alex Stops Bragging",
    text: [
      "The boy who said ghosts aren't real screams so loudly that the whole floor wakes up.",
      "Father Johan arrives in his pajamas, already holding the holy water. He must sleep with it.",
      "A face in the mirror was too obvious. The exorcism is over by 11 p.m. Alex never says ghosts aren't real again."
    ]
  };
  scenes.exorcism = {
    ending: true, at: 4, mood: "holy", title: "Exorcism",
    text: [
      "In the middle of his presentation, in front of the whole class, Alex's hair slides gently off his head and lands on the floor.",
      "Nobody says anything. Then everyone says everything.",
      "The rumors had already spread, and this time, everyone saw it. Sister Olga doesn't even write a report. She just goes and gets Father Johan.",
      "Alex's hair grows back by spring. You don't."
    ]
  };
  scenes.win = {
    ending: true, at: 4, mood: "win", title: "Still Haunting",
    text: [
      "At 2 a.m., Boris looks up from the sink and sees the scariest face you've ever made, staring back at him from the mirror.",
      "He screams. He drops his bucket. He runs up four flights of stairs and tells everyone he meets.",
      "Nobody believes him. Last week, Boris was scared of a coat rack.",
      "It was the scariest thing you've done in a hundred years, and nobody else was there to see it.",
      "You float back up to the attic, solid from head to toe. Winter is long at St. Nicholas, and you're not going anywhere."
    ]
  };

  // ---------- After the ending ----------
  const SCARES = { wind: "blew the winter wind in through the window", books: "dropped books one at a time", crickets: "filled the room with crickets" };
  function summary(s, ending) {
    const who = nat(s) ? "Natalie" : "Alex";
    const out = [
      "Every ghost has to balance two things: scare people enough to keep your powers, but not so much that someone calls Father Johan.",
      "On Night 1, you chose [natalieOrAlex] = " + who + ", and you " + SCARES[s.scare] + ". " +
        (worked(s)
          ? "That scare worked on " + who + ", so the rumors spread."
          : "That scare didn't work on " + who + ", so nobody was scared, and your powers started fading.")
    ];
    if (s.again === "no") out.push("On Night 2, you decided to lie low. The rumors died down, your powers faded, and you had to scare someone anyway.");
    if (s.night2 === "mirror") {
      out.push("Then you showed your face in the mirror. That was too obvious, so you were exorcised early.");
      out.push("Lesson: a scare can be too good. When there's no way to explain it away, people go looking for help.");
      return out;
    }
    out.push(s.night2 === "bell"
      ? "On Night 2, you rang the school bell. Everyone was scared, but nobody saw anything, so it got you to Night 3."
      : "On Night 2, you shook Sister Olga's bed. She reported it, but only to Boris, so it got you to Night 3.");
    if (ending === "exorcism") {
      out.push("On Night 3, you made Alex's hair fall out in front of everyone. With the rumors already high, that was one scare too many.");
      out.push("Lesson: the same scare can be fine one night and a disaster the next. Unintended consequences pile up.");
    } else {
      out.push("On Night 3, you scared Boris, alone, where nobody would believe him. Your scariest face yet, with no one else to see it.");
      out.push("Lesson: balance. You scared people enough to stay strong, and never so much that the whole school had to act.");
    }
    return out;
  }

  // Whose window is lit, for the picture of the school. Ringing the bell wakes everyone.
  function styleVars(s, scene) {
    const lit = { natalie: nat(s), alex: alex(s) || s.night3 === "hair", olga: s.night2 === "bed", boris: s.night3 === "boris" };
    if (s.night2 === "bell") lit.natalie = lit.alex = lit.olga = lit.boris = true;
    if (!s.scare) lit.natalie = lit.alex = false;
    const out = {};
    Object.keys(lit).forEach(k => { out["--w-" + k] = lit[k] ? 1 : 0; });
    return out;
  }

  window.STORY = {
    summary, styleVars,
    id: "how-to-haunt",
    version: 2,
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
