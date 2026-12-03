// words.js — the portmanteau pantry for Blendsmith.
//
// Every entry is a real portmanteau: its blend is built from a chunk of
// ingredient A and a chunk of ingredient B (for example BRUNCH takes BR-
// from BREAKFAST and -UNCH from LUNCH). Each entry also carries the one-line
// clue the player sees while guessing. All words are uppercase; the game
// never shows the blend until the round is solved or missed.

export const WORDS = [
  { blend: "BRUNCH", a: "BREAKFAST", b: "LUNCH", clue: "A late-morning meal" },
  { blend: "SMOG", a: "SMOKE", b: "FOG", clue: "Dirty city air" },
  { blend: "MOTEL", a: "MOTOR", b: "HOTEL", clue: "A roadside place to sleep" },
  { blend: "SPORK", a: "SPOON", b: "FORK", clue: "One utensil, two jobs" },
  { blend: "GLAMPING", a: "GLAMOUR", b: "CAMPING", clue: "Camping, but fancy" },
  { blend: "FRENEMY", a: "FRIEND", b: "ENEMY", clue: "A friend you cannot trust" },
  { blend: "BROMANCE", a: "BROTHER", b: "ROMANCE", clue: "A very close male friendship" },
  { blend: "CHILLAX", a: "CHILL", b: "RELAX", clue: "To calm down completely" },
  { blend: "GINORMOUS", a: "GIANT", b: "ENORMOUS", clue: "Huge beyond huge" },
  { blend: "WEBINAR", a: "WEB", b: "SEMINAR", clue: "A class held online" },
  { blend: "EMOTICON", a: "EMOTION", b: "ICON", clue: "A smiley made of punctuation" },
  { blend: "MOCKUMENTARY", a: "MOCK", b: "DOCUMENTARY", clue: "A fake documentary, played straight" },
  { blend: "INFOMERCIAL", a: "INFORMATION", b: "COMMERCIAL", clue: "An ad that pretends to teach" },
  { blend: "EDUTAINMENT", a: "EDUCATION", b: "ENTERTAINMENT", clue: "Learning disguised as fun" },
  { blend: "WORKAHOLIC", a: "WORK", b: "ALCOHOLIC", clue: "Someone addicted to the office" },
  { blend: "TELETHON", a: "TELEVISION", b: "MARATHON", clue: "A very long charity broadcast" },
  { blend: "SITCOM", a: "SITUATION", b: "COMEDY", clue: "A funny show about everyday life" },
  { blend: "ROMCOM", a: "ROMANTIC", b: "COMEDY", clue: "A love story that makes you laugh" },
  { blend: "DRAMEDY", a: "DRAMA", b: "COMEDY", clue: "Sad and funny at the same time" },
  { blend: "BIOPIC", a: "BIOGRAPHY", b: "PICTURE", clue: "A film about a real person's life" },
  { blend: "COSPLAY", a: "COSTUME", b: "PLAY", clue: "Dressing up as a character" },
  { blend: "JEGGINGS", a: "JEANS", b: "LEGGINGS", clue: "Leggings that look like jeans" },
  { blend: "VLOG", a: "VIDEO", b: "BLOG", clue: "A video diary" },
  { blend: "BLOG", a: "WEB", b: "LOG", clue: "An online journal" },
  { blend: "NETIQUETTE", a: "NET", b: "ETIQUETTE", clue: "Good manners online" },
  { blend: "MALWARE", a: "MALICIOUS", b: "SOFTWARE", clue: "Software up to no good" },
  { blend: "CAMCORDER", a: "CAMERA", b: "RECORDER", clue: "A camera that records video" },
  { blend: "PIXEL", a: "PICTURE", b: "ELEMENT", clue: "The tiniest dot of a picture" },
  { blend: "MODEM", a: "MODULATOR", b: "DEMODULATOR", clue: "The box that gets you online" },
  { blend: "TRANSISTOR", a: "TRANSFER", b: "RESISTOR", clue: "The tiny switch inside every chip" },
  { blend: "BREXIT", a: "BRITAIN", b: "EXIT", clue: "Britain leaving the EU" },
  { blend: "CHOCOHOLIC", a: "CHOCOLATE", b: "ALCOHOLIC", clue: "Someone who cannot stop eating chocolate" },
  { blend: "PODCAST", a: "IPOD", b: "BROADCAST", clue: "A radio show you download" },
  { blend: "SKORT", a: "SKIRT", b: "SHORTS", clue: "Shorts with a skirt on top" },
  { blend: "MANSPLAIN", a: "MAN", b: "EXPLAIN", clue: "Explaining the obvious, condescendingly" },
  { blend: "NETIZEN", a: "NET", b: "CITIZEN", clue: "A citizen of the internet" },
];

// Pick `count` rounds at random, in a shuffled order, with no repeats.
export function pickRounds(count, random = Math.random) {
  const deck = [...WORDS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, count);
}
