// node test/olde.test.mjs: prints sample translations and checks a few fixed rules
import { createRequire } from "module";
const { oldeify, oldeifyPing } = createRequire(import.meta.url)("../src/scripts/olde_core.js");
const samples = ["gg", "ez", "GG", "gg wp", "lol", "wtf", "ty", "thank you so much", "you are so bad",
  "you need to push mid", "can you heal me", "I'm going to farm the jungle", "where is everyone??",
  "its ok we can still win", "lets go guys", "omg this guy is so fed", "rotate top, guardian is low",
  "dont fight without ult", "Hello there!", "<font color='#ff0'>Seven</font>: nice ult", "why are you feeding",
  "Going to attack!!!", "I think we should buy items", "U R TRASH", "brb", "report seven he's trolling",
  "idk", "idc", "idk lol", "gg ez", "nvm", "mb", "omw", "inc mid", "ks", "fr", "istg", "smh", "tbh idk why ppl int", "nvm im omw", "u good?",
  "lmao he really just walked into the guardian", "idc lol just go mid", "wtf was that ult", "bro is feeding so hard lmao", "gg ez noobs"];
for (const s of samples) console.log(s.padEnd(40), "->", /!!$/.test(s) ? oldeifyPing(s) : oldeify(s, true));
const eq = (a, b) => { if (a !== b) { console.error("FAIL", JSON.stringify(a), "!=", JSON.stringify(b)); process.exitCode = 1; } };
eq(oldeify("gg", true), oldeify("gg", true));                       // same message, same result
eq(oldeify("it is what it is", false), "'tis what 'tis");          // phrases without extras
eq(oldeify("you are bad", false), "thou art foul");
eq(oldeify("<b>hi</b>", false).includes("<b>"), true);            // markup kept
eq(oldeifyPing("Attack!!!").endsWith("!!!"), true);
eq(oldeify("this is fine", false), "this is fine");                // no accidental swaps
eq(oldeify("nvm", false) !== "Never mind", true);                // short forms turn olde, not just spelled out
eq(oldeify("idk lol", false).split(". ").length, 2);              // several short forms: one sentence each
eq(oldeify("he died lmao", false).length > 30, true);              // reactions stay long inside messages
eq(/  /.test(oldeify("gg ez noobs", false)), false);
