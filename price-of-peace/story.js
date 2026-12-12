/* THE PRICE OF PEACE
   A student game, built from the students' "Plan Your Game" worksheet. Where the worksheet and the
   flowchart disagreed, the flowchart won (the order of the bribes, and four endings instead of five).

   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - Lines starting "> " become the secret message on Cole's device.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   Variables (all hidden until the end):
   - rep = [reputation]. Accepting any bribe: -1. Denying a bribe: +1, except Russia, where denying is -1
     (Mr. Mayer is offended and spreads rumors).
   - bribes = how many bribes Cole took. ru, it, kr, no = whether he took that country's bribe.
   Conditions (checked at the signing):
   - IF bribes == 0, a fair treaty and Cole is promoted.
   - IF bribes == 1, the country that paid him takes over the other three.
   - IF bribes is 2 or 3, the UN finds out and he goes to prison for life.
   - IF bribes == 4, all four countries find out, and he is killed. */
(function () {
  const COUNTRIES = {
    ru: { name: "Russia", who: "Mr. Mayer", amount: "$10 million" },
    it: { name: "Italy", who: "Mark", amount: "$8 million" },
    kr: { name: "South Korea", who: "Elisha", amount: "$9 million" },
    no: { name: "Norway", who: "Mike", amount: "$7 million" }
  };
  const ORDER = ["ru", "it", "kr", "no"];
  const scenes = {};

  // Adds a scene, plus one short "what happened" page for each of its choices
  function scene(id, opts, choices) {
    scenes[id] = Object.assign({}, opts, {
      choices: choices.map((c, i) => {
        const after = id + "-" + (i + 1);
        scenes[after] = { chapter: opts.chapter, at: opts.at, country: opts.country, pass: true, text: c.result, choices: [{ label: "Next", to: c.to }] };
        return { label: c.label, set: c.set, add: c.add, to: after };
      })
    });
  }

  scenes.opening = {
    chapter: 1, at: 1, pass: true,
    text: [
      "New York, 2056. The United Nations General Assembly Hall.",
      "You are Cole Metcalf, the UN's chief mediator. For three weeks, you've sat between four delegations, Russia, Italy, South Korea, and Norway, while their countries edge closer to war.",
      "Tomorrow, you write the final treaty. Every word of it will be yours.",
      "That makes you the most important person in the building. Everyone here knows it.",
      "Your phone buzzes. A private message, on an encrypted channel."
    ],
    choices: [{ label: "Open it", to: "russia" }]
  };

  // Each country's private offer. Accept: -1 reputation. Deny: +1 (Russia: -1).
  function bribe(key, next, at, chapter, setup, offer, acceptResult, denyResult, denyRep) {
    const c = COUNTRIES[key];
    scene(key === "ru" ? "russia" : key === "it" ? "italy" : key === "kr" ? "korea" : "norway",
      { chapter, at, country: key, prompt: "Do you take the money?", text: setup.concat(offer) },
      [
        { label: "Accept it", set: { [key]: true }, add: { rep: -1, bribes: 1 }, to: next, result: acceptResult },
        { label: "Deny it", add: { rep: denyRep }, to: next, result: denyResult }
      ]);
  }

  bribe("ru", "italy", 2, 2,
    ["It's from Mr. Mayer, the head of the Russian delegation. He's never sent you anything before."],
    [
      "> Mr. Metcalf. Russia would like the treaty to see things our way.",
      "> In return: *$10 million*, in an account no one will ever find.",
      "> Nobody else needs to know. Delete this after reading."
    ],
    ["You type one word back: *Agreed.*", "Thirty seconds later, the message deletes itself. Your bank app shows a new account with a very long number in it."],
    ["You type back: *No.*", "Mr. Mayer's reply comes instantly. *That is disappointing, Mr. Metcalf. People talk in this building. I wonder what they'll say about you.*"],
    -1);

  bribe("it", "korea", 3, 3,
    ["The next morning, Mark, from the Italian delegation, catches you by the coffee machine. He smiles, and says nothing. A minute later, your phone buzzes."],
    [
      "> Cole. You and I are friends, yes? Italy needs this treaty to go our way.",
      "> *$8 million*, wherever you like.",
      "> Think about it over lunch."
    ],
    ["At lunch, you nod to Mark across the room. He raises his glass.", "That afternoon, Italy's proposals start sounding very reasonable to you."],
    ["You walk over to Mark's table and tell him, quietly, that the answer is no.", "He shrugs, as if he expected it. “Worth a try,” he says."],
    1);

  bribe("kr", "norway", 4, 4,
    ["That night, Elisha, from the South Korean delegation, sends a message. It's polite, and very careful."],
    [
      "> Mr. Metcalf, forgive the late hour.",
      "> We can offer *$9 million* for your support.",
      "> South Korea will be grateful for a long time."
    ],
    ["You reply: *Understood.*", "In the morning, a small envelope is waiting under your hotel door. There's nothing in it but a bank card."],
    ["You reply: *I can't do that.*", "Elisha writes back: *I understand. I'm sorry I asked.*"],
    1);

  bribe("no", "signing", 5, 5,
    ["On the last morning, Mike, from the Norwegian delegation, sits down next to you in the empty hall."],
    [
      "> I'll be honest, it's the best we can do. *$7 million*.",
      "> But Norway would like to be on your mind when you write the final draft.",
      "> No hard feelings either way."
    ],
    ["“Fine,” you say. Mike shakes your hand, and holds on a second too long."],
    ["“No,” you say. Mike nods. “Good,” he says, and he seems to mean it."],
    1);

  scenes.signing = {
    chapter: 6, at: 6, pass: true,
    text: [
      "It's time. The four delegations take their seats in the Assembly Hall, and you walk to the podium with the final treaty.",
      { when: s => s.bribes === 0, text: "Every word in it is fair. You've made sure of that." },
      { when: s => s.bribes === 1, text: "It's a good treaty, mostly. One country gets a little more than the others. Nobody seems to notice." },
      { when: s => s.bribes >= 2, text: "The treaty has promised too many things to too many people. Your hands are shaking." },
      "You start to read."
    ],
    choices: [
      { when: s => s.bribes === 0, label: "Next", to: "promoted" },
      { when: s => s.bribes === 1, label: "Next", to: "conscience" },
      { when: s => s.bribes === 2 || s.bribes === 3, label: "Next", to: "prison" },
      { when: s => s.bribes === 4, label: "Next", to: "killed" }
    ]
  };

  // ---------- Endings ----------
  const one = k => s => s[k] === true;
  scenes.promoted = {
    ending: true, at: 7, mood: "fair", title: "A Fair Peace",
    text: [
      "The four delegations sign, one after another. Nobody gets everything they wanted. Everybody gets enough.",
      "There's no war. Thousands of people who would have died, don't. Most of them will never know your name.",
      "A year later, you're elected Secretary-General, the head of the United Nations.",
      "On your first day, your phone buzzes with a private message. You delete it without opening it."
    ]
  };
  scenes.conscience = {
    ending: true, at: 7, mood: "gray", title: "On Your Conscience",
    text: [
      { when: one("ru"), text: "The treaty gives Russia control of the negotiations that follow. Within five years, Russia has taken over Italy, South Korea, and Norway." },
      { when: one("it"), text: "The treaty gives Italy control of the negotiations that follow. Within five years, Italy has taken over Russia, South Korea, and Norway." },
      { when: one("kr"), text: "The treaty gives South Korea control of the negotiations that follow. Within five years, South Korea has taken over Russia, Italy, and Norway." },
      { when: one("no"), text: "The treaty gives Norway control of the negotiations that follow. Within five years, Norway has taken over Russia, Italy, and South Korea." },
      "Thousands of people die. The news calls it a tragedy that nobody could have prevented.",
      "Nobody ever finds out about the money. You retire early, to a house by the sea.",
      "You're free, and you're rich. You'll also know, for the rest of your life, exactly what you did."
    ]
  };
  scenes.prison = {
    ending: true, at: 7, mood: "steel", title: "Arrested",
    text: [
      "Halfway through the second page, the delegates start whispering. The treaty gives the same things to different countries. It doesn't add up.",
      "By the end of the day, UN investigators have found the accounts.",
      "You're arrested before you leave the building. At your trial, every delegate you worked with testifies against you.",
      "You're sentenced to life in prison. The treaty is thrown out, and the negotiations start over without you."
    ]
  };
  scenes.killed = {
    ending: true, at: 7, mood: "black", title: "Everyone Finds Out",
    text: [
      "On the second page, Mr. Mayer stands up. Then Mark. Then Elisha, and Mike.",
      "Each of them has realized, at the same moment, that you promised the same treaty to all four of them.",
      "Nobody shouts. They just look at you.",
      "You leave the hall alone. You never make it home.",
      "The negotiations start again, with a new mediator. The four countries never agree on anything else, except that you got what you deserved."
    ]
  };

  // ---------- After the ending: the reveal ----------
  const minus = n => String(n).replace("-", "−");
  function summary(s, ending) {
    const taken = ORDER.filter(k => s[k]);
    const lines = ORDER.map(k => {
      const c = COUNTRIES[k];
      if (s[k]) return "You took " + c.who + "'s " + c.amount + " from " + c.name + " (−1).";
      if (k === "ru") return "You turned down Mr. Mayer's $10 million, so he spread rumors about you (−1, even though it was the right choice).";
      return "You turned down " + c.who + "'s " + c.amount + " from " + c.name + " (+1).";
    });
    const moral = {
      promoted: () => "You took no bribes, so the treaty was fair. The moral: avoid temptation, and make the right decision, even when it costs you.",
      conscience: () => "You took one bribe, from " + COUNTRIES[taken[0]].name + ". Nobody found out, but thousands died. The moral: you can get away with something and still have to live with what you did.",
      prison: () => "You took " + taken.length + " bribes, and the UN found out. The moral: bad choices lead to a bad life.",
      killed: () => "You took all four bribes, and all four countries found out. The moral: make bad choices, and bad things happen."
    }[ending]();
    return [
      "The game was secretly keeping track of [reputation], how the world saw you. It also counted how many bribes you took.",
      lines.join(" "),
      "Your final reputation was " + minus(s.rep) + ". " + moral
    ];
  }

  // The four nameplates across the top. 1 = lit, a small number = dimmed.
  function plates(s, scene) {
    const lit = {};
    ORDER.forEach(k => {
      let v = scene.country ? (scene.country === k ? 1 : .35) : 1;
      if (scene.mood === "gray") v = s[k] ? 1 : .12;
      if (scene.mood === "steel" || scene.mood === "black") v = .25;
      lit["--" + k] = v;
    });
    return lit;
  }

  window.STORY = {
    summary,
    id: "price-of-peace",
    version: 1,
    title: "The Price of Peace",
    intro: ["2056. Four countries on the edge of war, and one mediator writing the treaty. Everyone has a price. What's yours?"],
    note: "About three minutes. Your choices are final.",
    start: "opening",
    state: { rep: 0, bribes: 0 },
    chapters: { 1: "The Final Week", 2: "Russia", 3: "Italy", 4: "South Korea", 5: "Norway", 6: "The Signing" },
    styleVars: plates,
    scenes,
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSelaOpDNFkYKduoUetF69c5JO-k-cTCQIMAv0Own1R6sE8zGg/formResponse",
      title: "Before you go",
      intro: "Three quick questions for the people who made this game. Your answers are anonymous.",
      questions: [
        { entry: "entry.772700055", text: "How engaging was this game?", low: "Didn't keep my attention", high: "Very engaging" },
        { entry: "entry.1924740044", text: "How creative was this game?", low: "Not at all creative", high: "Very creative" },
        { entry: "entry.2105258618", text: "How well did this game achieve its purpose?",
          detail: "Its purpose: “A CYOA with secret reputation meters for three different factions that requires the player to successfully negotiate a permanent peace treaty.”",
          low: "Didn't teach me anything", high: "Taught me a lot" }
      ]
    }
  };
})();
