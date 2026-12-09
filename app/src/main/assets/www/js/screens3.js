/* Early-years curriculum: age pathways and everyday vocabulary flashcards. */
"use strict";

const WORLD_TOPICS = [
  { id:"colours", title:"Colours", emoji:"🎨", ages:["1–2","3–4","5–6"], items:[
    ["Red","🔴","Red is the colour of a ripe tomato."],["Blue","🔵","The sky can look blue."],["Yellow","🟡","The sun looks yellow."],["Green","🟢","Leaves are often green."],["Orange","🟠","An orange fruit is orange."],["Purple","🟣","Some flowers are purple."],["Pink","🩷","Pink is a pretty colour."],["Brown","🟤","A tree trunk is brown."],["Black","⚫","Night can look black."],["White","⚪","Clouds can look white."]]},
  { id:"animals", title:"Animals", emoji:"🐾", ages:["1–2","3–4","5–6"], items:[
    ["Dog","🐶","A dog says woof."],["Cat","🐱","A cat says meow."],["Cow","🐮","A cow says moo and gives milk."],["Goat","🐐","A goat can climb and eat leaves."],["Sheep","🐑","A sheep has wool."],["Lion","🦁","A lion is a big wild cat."],["Elephant","🐘","An elephant has a long trunk."],["Bird","🐦","A bird has feathers and wings."],["Fish","🐟","A fish swims in water."],["Duck","🦆","A duck can swim and quack."],["Hen","🐔","A hen lays eggs."],["Butterfly","🦋","A butterfly has colourful wings."]]},
  { id:"fruits", title:"Fruits", emoji:"🍎", ages:["1–2","3–4","5–6"], items:[
    ["Apple","🍎","An apple is a fruit."],["Banana","🍌","Peel a banana before eating."],["Orange","🍊","An orange is juicy."],["Mango","🥭","A mango is sweet when ripe."],["Pineapple","🍍","A pineapple has a spiky skin."],["Watermelon","🍉","Watermelon has lots of water."],["Grapes","🍇","Grapes grow in a bunch."],["Pawpaw","🍈","Pawpaw is also called papaya."],["Coconut","🥥","A coconut has hard outer shell."],["Strawberry","🍓","A strawberry has tiny seeds."]]},
  { id:"body", title:"My Body", emoji:"🧒", ages:["1–2","3–4","5–6"], items:[
    ["Eyes","👀","We use our eyes to see."],["Ears","👂","We use our ears to hear."],["Nose","👃","We smell with our nose."],["Mouth","👄","We eat and talk with our mouth."],["Hands","👐","We use our hands to hold things."],["Feet","🦶","We use our feet to walk."],["Head","🙂","Our head is above our neck."],["Teeth","🦷","We brush our teeth every day."],["Hair","💇","Hair grows on our head."],["Knees","🦵","Our knees help our legs bend."]]},
  { id:"family", title:"My Family", emoji:"👨‍👩‍👧", ages:["1–2","3–4","5–6"], items:[
    ["Mother","👩","A mother cares for her child."],["Father","👨","A father can care for his child."],["Baby","👶","A baby is very young."],["Sister","👧","A sister is a girl in your family."],["Brother","👦","A brother is a boy in your family."],["Grandparents","👵","Grandparents are older family members."]] },
  { id:"transport", title:"Transport", emoji:"🚗", ages:["3–4","5–6"], items:[
    ["Car","🚗","A car travels on roads."],["Bus","🚌","A bus carries many people."],["Bicycle","🚲","A bicycle has two wheels."],["Train","🚆","A train travels on tracks."],["Aeroplane","✈️","An aeroplane flies in the sky."],["Boat","⛵","A boat travels on water."],["Motorcycle","🏍️","A motorcycle has two wheels."],["Truck","🚚","A truck can carry heavy things."]] },
  { id:"weather", title:"Weather", emoji:"🌦️", ages:["3–4","5–6"], items:[
    ["Sunny","☀️","The sun shines on a sunny day."],["Rainy","🌧️","Rain falls from clouds."],["Cloudy","☁️","Clouds cover the sky."],["Windy","💨","Wind is moving air."],["Stormy","⛈️","A storm can bring thunder and rain."],["Rainbow","🌈","A rainbow has many colours."]] },
  { id:"helpers", title:"Community Helpers", emoji:"👩‍⚕️", ages:["3–4","5–6"], items:[
    ["Teacher","👩‍🏫","A teacher helps children learn."],["Doctor","🧑‍⚕️","A doctor helps sick people."],["Nurse","👩‍⚕️","A nurse cares for people."],["Farmer","🧑‍🌾","A farmer grows food."],["Police Officer","👮","A police officer helps keep people safe."],["Firefighter","🧑‍🚒","A firefighter helps put out fires."],["Builder","👷","A builder helps make buildings."],["Driver","🧑‍✈️","A driver takes people or things places."]] },
  { id:"opposites", title:"Opposites", emoji:"↔️", ages:["3–4","5–6"], items:[
    ["Big","🐘","Big is the opposite of small."],["Small","🐜","Small is the opposite of big."],["Hot","🔥","Hot is the opposite of cold."],["Cold","🧊","Cold is the opposite of hot."],["Up","⬆️","Up is the opposite of down."],["Down","⬇️","Down is the opposite of up."],["Happy","😃","Happy is the opposite of sad."],["Fast","🏎️","Fast is the opposite of slow."]] },
  { id:"days", title:"Days of the Week", emoji:"📅", ages:["3–4","5–6"], items:[
    ["Monday","1️⃣","Monday is a day of the week."],["Tuesday","2️⃣","Tuesday comes after Monday."],["Wednesday","3️⃣","Wednesday is the middle day of the school week."],["Thursday","4️⃣","Thursday comes after Wednesday."],["Friday","5️⃣","Friday comes before Saturday."],["Saturday","6️⃣","Saturday is often a day off school."],["Sunday","7️⃣","Sunday comes before Monday."]] },
  { id:"months", title:"Months of the Year", emoji:"🗓️", ages:["5–6"], items:[
    ["January","❄️","January is the first month."],["February","💗","February is the second month."],["March","🌱","March is the third month."],["April","🌦️","April is the fourth month."],["May","🌼","May is the fifth month."],["June","☀️","June is the sixth month."],["July","🏖️","July is the seventh month."],["August","🌻","August is the eighth month."],["September","📚","September is the ninth month."],["October","🎃","October is the tenth month."],["November","🍂","November is the eleventh month."],["December","🎄","December is the twelfth month."]] },
  { id:"habits", title:"Healthy Habits", emoji:"🪥", ages:["3–4","5–6"], items:[
    ["Wash hands","🧼","Wash your hands with soap and clean water."],["Brush teeth","🪥","Brush your teeth in the morning and at night."],["Drink water","💧","Drink clean water during the day."],["Eat fruits","🍌","Eat fruits as part of a healthy diet."],["Sleep","🛏️","A good night's sleep helps you grow."],["Exercise","🤸","Move your body and play safely."],["Keep clean","🧹","Put rubbish in a bin and keep your space tidy."]] }
];

Screens.world = (root, ctx) => {
  ctx.title("Explore & Learn");
  const bands = ["1–2","3–4","5–6"];
  let band = store.data.ageBand || "1–2";
  let topic = null, index = 0;
  function home() {
    topic = null; root.innerHTML = "";
    const ageTabs = tabs(["Ages 1–2","Ages 3–4","Ages 5–6"], bands.indexOf(band), i => { band = bands[i]; store.data.ageBand = band; store.save(); home(); });
    const list = WORLD_TOPICS.filter(t => t.ages.includes(band));
    root.appendChild(stage(h("h2", { class:"curriculum-title" }, "What shall we learn today?"), ageTabs,
      h("p", { class:"hint" }, band === "1–2" ? "Look, listen, point and say the words together." : band === "3–4" ? "Learn new words, count, talk and play." : "Build school-readiness with words, time and everyday knowledge."),
      h("div", { class:"topic-grid" }, list.map((t,i) => h("button", { class:"topic-tile", style:{background:col(i+2)}, onclick:()=>openTopic(t) },
        h("span", { class:"topic-emoji" },t.emoji), h("b",{},t.title), h("small",{},t.items.length+" things to learn"))))));
  }
  function openTopic(t) { topic=t; index=0; card(); }
  function card() {
    const item=topic.items[index]; root.innerHTML="";
    const visual=h("button",{class:"learning-picture",onclick:()=>Speech.say(item[0])},h("span",{},item[1]));
    const controls=h("div",{class:"row"},iconBtn("⬅ Back",home,"alt"),iconBtn("🔊 Say it",()=>sayAll([item[0],item[2]]),"go"),iconBtn("➡ Next",()=>{index=(index+1)%topic.items.length;card();}));
    root.appendChild(stage(h("h2",{class:"topic-heading"},topic.emoji+" "+topic.title),
      h("p",{class:"hint"},"Card "+(index+1)+" of "+topic.items.length),visual,
      h("div",{class:"learning-word"},item[0]),h("p",{class:"learning-fact"},item[2]),controls,
      h("div",{class:"row"},iconBtn("⬅ Previous",()=>{index=(index+topic.items.length-1)%topic.items.length;card();},"small alt"),iconBtn("⭐ I learned this!",()=>{App.addStars(1);Speech.say("Well done! You learned "+item[0]);},"small")),
      band!=="1–2"?iconBtn("🎯 Play a quick quiz",quiz,"big"):null));
    ctx.later(()=>sayAll([item[0],item[2]]),250);
  }
  function quiz() {
    const list=topic.items; if(list.length<4){Speech.say("Keep exploring the cards!");return;}
    const body=h("div",{}); root.innerHTML=""; root.appendChild(stage(h("h2",{class:"topic-heading"},topic.title),body));
    runQuiz(ctx,body,{key:"world-"+topic.id+"-"+band,rounds:5,onExit:card,make:()=>{
      const i=rand(list.length),others=shuffle(list.map((_,k)=>k).filter(k=>k!==i)).slice(0,3);
      return {prompt:"Find "+list[i][0]+".",say:["Find "+list[i][0]],visual:h("div",{class:"emoji-big"},list[i][1]),layout:"four",
        options:shuffle([i].concat(others)).map(k=>({label:list[k][0],correct:k===i}))};
    }});
  }
  home();
};
