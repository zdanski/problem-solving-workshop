/* SQUIRREL SCHOOL SURVIVAL
   A student game, built exactly from the students' design document
   ("Squirrel School Survival: Story, Flow, Variables, and Conditions").

   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - Each choice's "apply" runs that choice's rules from the design document.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   Shown on screen: nuts (carried and hidden), days left, and which buildings are stocked.
   Hidden until the end: energy, danger, and memory. */
(function () {
  const BUILDINGS = ["cafeteria", "library", "gym", "science", "office"];
  const NAMES = { cafeteria: "Cafeteria", library: "Library", gym: "Gym", science: "Science wing", office: "Office" };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Notes for the end-of-game reveal
  function note(s, text) { s.log = (s.log || []).concat(text); }
  function stock(s, list) { list.forEach(b => { if (!s.stocked.includes(b)) s.stocked = s.stocked.concat(b); }); }
  function hideCarried(s) { s.hidden += s.carried; s.carried = 0; }
  // "Checks that run after every choice"
  function checks(s) {
    if (s.energy <= 0) { s.energy = 0; s.danger += 2; note(s, "You were too tired to move carefully (danger +2)."); }
    s.energy = clamp(s.energy, 0, 10);
    s.danger = clamp(s.danger, 0, 10);
    s.memory = clamp(s.memory, 0, 10);
  }
  // Each choice runs its rules, then the checks
  const rule = fn => s => { fn(s); checks(s); };
  // "If days_left ever reaches 0, the game skips straight to the ending check."
  const next = to => [
    { when: s => s.days <= 0, label: "Next", to: "check" },
    { when: s => s.days > 0, label: "Next", to }
  ];

  const scenes = {};

  scenes.intro = {
    chapter: 1, at: 1, where: "home",
    prompt: "The first frost is two weeks away. What do you do first?",
    text: [
      "Autumn has arrived.",
      "Winter is coming, and the school's five buildings are your pantry. You have 20 nuts and 14 days.",
      "Stock every building, stay out of sight, and remember where you hid everything."
    ],
    choices: [
      { label: "Scope out the school: learn the layout and spot dangers", set: { opening: "scout" }, to: "scout",
        apply: rule(s => { s.days -= 2; }) },
      { label: "Hide the nuts you have: start caching right away", set: { opening: "hide" }, to: "hide",
        apply: rule(s => { s.days -= 2; }) },
      { label: "Collect more nuts: gather extra, but it costs energy", set: { opening: "collect" }, to: "collect",
        apply: rule(s => { s.days -= 2; }) }
    ]
  };

  // ---------- Choice 2: three storylines ----------
  scenes.scout = {
    chapter: 2, at: 2, where: "home", prompt: "Which route do you take?",
    text: ["You decide to learn the campus before you hide a single nut."],
    choices: [
      { label: "Sneak through the halls: fast, and you'll see inside", set: { sub: "A", caught: true }, to: "scout-a",
        apply: rule(s => {
          s.scouted += 2; s.memory += 1; s.days -= 1; s.danger += 2; s.days -= 2;
          note(s, "Sneaking through the halls taught you two buildings (memory +1), but a teacher caught you (danger +2, and a day lost).");
        }) },
      { label: "Use the roofs and windows: slower, and you stay hidden", set: { sub: "B" }, to: "scout-b",
        apply: rule(s => {
          s.scouted += 1; s.memory += 2; s.days -= 2;
          note(s, "Scouting from the roofs taught you one building, and the layout stuck in your head (memory +2).");
        }) }
    ]
  };
  scenes["scout-a"] = { chapter: 2, at: 2, where: "hall", pass: true,
    text: ["You learn the layout of two buildings. Then a teacher spots you, shrieks, and shoos you out the door with a broom.", "That will be talked about in the staff room. You lose a day hiding in a hedge."],
    choices: next("remember") };
  scenes["scout-b"] = { chapter: 2, at: 2, where: "roof", pass: true,
    text: ["From up high, the campus makes sense. You map one building, and the layout sticks in your head."],
    choices: next("remember") };

  scenes.hide = {
    chapter: 2, at: 2, where: "home", prompt: "How do you hide your 20 nuts?",
    text: ["No time to waste. Every nut you hide now is a nut you'll have in January."],
    choices: [
      { label: "One big larder: everything in one spot", set: { sub: "A", larder: true, chipmunk: true }, to: "hide-a",
        apply: rule(s => {
          hideCarried(s); stock(s, ["gym"]); s.danger += 3; s.memory += 2;
          s.hidden = Math.floor(s.hidden / 2); s.danger += 1; s.memory += 1; s.days -= 2;
          note(s, "One big larder in the gym was easy to remember (memory +2) but easy to find (danger +3). Then a chipmunk stole half (danger +1, and memory +1 from the lesson).");
        }) },
      { label: "Scatter small caches: many hiding spots", set: { sub: "B" }, to: "hide-b",
        apply: rule(s => {
          hideCarried(s); stock(s, ["cafeteria", "library", "science"]); s.danger -= 1; s.memory -= 2; s.days -= 2;
          note(s, "Scattering small caches made you harder to rob (danger −1) but gave you more to remember (memory −2).");
        }) }
    ]
  };
  scenes["hide-a"] = { chapter: 2, at: 2, where: "gym", pass: true,
    text: ["You pile every nut into a single stash in the gym. Quick and easy.", "Until a chipmunk finds it, and carries off half."],
    choices: next("remember") };
  scenes["hide-b"] = { chapter: 2, at: 2, where: "library", pass: true,
    text: ["You tuck small caches into the cafeteria, the library, and the science wing. Thieves will struggle, but there's more to remember."],
    choices: next("remember") };

  scenes.collect = {
    chapter: 2, at: 2, where: "home", prompt: "Where do you look for nuts?",
    text: ["Twenty nuts won't last all winter. You go looking for more."],
    choices: [
      { label: "Raid the oak tree: big haul, big effort", set: { sub: "A" }, to: "collect-a",
        apply: rule(s => {
          s.carried += 8; s.collected += 8; s.energy -= 3; s.days -= 2;
          note(s, "Raiding the oak tree got you 8 more nuts, but it was hard work (energy −3).");
        }) },
      { label: "Scavenge lunch crumbs: small haul, easy going", set: { sub: "B" }, to: "collect-b",
        apply: rule(s => {
          s.carried += 3; s.collected += 3; s.energy -= 1; s.days -= 2;
          note(s, "Scavenging lunch crumbs got you 3 more nuts (energy −1).");
        }) }
    ]
  };
  scenes["collect-a"] = { chapter: 2, at: 2, where: "oak", pass: true,
    text: ["The oak is loaded with acorns. You haul back a pile, but your legs are shaking."],
    choices: next("remember") };
  scenes["collect-b"] = { chapter: 2, at: 2, where: "cafeteria", pass: true,
    text: ["Dropped snacks and stray nuts near the cafeteria add a few more to your pile."],
    choices: next("remember") };

  // ---------- Choice 3: remembering ----------
  scenes.remember = {
    chapter: 3, at: 3, where: "home",
    prompt: "How will you remember your caches?",
    text: ["Spatial memory is how squirrels find their caches months later. Under the snow, everything will look different."],
    choices: [
      { label: "Mark landmarks: learn each spot by what's near it", set: { landmarks: true }, to: "remember-a",
        apply: rule(s => { s.memory += 3; s.energy -= 1; s.days -= 1; note(s, "Marking landmarks gave you a method (memory +3, energy −1)."); }) },
      { label: "Trust your nose: rely on scent alone", set: { landmarks: false }, to: "remember-b",
        apply: rule(s => { s.memory -= 2; s.days -= 1; note(s, "Trusting your nose alone left you with no method (memory −2)."); }) }
    ]
  };
  scenes["remember-a"] = { chapter: 3, at: 3, where: "flag", pass: true,
    text: ["A red door. A flagpole. A cracked step. You link each cache to something you can see."],
    choices: next("lastweek") };
  scenes["remember-b"] = { chapter: 3, at: 3, where: "home", pass: true,
    text: ["You count on your nose. Snow and rain will dull the trail, though."],
    choices: next("lastweek") };

  // ---------- Choice 4: the last week ----------
  const scoutBonus = s => {
    const off = Math.min(s.scouted, 3);
    if (off) { s.danger -= off; note(s, "Knowing the layout from scouting kept you safer (danger −" + off + ")."); }
  };
  scenes.lastweek = {
    chapter: 4, at: 4, where: "home", prompt: "Snow is close. How do you spend the final days?",
    text: ["The sky has gone the color of a sidewalk. Snow is close."],
    choices: [
      { label: "Rush every building: stock all five, whatever it costs", set: { push: "rush" }, to: "rush",
        apply: rule(s => {
          stock(s, BUILDINGS); hideCarried(s); s.energy -= 3; s.danger += 2; s.days -= 2;
          note(s, "Rushing every building stocked all five, but left you exhausted and easy to spot (energy −3, danger +2).");
          scoutBonus(s);
        }) },
      { label: "Rest and recheck: recover and revisit your caches", set: { push: "rest" }, to: "rest",
        apply: rule(s => {
          BUILDINGS.forEach(b => { if (s.stocked.length < 4) stock(s, [b]); });
          hideCarried(s); s.energy += 3; s.memory += 1; s.days -= 4;
          note(s, "Resting and rechecking kept your caches fresh in your mind (energy +3, memory +1), but only four buildings got stocked.");
          scoutBonus(s);
        }) }
    ]
  };
  scenes.rush = { chapter: 4, at: 4, where: "office", pass: true,
    text: ["You sprint from building to building and leave a cache in each one. You're exhausted, and easy to spot."],
    choices: [{ label: "Winter arrives", to: "check" }] };
  scenes.rest = { chapter: 4, at: 4, where: "home", pass: true,
    text: ["You nap, then walk the route again. Your caches are safer, but a building or two goes without."],
    choices: [{ label: "Winter arrives", to: "check" }] };

  // ---------- Ending check: the first match wins ----------
  const raided = s => s.danger >= 7 || (s.larder && s.danger >= 5);
  const lost = s => !raided(s) && s.memory <= 4;
  const feast = s => !raided(s) && !lost(s) && s.stocked.length === 5 && s.memory >= 7 && s.danger <= 5 && s.hidden >= 12;
  const lean = s => !raided(s) && !lost(s) && !feast(s);
  scenes.check = {
    chapter: 5, at: 5, where: "home", pass: true,
    text: ["The first snow falls on the campus, soft and silent, covering everything."],
    choices: [
      { when: raided, label: "Next", to: "raided" },
      { when: lost, label: "Next", to: "lost" },
      { when: feast, label: "Next", to: "feast" },
      { when: lean, label: "Next", to: "lean" }
    ]
  };

  scenes.raided = { ending: true, at: 5, mood: "raided", where: "home", title: "Raided Stash",
    text: ["Too much attention, and too many nuts in too few places.", "Crows, chipmunks, and a sharp-eyed custodian clean you out before the first snow.", "*Lesson: Spreading your nuts across many places and staying out of sight keeps one mistake from costing everything.*"] };
  scenes.lost = { ending: true, at: 5, mood: "lost", where: "home", title: "Lost Caches",
    text: ["You hid plenty of nuts, but under the snow, every spot looks the same.", "You dig and dig, and come up with almost nothing.", "*Lesson: Spatial memory needs a method. Tie each cache to landmarks you can see.*"] };
  scenes.feast = { ending: true, at: 5, mood: "feast", where: "home", title: "Winter Feast",
    text: ["Five buildings stocked, every cache remembered, and nobody the wiser.", "You sleep warm, and wake to a full pantry.", "*Lesson: Planning, memory, and caution work best together.*"] };
  scenes.lean = { ending: true, at: 5, mood: "lean", where: "home", title: "Lean Winter",
    text: ["You make it to spring, but a few caches are missing, and some buildings sat empty.", "It was a hungry season.", "*Lesson: You survived. Scouting, landmarks, and spreading caches would have made it easier.*"] };

  // ---------- After the ending: reveal the hidden numbers ----------
  function summary(s, ending) {
    const why = {
      raided: s.larder && s.danger < 7 ? "You chose the big larder, and danger reached " + s.danger + " (5 or more with a larder means raided)." : "Danger reached " + s.danger + " (7 or more means raided).",
      lost: "Memory ended at " + s.memory + " (4 or lower means lost caches).",
      feast: "You stocked all 5 buildings, memory was " + s.memory + " (7+), danger was " + s.danger + " (5 or less), and you hid " + s.hidden + " nuts (12+).",
      lean: "You avoided a raid and lost caches, but a Winter Feast needs all 5 buildings, memory 7+, danger 5 or less, and 12+ nuts hidden. You had " +
        s.stocked.length + " buildings, memory " + s.memory + ", danger " + s.danger + ", and " + s.hidden + " nuts."
    }[ending];
    return [
      "The game was secretly tracking three things: [energy] (starts at 10), [danger] (starts at 0), and [memory] (starts at 5).",
      (s.log || []).join(" "),
      "You finished with energy " + s.energy + ", danger " + s.danger + ", and memory " + s.memory + ". " + why
    ];
  }

  // ---------- What's on screen: the season, and the counter line ----------
  // The page cools from autumn toward winter as the days run out.
  const styleVars = s => ({ "--season": clamp(1 - (s.days ?? 14) / 14, 0, 1) });
  function status(s, scene) {
    if (scene.ending) return "Winter · " + s.hidden + " nuts hidden · " + s.stocked.length + " of 5 buildings stocked";
    return s.days + " days left · " + s.carried + " nuts in your paws · " + s.hidden + " hidden · " + s.stocked.length + " of 5 buildings stocked";
  }

  window.STORY = {
    summary, styleVars, status,
    id: "squirrel-school",
    version: 1,
    title: "Squirrel School Survival",
    intro: ["Winter is coming, and the school's five buildings are your pantry. Four choices stand between you and the first snow."],
    note: "About two minutes. Your choices are final.",
    start: "intro",
    state: { carried: 20, hidden: 0, collected: 0, stocked: [], scouted: 0, energy: 10, danger: 0, memory: 5, days: 14 },
    chapters: { 1: "Autumn Arrives", 2: "Making Your Move", 3: "Remembering", 4: "The Last Week", 5: "The First Snow" },
    scenes,
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSdZfoLpwyFu5ljWT2g0s1c5DqEmNnlUHuADOxG96Jmc7vP5Og/formResponse",
      title: "Before you go",
      intro: "Three quick questions for the people who made this game. Your answers are anonymous.",
      questions: [
        { entry: "entry.772700055", text: "How engaging was this game?", low: "Didn't keep my attention", high: "Very engaging" },
        { entry: "entry.1924740044", text: "How creative was this game?", low: "Not at all creative", high: "Very creative" },
        { entry: "entry.2105258618", text: "How well did this game achieve its purpose?",
          detail: "Its purpose: “A CYOA in which the player is a squirrel living on campus whose goal is to hide nuts in every building while evading multiple enemies (humans and/or animals), teaching players about survival skills and spatial memory.”",
          low: "Didn't teach me anything", high: "Taught me a lot" }
      ]
    }
  };
})();
