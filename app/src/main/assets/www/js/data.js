/* Lesson data: letters, numbers, shapes, songs. Plain globals (no modules) so it works from file:// in a WebView. */
"use strict";

/* letter, sound spelled for the voice, mouth tip, two example words with pictures */
const LETTERS = [
  ["A", "ah",  "Open your mouth wide and say ah, like in apple.", ["Apple", "🍎"], ["Ant", "🐜"]],
  ["B", "buh", "Press your lips together, then pop them open: buh.", ["Ball", "⚽"], ["Bee", "🐝"]],
  ["C", "kuh", "Touch the back of your tongue to the roof of your mouth: kuh.", ["Cat", "🐱"], ["Cow", "🐄"]],
  ["D", "duh", "Tap your tongue behind your top teeth: duh.", ["Dog", "🐶"], ["Duck", "🦆"]],
  ["E", "eh",  "Smile a little and say eh, like in egg.", ["Egg", "🥚"], ["Elephant", "🐘"]],
  ["F", "fuh", "Gently bite your bottom lip and blow: fff.", ["Fish", "🐟"], ["Frog", "🐸"]],
  ["G", "guh", "Say it from the back of your throat: guh.", ["Goat", "🐐"], ["Grapes", "🍇"]],
  ["H", "huh", "Breathe out like fogging a mirror: huh.", ["Hat", "🎩"], ["Horse", "🐴"]],
  ["I", "ih",  "Make your mouth small and quick: ih, like in igloo.", ["Iguana", "🦎"], ["Insect", "🐛"]],
  ["J", "juh", "Round your lips and push: juh.", ["Juice", "🧃"], ["Jet", "✈️"]],
  ["K", "kuh", "The same sound as C: kuh, from the back of your mouth.", ["Kite", "🪁"], ["Key", "🔑"]],
  ["L", "luh", "Put the tip of your tongue up behind your teeth: lll.", ["Lion", "🦁"], ["Lemon", "🍋"]],
  ["M", "muh", "Close your lips and hum: mmm.", ["Monkey", "🐒"], ["Moon", "🌙"]],
  ["N", "nuh", "Tongue behind your top teeth, hum through your nose: nnn.", ["Nose", "👃"], ["Nut", "🥜"]],
  ["O", "aw",  "Make your mouth round like an O: aw, like in octopus.", ["Orange", "🍊"], ["Octopus", "🐙"]],
  ["P", "puh", "Lips together, then a little puff of air: puh.", ["Pig", "🐷"], ["Pizza", "🍕"]],
  ["Q", "kwuh","Say k and w together, with round lips: kwuh.", ["Queen", "👸"], ["Quiet", "🤫"]],
  ["R", "ruh", "Curl your tongue back and growl a little: rrr.", ["Rabbit", "🐰"], ["Rainbow", "🌈"]],
  ["S", "suh", "Smile and let the air hiss out: sss, like a snake.", ["Sun", "☀️"], ["Star", "⭐"]],
  ["T", "tuh", "Tap your tongue behind your top teeth: tuh.", ["Tiger", "🐯"], ["Tree", "🌳"]],
  ["U", "uh",  "Relax your mouth and say uh, like in umbrella.", ["Umbrella", "☂️"], ["Up", "⬆️"]],
  ["V", "vuh", "Bite your bottom lip and buzz: vvv.", ["Van", "🚐"], ["Violin", "🎻"]],
  ["W", "wuh", "Make a small round mouth and open it: wuh.", ["Watermelon", "🍉"], ["Whale", "🐋"]],
  ["X", "ks",  "X makes two sounds together: k and s. At the end of a word, like box.", ["Box", "📦"], ["Fox", "🦊"]],
  ["Y", "yuh", "Smile and slide your tongue up: yuh.", ["Yarn", "🧶"], ["Yak", "🦬"]],
  ["Z", "zuh", "Smile and buzz like a bee: zzz.", ["Zebra", "🦓"], ["Zip", "🤐"]],
];

const OBJECTS = ["🍎", "⭐", "🐟", "🎈", "🐥", "🍪", "🚗", "🌸", "🦋", "🍓"]; /* things to count */

const ONES = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen",
  "fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const TENS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function numberWord(n) {
  if (n < 20) return ONES[n];
  if (n === 100) return "one hundred";
  const t = TENS[Math.floor(n / 10)], o = n % 10;
  return o ? t + "-" + ONES[o] : t;
}

/* regular polygon points inside a 100x100 box */
function poly(sides, rot = -90) {
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = (rot + (360 / sides) * i) * Math.PI / 180;
    pts.push((50 + 44 * Math.cos(a)).toFixed(1) + "," + (50 + 44 * Math.sin(a)).toFixed(1));
  }
  return pts.join(" ");
}
function starPts() {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 20 : 46, a = (-90 + 36 * i) * Math.PI / 180;
    pts.push((50 + r * Math.cos(a)).toFixed(1) + "," + (52 + r * Math.sin(a)).toFixed(1));
  }
  return pts.join(" ");
}
/* name, sides, corners, sentence, svg markup (fill via currentColor), things that look like it */
const SHAPES = [
  ["Circle", 0, 0, "A circle is perfectly round. It has no corners and no straight sides.",
    '<circle cx="50" cy="50" r="44"/>', ["⚽", "🌕", "🍪"]],
  ["Square", 4, 4, "A square has 4 sides that are all the same length, and 4 corners.",
    '<rect x="8" y="8" width="84" height="84" rx="4"/>', ["🎲", "📦", "🧇"]],
  ["Rectangle", 4, 4, "A rectangle has 4 sides and 4 corners. Two sides are long and two are short.",
    '<rect x="4" y="22" width="92" height="56" rx="4"/>', ["📱", "🚪", "📕"]],
  ["Triangle", 3, 3, "A triangle has 3 sides and 3 corners.",
    '<polygon points="' + poly(3) + '"/>', ["🍕", "⛺", "🎄"]],
  ["Oval", 0, 0, "An oval is like a stretched circle. It is long and round.",
    '<ellipse cx="50" cy="50" rx="46" ry="30"/>', ["🥚", "🥑", "🏉"]],
  ["Star", 10, 5, "A star has 5 points that stick out, like the stars in the night sky.",
    '<polygon points="' + starPts() + '"/>', ["⭐", "🌟", "🏅"]],
  ["Heart", 0, 0, "A heart shape means love. It has a point at the bottom and two curves at the top.",
    '<path d="M50 90 C8 60 4 30 24 17 C38 9 48 17 50 28 C52 17 62 9 76 17 C96 30 92 60 50 90Z"/>', ["❤️", "💝", "💖"]],
  ["Diamond", 4, 4, "A diamond has 4 equal sides, and it stands on one corner.",
    '<polygon points="50,4 94,50 50,96 6,50"/>', ["💎", "♦️", "🔷"]],
  ["Pentagon", 5, 5, "A pentagon has 5 sides and 5 corners.",
    '<polygon points="' + poly(5) + '"/>', ["🏠", "🛑"]],
  ["Hexagon", 6, 6, "A hexagon has 6 sides and 6 corners. Bees build their honeycomb out of hexagons.",
    '<polygon points="' + poly(6, 0) + '"/>', ["🍯", "🐝"]],
];
const SHAPE_COLORS = ["#ff6b6b", "#ff9f43", "#feca57", "#1dd1a1", "#48dbfb", "#54a0ff", "#a29bfe", "#ff78c4"];

/* ---------- songs ----------
   L(lyrics, notes, beats): one note per syllable. A word ending in "-" continues into the next syllable.
   Notes are like C4 / E4 / C5 (no octave = 4). The tunes are traditional, so they are free to use. */
function L(text, notes, beats) {
  const syl = text.trim().split(/\s+/), n = notes.trim().split(/\s+/);
  const b = beats ? beats.trim().split(/\s+/).map(Number) : n.map(() => 1);
  if (syl.length !== n.length || n.length !== b.length) throw new Error("Song line mismatch: " + text);
  return syl.map((s, i) => ({ t: s.replace(/-$/, ""), join: s.endsWith("-"), n: n[i], b: b[i] }));
}
const SONGS = [
  { id: "abc", title: "The ABC Song", emoji: "🔤", color: "#54a0ff", bpm: 100, lines: [
    L("A B C D E F G", "C C G G A A G", "1 1 1 1 1 1 2"),
    L("H I J K L M N O P", "F F E E D D D D C", "1 1 1 1 .5 .5 .5 .5 2"),
    L("Q R S T U V W", "G G F F E E D", "1 1 1 1 1 1 2"),
    L("X Y and Z", "G G F E", "1 1 1 2"),
    L("Now I know my A B Cs", "C C G G A A G", "1 1 1 1 1 1 2"),
    L("Next time won't you sing with me", "F F E E D D C", "1 1 1 1 1 1 2"),
  ] },
  { id: "twinkle", title: "Twinkle, Twinkle, Little Star", emoji: "⭐", color: "#feca57", bpm: 96, lines: [
    L("Twin- kle twin- kle lit- tle star", "C C G G A A G", "1 1 1 1 1 1 2"),
    L("How I won- der what you are", "F F E E D D C", "1 1 1 1 1 1 2"),
    L("Up a- bove the world so high", "G G F F E E D", "1 1 1 1 1 1 2"),
    L("Like a dia- mond in the sky", "G G F F E E D", "1 1 1 1 1 1 2"),
    L("Twin- kle twin- kle lit- tle star", "C C G G A A G", "1 1 1 1 1 1 2"),
    L("How I won- der what you are", "F F E E D D C", "1 1 1 1 1 1 2"),
  ] },
  { id: "row", title: "Row, Row, Row Your Boat", emoji: "🚣", color: "#1dd1a1", bpm: 108, lines: [
    L("Row row row your boat", "C C C D E", "1 1 .75 .25 1.5"),
    L("Gent- ly down the stream", "E D E F G", ".75 .25 .75 .25 2"),
    L("Mer- ri- ly mer- ri- ly mer- ri- ly mer- ri- ly", "C5 C5 C5 G G G E E E C C C",
      ".34 .33 .33 .34 .33 .33 .34 .33 .33 .34 .33 .33"),
    L("Life is but a dream", "G F E D C", ".75 .25 .75 .25 2"),
  ] },
  { id: "macdonald", title: "Old MacDonald Had a Farm", emoji: "🐮", color: "#ff9f43", bpm: 104, lines: [
    L("Old Mac- Don- ald had a farm", "C C C G A A G", "1 1 1 1 1 1 2"),
    L("E- I- E- I- O", "E E D D C", "1 1 1 1 2"),
    { e: "🐮", l: L("And on his farm he had a cow", "G C C C G A A G", ".5 1 1 1 1 1 1 2") },
    L("E- I- E- I- O", "E E D D C", "1 1 1 1 2"),
    { e: "🐷", l: L("And on his farm he had a pig", "G C C C G A A G", ".5 1 1 1 1 1 1 2") },
    L("E- I- E- I- O", "E E D D C", "1 1 1 1 2"),
    { e: "🦆", l: L("And on his farm he had a duck", "G C C C G A A G", ".5 1 1 1 1 1 1 2") },
    L("E- I- E- I- O", "E E D D C", "1 1 1 1 2"),
  ] },
  { id: "baa", title: "Baa, Baa, Black Sheep", emoji: "🐑", color: "#a29bfe", bpm: 100, lines: [
    L("Baa baa black sheep have you a- ny wool", "C C G G A A A A G", "1 1 1 1 1 1 .5 .5 2"),
    L("Yes sir yes sir three bags full", "F F E E D D C", "1 1 1 1 1 1 2"),
  ] },
  { id: "mary", title: "Mary Had a Little Lamb", emoji: "🐑", color: "#ff78c4", bpm: 104, lines: [
    L("Mar- y had a lit- tle lamb", "E D C D E E E", "1 1 1 1 1 1 2"),
    L("lit- tle lamb lit- tle lamb", "D D D E G G", "1 1 2 1 1 2"),
    L("Mar- y had a lit- tle lamb its fleece was white as snow", "E D C D E E E E D D E D C",
      "1 1 1 1 1 1 1 1 1 1 1 1 3"),
  ] },
  { id: "count", title: "Count With Me", emoji: "🔢", color: "#48dbfb", bpm: 96, lines: [
    L("One two three four five", "C D E F G", "1 1 1 1 2"),
    L("six seven eight nine ten", "A B C5 D5 E5", "1 1 1 1 2"),
    L("Ten nine eight seven six", "E5 D5 C5 B A", "1 1 1 1 2"),
    L("five four three two one", "G F E D C", "1 1 1 1 2"),
    L("Hoo- ray we can count", "G E G E C", "1 1 1 1 3"),
  ] },
];
/* a song line is either an array or {e: emoji, l: array}; normalise once */
SONGS.forEach(s => { s.lines = s.lines.map(x => Array.isArray(x) ? { e: null, l: x } : x); });

/* The Fun Show balloon game uses these */
const BALLOON_COLORS = ["#ff6b6b", "#feca57", "#1dd1a1", "#54a0ff", "#a29bfe", "#ff9f43", "#ff78c4"];

if (typeof module !== "undefined") module.exports = { LETTERS, SHAPES, SONGS, numberWord, L };
