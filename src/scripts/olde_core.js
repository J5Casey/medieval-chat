// Ye Olde Chat: the translator. Plain functions, no panels, so test/olde.test.mjs can run it in node.
// Same idea as TF2's medieval auto-RP: whole gamer phrases get swapped, then single words (some depending on the
// word before or after), then a chance of an interjection in front and a flourish at the end.
// Random choices are seeded from the message, so the same message always comes out the same.

// whole-message slang: a message that is only this (any case, trailing !?. allowed) becomes one of these
var OLDE_WHOLE = {
  "gg": ["'Twas a goodly game", "A good game, well fought", "Good game, good gentles", "A fine joust, all"],
  "ggs": ["Goodly games, all", "'Twas a goodly game"],
  "gg wp": ["Good game, well fought", "A goodly game, and bravely fought"],
  "ggwp": ["Good game, well fought"],
  "ez": ["'Twas but a trifle", "Easier than plucking a goose", "A trifle, nothing more", "Child's play, forsooth"],
  "ezz": ["'Twas but a trifle"], "ezpz": ["As easy as a Sunday sermon"], "too ez": ["Too easy by half, forsooth"],
  "wp": ["Well fought", "Bravely done", "Nobly fought"],
  "gl": ["Fortune favour thee"], "glhf": ["Fortune favour thee, and make merry"], "gl hf": ["Fortune favour thee, and make merry"],
  "hf": ["Make merry"], "lol": ["Ha!", "A jest most merry", "Hah, how droll"], "lmao": ["I laugh mine hindquarters off"],
  "lmfao": ["I laugh mine hindquarters clean off"], "rofl": ["I roll about the floor in mirth"], "xd": ["Ha!"],
  "kek": ["Heh, how droll"], "haha": ["Ha ha!"], "omg": ["By the gods!", "Gadzooks!", "Good heavens!"],
  "wtf": ["What devilry is this?!", "What sorcery is this?!", "Zounds, what foul trickery?!"],
  "wth": ["What devilry is this?"], "bruh": ["Good sir...", "Brother, prithee..."], "bro": ["Brother"],
  "ty": ["Gramercy!", "Many thanks!", "Thankee!"], "tyty": ["Gramercy, gramercy!"], "thx": ["Gramercy!"],
  "tysm": ["A thousand thanks!"], "np": ["'Tis naught", "Think naught of it"], "yw": ["'Twas my pleasure"],
  "ok": ["Verily", "Very well", "As you wish"], "okay": ["Very well"], "k": ["Aye"], "kk": ["Aye, aye"],
  "yes": ["Aye"], "ya": ["Aye"], "yea": ["Yea"], "yeah": ["Aye"], "yep": ["Aye"], "yup": ["Aye"],
  "no": ["Nay"], "nah": ["Nay"], "nope": ["Nay"], "idk": ["I know not"], "idc": ["I care not"],
  "brb": ["I shall return anon"], "afk": ["I must away a moment"], "bb": ["Fare thee well"], "cya": ["Fare thee well"],
  "gn": ["Good night, sweet prince"], "hi": ["Hail!", "Well met!", "Good morrow!"], "hello": ["Well met!", "Hail and well met!"],
  "hey": ["Hail!"], "yo": ["Hail!"], "sup": ["What news?"], "bye": ["Fare thee well!", "Farewell!"],
  "rip": ["Rest ye well", "Alas, poor soul", "May the gods keep thee"], "f": ["Alas"], "oof": ["Alack!"],
  "sry": ["Pray pardon"], "sorry": ["Pray pardon", "I beg thy pardon"], "mb": ["Mine error"], "my bad": ["Mine error, I confess"],
  "nice": ["Splendid!", "Most excellent!"], "nice one": ["Splendidly done!"], "ns": ["A noble shot!"],
  "wow": ["Gadzooks!"], "ff": ["Let us yield, I beg thee"], "report": ["To the stocks with this knave!"],
  "?": ["Prithee, what?"], "??": ["Pray, what is this?"], "???": ["Pray, what madness is this?"],
  "noob": ["Thou green squire"], "gj": ["Well done, good sir"], "nt": ["A noble try"], "ugh": ["Fie!"],
  "w": ["A victory!"], "l": ["A defeat most bitter"], "cringe": ["Most unseemly"], "based": ["Most wise"]
};

// phrases (lowercase, whole words) swapped anywhere in a message; longest first
var OLDE_PHRASES = [
  ["thank you", ["many thanks to thee", "gramercy", "thankee kindly"]], ["thanks", ["gramercy", "many thanks"]],
  ["good game", ["goodly game"]], ["well played", ["well fought"]], ["get good", ["hone thy craft"]],
  ["git gud", ["hone thy craft"]], ["how are you", ["how fare thee"]], ["what's up", ["what news"]],
  ["whats up", ["what news"]], ["oh my god", ["by the gods"]], ["oh my gosh", ["by my troth"]],
  ["i don't know", ["I know not"]], ["i dont know", ["I know not"]], ["i don't care", ["I care not"]],
  ["i dont care", ["I care not"]], ["let's go", ["let us away"]], ["lets go", ["let us away"]],
  ["let's", ["let us"]], ["lets", ["let us"]], ["come on", ["come now"]], ["over there", ["yonder"]], ["out there", ["yonder"]], ["come here", ["come hither"]], ["get here", ["get thee hither"]], ["over here", ["hither"]], ["u r", ["thou art"]],
  ["right now", ["forthwith"]], ["very good", ["most excellent"]], ["shut up", ["hold thy tongue"]],
  ["be right back", ["shall return anon"]], ["one sec", ["but a moment"]], ["for real", ["in sooth"]],
  ["i think", ["methinks"]], ["kind of", ["somewhat"]], ["kinda", ["somewhat"]], ["a lot", ["a great deal"]], ["a lot of", ["a great many"]],
  ["i'm", ["I am"]], ["im", ["I am"]], ["you're", ["thou art"]], ["youre", ["thou art"]],
  ["it's", ["'tis"]], ["its", ["'tis"]], ["it is", ["'tis"]], ["it was", ["'twas"]], ["it will", ["'twill"]],
  ["it would", ["'twould"]], ["it'll", ["'twill"]], ["it'd", ["'twould"]], ["don't", ["do not"]], ["dont", ["do not"]],
  ["doesn't", ["doth not"]], ["doesnt", ["doth not"]], ["can't", ["cannot"]], ["cant", ["cannot"]],
  ["won't", ["shan't"]], ["wont", ["shan't"]], ["isn't", ["is not"]], ["isnt", ["is not"]],
  ["are you", ["art thou"]], ["do you", ["dost thou"]], ["did you", ["didst thou"]], ["have you", ["hast thou"]],
  ["can you", ["canst thou"]], ["will you", ["wilt thou"]], ["would you", ["wouldst thou"]], ["could you", ["couldst thou"]],
  ["should you", ["shouldst thou"]], ["were you", ["wert thou"]], ["you are", ["thou art"]], ["you have", ["thou hast"]],
  ["you do", ["thou dost"]], ["you did", ["thou didst"]], ["you can", ["thou canst"]], ["you will", ["thou wilt"]],
  ["you were", ["thou wert"]], ["you should", ["thou shouldst"]], ["you would", ["thou wouldst"]], ["you could", ["thou couldst"]],
  ["you need", ["thou needest"]], ["you know", ["thou knowest"]], ["you think", ["thou thinkest"]],
  ["you guys", ["good gentles"]], ["you all", ["ye all"]], ["y'all", ["ye all"]], ["yall", ["ye all"]],
  ["he is", ["he be"]], ["she is", ["she be"]], ["they are", ["they be"]], ["we are", ["we be"]],
  ["going to", ["off to"]], ["gonna", ["shall"]], ["wanna", ["wish to"]], ["gotta", ["must"]],
  ["no way", ["by no means"]], ["for sure", ["most assuredly"]], ["of course", ["but of course"]]
];

// single words (lowercase) -> choices. Deadlock and gamer words first, then plain old English.
var OLDE_WORDS = {
  // the game
  "souls": ["soul coin"], "troopers": ["footmen"], "trooper": ["footman"], "creeps": ["footmen"],
  "guardian": ["warden"], "guardians": ["wardens"], "walker": ["colossus"], "walkers": ["colossi"],
  "patron": ["Great Patron"], "shrine": ["holy shrine"], "shrines": ["holy shrines"], "base": ["keep"],
  "lane": ["road"], "lanes": ["roads"], "mid": ["the middle road"], "jungle": ["wildwood"], "camp": ["den"], "camps": ["dens"],
  "urn": ["reliquary"], "shop": ["merchant"], "items": ["wares"], "item": ["ware"],
  "build": ["arsenal"], "ult": ["great work"], "ulti": ["great work"], "ultimate": ["great work"],
  "ability": ["art"], "abilities": ["arts"], "cooldown": ["respite"], "cd": ["respite"], "stun": ["daze"], "stunned": ["dazed"],
  "heal": ["mend"], "heals": ["mends"], "healing": ["mending"], "hp": ["vigour"], "health": ["vigour"],
  "gank": ["ambush"], "ganked": ["ambushed"], "ganking": ["ambushing"], "push": ["advance"], "pushing": ["advancing"],
  "rotate": ["march"], "zipline": ["sky-rope"], "ziplines": ["sky-ropes"], "rope": ["sky-rope"],
  "farm": ["harvest"], "farming": ["harvesting"], "fed": ["gorged"], "feeding": ["throwing thy life away"],
  "feed": ["throw thy life away"], "carry": ["champion"], "tank": ["bulwark"], "dps": ["harm"], "dmg": ["harm"],
  "damage": ["harm"], "kill": ["slay"], "kills": ["slays"], "killed": ["slain"], "killing": ["slaying"],
  "die": ["perish"], "died": ["perished"], "dead": ["slain"], "dying": ["perishing"], "death": ["doom"],
  "enemy": ["foe"], "enemies": ["foes"], "team": ["company"], "teammates": ["brethren"], "teammate": ["comrade"],
  "fight": ["skirmish"], "teamfight": ["melee"], "gun": ["boomstick"], "guns": ["boomsticks"], "ammo": ["shot"],
  "reload": ["reload thy musket"], "bullet": ["musket ball"], "bullets": ["musket balls"], "spirit": ["sorcery"],
  "pings": ["signals"], "ping": ["signal"], "map": ["chart"], "match": ["joust"], "game": ["contest"], "games": ["contests"],
  "op": ["overmighty"], "broken": ["most foul"], "nerf": ["humble"], "buff": ["bolster"], "lag": ["sorcery most foul"],
  "noob": ["green squire"], "noobs": ["green squires"], "bot": ["clockwork knave"], "bots": ["clockwork knaves"],
  "tryhard": ["zealot"], "toxic": ["venomous"], "troll": ["jester"], "trolling": ["jesting"],
  // gamer
  "u": ["thee"], "ur": ["thy"], "r": ["art"], "pls": ["prithee"], "plz": ["prithee"], "please": ["prithee", "I pray thee"],
  "ty": ["gramercy"], "thx": ["gramercy"], "omg": ["by the gods"], "wtf": ["what devilry"], "lol": ["ha"], "lmao": ["ha"],
  "idk": ["I know not"], "btw": ["by thy leave"], "tbh": ["in truth"], "imo": ["methinks"], "ngl": ["in sooth"],
  "rn": ["forthwith"], "asap": ["with all haste"], "gg": ["goodly game"], "ez": ["a trifle"], "omw": ["I come"],
  "dude": ["good sir"], "guys": ["gentles"], "bro": ["brother"], "bruh": ["brother"], "man": ["sirrah"],
  // plain old English
  "you": ["thee"], "your": ["thy"], "yours": ["thine"], "yourself": ["thyself"], 
  "are": ["art"], "does": ["doth"], "has": ["hath"], "yes": ["aye", "yea"], "yeah": ["aye"],
  "yep": ["aye"], "no": ["nay"], "nah": ["nay"], "nope": ["nay"], "okay": ["very well"], "ok": ["very well"],
  "hello": ["well met"], "hi": ["hail"], "hey": ["hark"], "bye": ["farewell"], "goodbye": ["fare thee well"],
  "friend": ["good fellow"], "friends": ["fellows"], "guy": ["fellow"], "girl": ["maiden"], "boy": ["lad"],
  "maybe": ["perchance"], "perhaps": ["perchance"], "really": ["truly"], "very": ["most"],
  "why": ["wherefore"], "before": ["ere"], "soon": ["anon"],
  "later": ["anon"], "now": ["forthwith"], "often": ["oft"], "nothing": ["naught"], "something": ["somewhat"],
  "think": ["reckon"], "said": ["quoth"], "says": ["saith"], "listen": ["hark"],
  "look": ["behold"], "help": ["aid"], "stupid": ["dull-witted"], "idiot": ["knave"], "idiots": ["knaves"],
  "dumb": ["witless"], "bad": ["foul"], "good": ["goodly"], "great": ["grand"], "cool": ["splendid"], "awesome": ["wondrous"],
  "amazing": ["wondrous"], "crazy": ["mad"], "money": ["coin"], "food": ["victuals"], "drink": ["mead"],
  "sorry": ["pardon"], "kid": ["whelp"], "kids": ["whelps"], "mom": ["mother"], "boss": ["liege"], "fast": ["swift"],
  "quick": ["swift"], "quickly": ["swiftly"], "run": ["flee"], "running": ["fleeing"], 
  "come": ["come hither"], "wait": ["tarry"], "stop": ["halt"], "again": ["once more"], "against": ["'gainst"],
  "between": ["betwixt"], "among": ["amongst"], "until": ["'til"], "over": ["o'er"], "never": ["ne'er"], "ever": ["e'er"],
  "even": ["e'en"], "kinda": ["somewhat"], "trash": ["refuse"], "garbage": ["refuse"]
};

// interjections in front (one sometimes) and flourishes at the end
var OLDE_PREPEND = ["Forsooth, ", "Hark! ", "Verily, ", "Prithee, ", "Zounds, ", "Gadzooks, ", "Lo, ", "Alas, ",
  "Pray tell, ", "By my troth, ", "In sooth, ", "Hear ye, hear ye: ", "Egads, ", "Marry, ", "Heigh-ho, ",
  "By the Patron's beard, ", "By mine honour, ", "Good gentles, ", "Methinks ", "Odds bodkins, ", "Fie, ",
  "Huzzah, ", "Avast, ", "Mark me, ", "I say, "];
var OLDE_APPEND = [", forsooth!", ", good sir!", ", milady!", ", my liege!", "! Huzzah!", ", anon!", ", I warrant.",
  ", by mine honour!", "! Hey nonny nonny!", ", verily.", ", or I'm a knave.", ". So sayeth I.", ", gadzooks!",
  ", hum.", "! Tally-ho!", ", I trow."];
var OLDE_PREPEND_CHANCE = 0.45, OLDE_APPEND_CHANCE = 0.3;

function oldeRandom(text) {   // a tiny seeded generator: the same message always gives the same result
  var seed = 11;
  for (var i = 0; i < text.length; i++) seed = (Math.imul(seed, 31) + text.charCodeAt(i)) | 0;
  return function () { seed = (Math.imul(seed, 1103515245) + 12345) | 0; return (seed >>> 0) / 4294967296; };
}
function oldePick(list, random) { return list[(random() * list.length) | 0]; }
function oldeCase(out, src) {   // copy the shape of the original: SHOUTING, Capitalised or as-is
  if (src.length > 1 && src === src.toUpperCase() && src !== src.toLowerCase()) return out.toUpperCase();
  if (src[0] && src[0] !== src[0].toLowerCase()) return out[0].toUpperCase() + out.slice(1);
  return out;
}

// the phrase table as one regex per entry, built once
var OLDE_PHRASE_RES = OLDE_PHRASES.slice().sort(function (a, b) { return b[0].length - a[0].length; }).map(function (p) {
  return [new RegExp("(^|[^\\w'])(" + p[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?=$|[^\\w'])", "gi"), p[1]];
});

// translate plain text (no markup)
function oldeText(text, random, extras) {
  var trimmed = text.trim();
  if (!trimmed) return text;
  // a message that is only a slang word or two
  var bare = trimmed.toLowerCase().replace(/[!.?]+$/, "");
  var tail = trimmed.slice(bare.length);
  if (OLDE_WHOLE[bare] || OLDE_WHOLE[trimmed.toLowerCase()]) {
    var whole = OLDE_WHOLE[bare] ? oldePick(OLDE_WHOLE[bare], random) + (/[!?.]$/.test(OLDE_WHOLE[bare][0]) ? "" : tail)
      : oldePick(OLDE_WHOLE[trimmed.toLowerCase()], random);
    return trimmed === trimmed.toUpperCase() && trimmed !== trimmed.toLowerCase() && trimmed.length > 1 ? whole.toUpperCase() : whole;
  }
  var out = text;
  // phrases: mark replaced spans with \u0001..\u0002 so the word pass leaves them alone
  var outside = function (fn) {   // run fn only on text not already replaced
    out = out.split(/(\u0001[^\u0002]*\u0002)/).map(function (part) { return part[0] === "\u0001" ? part : fn(part); }).join("");
  };
  OLDE_PHRASE_RES.forEach(function (p) {
    outside(function (t) {
      return t.replace(p[0], function (m, pre, word) { return pre + "\u0001" + oldeCase(oldePick(p[1], random), word) + "\u0002"; });
    });
  });
  out = out.replace(/(^\s*|[.!?]\s+)(you)(?=\s)/gi, function (m, pre, w) { return pre + "\u0001" + oldeCase("thou", w) + "\u0002"; });
  // words, outside the marked spans
  out = out.split(/(\u0001[^\u0002]*\u0002)/).map(function (part) {
    if (part[0] === "\u0001") return part.slice(1, -1);
    return part.replace(/[A-Za-z']+/g, function (word) {
      var list = OLDE_WORDS[word.toLowerCase()];
      return list ? oldeCase(oldePick(list, random), word) : word;
    });
  }).join("");
  if (extras) {
    if (random() < OLDE_PREPEND_CHANCE) {
      var first = Math.max(0, out.search(/[A-Za-z0-9'"]/)), lead = oldePick(OLDE_PREPEND, random);
      var rest = out.slice(first);
      // lower the old first letter unless it is "I" or a shouted word
      if (!/^(I\b|[A-Z]{2})/.test(rest)) rest = rest[0].toLowerCase() + rest.slice(1);
      out = out.slice(0, first) + lead + rest;
    }
    if (random() < OLDE_APPEND_CHANCE && /[A-Za-z0-9]$/.test(out.trim())) out = out.replace(/\s*$/, "") + oldePick(OLDE_APPEND, random);
  }
  if (/[A-Z].*[A-Z]/.test(text) && text === text.toUpperCase()) out = out.toUpperCase();   // shouting stays shouting
  return out;
}

// translate a chat label's text, leaving markup (<font ...>, &amp;) untouched; extras = interjections allowed
function oldeify(text, extras) {
  var random = oldeRandom(text);
  var parts = text.split(/(<[^>]*>|&#?\w+;)/);
  var textParts = parts.filter(function (p, i) { return i % 2 === 0; });
  if (parts.length === 1) return oldeText(text, random, extras);
  // with markup only translate the text pieces, and only put interjections on the longest one
  var longest = textParts.reduce(function (a, b) { return b.trim().length > a.trim().length ? b : a; }, "");
  var used = false;
  for (var i = 0; i < parts.length; i += 2) {
    var take = extras && !used && parts[i] === longest;
    if (take) used = true;
    parts[i] = oldeText(parts[i], random, take);
  }
  return parts.join("");
}

// Deadlock repeats a ping by adding "!"s: keep those as they are
function oldeifyPing(text) {
  var bangs = text.match(/!*$/)[0];
  var body = text.slice(0, text.length - bangs.length);
  if (!body.trim()) return text;
  return oldeify(body, false) + bangs;
}

if (typeof module !== "undefined") module.exports = { oldeify: oldeify, oldeifyPing: oldeifyPing };
