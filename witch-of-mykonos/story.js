/* WITCH OF MYKONOS
   A student game, built from the students' "Plan Your Game" worksheet. Where the worksheet's
   pages disagree, the flowchart wins.

   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - Each choice has a "result" (what happens right after it).
   - "summary" is the "How your choices shaped the story" section on the ending page.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   Hidden variables (players never see them):
   - sus   = how suspicious the town is of Christian. Starts at 0.
   - trust = how much Simon is willing to risk for Christian. Starts at 0.
   - hidAt = where Christian hid: "bakery" or "woods".
   Conditions:
   - Woods: IF sus < 5 AND trust >= 2, Simon gets Christian away (escape). ELSE a search party finds him.
   - Bakery: Jahsanty betrays Christian, and he's captured.
   - Trial, swear innocence: IF sus >= 4, hanged. ELSE released, but the town never trusts him again. */
(function () {
  // Questions the story asks about what has happened so far
  const loyal = s => s.trust >= 2;
  const escapes = s => s.sus < 5 && s.trust >= 2;
  const doomed = s => s.sus >= 4;

  const scenes = {};
  // Adds a scene, plus one short "what happened" page for each of its choices
  function scene(id, opts, choices) {
    scenes[id] = Object.assign({}, opts, {
      choices: choices.map((c, i) => {
        const after = id + "-" + (i + 1);
        scenes[after] = { chapter: opts.chapter, at: opts.at, mood: c.mood || opts.mood, pass: true, text: c.result, choices: [{ label: "Next", to: c.to }] };
        return { label: c.label, set: c.set, add: c.add, to: after };
      })
    });
  }

  scene("feast", { chapter: 1, at: 1, prompt: "What do you do?", text: [
    "Mykonos, 1692. The windmills have stopped for the evening, and the whole town smells of grilled fish.",
    "You are Christian. You make remedies from island herbs, for neighbors who can't afford a doctor. Most of them are grateful. Johnston isn't. His son fell ill in the spring, and your remedy didn't help.",
    "Lately, people stop talking when you walk past.",
    "Your brother Simon is at the door, grinning. “There's a wedding feast down by the harbor. Music, wine, the whole town. Come on. You can't hide in here forever.”",
    "You have three orders to finish by morning."
  ] }, [
    { label: "Go to the feast with Simon", set: { night: "feast" }, add: { sus: 2, trust: 1 }, to: "accusation",
      result: [
        "You dance until your feet hurt. Simon introduces you to everyone, loudly, as “the best brother on the island.”",
        "Across the square, Johnston is watching. So are his neighbors. *Look at him, dancing, as if nothing happened.*"] },
    { label: "Stay in, finish your work, and sleep", set: { night: "home" }, add: { sus: 1 }, to: "accusation",
      result: [
        "You grind herbs by candlelight while the music drifts up from the harbor. Simon goes without you, and doesn't hide that he's hurt.",
        "In the morning, the neighbors have noticed. *His shutters were closed on a feast night. What was he doing in there?*"] }
  ]);

  scene("accusation", { chapter: 2, at: 2, mood: "accused", prompt: "Every face turns to you. What do you do?", text: [
    "The next evening, the church bell rings, though nobody has died.",
    "The whole town is gathered in the square. Johnston is standing on the church steps, and he's pointing at you.",
    "“This man is a witch,” he says. “My son drank his potion and nearly died. Ask yourselves what else is in those jars.”",
    { when: s => s.night === "feast", text: "“Last night he danced at a wedding while my boy lay sick. Who dances like that, unless he has nothing to fear?”" },
    { when: s => s.night === "home", text: "“Last night, while the whole town feasted, his shutters were closed. What was he doing alone in the dark?”" }
  ] }, [
    { label: "Calmly deny it", set: { accused: "deny" }, add: { sus: 1 }, to: "hiding",
      result: [
        "“I make remedies,” you say, as evenly as you can. “Some work and some don't. That isn't witchcraft.”",
        "A few people nod. More of them notice how calm you are. *Too calm,* someone mutters.",
        "That night, you hear that Johnston's men are going door to door."] },
    { label: "Call Johnston a liar", set: { accused: "liar" }, add: { sus: 2, trust: 1 }, to: "hiding",
      result: [
        "“You're a liar, Johnston, and everyone here knows it.”",
        "The square erupts. Simon pushes through the crowd to stand at your shoulder. “That's my brother,” he says, and he sounds proud.",
        "Johnston smiles. You've given him the angry witch he promised them."] },
    { label: "Run straight to Simon", set: { accused: "ran" }, add: { sus: 3 }, to: "hiding",
      result: [
        "You run. You don't decide to. Your legs just go.",
        "Behind you, someone shouts, “Look at him run!” By morning, the whole town agrees that nobody innocent runs like that.",
        "You find Simon at the harbor. “What did you *do*?” he says. Then: “Never mind. We have to hide you.”"] }
  ]);

  scene("hiding", { chapter: 3, at: 3, mood: "accused", prompt: "Where do you hide?", text: [
    "By midnight, there are lanterns in every street. Johnston's men are looking for you.",
    "Simon knows two places.",
    "Jahsanty the baker is an old friend of his. The bakery is warm, there's food, and the ovens drown out any noise.",
    "Or there are the woods above the town, where nobody goes at night. It's cold up there, and you'd have to rely on Simon for everything.",
    { when: loyal, text: "“Wherever you go,” says Simon, “I'm coming with you.”" },
    { when: s => !loyal(s), text: "Simon looks back at the lanterns. He doesn't say whether he's coming." }
  ] }, [
    { label: "Hide at Jahsanty's bakery", set: { hidAt: "bakery" }, to: "trial",
      result: [
        "Jahsanty hugs you at the back door and hands you a loaf still hot from the oven. “Nobody will find you here,” he says.",
        "You sleep behind the flour sacks. In the morning, you wake to voices in the shop. One of them is Johnston's. Jahsanty is laughing with him.",
        "“He's in the back,” says Jahsanty.",
        "He has been working with Johnston the whole time."] },
    { label: "Hide in the woods with Simon", set: { hidAt: "woods" }, add: { trust: 1 }, to: "woods",
      result: [
        "You and Simon climb past the last windmill in the dark. He gives you his coat, and doesn't complain once.",
        "For two days you live on stolen figs and rainwater. On the third night, you hear something below you in the trees."] }
  ]);

  // The woods: one condition decides whether Simon gets Christian away.
  scenes.woods = {
    chapter: 3, at: 3.5, mood: "accused", pass: true,
    text: [
      { when: escapes, text: [
        "It's Simon, back from the harbor, out of breath. A fisherman owes him a favor, and the boat leaves before dawn.",
        "“You'd do that for me?” you ask.",
        "“I'd do worse,” says Simon."] },
      { when: s => !escapes(s), text: [
        "It's dogs, and then lanterns. Johnston's search party finds you asleep under Simon's coat.",
        { when: s => s.sus >= 5, text: "Half the town came looking. After the way you ran, nobody wanted to be the one who let the witch get away." },
        { when: s => s.sus < 5, text: "Simon had a boat in mind, but he never quite asked for it. Getting caught helping a witch could have hanged him too." },
        "They tie your hands and walk you down to the church."] }
    ],
    choices: [
      { when: escapes, label: "Next", to: "escape" },
      { when: s => !escapes(s), label: "Next", to: "trial" }
    ]
  };

  scene("trial", { chapter: 4, at: 4, mood: "trial", prompt: "What do you tell the court?", text: [
    "The courtroom is the church, with the benches turned to face a table. The whole town has come.",
    { when: doomed, text: "Nobody will meet your eyes. As you're led in, somebody spits on the floor in front of you." },
    { when: s => !doomed(s), text: "Most people won't look at you. A few do. An old woman whose cough you cured gives you a small nod." },
    { when: s => s.hidAt === "bakery", text: "Jahsanty is sitting in the front row, next to Johnston." },
    { when: s => s.hidAt === "woods", text: "Simon is at the back, with mud from the woods still on his boots." },
    "The magistrate has heard Johnston's story, and the town's whispers. He explains how this works. A witch who confesses may be spared the gallows. A witch who names other witches may be spared everything else.",
    "“Christian,” he says. “Are you a witch?”"
  ] }, [
    { label: "Confess to witchcraft", set: { plea: "confess" }, to: "disgrace",
      result: [
        "“Yes,” you say. It's a lie, and it's the easiest word you've ever said.",
        "The magistrate looks almost relieved. A confession means he doesn't have to decide anything."] },
    { label: "Swear that you're innocent", set: { plea: "innocent" }, to: "verdict",
      result: [
        "“I am not a witch. I make remedies. I have never harmed anyone.”",
        "The magistrate looks out at the room, the way a fisherman checks the sky."] },
    { label: "Confess, and name others", set: { plea: "named" }, to: "named",
      result: [
        "“Yes,” you say. “And I wasn't the only one.”",
        "You say three names. Two of them are women who buy your remedies. The third is a beggar nobody will miss.",
        "The magistrate writes them down. The church goes very quiet. Everyone is wondering whether their own name will be next."] }
  ]);

  // The verdict: one condition decides whether swearing innocence is enough.
  scenes.verdict = {
    chapter: 4, at: 4.5, mood: "trial", pass: true,
    text: [
      { when: doomed, text: ["The town made up its mind days ago. You can hear it in the silence.", "“Guilty,” says the magistrate."] },
      { when: s => !doomed(s), text: ["There's no proof, only rumors, and not enough people willing to repeat them out loud.", "“Not proven,” says the magistrate. “You may go.”"] }
    ],
    choices: [
      { when: doomed, label: "Next", to: "hanged" },
      { when: s => !doomed(s), label: "Next", to: "released" }
    ]
  };

  // ---------- Endings ----------
  scenes.hanged = {
    ending: true, chapter: 4, at: 5, mood: "end", title: "Hanged",
    text: [
      "You're hanged at dawn, on the hill below the windmills.",
      { when: loyal, text: "Simon stays until the end, so that the last face you see is a kind one." },
      { when: s => !loyal(s), text: "Simon couldn't bear to watch. You don't blame him." },
      "Johnston's son recovers by summer. He was never poisoned. Children get sick.",
      "You wouldn't say something that wasn't true. On this island, that was enough to kill you."
    ]
  };
  scenes.escape = {
    ending: true, chapter: 3, at: 5, mood: "free", title: "Escape to Another Colony",
    text: [
      "The fishing boat leaves before dawn, with you and Simon hidden under the nets. Behind you, Mykonos turns pink, then gold, then very small.",
      "You land in a colony across the sea, where nobody knows your face. You take a new name. Simon takes one too, though you never asked him to.",
      "You're safe. You'll never see your home again, or your mother's grave, or the herbs on the hillside.",
      "In the new place, you don't make remedies anymore. It isn't worth the risk."
    ]
  };
  scenes.disgrace = {
    ending: true, chapter: 4, at: 5, mood: "trial", title: "Confess and Live in Disgrace",
    text: [
      "The court spares your life. Instead, you're locked in a cell in the old harbor fort, for as long as the magistrate sees fit.",
      { when: loyal, text: "Simon visits every Sunday. He brings figs, and news, and never once asks whether it was true." },
      { when: s => !loyal(s), text: "Simon visits once. He doesn't know what to say, and neither do you." },
      "Your name is written in the court's book as a witch. It will still be there long after everyone who knew the truth is gone."
    ]
  };
  scenes.named = {
    ending: true, chapter: 4, at: 5, mood: "trial", title: "Confess and Name Others",
    text: [
      "You're released that same week. Three other people are arrested in your place. Two of them are hanged.",
      "When you walk through town, people step aside to let you pass, the way they would for a dog that bites.",
      { when: loyal, text: "Simon was proud of you once. He doesn't speak to you again." },
      { when: s => !loyal(s), text: "Simon moves to another island. He doesn't leave an address." },
      "You live a long time. Their names come with you."
    ]
  };
  scenes.released = {
    ending: true, chapter: 4, at: 5, mood: "accused", title: "Released but Looked Down Upon",
    text: [
      "You walk out of the church into the sunlight. The court has let you go. It hasn't said that you're innocent.",
      "Nobody buys your remedies now. Children cross the street when they see you. When Johnston's son falls ill again the next winter, everyone looks at your house first.",
      "Even Simon visits less and less.",
      "You were never a witch. On this island, that doesn't matter anymore."
    ]
  };

  // "How your choices shaped the story", shown after every ending. It reveals the hidden variables.
  function summary(s, ending) {
    const night = {
      feast: "Going to the feast with Simon made the town more suspicious (+2 suspicion), but it brought you closer to Simon (+1 trust).",
      home: "Staying in on a feast night made the neighbors wonder what you were doing (+1 suspicion)."
    }[s.night];
    const accused = {
      deny: "When Johnston accused you, denying it calmly only made people a little more suspicious (+1).",
      liar: "When Johnston accused you, calling him a liar looked guilty to the town (+2 suspicion), but it made Simon proud (+1 trust).",
      ran: "When Johnston accused you, running looked like a confession (+3 suspicion)."
    }[s.accused];
    const hid = s.hidAt === "bakery"
      ? "You hid at the bakery, trusting Jahsanty. He was working with Johnston, so you were always going to be caught."
      : "You hid in the woods with Simon, which tested how far he would go for you (+1 trust).";

    const intro = "The game was secretly keeping track of two things: [suspicion], how suspicious the town was of you, and [trust], how much Simon was willing to risk for you.";
    const totals = "By the end, suspicion was " + s.sus + " and trust was " + s.trust + ".";
    const woods = s.hidAt === "woods" && ending !== "escape"
      ? (s.sus >= 5
        ? " In the woods, Simon could only get you away if suspicion stayed under 5. It didn't, so the search party found you."
        : " In the woods, Simon could only get you away if trust was 2 or more. It wasn't, so the search party found you.")
      : "";
    const last = {
      escape: "In the woods, trust was 2 or more and suspicion was under 5, so Simon risked everything to get you off the island. You survived, but you lost your home and your name.",
      hanged: "At the trial, you told the truth. But suspicion was 4 or more, so the town had already decided, and the truth wasn't enough.",
      released: "At the trial, you told the truth, and suspicion was under 4, so there wasn't enough to convict you. You were freed, but rumors don't need a verdict.",
      disgrace: "At the trial, you confessed to something you didn't do. It saved your life, and made the rumor official.",
      named: "At the trial, you confessed and named others. It saved you by sending three other people to face what you faced."
    }[ending];

    return [intro, [night, accused, hid].join(" "), totals + woods + " " + last];
  }

  window.STORY = {
    summary,
    id: "witch-of-mykonos",
    version: 1,
    title: "Witch of Mykonos",
    intro: ["Mykonos, 1692. On an island where everyone knows everyone, one rumor is enough."],
    note: "Ten minutes or less. Your choices are final.",
    start: "feast",
    state: { sus: 0, trust: 0 },
    chapters: { 1: "The Feast", 2: "The Accusation", 3: "In Hiding", 4: "The Trial" },
    scenes,
    // The exit poll, sent to the class's Google Form
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSfmMyaVgSeVd0WfMkU4Ef4nIsuGrZw4V_UBxyIplgFnHw8TrA/formResponse",
      title: "Before you go",
      intro: "Three quick questions for the people who made this game. Your answers are anonymous.",
      questions: [
        { entry: "entry.772700055", text: "How engaging was this game?", low: "Didn't keep my attention", high: "Very engaging" },
        { entry: "entry.1924740044", text: "How creative was this game?", low: "Not at all creative", high: "Very creative" },
        { entry: "entry.2105258618", text: "How well did this game achieve its purpose?",
          detail: "Its purpose: to create empathy for people tried and executed for witchcraft in the 1690s, where your decisions dictate whether the accused lives or dies, and, if he lives, what his life is like.",
          low: "Didn't create any empathy", high: "Created a lot of empathy" }
      ]
    }
  };
})();
