// Medieval Chat: the translator. Plain functions, no panels, so test/olde.test.mjs can run it in node.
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
  "hf": ["Make merry"], "lol": ["Ha!", "A jest most merry!", "Hah, how droll", "I chortle most heartily"], "lmao": ["I laugh mine hindquarters off", "I am undone with mirth, my very hindquarters fly from me", "Mine hindquarters have departed this mortal coil for laughter"],
  "lmfao": ["I laugh mine hindquarters clean off, and they roll unto the next village", "By the gods, I laugh so that mine hindquarters take flight"], "rofl": ["I roll about the floor in mirth, as a hog in the mire", "I roll upon the flagstones in uncontrollable mirth"], "xd": ["Ha!"],
  "kek": ["Heh, how droll", "I snicker like a goblin in the pantry"], "haha": ["Ha ha!", "Ho ho, a merry jape!"], "omg": ["By the gods!", "Gadzooks!", "Good heavens!"],
  "wtf": ["What devilry is this?!", "What sorcery is this?!", "Zounds, what foul trickery?!"],
  "wth": ["What devilry is this?"], "bruh": ["Good sir...", "Brother, prithee..."], "bro": ["Brother"],
  "ty": ["Gramercy!", "Many thanks!", "Thankee!"], "tyty": ["Gramercy, gramercy!"], "thx": ["Gramercy!"],
  "tysm": ["A thousand thanks!"], "np": ["'Tis naught", "Think naught of it"], "yw": ["'Twas my pleasure"],
  "ok": ["Verily", "Very well", "As thou wilt"], "okay": ["Very well"], "k": ["Aye"], "kk": ["Aye, aye"],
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

// more short forms; a message made only of these (e.g. "idk lol", "gg ez") becomes their sentences in a row
var OLDE_WHOLE_MORE = {
  "gg ez": ["Good game. 'Twas but a trifle", "A goodly game, and an easy one"], "gg go next": ["Good game. On to the next joust"],
  "go next": ["On to the next joust"], "ez clap": ["A trifle, forsooth"], "ggez": ["Good game. 'Twas but a trifle"],
  "nj": ["Nicely done"], "gw": ["Good work"], "gz": ["Hearty congratulations!"], "gratz": ["Hearty congratulations!"],
  "grats": ["Hearty congratulations!"], "congrats": ["Hearty congratulations!"], "wb": ["Welcome back, good fellow"],
  "tyvm": ["A thousand thanks!"], "thnx": ["Gramercy!"], "thnks": ["Gramercy!"], "tx": ["Gramercy!"], "tq": ["Gramercy!"],
  "nvm": ["Never you mind", "Think no more on't"], "nm": ["Never you mind"], "mb": ["Mine error"], "my b": ["Mine error"], "srry": ["Pray pardon"],
  "sowwy": ["Pray pardon"], "pls": ["Prithee!"], "plz": ["Prithee!"], "plox": ["Prithee!"], "ples": ["Prithee!"],
  "idc": ["I care not", "It matters not a whit to me"], "idgaf": ["I care not a fig"], "idk": ["I know not", "Who can say?"],
  "dunno": ["I know not"], "ikr": ["Verily, I know!"], "ik": ["I know it well"], "imo": ["Methinks"], "imho": ["Methinks, humbly"],
  "tbh": ["In truth"], "tbf": ["In all fairness, mark ye"], "ngl": ["In sooth"], "fr": ["In sooth!"], "frfr": ["In sooth, in sooth!"],
  "ong": ["On mine honour!"], "istg": ["I swear by the gods"], "smh": ["I shake my head in dismay"], "fml": ["Woe is me"],
  "ffs": ["For pity's sake!"], "stfu": ["Hold thy tongue!"], "gtfo": ["Begone!"], "jk": ["I jest!"], "jkjk": ["I jest, I jest!"],
  "irl": ["In the waking world"], "afaik": ["As far as I wot"], "iirc": ["If memory serve"], "btw": ["Ere I forget"],
  "fyi": ["Hark"], "tho": ["Howbeit"], "ofc": ["Assuredly", "Most assuredly"], "ily": ["I love thee"], "ilu": ["I love thee"],
  "gm": ["Good morrow!"], "hbu": ["And thou?"], "wbu": ["And thou?"], "wyd": ["What dost thou?"], "wdym": ["What meanest thou?"],
  "wym": ["What meanest thou?"], "ty all": ["Many thanks to ye all"], "ty guys": ["Many thanks, good gentles"],
  "lul": ["Ha!"], "lel": ["Ha!"], "lolol": ["Ha ha ha!"], "lmaoo": ["I laugh mine hindquarters off"], "hahaha": ["Ha ha ha!"],
  "omfg": ["By all the gods!"], "omg lol": ["By the gods! Ha!"], "pog": ["Huzzah!"], "poggers": ["Huzzah, huzzah!"],
  "pogchamp": ["Huzzah!"], "rekt": ["Laid low!"], "get rekt": ["Be thou laid low!"], "ks": ["Thou hast stolen my kill!"],
  "kill steal": ["Thou hast stolen my kill!"], "inc": ["They come!"], "incoming": ["They come!"], "mia": ["A foe hath vanished!"],
  "ss": ["A foe hath vanished!"], "b": ["Fall back!"], "back": ["Fall back!"], "bk": ["Fall back!"], "retreat": ["Fall back!"],
  "def": ["Stand fast and guard!"], "defend": ["Stand fast and guard!"], "help": ["Aid me!"], "halp": ["Aid me!"], "heal": ["Mend me, healer!"],
  "heal pls": ["Mend me, I pray thee!"], "push": ["Advance!"], "go": ["Onward!"], "go go": ["Onward, onward!"],
  "gogo": ["Onward, onward!"], "gogogo": ["Onward, onward, onward!"], "wait": ["Tarry!"], "w8": ["Tarry!"], "stop": ["Halt!"],
  "omw": ["I come!"], "otw": ["I come!"], "coming": ["I come!"], "here": ["Hither!"], "1v1": ["Single combat!"],
  "1v1 me": ["Face me in single combat!"], "diff": ["Outmatched, sirrah"], "gap": ["Outmatched, sirrah"], "cope": ["Console thyself"],
  "seethe": ["Fume, then"], "mald": ["Fume, then"], "throw": ["We squander it!"], "throwing": ["We squander it!"],
  "int": ["Thou throwest thy life away!"], "inting": ["Thou throwest thy life away!"], "smurf": ["A knight in a squire's garb!"],
  "carry": ["Bear us to glory!"], "ff15": ["Let us yield, I beg thee"], "surrender": ["Let us yield"], "end": ["Make an end of it!"],
  "gl all": ["Fortune favour ye all"], "glhf all": ["Fortune favour ye all, and make merry"], "hf all": ["Make merry, all"],
  "yo": ["Hail!"], "hiya": ["Hail!"], "heya": ["Hail!"], "sup": ["What news?"], "wassup": ["What news?"],
  "ok ok": ["Very well, very well"], "okok": ["Very well, very well"], "okey": ["Very well"], "oki": ["Very well"],
  "ye": ["Aye"], "yh": ["Aye"], "yee": ["Aye"], "yesss": ["Aye!"], "yas": ["Aye!"], "ya ya": ["Aye, aye"], "naw": ["Nay"],
  "nop": ["Nay"], "ofc not": ["Assuredly not"], "sure": ["As thou wilt"], "bet": ["'Tis agreed!"], "true": ["'Tis true, verily"],
  "facts": ["'Tis truth"], "real": ["'Tis truth"], "same": ["Even so"], "mood": ["Even so"], "huh": ["How now?"],
  "wat": ["Prithee, what?"], "what": ["Prithee, what?"], "hm": ["Hmm, I ponder"], "hmm": ["Hmm, I ponder it"], "rip me": ["Alas, poor me"],
  "ripperino": ["Alas!"], "unlucky": ["Ill fortune!"], "unlucko": ["Ill fortune!"], "gj all": ["Well done, all"],
  "wp all": ["Well fought, all"], "gg all": ["Good game, all"], "ggs all": ["Good games, all"], "ty gg": ["Gramercy. Good game"],
  "gg ty": ["Good game. Gramercy"], "xd": ["Ha!"], "xdd": ["Ha ha!"], ":)": [":)"], ":(": ["Alas :("]
};
for (var olde_k in OLDE_WHOLE_MORE) if (!OLDE_WHOLE[olde_k]) OLDE_WHOLE[olde_k] = OLDE_WHOLE_MORE[olde_k];

// reactions: these stay long wherever they appear (it is funnier that way)
var OLDE_REACTIONS = ["lol", "lmao", "lmfao", "rofl", "kek", "xd", "lul", "lel", "lolol", "lmaoo", "haha", "hahaha",
  "omg", "omfg", "wtf", "wth", "smh", "fml", "ffs", "pog", "poggers", "pogchamp", "rekt", "oof", "rip", "bruh", "istg",
  "ikr", "jk", "ugh", "wow", "ez", "gg", "ripperino", "unlucky", "unlucko", "cringe", "based", "stfu", "gtfo", "idgaf"];

// phrases (lowercase, whole words) swapped anywhere in a message; longest first
var OLDE_PHRASES = [
  ["thank you", ["many thanks to thee", "gramercy", "thankee kindly"]], ["thanks", ["gramercy", "many thanks"]],
  ["good game", ["goodly game"]], ["well played", ["well fought"]], ["get good", ["hone thy craft"]],
  ["git gud", ["hone thy craft"]], ["how are you", ["how fare thee"]], ["what's up", ["what news"]],
  ["whats up", ["what news"]], ["oh my god", ["by the gods"]], ["oh my gosh", ["by my troth"]],
  ["i don't know", ["I know not"]], ["i dont know", ["I know not"]], ["i don't care", ["I care not"]],
  ["i dont care", ["I care not"]], ["let's go", ["let us away"]], ["lets go", ["let us away"]],
  ["let's", ["let us"]], ["lets", ["let us"]], ["come on", ["come now"]], ["over there", ["yonder"]], ["out there", ["yonder"]], ["come here", ["come hither"]], ["get here", ["get thee hither"]], ["over here", ["hither"]], ["u r", ["thou art"]], ["w/o", ["sans"]], ["w/", ["in company with"]], ["abt to", ["minded to"]], ["about to", ["minded to"]], ["omw", ["making haste thither"]], ["u good", ["art thou well"]], ["r u ok", ["art thou well"]], ["are you ok", ["art thou well"]], ["are u ok", ["art thou well"]], ["you good", ["art thou well"]], ["r u", ["art thou"]], ["are u", ["art thou"]], ["u ok", ["art thou well"]], ["you ok", ["art thou well"]],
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
  ["going to", ["off to"]], ["gonna", ["shall"]], ["wanna", ["would fain"]], ["gotta", ["must"]],
  ["no way", ["by no means"]], ["for sure", ["most assuredly"]], ["of course", ["assuredly"]]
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
  "rn": ["forthwith"], "asap": ["with all haste"], "gg": ["goodly game"], "ez": ["a trifle"], "otw": ["making haste thither"],
  "i": ["I"], "im": ["I am"], "ive": ["I have"], "ill": ["I shall"], "id": ["I would fain"],
  "idc": ["I care not"], "nvm": ["never you mind"], "mb": ["mine error"], "jk": ["I jest"], "fr": ["in sooth"], "ofc": ["assuredly"],
  "afaik": ["as far as I wot"], "iirc": ["if memory serve"], "smh": ["alas"], "ffs": ["for pity's sake"], "istg": ["I swear by the gods"],
  "irl": ["in the waking world"], "fyi": ["hark"], "tho": ["howbeit"], "bc": ["for"], "cuz": ["for"], "coz": ["for"], "cos": ["for"],
  "b4": ["ere"], "ppl": ["folk"], "pl": ["prithee"], "ya": ["thee"], "y": ["wherefore"], "abt": ["anent"], 
  "wo": ["sans"], "tmr": ["on the morrow"], "tmrw": ["on the morrow"], "rly": ["truly"], "srsly": ["in earnest"],
  "def": ["stand guard"], "ks": ["kill-theft"], "inc": ["foes approach"], "int": ["throw their lives away"], "tp": ["mystic passage"], "hs": ["shot to the noggin"], "aoe": ["area-smiting"],
  "cc": ["daze"], "cds": ["respites"], "ults": ["great works"], "kd": ["tally of slain and fallen"], "mvp": ["champion of the day"],
  "1v1": ["single combat"], "2v1": ["two-against-one"], "pvp": ["battle"], "afk": ["away from the field"], "brb": ["back anon"],
  "nt": ["noble try"], "wp": ["well fought"], "ty": ["gramercy"], "tyvm": ["a thousand thanks"], "ily": ["I love thee"],
  "gonna": ["shall"], "wanna": ["would fain"], "gotta": ["must"], "lemme": ["suffer me to"], "gimme": ["give unto me"], "dunno": ["know not"],
  "rekt": ["laid low"], "pog": ["huzzah"], "throw": ["squander"], "throwing": ["squandering"], "inting": ["throwing life away"],
  "dude": ["good sir"], "guys": ["gentles"], "bro": ["brother"], "bruh": ["brother"], "man": ["sirrah"],
  // plain old English
  "you": ["thee"], "your": ["thy"], "yours": ["thine"], "yourself": ["thyself"], 
  "are": ["art"], "does": ["doth"], "has": ["hath"], "yes": ["aye", "yea"], "yeah": ["aye"],
  "yep": ["aye"], "no": ["nay"], "nah": ["nay"], "nope": ["nay"], "okay": ["very well"], "ok": ["very well"],
  "hello": ["well met"], "hi": ["hail"], "hey": ["hark"], "bye": ["farewell"], "goodbye": ["fare thee well"],
  "friend": ["good fellow"], "friends": ["fellows"], "guy": ["fellow"], "girl": ["maiden"], "boy": ["lad"],
  "maybe": ["perchance"], "perhaps": ["perchance"], "really": ["truly", "verily"], "very": ["most"],
  "why": ["wherefore"], "before": ["ere"], "soon": ["anon"],
  "later": ["anon"], "now": ["forthwith"], "often": ["oft"], "nothing": ["naught"], "something": ["somewhat"],
  "think": ["reckon"], "said": ["quoth"], "says": ["saith"], "listen": ["hark"],
  "look": ["behold"], "help": ["aid"], "stupid": ["dull-witted"], "idiot": ["knave"], "idiots": ["knaves"],
  "dumb": ["witless"], "bad": ["foul"], "good": ["goodly"], "great": ["grand"], "cool": ["splendid"], "awesome": ["wondrous"],
  "amazing": ["wondrous"], "crazy": ["mad"], "money": ["coin"], "food": ["victuals"], "drink": ["mead"],
  "sorry": ["pardon"], "kid": ["whelp"], "kids": ["whelps"], "mom": ["mine mother"], "boss": ["liege"], "fast": ["swift"],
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

// a message made only of short forms ("idk lol", "gg ez wp", "ty!!"): each becomes its sentence, longest match first
function oldeShortForms(text, random) {
  var words = text.split(/\s+/), out = [], i = 0;
  var key = function (w) { return w.toLowerCase().replace(/[!.?,]+$/, ""); };
  while (i < words.length) {
    var hit = 0;
    for (var n = Math.min(3, words.length - i); n >= 1 && !hit; n--) {
      var k = words.slice(i, i + n).map(key).join(" ");
      if (OLDE_WHOLE[k]) { out.push(oldePick(OLDE_WHOLE[k], random)); hit = n; }
    }
    if (!hit) return null;
    i += hit;
  }
  if (out.length < 2) return null;   // a single one is handled by the caller (keeps the typed "!!!")
  var joined = out.map(function (s, j) { return j < out.length - 1 && !/[!?.]$/.test(s) ? s + "." : s; }).join(" ");
  var tail = text.match(/[!?]+$/);
  if (tail && !/[!?.]$/.test(joined)) joined += tail[0];
  if (/[A-Z].*[A-Z]/.test(text) && text === text.toUpperCase()) joined = joined.toUpperCase();
  return joined;
}

// translate plain text (no markup)
function oldeText(text, random, extras) {
  var trimmed = text.trim();
  if (!trimmed) return text;
  // a message that is only a slang word or two
  var bare = trimmed.toLowerCase().replace(/[!.?]+$/, "");
  var tail = trimmed.slice(bare.length);
  var seq = oldeShortForms(trimmed, random);
  if (seq) return seq;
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
  out = out.replace(/(^\s*|[.!?,]\s+|\b(?:bc|cuz|coz|cos|because|if|when|and|but|so|that|until|unless|while)\s+)(you|u)(?=\s)/gi, function (m, pre, w) { return pre + "\u0001" + oldeCase("thou", w) + "\u0002"; });
  // reactions (lol, lmao, wtf...) never shrink: inside a longer message they become their whole sentence, set off by commas
  outside(function (t) {
    return t.replace(/(^|[^\w'])([A-Za-z]+)(?=$|[^\w'])/g, function (m, pre, w) {
      if (OLDE_REACTIONS.indexOf(w.toLowerCase()) < 0 || !OLDE_WHOLE[w.toLowerCase()]) return m;
      var said = oldePick(OLDE_WHOLE[w.toLowerCase()], random);
      return pre + "\u0001\u0003" + said + "\u0003\u0002";
    });
  });
  // words, outside the marked spans
  out = out.split(/(\u0001[^\u0002]*\u0002)/).map(function (part) {
    if (part[0] === "\u0001") return part.slice(1, -1);
    return part.replace(/[A-Za-z']+/g, function (word) {
      var list = OLDE_WORDS[word.toLowerCase()];
      return list ? oldeCase(oldePick(list, random), word) : word;
    });
  }).join("");
  // punctuate the reactions: first -> its own sentence ("What sorcery is this?! Was that..."), last -> a closing
  // sentence ("...so hard. Mine hindquarters..."), in between -> set off by commas in lower case
  out = out.replace(/\s*\u0003([^\u0003]*)\u0003\s*/g, function (m, said, at, all) {
    var start = !all.slice(0, at).trim(), end = !all.slice(at + m.length).trim();
    var full = /[!?.]$/.test(said) ? said : said + "!", bare = said.replace(/[!?.]+$/, "");
    if (start && end) return full;
    if (/\u0003$/.test(all.slice(0, at).trim())) return " " + full + (end ? "" : " \u0004");   // right after another one
    if (start) return full + " \u0004";
    if (end) return (/[,.!?]$/.test(all.slice(0, at).trim()) ? " " : ". ") + full;
    if (!/^I\b/.test(bare)) bare = bare[0].toLowerCase() + bare.slice(1);
    return (/[,.!?]$/.test(all.slice(0, at).trim()) ? " " : ", ") + bare + ", ";
  }).replace(/\u0004\s*([a-z])/g, function (m, c) { return c.toUpperCase(); }).replace(/\u0004/g, "").replace(/,\s*([,.!?])/g, "$1").replace(/(\S) {2,}/g, "$1 ");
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
