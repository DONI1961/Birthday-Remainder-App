import { NextRequest, NextResponse } from "next/server";

const wishTemplates = {
  friend: {
    funny: [
      "Happy Birthday! 🎂 Another year older, but let's be honest, you still act like you're 5. Never change! 😂",
      "Congrats on surviving another year! 🎉 May your birthday be as awesome as you pretend to be on social media!",
      "Happy Birthday to someone who's officially too old to blame their bad decisions on youth! 🎈",
      "Happy Birthday! 🥳 At your age, you should start lying about it. I won't tell!",
    ],
    emotional: [
      "Happy Birthday to someone who makes my life brighter just by being in it. 💖 Thank you for being such an amazing friend.",
      "On your special day, I want you to know how much your friendship means to me. You're one in a million! 🌟",
      "Happy Birthday! 💕 Here's to another year of laughs, memories, and our unbreakable friendship.",
      "Wishing the happiest of birthdays to my dear friend. You deserve all the love and joy today! ✨",
    ],
    simple: [
      "Happy Birthday! 🎂 Wishing you an amazing day filled with joy!",
      "Many happy returns! 🎉 Hope your day is as wonderful as you are.",
      "Happy Birthday! 🎈 May all your wishes come true today.",
      "Wishing you a fantastic birthday! 🎁 Enjoy your special day!",
    ],
    formal: [
      "Wishing you a wonderful birthday filled with happiness and success. May this year bring you great achievements.",
      "Happy Birthday! May this new year of your life be filled with prosperity and good health.",
      "On this special occasion, I extend my warmest birthday wishes to you. Have a memorable celebration.",
    ],
    romantic: [
      "Happy Birthday to my favorite person! 💕 You make every day feel like a celebration.",
      "On your birthday, I just want to say how grateful I am to have you in my life. You're amazing! 💖",
    ],
  },
  best_friend: {
    funny: [
      "Happy Birthday to my partner in crime! 🎂 Ready to make more questionable decisions this year? 😂",
      "To my BFF: You're not old, you're vintage! 🍷 Happy Birthday, you beautiful antique!",
      "Happy Birthday! 🎉 Remember when we thought 30 was old? LOL, we were so young and naive!",
    ],
    emotional: [
      "Happy Birthday to my person! 💖 You've been there through thick and thin, and I'm forever grateful for our friendship.",
      "To my best friend: Thank you for being my rock, my therapist, and my partner in all adventures. Happy Birthday! 🌟",
      "Happy Birthday! 💕 Distance may separate us sometimes, but you're always in my heart. Love you, bestie!",
    ],
    simple: [
      "Happy Birthday, bestie! 🎂 Here's to another year of awesome friendship!",
      "To my best friend - Happy Birthday! 🎈 You're the best!",
    ],
    formal: [
      "Happy Birthday to my dearest friend. Your friendship is a treasure I value deeply.",
    ],
    romantic: [
      "Happy Birthday to my best friend! 💕 Thank you for filling my life with so much love and laughter.",
    ],
  },
  sibling: {
    funny: [
      "Happy Birthday, sibling! 🎂 Mom says you were an accident but a happy one! 😂",
      "To my annoying but lovable sibling - Happy Birthday! 🎉 I guess you're okay... sometimes!",
      "Happy Birthday! 🎈 Remember, I've known you your whole life, so behave or I'll share the embarrassing stories!",
    ],
    emotional: [
      "Happy Birthday to the best sibling ever! 💖 Thank you for always having my back. Love you!",
      "To my brother/sister: Growing up with you was the best gift. Happy Birthday! 🌟",
      "Happy Birthday! 💕 I'm so lucky to have you as my sibling. Here's to many more years together!",
    ],
    simple: [
      "Happy Birthday, bro/sis! 🎂 Have an amazing day!",
      "Wishing my awesome sibling a very happy birthday! 🎉",
    ],
    formal: [
      "Happy Birthday! Wishing you joy, success, and good health in the coming year.",
    ],
    romantic: [
      "Happy Birthday to the sibling who taught me what unconditional love means! 💖",
    ],
  },
  partner: {
    funny: [
      "Happy Birthday to my favorite weirdo! 🎂 Thanks for being as crazy as me! 😂",
      "To my partner: Another year of tolerating me! 🎉 You deserve an award... and cake!",
      "Happy Birthday! 🎈 You're not getting older, you're getting... actually, let's not go there!",
    ],
    emotional: [
      "Happy Birthday, my love! 💖 Every day with you is a gift. Here's to many more years together.",
      "To the love of my life: Thank you for making my world complete. Happy Birthday! 🌟",
      "Happy Birthday! 💕 You are my everything, and I'm so grateful for every moment with you.",
    ],
    simple: [
      "Happy Birthday, love! 🎂 May your day be as special as you are to me.",
      "Wishing my amazing partner the happiest birthday! 🎉 Love you!",
    ],
    formal: [
      "Happy Birthday, dear. May this year bring you all the happiness you deserve.",
    ],
    romantic: [
      "Happy Birthday to the one who holds my heart! 💕 You make every day magical. I love you more than words can say!",
      "To my soulmate: Happy Birthday! 💖 Being with you is the greatest adventure. Here's to forever!",
      "Happy Birthday, my darling! 🌹 You are the best thing that ever happened to me. All my love, always.",
    ],
  },
  parent: {
    funny: [
      "Happy Birthday, Mom/Dad! 🎂 Thanks for not putting me up for adoption! 😂",
      "To my parent: Happy Birthday! 🎉 I turned out great, so you did something right!",
    ],
    emotional: [
      "Happy Birthday to the best parent ever! 💖 Thank you for your endless love and support. I'm so lucky to have you.",
      "To my amazing Mom/Dad: Happy Birthday! 🌟 Your love has shaped who I am. Thank you for everything!",
      "Happy Birthday! 💕 Words can't express how grateful I am to have you as my parent. Love you always!",
    ],
    simple: [
      "Happy Birthday, Mom/Dad! 🎂 Wishing you a wonderful day filled with joy!",
      "To my dear parent - Happy Birthday! 🎈 Have an amazing day!",
    ],
    formal: [
      "Happy Birthday! Wishing you good health, happiness, and continued blessings in the year ahead.",
    ],
    romantic: [
      "Happy Birthday to the parent who taught me what love truly means! 💖",
    ],
  },
  grandparent: {
    funny: [
      "Happy Birthday, Grandma/Grandpa! 🎂 You're not old, you're a classic! 🌟",
      "To my grandparent: Happy Birthday! 🎉 Thanks for always sneaking me extra cookies!",
    ],
    emotional: [
      "Happy Birthday to the wisest and most loving grandparent! 💖 Your presence is a blessing in our lives.",
      "To my dear Grandma/Grandpa: Happy Birthday! 🌟 Thank you for all the love, stories, and precious memories.",
      "Happy Birthday! 💕 You are the heart of our family. Love you more than you know!",
    ],
    simple: [
      "Happy Birthday, Grandma/Grandpa! 🎂 Wishing you a beautiful day!",
      "Many happy returns! 🎈 Love you lots!",
    ],
    formal: [
      "Wishing you a wonderful birthday filled with love and good health. Happy Birthday!",
    ],
    romantic: [
      "Happy Birthday to my beloved grandparent! 💖 Your love is the foundation of our family.",
    ],
  },
  colleague: {
    funny: [
      "Happy Birthday, colleague! 🎂 May your day be as productive as you pretend to be in meetings! 😂",
      "To my work buddy: Happy Birthday! 🎉 Here's to another year of surviving office drama together!",
    ],
    emotional: [
      "Happy Birthday! 💖 Working with you is a pleasure. Thank you for being such a wonderful colleague.",
      "To a fantastic colleague: Happy Birthday! 🌟 Your positive energy makes the workplace better.",
    ],
    simple: [
      "Happy Birthday! 🎂 Wishing you a great day and a successful year ahead!",
      "Many happy returns! 🎈 Have an awesome birthday!",
    ],
    formal: [
      "Wishing you a happy birthday and continued success in your career. May this year bring you great achievements.",
      "Happy Birthday! May this new year bring you professional growth and personal fulfillment.",
    ],
    romantic: [
      "Happy Birthday to a special colleague! 💖 Here's to many more successful collaborations!",
    ],
  },
  cousin: {
    funny: [
      "Happy Birthday, cuz! 🎂 Remember, I know all your childhood secrets! 😂",
      "To my favorite cousin: Happy Birthday! 🎉 We're related, so we're stuck with each other!",
    ],
    emotional: [
      "Happy Birthday to my amazing cousin! 💖 Growing up with you was so much fun. Love you!",
      "To my dear cousin: Happy Birthday! 🌟 Family reunions wouldn't be the same without you.",
    ],
    simple: [
      "Happy Birthday, cousin! 🎂 Have an awesome day!",
      "Wishing my cool cousin a very happy birthday! 🎈",
    ],
    formal: [
      "Happy Birthday! Wishing you a wonderful celebration and a prosperous year ahead.",
    ],
    romantic: [
      "Happy Birthday to my beloved cousin! 💖 Family love is forever!",
    ],
  },
  other: {
    funny: [
      "Happy Birthday! 🎂 May your day be filled with cake and zero responsibilities! 😂",
      "Happy Birthday! 🎉 You don't look a day over fabulous!",
    ],
    emotional: [
      "Happy Birthday! 💖 Wishing you a day filled with love and all your favorite things.",
      "On your special day, I hope you feel celebrated and loved! Happy Birthday! 🌟",
    ],
    simple: [
      "Happy Birthday! 🎂 Wishing you all the best!",
      "Many happy returns! 🎈 Have a wonderful day!",
    ],
    formal: [
      "Wishing you a very happy birthday and a year filled with success and happiness.",
    ],
    romantic: [
      "Happy Birthday! 💕 May this day bring you as much joy as you bring to others.",
    ],
  },
};

function generateAIWish(
  name: string,
  relationship: string,
  vibe: string,
  age?: number
): string {
  const relationshipKey = relationship as keyof typeof wishTemplates;
  const vibeKey = vibe as keyof typeof wishTemplates.friend;
  
  const templates = wishTemplates[relationshipKey]?.[vibeKey] || wishTemplates.other.simple;
  const template = templates[Math.floor(Math.random() * templates.length)];
  
  let personalizedWish = template;
  
  if (name) {
    const nameVariations = [
      `Dear ${name},\n\n${template}`,
      `Hey ${name}! 👋\n\n${template}`,
      `${name}! 🎊\n\n${template}`,
      template.includes("!") ? template.replace("!", `, ${name}!`) : `${template}\n\n${name}, you're amazing!`,
    ];
    personalizedWish = nameVariations[Math.floor(Math.random() * nameVariations.length)];
  }
  
  if (age) {
    const ageMessages = [
      `\n\nWelcome to ${age}! 🎂`,
      `\n\n${age} looks great on you! ✨`,
      `\n\nCheers to ${age} amazing years! 🥳`,
    ];
    personalizedWish += ageMessages[Math.floor(Math.random() * ageMessages.length)];
  }
  
  const signatures = [
    "\n\nWith love 💖",
    "\n\nXOXO 💕",
    "\n\nWarmest wishes 🌟",
    "\n\nCheers! 🎉",
    "\n\nBig hugs 🤗",
  ];
  
  personalizedWish += signatures[Math.floor(Math.random() * signatures.length)];
  
  return personalizedWish;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, relationship, vibe, age } = body;

    if (!name || !relationship || !vibe) {
      return NextResponse.json(
        { error: "Missing required fields: name, relationship, vibe" },
        { status: 400 }
      );
    }

    const wish = generateAIWish(name, relationship, vibe, age);

    return NextResponse.json({ wish });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate wish" },
      { status: 500 }
    );
  }
}
