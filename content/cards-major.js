/* ============================================================
   MAJOR ARCANA
   Each { ... } is one card. Edit it, save, refresh the page.

   reveal   "2027-01-01"          turns over at midnight that day
            "2027-01-01 18:00"    turns over at 18:00
            ""                    stays face down, no date yet
            A past date turns the card over straight away.
   image    leave "" and the site looks for images/<id>.jpg
            (or .png, .webp). Or name a file: "my-fool.jpg"
   theme    "" or a theme id such as "christmas"
   secret   add  secret: true  to leave the card off the mountain
            completely until its date
   body     the blocks inside the overlay, in any order:
              { text: `...` }
              { quote: "...", by: "..." }
              { heading: "..." }
              { image: "file.jpg", caption: "..." }
              { link: "https://...", label: "..." }

   Every line inside a card ends with a comma.
   ============================================================ */

addCards([

  {
    id: "the-fool",
    name: "The Fool",
    numeral: "0",
    stage: "valley",
    reveal: "2026-12-24",
    theme: "",
    image: "",
    subtitle: "The humble beginning",
    body: [
      { text: `

I remember when all there was to life was finding another campfire to rest by or another lantern to shine in between the pine trees. Some were lonely, some had visitors, and I always took both for granted. I tried not to. I did my best to appreciate every second, especially of the moments I knew would lose something soon enough. But the future arrived all the same, and I couldn't comprehend the things I didn't even manage to say goodbye to. Yet there was a goal, always, a reason to go on. I remember chasing after a star I wasn't sure was real, I remember trying to build and climb a mountain high enough to reach it.

Then, the shooting star came. I no longer needed to climb up the ice-covered slopes. I no longer needed to look for the light to stave away the shadows. I no longer needed to set myself afire or grow wings just to get that little bit higher. The only light I've ever needed could fit in the palm of my hand.

 The towers, the lampposts, the entire mountain had crumbled and it didn't need to be rebuilt. The little light was all I needed and all I would ever need, so I finally dared to touch the ground, the real one. I still fell, and tired, and lost sight of who I am or where I'm going, but the star was always there to lead me. Even when I found it hard to accept, even when every part of my body didn't want to trust it, I did. 

Now after we've already been walking for what feels like eternity and a single blink at the same time, I realized the darkness that surrounded us was no longer dark. I could see the campfires with familiar faces, just different this time. Changed. I could see  the pine tree forest with gentle songs sung by the trees. I could see the mist-covered plains leaving small droplets on my hair. I could see the path itself, except it needed to be built. Forward this time. Not up some imaginary mountain, not shooting towards the sky that can't be reached and doesn't offer anything I wasn't already given. Just… forward. Through twisted roads, by somber lakes and over forgotten ruins. Mourning things and people we left behind, and perhaps even more so those who changed. However, maybe that doesn't mean they're different people after all. It also doesn't mean that we stopped being who we were, did we? Maybe things weren't really left behind. Maybe they're everywhere, all at once. Maybe the fact that we're missing them on its own means we're still carrying it. And maybe we should. And maybe that's fine. Maybe that's exactly what we need to continue on this road. Maybe that's what the road is built out of anyway.

 I'm not entirely sure where it will lead, or what it would be for, but I want to walk that path with you. I want us to end up everywhere just the same. Maybe with someone of our own that will carry us in our stead. Maybe they will build, climb and break down their own mountains as well, searching for their own tiny lights. 

Whatever it is, I want it to be with you, the one who lit my world up more than any torch, campfire or even the entire night sky. My one, beautiful, shooting star.
` },
      { quote: "It's December, and you're not 17 anymore.", by: "Margax Paul" },
      
    ],
  },

  {
    id: "the-magician",
    name: "The Magician",
    numeral: "I",
    stage: "valley",
    reveal: "2026-12-30",
    theme: "cyberpunk",
    image: "",
    subtitle: "",
    body: [
      { text: `This card has theme: "cyberpunk", so opening it changes the whole mountain while the theme menu is set to "Follow the cards".` },
      { heading: "A small heading" },
      { text: `Headings split up longer cards.` },
    ],
  },

  {
    id: "the-high-priestess",
    name: "The High Priestess",
    numeral: "II",
    stage: "valley",
    reveal: "2027-01-01",
    theme: "christmas",
    image: "",
    subtitle: "",
    body: [
      { text: `This card has theme: "christmas".` },
      { quote: "Replace this with your own words." },
    ],
  },

  {
    id: "the-empress",
    name: "The Empress",
    numeral: "III",
    stage: "valley",
    reveal: "2027-01-02",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-emperor",
    name: "The Emperor",
    numeral: "IV",
    stage: "valley",
    reveal: "2027-01-08 18:00",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-hierophant",
    name: "The Hierophant",
    numeral: "V",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-lovers",
    name: "The Lovers",
    numeral: "VI",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-chariot",
    name: "The Chariot",
    numeral: "VII",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "strength",
    name: "Strength",
    numeral: "VIII",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-hermit",
    name: "The Hermit",
    numeral: "IX",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "wheel-of-fortune",
    name: "Wheel of Fortune",
    numeral: "X",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "justice",
    name: "Justice",
    numeral: "XI",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-hanged-man",
    name: "The Hanged Man",
    numeral: "XII",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "death",
    name: "Death",
    numeral: "XIII",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "temperance",
    name: "Temperance",
    numeral: "XIV",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-devil",
    name: "The Devil",
    numeral: "XV",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-tower",
    name: "The Tower",
    numeral: "XVI",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-star",
    name: "The Star",
    numeral: "XVII",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-moon",
    name: "The Moon",
    numeral: "XVIII",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-sun",
    name: "The Sun",
    numeral: "XIX",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "judgement",
    name: "Judgement",
    numeral: "XX",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

  {
    id: "the-world",
    name: "The World",
    numeral: "XXI",
    stage: "valley",
    reveal: "",
    theme: "",
    image: "",
    subtitle: "",
    body: [],
  },

]);
