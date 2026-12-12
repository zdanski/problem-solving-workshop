/* FALLOUT: CHERNOBYL, 1986
   A student game, built from the students' worksheet ("Plan Your Game: Story and Logic").
   The Choices page decides the story; the endings and their lessons come from the Endings page.
   People are named only by the roles the students gave them.

   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   The students' variables: [whichPath] is the first choice ("room", "building" or "outside").
   [resourceScarcity] appears in their condition, but nothing on the worksheet ever sets it, so the game never checks it. */
(function () {
  const scenes = {};

  // ---------- Choice 1 ----------
  scenes.start = {
    chapter: 1, at: 1,
    prompt: "What do you do first?",
    text: [
      "You're 19, taking a gap year from college. Now you're alone in an airtight building, and the town outside is silent.",
      "The reactor at the nuclear plant has exploded. Fallout is settling over everything. If you go out, you can only survive for a certain amount of time."
    ],
    choices: [
      { label: "Stay inside your room", set: { whichPath: "room" }, to: "room" },
      { label: "Explore the building", set: { whichPath: "building", suit: true, soil: true }, to: "building" },
      { label: "Explore outside", set: { whichPath: "outside", seeds: true, people: true }, to: "outside" }
    ]
  };
  scenes.room = { chapter: 1, at: 1, pass: true,
    text: ["You stay put behind the sealed door and wait for help. Days pass. Nobody comes, and your food and water begin to run out."],
    choices: [{ label: "Next", to: "low" }] };
  scenes.building = { chapter: 1, at: 1, pass: true,
    text: ["You search every floor. In a maintenance closet you find a protective suit, and in the basement, sacks of soil you could farm with."],
    choices: [{ label: "Next", to: "low" }] };
  scenes.outside = { chapter: 1, at: 1, pass: true,
    text: ["You risk the open air, counting the minutes. In an abandoned shed you find packets of seeds, and on the road you meet other people who stayed behind."],
    choices: [{ label: "Next", to: "low" }] };

  // ---------- Choice 2 ----------
  scenes.low = {
    chapter: 2, at: 2,
    prompt: "What do you do?",
    text: [
      { when: s => s.whichPath === "room", text: "Your shelves are already empty." },
      "You're running low on resources. To survive, you'll have to scavenge outside, keeping the radiation in mind.",
      { when: s => s.suit, text: "At least you have the suit." }
    ],
    choices: [
      { label: "Send an SOS for people", set: { survivors: true }, to: "sos" },
      { label: "Explore old houses and buildings", set: { water: true }, to: "houses" },
      { label: "Stay put and ration what's left", to: "starved" }
    ]
  };
  scenes.sos = { chapter: 2, at: 2, pass: true,
    text: ["You get an old radio working and send out an SOS. A group of civilians and survivors respond, and they make their way to your building."],
    choices: [{ label: "Next", to: "food" }] };
  scenes.houses = { chapter: 2, at: 2, pass: true,
    text: ["You search the empty houses and buildings nearby. You find dirty food and dirty water, and, in a sealed tank, some clean water."],
    choices: [{ label: "Next", to: "food" }] };

  // ---------- Choice 3, part a: the food ----------
  scenes.food = {
    chapter: 3, at: 3,
    prompt: "What do you do with the food?",
    text: [
      "Your group is getting bigger. You need to be more sustainable with food.",
      "Much of what you have has been exposed to the fallout. Cleaning it takes time and water, and some of it is lost along the way."
    ],
    choices: [
      { label: "Decontaminate the food", set: { sick: false }, to: "clean" },
      { label: "Eat it as it is", set: { sick: true }, to: "eat" }
    ]
  };
  scenes.clean = { chapter: 3, at: 3, pass: true,
    text: ["You scrub and wash every scrap you can. There's less food than before, but everyone stays healthy."],
    choices: [{ label: "Next", to: "door" }] };
  scenes.eat = { chapter: 3, at: 3, pass: true,
    text: ["You eat what you have. Your supplies last longer, but within days you're nauseous and weak. You're suffering from radiation poisoning."],
    choices: [{ label: "Next", to: "door" }] };

  // ---------- Choice 3, part b: the newcomers ----------
  scenes.door = {
    chapter: 3, at: 3,
    prompt: "Do you let them in?",
    text: ["More civilians are at the door, asking to come into your building."],
    choices: [
      { label: "Allow the other civilians into your building", set: { town: true }, to: "join" },
      { label: "Keep them out and keep the supplies for yourself", to: "turned" }
    ]
  };
  scenes.join = { chapter: 3, at: 3, pass: true,
    text: ["You open the door. One of them is a farmer and one is a scientist. You're getting closer to a successful town."],
    choices: [{ label: "Next", to: "last" }] };

  // ---------- Choice 4 ----------
  scenes.last = {
    chapter: 4, at: 4,
    prompt: "What does the group do?",
    text: ["The farmer says a greenhouse would be good for resources. It will take work, and some of what you have, to build it."],
    choices: [
      { label: "Build a greenhouse", set: { greenhouse: true }, to: "thrive" },
      { label: "Don't replenish; just eat", to: "runout" }
    ]
  };

  // ---------- Endings (from the students' Endings page) ----------
  scenes.starved = { ending: true, at: 5, mood: "dark", title: "Starvation, Alone",
    text: ["You stay inside and ration what's left. Nobody knows you're here. You never go out, and you never find more food.",
      "You die from starvation, alone.",
      "*You were supposed to build a town, so you have to look for people, not do it all yourself.*"] };
  scenes.turned = { ending: true, at: 5, mood: "dark", title: "The People Turn on Each Other",
    text: ["You keep the door shut and the supplies for yourself.",
      "The people turn on each other and destroy all the resources, because you hogged them.",
      "*You failed to comply with your new town, so resources became scarce and you ultimately died.*"] };
  scenes.runout = { ending: true, at: 5, mood: "dark", title: "Out of Everything",
    text: ["You don't replenish; you just eat. The food runs out, and so does everything else.",
      "Your building deteriorates, and you die from the radiation, along with everyone else.",
      "*You failed to learn about scarcity and sustainability.*"] };
  scenes.thrive = { ending: true, at: 5, mood: "green", title: "Your Town Thrives",
    text: ["The farmer plants the seeds, and the greenhouse fills with green.",
      { when: s => s.sick, text: "The scientist treats your radiation sickness, and slowly you recover." },
      "People come in, find a trade, and learn about sustainability. Resources are no longer scarce.",
      "*You succeeded: you were sustainable, grew a town, and watched your resources when they got low.*"] };

  // ---------- After the ending ----------
  function summary(s, ending) {
    const first = { room: "You stayed inside your room, so you started with nothing extra.",
      building: "You explored the building and found a protective suit and soil to farm.",
      outside: "You explored outside and found seeds and people." }[s.whichPath];
    const lines = [first];
    if (ending === "starved") lines.push("When resources ran low, you stayed put instead of looking for people or supplies.");
    else {
      lines.push(s.survivors ? "When resources ran low, you sent an SOS, and civilians and survivors came." : "When resources ran low, you scavenged old houses and found clean water.");
      lines.push(s.sick ? "You ate the food as it was: it lasted longer, but it gave you radiation poisoning." : "You decontaminated the food: there was less of it, but everyone stayed healthy.");
      if (ending === "turned") lines.push("You kept the other civilians out.");
      else lines.push("You let the other civilians in, including a farmer and a scientist.");
      if (ending === "thrive") lines.push("You built a greenhouse, so your resources could replenish.");
      if (ending === "runout") lines.push("You didn't replenish; you just ate what you had.");
    }
    return [
      lines.join(" "),
      "The game tracked your first choice as [whichPath] (\"" + s.whichPath + "\"). The worksheet also has a condition on [resourceScarcity], but nothing ever gives it a value, so the game never checks it."
    ];
  }

  // The supply list under each log entry
  function status(s, scene) {
    const have = [];
    if (s.suit) have.push("protective suit");
    if (s.soil) have.push("soil");
    if (s.seeds) have.push("seeds");
    if (s.water) have.push("clean water");
    let group = "just you";
    if (s.people || s.survivors) group = "you and a few survivors";
    if (s.town) group = "a growing group, with a farmer and a scientist";
    return "Supplies: " + (have.length ? have.join(", ") : "nothing") + " · Group: " + group + (s.sick ? " · Health: radiation sickness" : "");
  }

  window.STORY = {
    summary, status,
    id: "fallout-1986",
    version: 1,
    title: "Fallout: Chernobyl, 1986",
    intro: ["April 1986. The nuclear plant has exploded, and you're alone in an airtight building. To survive, you'll have to make your resources last."],
    note: "About two minutes. Your choices are final.",
    start: "start",
    state: { whichPath: "", suit: false, soil: false, seeds: false, people: false, survivors: false, water: false, sick: false, town: false, greenhouse: false },
    chapters: { 1: "Log Entry 1: Alone", 2: "Log Entry 2: Running Low", 3: "Log Entry 3: The Group Grows", 4: "Log Entry 4: The Greenhouse" },
    scenes,
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSeclCMlVMM_Vq-q3ZptpV_ccXuGe-OHvIdV3GUPRBAmalTymg/formResponse",
      title: "Before you go",
      intro: "Three quick questions for the people who made this game. Your answers are anonymous.",
      questions: [
        { entry: "entry.772700055", text: "How engaging was this game?", low: "Didn't keep my attention", high: "Very engaging" },
        { entry: "entry.1924740044", text: "How creative was this game?", low: "Not at all creative", high: "Very creative" },
        { entry: "entry.2105258618", text: "How well did this game achieve its purpose?",
          detail: "Its purpose: “A town-building CYOA with a limited resource pool that teaches the player about scarcity and sustainable practices.”",
          low: "Didn't teach me anything", high: "Taught me a lot" }
      ]
    }
  };
})();
