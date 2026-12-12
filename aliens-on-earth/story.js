/* ALIENS ON EARTH
   A student game, built from the students' document (Situations 1–6).
   Every choice and outcome uses the students' own words. The document doesn't say which option leads to which
   "If you..." row of the next situation, so the links below are the ones agreed with the teacher.

   To edit the story, change the words inside the quotation marks and reload the page.
   - Each option is written as  opt("its label", "its outcome", "where it leads").
   - If you rename or reorder things, raise "version" so old saved games are discarded. */
(function () {
  const scenes = {};
  let n = 0;
  // One option: the choice, then a page showing its outcome, then on to the next situation.
  function opt(label, outcome, to) {
    const id = "outcome-" + (++n);
    scenes[id] = { pass: true, text: [outcome], choices: [{ label: "Next", to }] };
    return { label, to: id, apply: s => { s.path = (s.path || []).concat(label); } };
  }
  // A situation: chapter number, what's happening, the question, and its options.
  function situation(id, chapter, text, prompt, options) {
    scenes[id] = { chapter, at: chapter, text, prompt, choices: options };
    options.forEach(o => { scenes[o.to].chapter = chapter; scenes[o.to].at = chapter; });
  }

  // ---------- Situation 1: Meeting with other countries ----------
  situation("s1", 1, [
    "Aliens have arrived on Earth, and no one knows yet what they want. You lead your country.", "China and Russia have called a meeting with you. China says it has special information about the aliens that no other country has, but it will only share it with a single partner. Working with both countries would bring wider support. Or you could go it alone and owe no one."
  ], "What do you do?", [
    opt("Reject: move on without making alliances", "You don't know much about the aliens, and other countries don't want to help you.", "s2-alone"),
    opt("Work with China: China shares its special information about the aliens", "You learn more about the aliens than any other country.", "s2-china"),
    opt("Work with both China and Russia", "You gain international support, but China doesn't share its special information.", "s2-both")
  ]);

  // ---------- Situation 2: First discovery of the aliens ----------
  situation("s2-alone", 2, ["You rejected both countries. Now the aliens have been discovered, and the world is watching to see who makes first contact.", "Without allies, you have no information about the aliens, and other countries are keeping their distance."], "What do you do?", [
    opt("Attempt to contact the aliens alone", "You could make a major discovery, but you have very little preparation.", "s3-alone"),
    opt("Try to get other countries to help again", "You might gain allies, but other countries may not trust you.", "s2-both")
  ]);
  situation("s2-china", 2, ["You allied with China, and China has shared its special information with you. Now the aliens have been discovered.", "China\x27s information could help you prepare for first contact, but preparing takes time. You could also go straight to the aliens on your own terms."], "What do you do?", [
    opt("Use China's information to prepare for contact", "You understand the aliens better and have a better chance of successful first contact.", "s3-china"),
    opt("Ignore China's information and contact the aliens yourself", "You risk making mistakes because you don't fully understand the aliens.", "s3-alone")
  ]);
  situation("s2-both", 2, ["You are allied with China and Russia. You have the support of other countries, but not China\x27s special information. Now the aliens have been discovered.", "You could send a team to learn about them up close, which is risky. Or you could wait and watch from a distance."], "What do you do?", [
    opt("Send a team to investigate the aliens", "You learn some information, but the mission could fail.", "s3-team"),
    opt("Wait and gather more information", "You avoid immediate risks, but the aliens have more time to make their own decisions.", "s3-wait")
  ]);

  // ---------- Situation 3: The aliens reveal their intentions ----------
  situation("s3-china", 3, ["Thanks to China\x27s information, first contact goes well. The aliens reveal their intentions and make an offer to humanity.", "You can\x27t be sure yet whether the offer is what it seems."], "How do you respond?", [
    opt("Trust the aliens and listen to their offer", "You learn that the aliens want to work with humans and share their technology.", "s4-trust"),
    opt("Be suspicious and investigate their intentions further", "You learn more about the aliens but risk making them lose trust in humanity.", "s4-suspicious")
  ]);
  situation("s3-alone", 3, ["You made contact with the aliens on your own, with little preparation. They reveal their intentions.", "Without more information, it\x27s hard to know whether they can be trusted. Other countries don\x27t know what you\x27ve found."], "How do you respond?", [
    opt("Attempt to build trust with the aliens", "You may form a relationship, but your lack of information makes negotiations difficult.", "s4-trust"),
    opt("Warn other countries about the unknown aliens", "Countries become suspicious and begin preparing to defend Earth.", "s4-suspicious")
  ]);
  situation("s3-team", 3, ["Your team returns with information about the aliens and their intentions. China and Russia are waiting to hear what you learned.", "Sharing it would build trust. Keeping it would give your country an edge."], "What do you do with what your team learned?", [
    opt("Share your discoveries with other countries", "Countries gain a better understanding of the aliens and begin discussing a united response.", "s4-share"),
    opt("Keep the information secret", "Your country gains an advantage, but other countries become suspicious.", "s4-secret")
  ]);
  situation("s3-wait", 3, ["You waited and gathered more information. Now the aliens reveal their intentions, and they\x27re waiting on humanity\x27s next move.", "You know more than anyone else, but you still don\x27t know whether they\x27re friendly."], "What do you do?", [
    opt("Begin negotiations with the aliens", "You have more information to negotiate with, but the aliens may become impatient.", "s4-trust"),
    opt("Prepare for a possible conflict", "Earth becomes more prepared, but the aliens may interpret this as a threat.", "s4-suspicious")
  ]);

  // ---------- Situation 4: Humanity decides what to do ----------
  situation("s4-trust", 4, ["The aliens trust you and want to cooperate. They have offered to work with humanity.", "Other countries are wary of them, and some are already preparing to defend Earth. Accepting means working with the aliens. Refusing means standing with the other countries."], "What do you do?", [
    opt("Accept the aliens' offer", "You begin forming an alliance with the aliens.", "s5-alliance"),
    opt("Refuse the offer and join other countries", "Countries become united against the aliens, even though they may have peaceful intentions.", "s5-united")
  ]);
  situation("s4-suspicious", 4, ["The aliens are suspicious of humanity. They aren\x27t sure humans can be trusted.", "Meanwhile, other countries are preparing for conflict, and they want you on their side."], "What do you do?", [
    opt("Try to rebuild trust", "You may restore the relationship, but it will take time.", "s5-rebuild"),
    opt("Join other countries and prepare for conflict", "Earth becomes more prepared, but peaceful negotiations become harder.", "s5-united")
  ]);
  situation("s4-share", 4, ["Countries trust you and share information. The world is discussing how to respond to the aliens.", "Other countries are looking to you to lead."], "What do you do?", [
    opt("Unite the countries and negotiate with the aliens", "Humanity has a stronger negotiating position.", "s5-rebuild"),
    opt("Let each country make its own decision", "Countries become divided, making humanity weaker.", "s5-divided")
  ]);
  situation("s4-secret", 4, ["Countries distrust you because you kept information secret. They know you learned something about the aliens, and they want answers."], "What do you do?", [
    opt("Reveal everything you know", "You may regain their trust and create a united response.", "s5-united"),
    opt("Keep the information secret", "Countries become more divided, and you lose international support.", "s5-divided")
  ]);

  // ---------- Situation 5: The final confrontation ----------
  situation("s5-alliance", 5, ["You formed an alliance with the aliens. Other countries are uneasy about it.", "You could bring them into the alliance, or keep it between your country and the aliens."], "What do you do?", [
    opt("Work together to convince other countries to accept the aliens", "Humanity begins accepting the alliance, and Earth moves toward peace.", "s6-alliance"),
    opt("Keep the alliance between your country and the aliens secret", "You maintain a relationship with the aliens, but other countries may feel betrayed.", "s6-divided")
  ]);
  situation("s5-united", 5, ["You refused the aliens and united the countries against them. Earth is preparing to defend itself.", "But the aliens may still want peace, and there is still time for one last attempt."], "What do you do?", [
    opt("Continue preparing Earth to defend itself", "Humanity becomes more united, but the possibility of peace decreases.", "s6-defended"),
    opt("Attempt one final peace agreement", "You risk losing the support of other countries, but you may prevent a conflict.", "s6-peace")
  ]);
  situation("s5-rebuild", 5, ["You tried to rebuild trust with the aliens. It\x27s slow work.", "Meanwhile, other countries are forming a defense alliance, and they want you to join."], "What do you do?", [
    opt("Make one final agreement with the aliens", "Both sides may agree to cooperate and avoid conflict.", "s6-peace"),
    opt("Give up negotiations and join Earth's defense alliance", "You gain support from other countries, but peaceful cooperation becomes unlikely.", "s6-defended")
  ]);
  situation("s5-divided", 5, ["Humanity became divided because countries distrust each other. Some countries are making their own plans for the aliens.", "Time is running out to decide what your country will do."], "What do you do?", [
    opt("Attempt to reunite the countries", "Humanity may become strong enough to negotiate with the aliens.", "s6-lost"),
    opt("Make a separate agreement with the aliens", "Your country may survive, but humanity remains divided.", "s6-divided")
  ]);

  // ---------- Situation 6: The final outcome ----------
  function outcome(id, text, label, to) {
    scenes[id] = { chapter: 6, at: 6, pass: true, text: [text], choices: [{ label, to }] };
  }
  outcome("s6-alliance", "Humanity and the aliens successfully formed an alliance.", "Work together to build a peaceful future", "save");
  outcome("s6-defended", "Humanity united against the aliens and successfully defended Earth.", "Protect Earth and rebuild civilization", "survives");
  outcome("s6-divided", "Humanity is divided, but some countries made agreements with the aliens.", "Attempt to reunite humanity", "divided");
  outcome("s6-lost", "Negotiations failed, and humanity could not unite.", "No successful agreement is reached", "lost");
  outcome("s6-peace", "Both sides agree to a final peace agreement.", "Establish a permanent human-alien partnership", "best");

  // ---------- Endings ----------
  scenes.save = { ending: true, at: 6, mood: "save", title: "Save the World",
    text: ["Humans and aliens cooperate, share technology, and create a peaceful future for both civilizations."] };
  scenes.survives = { ending: true, at: 6, mood: "survives", title: "Humanity Survives",
    text: ["Earth survives, but humanity loses the opportunity to benefit from alien technology and cooperation."] };
  scenes.divided = { ending: true, at: 6, mood: "divided", title: "A Divided World",
    text: ["Some countries survive through cooperation with the aliens, but humanity remains divided and unstable."] };
  scenes.lost = { ending: true, at: 6, mood: "lost", title: "The World Is Lost",
    text: ["Humanity fails to cooperate, the conflict becomes uncontrollable, and Earth is lost."] };
  scenes.best = { ending: true, at: 6, mood: "best", title: "The Best Ending",
    text: ["Humanity and the aliens overcome their distrust, save Earth, and begin a new era of cooperation."] };

  // ---------- After the ending: the path you took ----------
  function summary(s) {
    return ["Your path:\n" + (s.path || []).map((p, i) => (i + 1) + ". " + p).join("\n")];
  }
  // Lights the stars across the top, one per situation
  const styleVars = (s, scene) => ({ "--step": scene.ending ? 6 : (scene.chapter || 0) });

  window.STORY = {
    summary, styleVars,
    id: "aliens-on-earth",
    version: 1,
    title: "Aliens on Earth",
    intro: ["Aliens have arrived. You lead your country, and every choice you make shapes what happens to humanity."],
    note: "About three minutes. Your choices are final.",
    start: "s1",
    state: { path: [] },
    chapters: {
      1: "Situation 1: Meeting with Other Countries",
      2: "Situation 2: First Discovery of the Aliens",
      3: "Situation 3: The Aliens Reveal Their Intentions",
      4: "Situation 4: Humanity Decides What to Do",
      5: "Situation 5: The Final Confrontation",
      6: "Situation 6: The Final Outcome"
    },
    scenes,
    poll: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSc0Z1EnkSe81PfdNyJfpdN6G09zvHE5pufdGggZLRlzJPByPQ/formResponse",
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
