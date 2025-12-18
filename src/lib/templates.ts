import { Relationship, MessageVibe } from './types';

interface TemplateConfig {
  relationship: Relationship;
  vibe: MessageVibe;
  templates: string[];
}

const templates: TemplateConfig[] = [
  { relationship: 'friend', vibe: 'funny', templates: [
    "Happy Birthday {name}! Another year older, but let's face it - you weren't using that brain cell anyway! Have an amazing day! 🎂🎉",
    "It's your birthday {name}! Time to eat cake like nobody's watching and dance like everybody is! 🎈",
    "Happy Birthday {name}! They say with age comes wisdom... so why are you still like this? 😂 Love you!",
  ]},
  { relationship: 'friend', vibe: 'emotional', templates: [
    "Happy Birthday {name}! Thank you for being such an incredible friend. You make every moment brighter. Wishing you all the happiness you deserve! 💖",
    "To my dear friend {name}, happy birthday! Your friendship means the world to me. Here's to another year of amazing memories together! 🌟",
    "Happy Birthday {name}! You're not just a friend, you're family. I'm so grateful to have you in my life. Have a beautiful day! 💕",
  ]},
  { relationship: 'friend', vibe: 'simple', templates: [
    "Happy Birthday {name}! Wishing you a wonderful day filled with joy and happiness! 🎂",
    "Happiest birthday {name}! Hope your day is as awesome as you are! 🎉",
    "Happy Birthday {name}! May this year bring you endless happiness! 🎈",
  ]},
  { relationship: 'best_friend', vibe: 'funny', templates: [
    "Happy Birthday bestie {name}! You're not getting older, you're just becoming a classic! Like cheese... or wine... or mold? 😂🎂",
    "It's my best friend's birthday! {name}, you're officially old enough to know better but still young enough to do it anyway! 🎉",
    "Happy Birthday {name}! As your best friend, I'm legally required to remind you that you're ancient now. Love you though! 👵❤️",
  ]},
  { relationship: 'best_friend', vibe: 'emotional', templates: [
    "Happy Birthday to my best friend {name}! You're not just my friend, you're my chosen family. Thank you for always being there. I love you! 💗",
    "To {name}, my partner in crime, my shoulder to cry on, my best friend - happy birthday! You deserve all the happiness in the world! 🌈",
    "Happy Birthday {name}! Years may pass, but our friendship only grows stronger. You're irreplaceable. Here's to us! 💖✨",
  ]},
  { relationship: 'sibling', vibe: 'funny', templates: [
    "Happy Birthday {name}! Remember, I'm still the favorite child. But you're a close second! 😜🎂",
    "To my sibling {name}, happy birthday! Thanks for making me look good by comparison all these years! 😂",
    "Happy Birthday {name}! Growing up with you was... interesting. Wouldn't trade you for anything though! (Maybe for pizza, but that's it) 🍕🎉",
  ]},
  { relationship: 'sibling', vibe: 'emotional', templates: [
    "Happy Birthday {name}! Having you as my sibling is the greatest gift. Thank you for all the memories and unconditional love. Here's to many more years! 💝",
    "To my dear sibling {name}, happy birthday! Through thick and thin, you've always been there. I'm so blessed to have you! 🌟",
    "Happy Birthday {name}! From childhood adventures to adult life, you've been my constant. Love you more than words can say! 💕",
  ]},
  { relationship: 'partner', vibe: 'romantic', templates: [
    "Happy Birthday my love {name}! Every day with you feels like a celebration. You're my everything. I love you endlessly! 💑💖",
    "To my soulmate {name}, happy birthday! Thank you for making my life a beautiful journey. Here's to forever with you! 💝",
    "Happy Birthday {name}! You're my best friend, my love, my home. Wishing you all the happiness your heart can hold! 💕✨",
  ]},
  { relationship: 'partner', vibe: 'funny', templates: [
    "Happy Birthday {name}! Another year of tolerating me... I'd say you deserve a medal, but cake is better! 🎂😘",
    "To {name}, my favorite weirdo, happy birthday! Thanks for being strange with me! Love you! 😜❤️",
    "Happy Birthday love! {name}, you're like a fine wine - you get better with age and I want more of you! 🍷💕",
  ]},
  { relationship: 'parent', vibe: 'emotional', templates: [
    "Happy Birthday {name}! Thank you for all the love, sacrifices, and endless support. You're my hero. I love you so much! 💝",
    "To the best parent ever, happy birthday {name}! Everything I am is because of you. Wishing you a day as wonderful as you! 🌟",
    "Happy Birthday {name}! Your love has shaped my life in the most beautiful ways. I'm forever grateful for you! 💕",
  ]},
  { relationship: 'parent', vibe: 'simple', templates: [
    "Happy Birthday {name}! Wishing you good health, happiness, and all the love in the world! 🎂💖",
    "Happiest birthday {name}! May your day be filled with joy and surrounded by people who love you! 🎉",
    "Happy Birthday {name}! Thank you for everything. Have a wonderful day! 💝",
  ]},
  { relationship: 'cousin', vibe: 'funny', templates: [
    "Happy Birthday {name}! Remember when we used to be the crazy ones at family gatherings? Nothing's changed! 😂🎉",
    "To my cousin {name}, happy birthday! Thanks for making family reunions actually fun! 🎈",
    "Happy Birthday cuz! {name}, we share genes and bad decisions. Love you! 😜🎂",
  ]},
  { relationship: 'cousin', vibe: 'simple', templates: [
    "Happy Birthday {name}! Wishing you a fantastic day filled with love and laughter! 🎂",
    "Happiest birthday cousin {name}! Hope your day is amazing! 🎉",
    "Happy Birthday {name}! Sending you lots of love on your special day! 💕",
  ]},
  { relationship: 'colleague', vibe: 'formal', templates: [
    "Happy Birthday {name}! Wishing you a wonderful day and a successful year ahead! Best wishes! 🎂",
    "Happy Birthday {name}! May this new year bring you success and fulfillment in all your endeavors! 🎉",
    "Warmest birthday wishes {name}! Hope your special day is as great as you are! 🌟",
  ]},
  { relationship: 'colleague', vibe: 'simple', templates: [
    "Happy Birthday {name}! Have a great day! 🎂",
    "Wishing you a happy birthday {name}! Enjoy your day! 🎉",
    "Happy Birthday {name}! Best wishes! 🎈",
  ]},
  { relationship: 'grandparent', vibe: 'emotional', templates: [
    "Happy Birthday {name}! Your wisdom and love have shaped our family in the most beautiful ways. We love you so much! 💝",
    "To the most wonderful grandparent, happy birthday {name}! Thank you for all the love and stories. You're a treasure! 🌟",
    "Happy Birthday {name}! Your love knows no bounds and your presence is a blessing. Wishing you all the happiness! 💕",
  ]},
  { relationship: 'other', vibe: 'simple', templates: [
    "Happy Birthday {name}! Wishing you a wonderful day! 🎂",
    "Happiest birthday {name}! Hope your day is filled with joy! 🎉",
    "Happy Birthday {name}! Best wishes on your special day! 🎈",
  ]},
];

const fallbackTemplates: Record<MessageVibe, string[]> = {
  funny: [
    "Happy Birthday {name}! You're not old, you're just vintage! 🎂😄",
    "Happy Birthday {name}! Age is just a number... a really big one in your case! 😂🎉",
  ],
  emotional: [
    "Happy Birthday {name}! Wishing you a day filled with love and beautiful moments! 💖",
    "Happy Birthday {name}! May this year bring you everything your heart desires! 🌟",
  ],
  simple: [
    "Happy Birthday {name}! Have a wonderful day! 🎂",
    "Happiest birthday {name}! 🎉",
  ],
  formal: [
    "Happy Birthday {name}! Wishing you a pleasant day and a successful year ahead! 🎂",
    "Best wishes on your birthday {name}! May it be memorable! 🎉",
  ],
  romantic: [
    "Happy Birthday {name}! You make every day special. I love you! 💕",
    "To my love {name}, happy birthday! You're my everything! 💖",
  ],
};

export function generateMessage(name: string, relationship: Relationship, vibe: MessageVibe): string {
  const matchingTemplates = templates.find(
    t => t.relationship === relationship && t.vibe === vibe
  );
  
  const selectedTemplates = matchingTemplates?.templates || fallbackTemplates[vibe];
  const randomIndex = Math.floor(Math.random() * selectedTemplates.length);
  return selectedTemplates[randomIndex].replace(/{name}/g, name);
}

export function getAllTemplatesForConfig(relationship: Relationship, vibe: MessageVibe): string[] {
  const matchingTemplates = templates.find(
    t => t.relationship === relationship && t.vibe === vibe
  );
  return matchingTemplates?.templates || fallbackTemplates[vibe];
}
