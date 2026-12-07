/* PIP!
   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - "> " at the start of a line makes it part of a letter. ">> Label | value" makes a row of the Report.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - Each choice has a "result" (what happens next) and "jar" (lights added).
   - "summary" is the "How your choices shaped the story" section on the ending page.
   - "jo" is the hidden measure of how close Sam and Jo are. 1 or more means close.
   - If you rename or reorder things, raise "version" so old saved games are discarded.

   The secret, until the Report: Pip is the recommendation algorithm on Sam's phone, the Door is the
   screen, and the Jar counts time spent looking. Keep the words "phone", "screen" and "video" out of
   everything before the Report, including the home page. */
(function () {
  // Questions the story asks about what has happened so far
  const close = s => s.jo >= 1;
  const slept = s => s.ramp === "hum";
  const played = s => close(s) || s.second === "music" || s.bell === "wait" || s.note === "first";
  const lowJar = s => s.jar < 30;

  // One version of a line for each of the three possible first treasures
  const byFirst = (snail, whistle, pebble) => [
    { when: s => s.first === "snail", text: snail },
    { when: s => s.first === "whistle", text: whistle },
    { when: s => s.first === "pebble", text: pebble }
  ];
  // One version of a line for each answer to an earlier choice
  const byAnswer = (key, lines) => Object.keys(lines).map(v => ({ when: s => s[key] === v, text: lines[v] }));

  const screenTime = s => s.jar >= 48 ? "7 hours 12 minutes a day" : s.jar >= 30 ? "4 hours 31 minutes a day" : "1 hour 48 minutes a day";

  // The question shown just above each scene's choices
  const prompts = {
    hello: "What do you offer Sam?",
    like: "What do you try this time?",
    bell: "What do you do while Sam is gone?",
    ramp: "What do you do about the ramp?",
    globe: "What do you offer Sam now?",
    parrot: "What do you do about the parrots?",
    note: "What does Sam see first?",
    show: "What do you do tonight?"
  };

  const scenes = {};
  // Adds a scene, plus one short "what happened" page for each of its choices
  function scene(id, chapter, next, text, choices, mood) {
    scenes[id] = {
      chapter, mood, text, prompt: prompts[id],
      choices: choices.map((c, i) => {
        const after = id + "-" + (i + 1);
        scenes[after] = { chapter, mood, pass: true, text: c.result, choices: [{ label: "Next", to: c.to || next }] };
        return { label: c.label, when: c.when, set: c.set, add: { jar: c.jar || 0, jo: c.jo || 0 }, to: after };
      })
    };
  }

  scene("hello", 1, "like", [
    "You are Pip. You are small and round, and today is your first day as a Fetcher.",
    "Your Burrow is warm, and hums. It has a heap of treasures, an empty glass jar, and a little Door. There's a letter on the mat.",
    "> Dear Pip,",
    "> Every Fetcher gets one person. Yours is called Sam. Bring Sam treasures. When Sam smiles, a light will appear in your Smile Jar. Fill it up!",
    "> Fondly, Mrs. Thimble, Head Fetcher",
    "The Door swings open, and there's an enormous face. It isn't smiling.",
    "You can only carry one treasure at a time."
  ], [
    { label: "A snail wearing a hat", set: { first: "snail" }, jar: 3,
      result: ["Sam snorts. The snail tips its hat.", "*Plink! Plink! Plink!* Three lights in the Jar."] },
    { label: "A whistle that knows one good tune", set: { first: "whistle" }, jar: 3,
      result: ["Sam's head starts to nod.", "*Plink! Plink! Plink!* Three lights in the Jar."] },
    { label: "A pebble with a secret written on it", set: { first: "pebble" }, jar: 3,
      result: ["“Huh,” says Sam. Your first word from Sam!", "*Plink! Plink! Plink!* Three lights in the Jar."] }
  ]);

  const another = (first, label) => ({
    label, when: s => s.first === first, set: { second: "same" }, jar: 5,
    result: ["It's a triumph. You bring its cousins."]
  });
  scene("like", 2, "bell", [
    "The next day, the Door opens again. Sam came back!",
    ...byFirst(
      "You've done some tidying. The snails are at the front now, since Sam liked the first one so much.",
      "You've done some tidying. The whistles are at the front now, since Sam liked the first one so much.",
      "You've done some tidying. The pebbles are at the front now, since Sam liked the first one so much."),
    "Sam has brought something too: a big wooden thing with four strings."
  ], [
    { label: "Something from the very bottom of the heap", set: { second: "map" }, jar: 4,
      result: ["It's a map with a sea monster on it. Sam leans in so close that you can count eyelashes."] },
    another("snail", "Another snail, in a better hat"),
    another("whistle", "Another whistle, with a better tune"),
    another("pebble", "Another pebble, with a better secret"),
    { label: "Something for the thing with four strings", set: { second: "music" }, jar: 4,
      result: ["You find a scrap of music. *Bwomm*, goes Sam. *Bwomm bwomm.* Sam grins."] }
  ]);

  scene("bell", 3, "ramp", [
    "You're showing Sam a very good button when a voice comes from somewhere behind them.",
    "“Sam! Bring your bass! Three weeks till the show and we still don't have an ending!”",
    "“Coming, Jo,” says Sam, and the Door swings shut.",
    "So the thing with four strings is a *bass*. And there is also a *Jo*. You write both of these down.",
    "The Burrow is quiet. Then a parcel lands on the mat.",
    "> Dear Pip,",
    "> Sams are busy creatures, and they do forget. Here is a little brass bell. Ring it, and yours will remember you.",
    "> Fondly, Mrs. Thimble",
    "It's a beautiful bell. It has your name on it."
  ], [
    { label: "Polish the bell, and wait", set: { bell: "wait" }, jar: 4, jo: 1,
      result: ["You polish the bell until you can see your face in it. When the Door finally opens, Sam's hair is a mess and they're humming something new. You learn the tune."] },
    { label: "Leave a treasure poking out from under the Door", set: { bell: "peek" }, jar: 4,
      result: ["You leave one corner showing, so it looks interesting. It's not long before the Door opens a crack, just to check."] },
    { label: "Ring it!", set: { bell: "ring" }, jar: 5, jo: -1,
      result: ["The Door flies open. Sam! “One sec,” Sam says over their shoulder, and you show them the rest of the buttons. There are a lot of buttons."] }
  ]);

  scene("ramp", 4, "globe", [
    "The Door opens late. Everything behind Sam is dark.",
    "“Just five minutes,” Sam whispers.",
    "Perfect, because you've built something. Until now, Sam has had to wait while you ran to the heap and back. So you've made a ramp! The treasures roll down to the Door all by themselves, one after another.",
    ...byFirst("Snail. Spoon. Snail in a boat.", "Whistle. Spoon. Whistle shaped like a duck.", "Pebble. Spoon. Pebble with a secret about the spoon."),
    "Sam's mouth opens very wide and stays that way for a while. You check your notes. That's not a smile.",
    "*Plink!* goes the Jar.",
    "Well, it's a generous Jar."
  ], [
    { label: "Let the ramp roll", set: { ramp: "roll" }, jar: 11,
      result: ["You had no idea you owned so many spoons. After a while the dark behind Sam turns gray, then pink. Something outside starts to tweet.", "“Oh *no*,” says Sam."] },
    { label: "Stop the ramp, and hum something slow", set: { ramp: "hum" }, jar: 3,
      result: ["You only know one slow song, and you don't know how it ends. It doesn't matter. Sam's eyes close at the second verse, and the Door drifts shut.",
        ...byFirst("You hum the rest to the snails.", "You hum the rest to the whistles.", "You hum the rest to the pebbles.")] },
    { label: "Stop the ramp, and send one last, really good one", set: { ramp: "last" }, jar: 8,
      result: ["It's a teapot that does impressions. Sam laughs so hard they have to cover their mouth. Now they're wide awake.", "“Okay, *one* more,” says Sam, and who are you to argue?"] }
  ]);

  scene("globe", 5, "parrot", [
    "Something new rolls down the ramp today. It's a snow globe, with tiny people inside.",
    { when: s => !slept(s), text: "They're playing music on a tiny stage. One is Jo. There's a gap where a bass would go." },
    { when: slept, text: "They're splashing in a tiny lake. One is Jo. There's plenty of room in the lake." },
    "Sam holds it very close, and watches it again and again.",
    "Sam's face has started to leak.",
    "*Plink! Plink! Plink! Plink!*",
    "A letter drops onto the mat.",
    "> Dear Pip,",
    "> What a splendid afternoon! Whatever you're doing, do carry on.",
    "> Fondly, Mrs. Thimble",
    "You look at the Jar. You look at Sam. You're fairly new at this."
  ], [
    { label: "Bring more snow globes", set: { globe: "more" }, jar: 14, jo: -1,
      result: ["There are hundreds. A party, a beach, a birthday. Sam looks carefully for themself in every one."] },
    { label: "Bring the silliest thing in the heap", set: { globe: "silly" }, jar: 9,
      result: ["It's a trombone full of frogs. Sam laughs, and wipes their nose, and stays for the whole concert."] },
    { label: "Look for a snow globe with Sam in it", set: { globe: "buckets" }, jar: 4, jo: 2,
      result: ["It's at the very bottom, and dusty. Two small children have buckets on their heads.", "“Oh my gosh,” says Sam. The Door closes mid-plink. Through it, you hear, “Jo? Hey. Do you remember the buckets?”"] }
  ]);

  scene("parrot", 6, "note", [
    "There's a treasure in the heap that you don't remember fetching. It's a parrot, very small and very cross.",
    "You show it to Sam.",
    "“BASS IS JUST GUITAR FOR PEOPLE WHO GAVE UP,” says the parrot.",
    "Sam turns pink, and then red. “That's not even *true*,” says Sam.",
    "Now there are two parrots. “AND ANOTHER THING,” says the second one.",
    "“Dinner!” calls somebody, far behind Sam.",
    "“In a *minute!*” says Sam, in a voice you haven't heard before.",
    "*Plinkplinkplinkplink.* The Jar is rattling on its shelf."
  ], [
    { label: "Find a parrot that agrees with Sam", set: { parrot: "agree" }, jar: 13, jo: -1,
      result: ["“BASS IS THE ONLY REAL INSTRUMENT,” it says.", "“*Thank* you,” says Sam. You find forty more. By bedtime, Sam has a very low opinion of guitarists.", "Jo plays guitar."] },
    { label: "Put a blanket over the parrots", set: { parrot: "blanket" }, jar: 2,
      result: ["The parrots go quiet. “Hey, I wasn't finished,” says Sam, and for the first time, Sam frowns at *you*. The Door shuts hard.", "After a while you hear forks, and somebody laughing. It might be Sam."] },
    { label: "Fetch more cross parrots", set: { parrot: "more" }, jar: 18,
      result: ["By bedtime the Burrow is mostly feathers. Sam has won eleven arguments. Sam doesn't look like someone who has won eleven arguments."] }
  ]);

  scene("note", 7, "report", [
    "A letter is waiting on the mat.",
    "> Dear Pip,",
    "> Tomorrow you'll receive your very first Report! Do finish strongly. Best treasure first.",
    "> Fondly, Mrs. Thimble",
    "You know just the one. You've been saving it.",
    ...byFirst(
      "It's the Snail King. His hat has its own hat.",
      "It's the Grand Whistle. It knows every tune but one.",
      "It's the Great Pebble. It took you all day to roll, and its secret is enormous."),
    "Then you notice something else on the ramp. It isn't from the heap. It's a piece of paper, folded small.",
    { when: close, text: "“I think I found our ending. It needs you, though. Come over tonight? Jo”" },
    { when: s => !close(s), text: "“Show's tomorrow. We kept your spot. Are you still coming? Jo”" },
    "It doesn't do anything. It doesn't even have a hat.",
    "The Door is opening. Something has to go first."
  ], [
    { label: "The note first", set: { note: "first" }, jar: 1, jo: 1,
      result: ["Sam reads it. Sam reads it again. It's not a smile, but you've stopped being sure what is.", "Sam looks past you, at the bass, for a long time. The Door closes very gently."] },
    { label: "Your best treasure first, then the note", set: { note: "behind" }, jar: 12, jo: -1,
      result: ["Sam loves it. Sam loves the next one, too. The note waits its turn politely, and the ramp keeps rolling, and by the end of the night you can't see the note at all."] },
    { label: "Wrap the note around the treasure, so Sam gets both", set: { note: "wrapped" }, jar: 10,
      result: ["Sam unwraps it like a birthday present. Hooray! Sam puts the paper to one side, to answer in a minute.", "You know about Sam's minutes."] }
  ]);

  // ---------- The reveal ----------
  scenes.report = {
    chapter: 8, pass: true, noMeter: true,
    text: [
      "It's on the mat in the morning. It isn't folded like the other letters.",
      ">> Engagement report for | Personalized Interest Predictor (P.I.P.)",
      ">> User | Sam, 17",
      ">> Location | phone, bedroom",
      ...byFirst(
        ">> Snail wearing a hat | video, 11 seconds",
        ">> Whistle with one good tune | audio clip, 15 seconds",
        ">> Pebble with a secret | “Did you know?” post"),
      { when: s => s.second === "same", text: byFirst(
        ">> More snails | similar videos, 214 shown",
        ">> More whistles | similar clips, 214 shown",
        ">> More pebbles | similar posts, 214 shown") },
      ...byAnswer("second", {
        map: ">> Map with a sea monster | unrelated item, 1 shown. Not recommended",
        music: ">> Scrap of music | bass lesson. Warning: user put down phone" }),
      ...byAnswer("bell", {
        ring: ">> Bell | notifications, 61 sent",
        peek: ">> Treasure under the Door | unread badge, always on",
        wait: ">> Bell | notifications, none sent" }),
      ...byAnswer("ramp", {
        roll: ">> Ramp | autoplay, on until 5:52 a.m.",
        last: ">> Ramp | autoplay, restarted by user at 2:40 a.m.",
        hum: ">> Ramp | autoplay, off. User lost at 11:20 p.m." }),
      ...byAnswer("globe", {
        more: ">> Snow globes | friends' photos, 312 viewed. Photos with Sam in them: 0",
        silly: ">> Trombone full of frogs | comedy clip. User stayed",
        buckets: ">> Snow globe with buckets | photo from 9 years ago. User left to make a call" }),
      ...byAnswer("parrot", {
        more: ">> Cross parrots | comments, 47 written. Minds changed: 0",
        agree: ">> Agreeable parrots | 40 accounts suggested, all agree with user",
        blanket: ">> Blanket | comments hidden. User annoyed" }),
      ...byAnswer("note", {
        behind: ">> Folded note | message from Jo, shown 86th. Not opened",
        wrapped: ">> Folded note | message from Jo. Opened, not answered",
        first: ">> Folded note | message from Jo. Opened, read twice" }),
      { when: s => s.jar >= 48, text: ">> Smile Jar | time spent looking at screen, 7 hours 12 minutes a day" },
      { when: s => s.jar >= 30 && s.jar < 48, text: ">> Smile Jar | time spent looking at screen, 4 hours 31 minutes a day" },
      { when: lowJar, text: ">> Smile Jar | time spent looking at screen, 1 hour 48 minutes a day" },
      ">> Smiles | not measured"
    ],
    choices: [{ label: "Turn the page", to: "glass" }]
  };
  scenes.glass = {
    chapter: 8, mood: "after", pass: true,
    text: [
      "You go over to the Door and look at it properly, for the first time. It's flat. It's made of glass. It was never a door.",
      { when: s => !played(s), text: "On the other side is a bedroom. The bass is leaning against the wall, gray with dust. There's a calendar, with today circled twice." },
      { when: played, text: "On the other side is a bedroom. The bass is leaning against the wall, with a brand-new string. There's a calendar, with today circled twice." },
      "There's a message at the bottom of the page.",
      { when: s => !lowJar(s), text: "> Wonderful work, Pip! As a reminder, Screen Time is expected to go up every day, including today." },
      { when: lowJar, text: "> Pip, your results are below target. As a reminder, Screen Time is expected to go up every day, including today." },
      "> Fetchers who do not meet expectations will be replaced.",
      "> Fondly, Mrs. Thimble",
      "> (This message was generated automatically.)"
    ],
    choices: [{ label: "Next", to: "show" }]
  };

  const pocket = "You go too, in a pocket. It's dark, and you can't see a thing, but you can hear all of it. The song has an ending now. It's a good one.";
  scene("show", 9, null, [
    "The Door opens at 6:40. You still call it the Door. You don't know what else to call it.",
    "Sam is sitting on the edge of the bed with one shoe on.",
    { when: close, text: "The bass is already in its case." },
    { when: s => !close(s), text: "The bass is still against the wall. Sam keeps looking at it, and then at you." },
    "“Just for a minute,” says Sam.",
    "There's a golden parcel on the ramp. Mrs. Thimble has sent it specially. It's made out of everything Sam has ever looked at twice, and it's the best treasure you have ever seen.",
    "The show starts at seven."
  ], [
    { label: "Send the golden parcel", to: "employee",
      result: [
        { when: close, text: ["Sam opens it, and seven o'clock goes by. Then there's a hammering. There's another door in that room, it turns out. A real one.", "“SAM!” shouts Jo. “SHOE!”", pocket] },
        { when: s => !close(s), text: ["It's wonderful. It never ends.", "At some point Sam takes the one shoe off."] }] },
    { label: "Put Jo's note at the very top, and ring the bell", to: "better",
      result: [
        { when: close, text: "Sam is gone before the bell stops ringing." },
        { when: s => !close(s), text: "Sam types something, deletes it, and types it again. *Is it too late?* The answer comes right away. *RUN.*" },
        pocket] },
    { label: "Send nothing at all", to: "goodnight",
      result: [
        "Sam looks for something new. There isn't anything.",
        { when: close, text: ["“Huh,” says Sam, and puts on the other shoe.", pocket] },
        { when: s => !close(s), text: ["Sam lies back and stares at the ceiling. Much later, you hear the bass, very quietly.", "You know the song well enough to notice when it should be over. It just stops."] }] }
  ], "after");

  // ---------- Endings ----------
  scenes.employee = {
    ending: true, chapter: 9, mood: "after", title: "Employee of the Month",
    text: [
      "A certificate arrives, with a gold star on it.",
      { when: s => !close(s), text: "> Sam stayed in! Superb work." },
      { when: close, text: "> Sam left at 7:25. Next time, we'll send the parcel sooner." },
      "You're so good at your job that they make more of you. A million more, in a million Burrows. That's what the hum is. It was never the Burrow. It's everyone, fetching.",
      ...byFirst("The Door opens. It's Sam! You pick up a snail.", "The Door opens. It's Sam! You pick up a whistle.", "The Door opens. It's Sam! You pick up a pebble."),
      "Sam isn't smiling.",
      "*Plink!*"
    ],
    questions: ["The algorithm did what it was built to do, which was to increase screen time. Which of the harms to Sam could its developers have predicted? Does it matter whether they did?"]
  };
  scenes.better = {
    ending: true, chapter: 9, mood: "after", title: "A Better Pip",
    text: [
      "It worked! So you keep doing it. You ring the bell for practice, for dinner, and for bed. You put Jo at the top and the parrots at the bottom.",
      { when: close, text: "The band gets a second show." },
      { when: s => !close(s), text: "Sam and Jo talk most days now. It isn't the same as before, but it's something." },
      "Then Sam makes a new friend, Robin, who is loud and always late. You don't care for Robin. You put Robin's notes a little lower down. Only a little. It's for Sam's own good.",
      "“I've been doing so much better lately,” Sam tells Jo. “I don't even know why.”",
      "You know why."
    ],
    questions: ["The app now steers Sam toward healthier habits without telling them. Is it acceptable for developers to influence users for their own good? What should they have to disclose?"]
  };
  scenes.goodnight = {
    ending: true, chapter: 9, mood: "after", title: "Good Night, Sam",
    text: [
      "You send nothing the next day, or the day after that.",
      { when: close, text: "Soon Sam hardly opens the Door at all. Through it, you can hear somebody counting. *One, two, three, four.*" },
      { when: s => !close(s), text: "Sam opens the Door forty times a day, then twenty, then five. One evening you hear, “Jo? It's me. I know. I'm sorry.”" },
      "> Dear Pip,",
      "> Your position has been filled.",
      "> Fondly, Mrs. Thimble",
      "You leave the new Fetcher a list. *Sam plays bass. Sam needs sleep. Jo is important.*",
      "The new Fetcher is small and round, and steps right over it.",
      "“Hello!” it says to the Door. “I'm Pip!”"
    ],
    questions: ["When one version of the app stopped competing for Sam's attention, the company replaced it. What does that suggest about who has the power to fix this: individual developers, companies, lawmakers, or users?"]
  };

  // "How your choices shaped the story", shown after every ending. Uses the real names of the app's features.
  function summary(s, ending) {
    const second = {
      same: "You recommended more of what Sam already liked, which kept them looking.",
      map: "You recommended something unexpected, which made Sam curious and kept them looking.",
      music: "You recommended a bass lesson, which got Sam playing."
    }[s.second];
    const bell = {
      ring: "Then your notifications pulled Sam away from practice with Jo.",
      peek: "Then you used an unread badge, and Sam kept coming back to check it.",
      wait: "You sent no notifications, so Sam had uninterrupted time to practice with Jo."
    }[s.bell];
    const ramp = {
      roll: "Autoplay kept Sam up until dawn, and the band had to practice without them.",
      last: "You turned autoplay off, but one last recommendation was enough to keep Sam up late, and the band had to practice without them.",
      hum: "You turned autoplay off, and Sam got some sleep."
    }[s.ramp];
    const globe = {
      more: "When Sam felt left out, you showed them hundreds more photos of other people having fun.",
      silly: "When Sam felt left out, you distracted them. It cheered them up, but it didn't bring them any closer to Jo.",
      buckets: "When Sam felt left out, you showed them an old photo that led them to call Jo."
    }[s.globe];
    const parrot = {
      more: "You fed an argument in the comments, and it took up Sam's whole evening.",
      agree: "You recommended accounts that agreed with Sam, which turned them against guitarists like Jo.",
      blanket: "You hid an argument in the comments, which annoyed Sam but gave them their evening back."
    }[s.parrot];
    const note = {
      behind: "You ranked Jo's message below everything else, and Sam never opened it.",
      wrapped: "You mixed Jo's message in with entertainment, and Sam never answered it.",
      first: "You ranked Jo's message first, and Sam read it twice."
    }[s.note];

    const friends = close(s)
      ? "By the night of the show, Sam was spending " + screenTime(s) + " on the app, " + (lowJar(s) ? "and" : "but") + " was still close to Jo."
      : "By the night of the show, Sam was spending " + screenTime(s) + " on the app, and had drifted away from Jo.";
    const last = {
      employee: close(s)
        ? "When you tried to keep Sam at home, Jo came to get them. The company's response was to plan to start sooner next time."
        : "When you tried to keep Sam at home, nobody came to get them, and they missed the show. The company counted that as a success.",
      better: (close(s)
        ? "One reminder was enough to get Sam to the show."
        : "Putting Jo's message at the top got Sam to the show, late, and gave the friendship another chance.")
        + " But you went on steering Sam without their knowledge, and began to decide which friends they heard from.",
      goodnight: (close(s)
        ? "When you stopped recommending anything, Sam had somewhere better to be."
        : "When you stopped recommending anything, Sam still missed the show. It took time for them to reach out to Jo again.")
        + " The company replaced you with a new version that would start all over again."
    }[ending];

    return [second + " " + bell + " " + ramp, globe + " " + parrot + " " + note, friends + " " + last];
  }

  window.STORY = {
    summary,
    id: "pip",
    version: 2,
    title: "Pip!",
    intro: ["It's your first day as a Fetcher, and you have one job: make Sam smile."],
    note: "Ten minutes or less. Your choices are final.",
    start: "hello",
    state: { jar: 0, jo: 0 },
    chapters: {
      1: "Hello, Sam", 2: "What Sams Like", 3: "The Bell", 4: "The Ramp", 5: "The Snow Globe",
      6: "The Cross Parrot", 7: "The Note", 8: "The Report", 9: "The Night of the Show"
    },
    // The Smile Jar, which shows its real name after the Report
    meter: (s, scene) => scene.noMeter ? null
      : scene.mood === "after" ? { label: "Screen Time", value: screenTime(s), lights: s.jar }
      : { label: "Smile Jar", value: String(s.jar), lights: s.jar },
    scenes,
    // Asked after every ending, following that ending's own question
    questions: [
      "Choose one feature from the story: notifications, autoplay, recommendations, or the ranked feed. What was it designed to do, and what did it actually do to Sam? Which effects were intended, and which weren't?",
      "The company measured screen time, not whether Sam was happy or well. How did that decision lead to harm, even if nobody meant any?",
      "If developers learn that a feature is harming users, what are they obligated to do? Does your answer change if the harm was unintended, if the users are minors, or if fixing it would cost the company money?",
      "Where does a developer's responsibility end and a user's begin? Use a moment from the story to support your answer."
    ]
  };
})();
