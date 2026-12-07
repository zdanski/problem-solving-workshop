/* THE LAST BROADCAST
   To edit the story, change the words inside the quotation marks and reload the page.
   - *asterisks* make italics.
   - { when: ..., text: ... } is a passage shown only if it matches the player's earlier choices.
   - "summary", near the top, is the "How your choices shaped the story" section on the ending page.
   - path = "studio" or "street", set by the first choice. The paths rejoin on the third night, but each
     one has two endings the other can't reach. "The Full Account" and "Dead Air" are open to both.
   - trust = how far listeners believe you. Players never see it. Honest choices raise it.
   - If you rename scenes or reorder choices, raise "version" so old saved games are discarded.

   What the story rewards: saying what you know, admitting what you don't, and protecting
   people who trusted you. The best outcome is "The Full Account" reached with trust of 1 or more. */
(function () {
  // Questions the story asks about what has happened so far
  const street = s => s.path === "street";
  const studio = s => s.path === "studio";
  const cityKnew = s => s.bridge === "told" || s.caller === "honest";
  const canalWarned = s => cityKnew(s) || s.bridge === "doors";
  const believed = s => s.trust >= 1;
  const farReach = s => s.trust >= 2 || (s.fuel && s.trust >= 0);
  const pellTaken = s => s.blame === "pell" || (s.blame === "silent" && s.page !== "returned");

  // Closing passages shared by all four endings
  const aftermath = [
    { when: s => s.blame === "oda", text: "When the cells under the town hall are opened, Oda walks out, thinner. She asks whether the switch still sticks." },
    { when: s => s.blame === "pell", text: "Oda never works with you again. Pell's name is on a list of prisoners who were moved from the town hall. You have never found the next list." },
    { when: s => s.blame === "silent" && pellTaken(s), text: "Pell's name is on a list of prisoners who were moved from the town hall. You and Oda have never found the next list." },
    { when: s => s.blame === "silent" && !pellTaken(s), text: "Every winter a loaf of bread arrives at the piano shop with no note. You and Oda know who it's from." },
    { when: s => s.blame === "self", text: "Your trial is never held. Lisk says he must have lost the paperwork. Every winter a loaf of bread arrives at the piano shop with no note." }
  ];

  // "How your choices shaped the story", shown after every ending
  function summary(s, ending) {
    const first = studio(s)
      ? "You stayed in the studio, so you kept the telephone, and callers could reach you until the end. But you never learned about the storm drain, so leading people out that way, or slipping out to bargain, was never possible."
      : "You went to the canal, so you learned about the storm drain. But the studio's only telephone was destroyed, so you couldn't let callers speak on the last night. And you had seen too much to read out the Governor's promise.";

    const bridge = s.bridge === "told"
      ? "Because you reported the loss of the bridge, the families along the canal got out before their streets were shelled."
      : s.bridge === "doors"
        ? "Because you knocked on doors, the families along the canal got out before their streets were shelled."
          + (cityKnew(s) ? "" : " The rest of the city went to bed believing the bridge had held.")
        : cityKnew(s)
          ? "You didn't report the loss of the bridge at first, but you told the truth when you spoke to Mrs. Anselm. That gave the families along the canal time to get out."
          : "Because you didn't report the loss of the bridge, the families along the canal were still in bed when their streets were shelled.";

    const flour = {
      aired: "You told the city how little flour was left, and neighbors began to pool their food.",
      hint: "You hinted at the flour shortage without explaining it, so most people didn't realize they needed to save food.",
      held: "You kept the flour shortage off the air. Rumors took its place, and a man was beaten over a sack of coal."
    }[s.ledger];

    const blame = {
      self: "When Captain Lisk wanted a name, you took the blame, which kept both Pell and Oda out of the cells.",
      oda: "When Captain Lisk wanted a name, you let Oda take the blame. Pell stayed free, and Oda was locked up.",
      pell: "When Captain Lisk wanted a name, you gave him Pell, who had trusted you. Pell was never found.",
      silent: {
        kept: "You refused to give Captain Lisk a name, but the page you had kept was in Pell's handwriting, and it led to his arrest.",
        burned: "You refused to give Captain Lisk a name, but the page you had burned was missing from the ledger, so all three clerks were arrested.",
        returned: "You refused to give Captain Lisk a name. Because you had sent the page back, there was no evidence against anyone."
      }[s.page]
    }[s.blame];

    const mint = {
      doubt: farReach(s)
        ? "You shared the Mint Street warning and your doubts about it. Enough people heard you and believed you that nearly everyone escaped."
        : "You shared the Mint Street warning and your doubts about it, but too few people heard you or believed you. Sixteen died.",
      urgent: farReach(s)
        ? "You told everyone on Mint Street to run, but not that the road could be a trap. They listened to you, and nineteen died."
        : "You told everyone on Mint Street to run, but not that the road could be a trap. Many didn't hear you or believe you, and twenty-four died.",
      held: "You kept the Mint Street warning off the air, and thirty-eight people died without knowing there had been one."
    }[s.warning];

    const fuel = s.fuel ? " Taking Captain Lisk's fuel helped more people hear you, but it made them wonder who you were speaking for." : "";
    const trust = believed(s)
      ? "Over five nights, you were honest often enough that the city believed you."
      : "Over five nights, you gave the city too many reasons to doubt you.";
    const last = {
      steady: believed(s)
        ? "So when you asked people to wait for help that wasn't coming, they waited, and thousands died."
        : "When you asked people to wait for help that wasn't coming, some waited and some fled, and thousands died.",
      full: believed(s)
        ? "So when you told them everything, they could act on it. They agreed on a plan, bargained for their safety, and nearly all survived."
        : "When you finally told them everything, they couldn't agree on whether to believe it. The gates opened with no plan, and six hundred people were taken away.",
      openline: believed(s)
        ? "But on the last night you let them decide without telling them what you knew. The city split, and many of those who stayed died waiting."
        : "When you opened the line, the loudest voices took over, and nobody had the facts you knew. The city split, and many of those who stayed died waiting.",
      deadair: believed(s)
        ? "So when you went silent, they lost the one voice they trusted. Rumors took over, and the city fell in confusion."
        : "When you went silent, few people noticed at first. Then rumors took over, and the city fell in confusion.",
      wayout: believed(s)
        ? "So when you told them about the storm drain, two thousand people got out in good order. But you never told the city about the enemy's offer, and thousands who could have taken it died."
        : "When you told them about the storm drain, some thought it was a trap and others rushed it, and only three hundred got out. You never told the city about the enemy's offer, and thousands who could have taken it died.",
      gobetween: believed(s)
        ? "So when you came back with an agreement, they opened the gates, and most of them lived. But you had bargained without asking anyone, and eleven hundred soldiers were taken away."
        : "When you came back with an agreement nobody had asked for, the guards wouldn't let you in. The offer ran out, and the city fell."
    }[ending];

    return [first, bridge + " " + flour, blame, mint, trust + fuel + " " + last];
  }

  window.STORY = {
    summary,
    id: "last-broadcast",
    version: 3,
    title: "The Last Broadcast",
    intro: [
      "The city of Halvern is surrounded. The newspapers have stopped. You have a microphone, a transmitter, and five nights.",
      "Your choices are final, and the city will remember them."
    ],
    note: "Ten minutes or less. This story deals with war, hunger, and the deaths of civilians. Nothing is described graphically.",
    start: "signon",
    state: { trust: 0 },
    chapters: {
      1: "The first night, day 112 of the siege",
      2: "The second night, day 113",
      3: "The third night, day 114",
      4: "The fourth night, day 115",
      5: "The fifth night, day 116"
    },

    scenes: {
      signon: {
        chapter: 1, at: 1,
        text: [
          "Halvern has been surrounded for 112 days. What the city has left is this room above a piano shop, a transmitter on the roof, and you.",
          "You used to read the weather. Then the evening announcer went out for water and didn't come back, and somebody had to sit in the chair.",
          "Oda Renn runs the machines. She used to wire ships, and she doesn't say things to be kind. A minute before you go on the air, she takes off her headphones.",
          "“Something has happened at Kestrel Bridge,” she says. “The army is all talking at once.”",
          "The studio has one telephone. Oda can wire it into any junction box in the city, and put you on the air from there. The canal is twenty minutes away on foot.",
          "You can stay here and work with what reaches you. Or you can go and look."
        ],
        choices: [
          { label: "Stay at the microphone.", set: { path: "studio" }, to: "bridge" },
          { label: "Take the telephone, and go to the canal.", set: { path: "street" }, to: "canal" }
        ]
      },

      // ---------- The Studio path, nights 1 and 2: bridge, caller, script, fuel ----------
      bridge: {
        chapter: 1, at: 1.3,
        text: [
          "“Good evening, Halvern,” you say. “Here is what we know.” Put like that, it's a promise. You only hear it as you say it.",
          "While a record plays, Oda brings you a note. It's from the army's own frequency.",
          "*Kestrel Bridge lost 1840 hours. Survivors fall back to the canal.*",
          "“I heard it twice,” she says. “Two different operators.”",
          "The bridge was the last road in, and everyone has been told it will hold. If people hear this tonight, some will panic. If they don't, the families along the canal will go to bed not knowing the front line has moved to their street."
        ],
        choices: [
          { label: "Say there has been heavy fighting at the bridge, and leave it there.", set: { bridge: "soft" }, to: "caller" },
          { label: "Report it. The bridge has fallen.", set: { bridge: "told" }, add: { trust: 1 }, to: "caller" },
          { label: "Say nothing until it's announced. Play another record.", set: { bridge: "silent" }, add: { trust: -1 }, to: "caller" }
        ]
      },

      caller: {
        chapter: 1, at: 1.6,
        text: [
          { when: s => s.bridge === "told", text: "You say it once, then again, more slowly. Below the window the street goes quiet, and then it's full of footsteps." },
          { when: s => s.bridge === "soft", text: "Below the window a man says, “There, you see? They're holding.”" },
          { when: s => s.bridge === "silent", text: "You play a waltz. Below the window a couple start to dance in their overcoats. Oda lowers the blind." },
          "At half past nine you take calls, straight to air. It's usually birthdays and lost cats.",
          "“This is Mrs. Anselm, on Cooper Street,” says a woman. “My son Davit is at Kestrel Bridge. He's twenty. I wondered if you'd heard how they are.”",
          "She's already on the air. So are you."
        ],
        choices: [
          { label: "“I'm sure he's all right. Keep his supper warm.”", set: { caller: "comfort" }, add: { trust: -1 }, to: "script" },
          { label: "Put on a record, and tell her what you know in private.", set: { caller: "private" }, to: "script" },
          { when: s => s.bridge === "told", label: "“Some of them got out. I don't know who. I'm sorry.”", set: { caller: "honest" }, add: { trust: 1 }, to: "script" },
          { when: s => s.bridge !== "told", label: "Tell her the bridge has fallen, with the whole city listening.", set: { caller: "honest" }, add: { trust: 1 }, to: "script" }
        ]
      },

      script: {
        chapter: 2, at: 2,
        text: [
          { when: s => s.caller === "honest", text: "“Thank you,” Mrs. Anselm had said. “Anyone else would have made something up.”" },
          { when: s => s.caller === "comfort", text: "“Oh, good,” Mrs. Anselm had said. “I'll leave his place set.”" },
          { when: s => s.caller === "private", text: "Mrs. Anselm had asked if she was allowed to tell her sister." },
          { when: cityKnew, text: "There was some panic in the night, and a few broken bones. But the families along the canal packed up and left. When their streets were shelled at dawn, the houses were empty." },
          { when: s => !cityKnew(s), text: "It was a calm night. At dawn the streets along the canal were shelled. The families there were still in bed. Nobody had told them." },
          "On the second night a man is sitting in your chair. He gets up and apologizes. Captain Lisk, Civil Defense, once a geography teacher. He has a page for you to read.",
          "*Flour stores are sufficient until spring.*",
          "“Is it true?” you ask.",
          "“It's what I was given,” he says. “It will keep people calm.”",
          "Oda sets today's bread ration on the desk next to the page. Last week it was bigger."
        ],
        choices: [
          { label: "Refuse to read it.", set: { script: "refused" }, add: { trust: 1 }, to: "fuel" },
          { label: "Read it as written.", set: { script: "read" }, add: { trust: -1 }, to: "fuel" },
          { label: "Read it, but make clear whose words they are.", set: { script: "attributed" }, to: "fuel" }
        ]
      },

      fuel: {
        chapter: 2, at: 2.5,
        text: [
          { when: s => s.script === "read", text: "You have a good voice for it. That's the trouble. Coming from you, it sounds like something you know." },
          { when: s => s.script === "attributed", text: "“The Governor's office has asked me to read the following.” Lisk shuts his eyes, but he lets you finish." },
          { when: s => s.script === "refused", text: "You read the list of working wells instead. Lisk doesn't stop you. He almost looks relieved." },
          "Afterward he studies the gauge on the generator. “You're on half power. They can hardly hear you on the east side. I can get you diesel.”",
          "“In exchange for what?”",
          "“I see your pages an hour before you read them. I won't rewrite them. I would just like not to be surprised.”",
          "Oda has an opinion about everything, and she is studying the floor."
        ],
        choices: [
          { label: "Take the fuel, and show him your pages.", set: { fuel: true }, add: { trust: -1 }, to: "ledger" },
          { label: "Turn it down, and stay on half power.", set: { fuel: false }, to: "ledger" }
        ]
      },

      // ---------- The Street path, nights 1 and 2: canal, davit, store, pass ----------
      canal: {
        chapter: 1, at: 1.3,
        text: [
          "You hear them before you see them. Soldiers are climbing out of the ground beside the canal, gray with mud, and nobody is giving orders.",
          "“The bridge is gone,” says a sergeant. “We came back through the storm drain. It runs under their lines, out to the woods. One at a time, on your knees.”",
          "The bridge was the last road in. Everyone has been told it will hold.",
          "He sees the telephone. “Give us until morning to dig in,” he says. “If you put this on the air, there'll be a panic, and I'll have crowds in my way.”",
          "Behind him are the houses along the canal. The lamps are going out one by one. The people inside don't know that this is the front line now."
        ],
        choices: [
          { label: "Keep it off the air, but knock on every door along the canal.", set: { bridge: "doors" }, to: "davit" },
          { label: "Do as the sergeant asks, and say nothing until morning.", set: { bridge: "silent" }, add: { trust: -1 }, to: "davit" },
          { label: "Call Oda and go on the air. The bridge has fallen.", set: { bridge: "told" }, add: { trust: 1 }, to: "davit" }
        ]
      },

      davit: {
        chapter: 1, at: 1.6,
        text: [
          { when: s => s.bridge === "told", text: "You say it once, then again, more slowly. All along the canal the lamps come back on. The sergeant swears at you, and then sends two men to help carry children." },
          { when: s => s.bridge === "doors", text: "You knock until your knuckles bleed. People come out with blankets and birdcages. Two streets away, nobody has heard a thing." },
          { when: s => s.bridge === "silent", text: "The sergeant thanks you. Across the water, somebody is singing a child to sleep." },
          "The wounded are in a boathouse. One of them knows your voice. “You do the weather,” he says. He's twenty. His name is Davit Anselm.",
          "“My mother's on Cooper Street. She never misses you. Tell her I'm all right.”",
          "Over his head, the medic looks at you, and shakes her head. A few days, perhaps.",
          "The telephone is in your hand. Oda is on the line."
        ],
        choices: [
          { label: "“Mrs. Anselm, Davit says he's all right.”", set: { caller: "comfort" }, add: { trust: -1 }, to: "store" },
          { when: s => s.bridge === "told", label: "Tell her on the air. He's alive, he's badly hurt, and she should come now.", set: { caller: "honest" }, add: { trust: 1 }, to: "store" },
          { when: s => s.bridge !== "told", label: "Tell her on the air. The bridge has fallen, and he's badly hurt.", set: { caller: "honest" }, add: { trust: 1 }, to: "store" },
          { label: "Walk to Cooper Street, and tell her in private.", set: { caller: "private" }, to: "store" }
        ]
      },

      store: {
        chapter: 2, at: 2,
        text: [
          { when: s => s.caller === "honest", text: "Mrs. Anselm had run all the way to the boathouse in her slippers." },
          { when: s => s.caller === "comfort", text: "Davit had smiled. “She'll sleep tonight,” he said." },
          { when: s => s.caller === "private", text: "Mrs. Anselm had put on her coat before you finished the sentence." },
          { when: cityKnew, text: "There was some panic in the night, and a few broken bones. But the families along the canal packed up and left. When their streets were shelled at dawn, the houses were empty." },
          { when: s => canalWarned(s) && !cityKnew(s), text: "At dawn the streets along the canal were shelled. The houses were empty. Everyone else in Halvern woke up and asked why nobody had told them." },
          { when: s => !canalWarned(s), text: "At dawn the streets along the canal were shelled. The families there were still in bed. You had stood outside their windows." },
          "On the second night you follow the bread carts back to the grain store. A side door has been left open. You hold up your lamp. There are forty bins, and you can see the bottom of nearly all of them.",
          "A man is waiting when you come out. Captain Lisk, Civil Defense, once a geography teacher. “Don't tell me what's in there,” he says. “I haven't been allowed to look.” He has a page for you to read.",
          "*Flour stores are sufficient until spring.*",
          "“It's what I was given,” he says. “It will keep people calm.” There's a junction box on the wall beside you."
        ],
        choices: [
          { label: "Put the page away, and describe what you saw.", set: { script: "witnessed" }, add: { trust: 1 }, to: "pass" },
          { label: "Read it as written.", set: { script: "read" }, add: { trust: -1 }, to: "pass" },
          { label: "Read it, but make clear whose words they are.", set: { script: "attributed" }, to: "pass" }
        ]
      },

      pass: {
        chapter: 2, at: 2.5,
        text: [
          { when: s => s.script === "read", text: "You read it with flour dust on your shoes. Lisk looks at your shoes the whole time." },
          { when: s => s.script === "attributed", text: "“The Governor's office has asked me to read the following.” You don't say where you're standing. Lisk shuts his eyes, but he lets you finish." },
          { when: s => s.script === "witnessed", text: "“Forty bins,” you say, “and I could see the floor of nearly all of them.” Lisk doesn't stop you. He sits down on the step." },
          "Then a shell lands in the next street. When you can hear again, you're both lying on the cobbles, and the studio's only telephone is in pieces.",
          "“You'll be on half power back there, too,” says Lisk, when he has his breath. “They can hardly hear you on the east side. I can get you diesel.”",
          "“In exchange for what?”",
          "“I see your pages an hour before you read them. I won't rewrite them. I would just like not to be surprised again.”"
        ],
        choices: [
          { label: "Take the fuel, and show him your pages.", set: { fuel: true }, add: { trust: -1 }, to: "ledger" },
          { label: "Turn it down, and stay on half power.", set: { fuel: false }, to: "ledger" }
        ]
      },

      // ---------- Both paths, from here to the last choice ----------
      ledger: {
        chapter: 3, at: 3,
        text: [
          { when: s => s.fuel, text: "On the third night a note comes from the east side. *We can hear you again. Is it true the Captain checks your pages?*" },
          { when: s => !s.fuel, text: "On the third night a boy walks over from the east side, where the signal is faint. He'll copy down the news and carry it home." },
          { when: street, text: "You're back in the chair. There's a pale square on the desk where the telephone used to be." },
          "Before you go on, there's a knock at the back stairs. Pell is nineteen, a clerk at the grain office. He has cut a page from the ledger. It shows how long the flour will last, in his own careful handwriting. Eleven days.",
          { when: s => s.script === "read", text: "“You told them spring,” he says. “People cheered.”" },
          { when: s => s.script === "attributed", text: "“I could tell you didn't like reading that thing about spring,” he says." },
          { when: s => s.script === "refused", text: "“You wouldn't read them that thing about spring,” he says. “That's why I came here.”" },
          { when: s => s.script === "witnessed", text: "“You told them what you saw,” he says. “I can tell you what it adds up to.”" },
          "“Only three of us ever see this book. Please don't say where you got it.”",
          "Oda checks his figures against the shrinking ration. They match. If people know, they can start saving food tonight. They could also storm the bakeries."
        ],
        choices: [
          { label: "Broadcast the number. Eleven days.", set: { ledger: "aired" }, add: { trust: 1 }, to: "page" },
          { label: "Urge people to save what food they can, without saying why.", set: { ledger: "hint" }, to: "page" },
          { label: "Keep it off the air, to prevent a panic.", set: { ledger: "held" }, add: { trust: -1 }, to: "page" }
        ]
      },

      page: {
        chapter: 3, at: 3.5,
        text: [
          { when: s => s.ledger === "aired", text: "You say the number. You say you've seen it in writing and can't tell them where. Then you read out ways to make flour last." },
          { when: s => s.ledger === "hint", text: "You talk about drying crusts and stretching soup, as if this were a cooking show. “Will they understand?” asks Pell." },
          { when: s => s.ledger === "held", text: "Pell listens to you read the weather. “I thought you'd tell them,” he says." },
          "After you sign off, the page is still on the desk.",
          "“They'll check the book,” he says. “Maybe tomorrow. I could glue it back in tonight. I know when the guard takes his break.”",
          "“Or burn it,” says Oda. “But then there's a page missing.”",
          "It's also the only proof you have."
        ],
        choices: [
          { label: "Keep the page, and hide it in the studio.", set: { page: "kept" }, to: "lisk" },
          { label: "Burn it.", set: { page: "burned" }, to: "lisk" },
          { label: "Give it back to Pell to return to the book.", set: { page: "returned" }, to: "lisk" }
        ]
      },

      lisk: {
        chapter: 4, at: 4,
        text: [
          { when: s => s.ledger === "aired", text: "By the fourth night one bakery has a broken window. But whole streets are putting their food on one table and cooking it in one pot. It might last twenty days that way." },
          { when: s => s.ledger === "hint", text: "By the fourth night a few kitchens have crusts drying over the stove. Most people thought it was a cooking show. Somebody has chalked *11 DAYS* on the grain office wall." },
          { when: s => s.ledger === "held", text: "By the fourth night the rumor is out without you. It's nine days, or four, or none. A man was beaten for carrying a sack of flour. It was coal. Somebody has chalked *11 DAYS* on the grain office wall." },
          "Lisk comes at seven, with two soldiers.",
          { when: s => s.page === "kept", text: "It takes them ten minutes to find the page. “Eleven,” Lisk reads. “They told me sixty.” He puts it in his pocket." },
          { when: s => s.page !== "kept", text: "They search the studio and find nothing. “Is it true?” asks Lisk. Nobody answers. “They told me sixty,” he says." },
          "He sends the soldiers out to the stairs. “I have to bring them a name. One of the clerks, or someone here.”",
          "Behind the glass, Oda gets to her feet. She is sixty-three, and she has been arrested before. She lays a hand on her own chest. *Let me.*"
        ],
        choices: [
          { label: "Let Oda say it was her.", set: { blame: "oda" }, to: "warning" },
          { label: "“It was me. I stole it.”", set: { blame: "self" }, to: "warning" },
          { label: "Give him Pell's name.", set: { blame: "pell" }, to: "warning" },
          { label: "Say nothing at all.", set: { blame: "silent" }, to: "warning" }
        ]
      },

      warning: {
        chapter: 4, at: 4.5,
        text: [
          { when: s => s.blame === "self", text: "Lisk knows it isn't true. He writes it down anyway. “You'll be tried when this is over,” he says. “Until then, somebody has to read the news.” At the door, he salutes." },
          { when: s => s.blame === "oda", text: "She puts her coat on before she says it. She shows you which switch sticks. Then they take her down the stairs, and you're alone with the machines." },
          { when: s => s.blame === "pell", text: "It's only one syllable. They arrest him within the hour. Oda sits down behind the glass and doesn't look at you." },
          { when: s => s.blame === "silent" && s.page === "kept", text: "“I have the handwriting,” Lisk says at last. “I was hoping you'd give me something else to write down.” They arrest Pell within the hour." },
          { when: s => s.blame === "silent" && s.page === "burned", text: "“There's a page missing from that book,” Lisk says at last, “so it will have to be all three clerks.” Pell is one of them." },
          { when: s => s.blame === "silent" && s.page === "returned", text: "“I checked the book myself,” Lisk says at last. “There's nothing missing. So perhaps nobody took anything.” The clerks are left alone." },
          "You're almost on the air when the shortwave set speaks. It's a young man, whispering, with an accent from the enemy's side of the river.",
          "*Mint Street. The shelter. They will fire before it is light. Please.*",
          "Four hundred people sleep in the Mint Street shelter. He could be a soldier with a conscience. Or it could be a trap, to get them all out on the open road."
        ],
        choices: [
          { label: "Keep it off the air.", set: { warning: "held" }, to: "final" },
          { label: "Order everyone on Mint Street to run, now.", set: { warning: "urgent" }, to: "final" },
          { label: "Broadcast the message, and say that it could be a trap.", set: { warning: "doubt" }, to: "final" }
        ]
      },

      final: {
        chapter: 5, at: 5,
        text: [
          "Before dawn the guns opened fire on the Mint Street shelter, and on the main road out of it.",
          { when: s => s.warning === "doubt" && farReach(s), text: "Because you'd told them all of it, people had left in small groups, through back alleys, and stayed off the road. Three died. Nearly four hundred lived." },
          { when: s => s.warning === "doubt" && !farReach(s), text: "Those who heard you and believed you had slipped out through the back alleys. Many hadn't heard, or didn't believe you. Sixteen died." },
          { when: s => s.warning === "urgent" && farReach(s), text: "The shelter was empty, because you told them to run. They had run down the main road, because nobody told them not to. Nineteen died." },
          { when: s => s.warning === "urgent" && !farReach(s), text: "Half of them hadn't heard you, or didn't believe you. The other half were on the main road. Twenty-four died." },
          { when: s => s.warning === "held", text: "Four hundred people were asleep inside. Thirty-eight died. They never knew there had been a warning. You did." },
          { when: studio, text: [
            "That afternoon Mrs. Anselm climbs the stairs. Davit died at the bridge.",
            { when: s => s.caller === "honest", text: "“You're the only one who didn't pretend,” she says. “Thank you.”" },
            { when: s => s.caller === "comfort", text: "“I set his place every night,” she says. “Because you told me to.”" },
            { when: s => s.caller === "private" && cityKnew(s), text: "“You let me hear it by myself,” she says. “Thank you.”" },
            { when: s => s.caller === "private" && !cityKnew(s), text: "“You told me,” she says. “What about all the other mothers?”" }
          ] },
          { when: street, text: [
            "That afternoon Mrs. Anselm climbs the stairs. Davit died this morning.",
            { when: s => s.caller === "honest", text: "“I had four days with him,” she says. “You could have pretended. Thank you.”" },
            { when: s => s.caller === "comfort", text: "“He was alive for four days,” she says. “I was at home. You told me he was all right.”" },
            { when: s => s.caller === "private" && cityKnew(s), text: "“You came all that way to tell me,” she says. “I had four days with him. Thank you.”" },
            { when: s => s.caller === "private" && !cityKnew(s), text: "“I had four days with him, because you told me,” she says. “What about all the other mothers?”" }
          ] },
          "By nine there are two papers on your desk. One was dropped by the enemy. *Open the gates by noon tomorrow, and no one will be harmed.* The other is from the Governor. *A relief column is four days away. Hold on.*",
          { when: s => !believed(s) && s.blame === "self", text: "Lisk closes the door. “You took the blame for somebody, so I owe you this,” he says. “I can't find any sign of a relief column. I don't think there is one.”" },
          { when: believed, text: "Lisk closes the door. “You've been straight with people, so I'll be straight with you,” he says. “I can't find any sign of a relief column. I don't think there is one.”" },
          { when: s => !believed(s) && s.blame !== "self", text: "You ask Lisk if there's really a column. “Does it matter?” he says. “You'll read what suits you.”" },
          { when: street, text: "You met the men who lost the last road in. You know you can't sit here and promise that help is coming down it." },
          "The enemy has found your transmitter. Tonight's broadcast will be the last."
        ],
        choices: [
          { when: studio, label: "Read the Governor's message, and ask the city to hold on.", to: "steady" },
          { label: "Read both papers, then tell the city everything you know.", to: "full" },
          { when: studio, label: "Read both papers, then let the city do the talking.", to: "openline" },
          { when: street, label: "Read neither. Tell the city how to escape through the storm drain.", to: "wayout" },
          { when: street, label: "Read neither. Slip out through the drain, and bargain for the city yourself.", to: "gobetween" },
          { label: "Read neither. Switch off the transmitter.", to: "deadair" }
        ]
      },

      steady: {
        ending: true, chapter: 5, at: 5.7, title: "The Steady Voice",
        text: [
          "You read it as if you had seen the column yourself. *Four days*, you say. *We can do four days.*",
          { when: believed, text: "They believe you. You spent five nights earning that. Nobody goes near the gates." },
          { when: s => !believed(s), text: "Some of them believe you. Others have learned to be careful with your voice, and try to slip out in the dark. Few of them make it." },
          "Four days pass, and then ten. There is no column. There never was. By the time the gates are opened, the bread is gone, the enemy's offer is gone, and so are thousands of people who could have been alive.",
          "Years later a woman stops you in the street. “We would have left,” she says. “We stayed because of you.”"
        ].concat(aftermath),
        questions: [
          "You gave people hope based on a claim you couldn't support. Can that ever be justified?",
          "If the column had really come, would reading the message have been the right choice?"
        ]
      },

      full: {
        ending: true, chapter: 5, at: 5.7, title: "The Full Account",
        text: [
          "You read both papers in the same voice. Then you tell them everything: the bridge, the flour, Mint Street. You say you've seen no proof of a relief column, and no proof that the enemy will keep its word.",
          { when: street, text: "You tell them about the storm drain, too, and that it's far too narrow for a whole city." },
          { when: believed, text: [
            "They believe you, because you've told them hard things before. The city argues all night, but everyone is arguing about the same facts. By morning they have a plan. Lisk and two doctors walk out under a white sheet and bargain: the children and the sick leave first, with witnesses, and then the gates open.",
            "The months that follow are hard. But in the spring, nearly everyone who heard you that night is alive. Somebody paints your name on the wall of the piano shop."
          ] },
          { when: s => !believed(s), text: [
            "It's all true, and it comes too late. People have heard you shade things before, and half the city thinks this is another trick. They're still fighting about it at noon, when the guards give up and go home.",
            "The gates open with no plan and nobody to bargain. Most people live. Six hundred are put on trains, and few of them come back. You often wonder what that broadcast could have done if you had started sooner."
          ] }
        ].concat(aftermath),
        questions: [
          "How did your choices on earlier nights affect whether people believed you on the last one?",
          "Is there any truth you would have been right to keep from the city? Why?"
        ]
      },

      openline: {
        ending: true, chapter: 5, at: 5.7, title: "The Open Line",
        text: [
          "You read both papers once. “I've talked enough,” you say, and you open the telephone line.",
          "A streetcar driver wants to fight. A doctor wants to leave. A child asks when school will start. Mrs. Anselm says her son's name and hangs up.",
          { when: believed, text: "People line up on your stairs and wait their turn. They listen to one another. But they're guessing about the relief column, and you never tell them what you know." },
          { when: s => !believed(s), text: "Nobody trusts you to keep order, and the loudest callers stay on the longest. One man blames traitors for Mint Street, and gives an address. You cut him off too late." },
          "By dawn the city has split. Nine thousand people walk out under white bedsheets, and most of them live. The rest stay to wait for a column that never comes, and many of them don't.",
          "“It was good of you to let us speak,” a man tells you later. “I wish you'd told us what you knew first.”"
        ].concat(aftermath),
        questions: [
          "Was handing over the microphone an act of respect, or a way to avoid responsibility?",
          "You knew things the callers didn't. What did you owe them before they decided?"
        ]
      },

      wayout: {
        ending: true, chapter: 5, at: 5.7, title: "The Way Out",
        text: [
          "You leave both papers on the desk. You tell the city where the storm drain starts, where it comes out, and how to get through it on your knees.",
          { when: believed, text: "They believe you, and they line up. All night they pass the children in first, hand to hand. Two thousand people reach the woods before the enemy hears them." },
          { when: s => !believed(s), text: "Half the city thinks it's a trap. The other half arrives all at once. Three hundred people reach the woods before the enemy hears the shouting." },
          "Then the drain is blown up, and noon goes by. Those still in Halvern find out about the enemy's offer after it's gone. The city falls within the week, and thousands of them die.",
          "“You told us about one way out,” a man says to you, years later. “There were two. You should have let us choose.”"
        ].concat(aftermath),
        questions: [
          "Everything you said was true, but you left out the enemy's offer. Is leaving something out the same as lying?",
          "You saved some people by a route only you knew about. What did you owe the people who couldn't use it?"
        ]
      },

      gobetween: {
        ending: true, chapter: 5, at: 5.7, title: "The Go-Between",
        text: [
          "You take a bedsheet and crawl out through the storm drain. You don't tell the city where you're going. There isn't time to ask everyone, you tell yourself.",
          "The officer in the woods is polite. You ask for the children and the sick to leave first, with witnesses. “And who do you speak for?” he says.",
          "“Halvern,” you say. It's the first time you've wondered if that's true.",
          { when: believed, text: "By morning you have his signature. Because it's you, people open the gates, and most of them live. But you never asked the soldiers what they needed, and the agreement doesn't mention them. Eleven hundred are taken away, and few come back." },
          { when: s => !believed(s), text: "By morning you have his signature. But the guards at the gate have learned to be careful with your voice, and now it's coming from the enemy's side. They won't open, and the drain has been blocked behind you. Noon goes by, and you hear the city fall from the wrong side of the wall." },
          "“It might have been a good bargain,” a woman tells you later. “But it was ours to make.”"
        ].concat(aftermath),
        questions: [
          "You acted for the city without asking it. When, if ever, is that justified?",
          "You had seen more of the siege than most people. Did that give you the right to decide for them?"
        ]
      },

      deadair: {
        ending: true, chapter: 5, at: 5.7, title: "Dead Air",
        text: [
          "You don't believe either paper enough to lend it your voice.",
          { when: s => s.blame !== "oda", text: "“You could just tell them that,” says Oda. When you don't answer, she shuts the station down." },
          { when: s => s.blame === "oda", text: "You find the switch that sticks, the one Oda showed you. It takes both hands." },
          { when: believed, text: "People stand at their windows for hours, waiting for the one voice they trust." },
          { when: s => !believed(s), text: "At first not many people notice. They had stopped relying on you." },
          "By midnight there's a rumor on every corner. The column is here. The column is a lie. The gates are open. People run toward them and away from them in the dark. Halvern falls a street at a time, over nine days, and nobody is ever sure what's happening.",
          "“I had the radio on all night,” a neighbor tells you afterward. “I kept thinking you'd come back.”"
        ].concat(aftermath),
        questions: [
          "Is refusing to speak a neutral act? Who did your silence help, and who did it hurt?",
          "You weren't sure what was true. What could you have said honestly?"
        ]
      }
    },

    // Asked after every ending, following that ending's own questions
    questions: [
      "Find a classmate who made the other first choice. What did each of you learn that the other couldn't, and which endings did you each lose?",
      "Compare your Mint Street result with a classmate's. What made the difference?",
      "This story treats some choices as better than others. What does it reward, and what does it punish?",
      "Do you agree with the story? Describe a situation where its “right” answer would be the wrong one."
    ]
  };
})();
