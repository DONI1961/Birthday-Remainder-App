import { BirthdayCardImage } from './types';

export const birthdayCards: BirthdayCardImage[] = [
  {
    id: 'cake-1',
    url: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=800&q=80',
    category: 'cake',
    name: 'Elegant Birthday Cake',
  },
  {
    id: 'cake-2',
    url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80',
    category: 'cake',
    name: 'Chocolate Celebration',
  },
  {
    id: 'cake-3',
    url: 'https://images.unsplash.com/photo-1535141192574-5d4897c12f4c?w=800&q=80',
    category: 'cake',
    name: 'Colorful Layer Cake',
  },
  {
    id: 'balloons-1',
    url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80',
    category: 'balloons',
    name: 'Party Balloons',
  },
  {
    id: 'balloons-2',
    url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800&q=80',
    category: 'balloons',
    name: 'Colorful Celebration',
  },
  {
    id: 'balloons-3',
    url: 'https://images.unsplash.com/photo-1464347744102-11db6282f854?w=800&q=80',
    category: 'balloons',
    name: 'Golden Balloons',
  },
  {
    id: 'floral-1',
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=800&q=80',
    category: 'floral',
    name: 'Spring Flowers',
  },
  {
    id: 'floral-2',
    url: 'https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=800&q=80',
    category: 'floral',
    name: 'Rose Bouquet',
  },
  {
    id: 'floral-3',
    url: 'https://images.unsplash.com/photo-1518882605630-8996a190c519?w=800&q=80',
    category: 'floral',
    name: 'Elegant Orchids',
  },
  {
    id: 'confetti-1',
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80',
    category: 'confetti',
    name: 'Party Confetti',
  },
  {
    id: 'confetti-2',
    url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
    category: 'confetti',
    name: 'Celebration Lights',
  },
  {
    id: 'elegant-1',
    url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800&q=80',
    category: 'elegant',
    name: 'Abstract Gradient',
  },
  {
    id: 'elegant-2',
    url: 'https://images.unsplash.com/photo-1519638399535-1b036603ac77?w=800&q=80',
    category: 'elegant',
    name: 'Minimalist Design',
  },
];

export function getCardsByCategory(category: BirthdayCardImage['category']): BirthdayCardImage[] {
  return birthdayCards.filter(card => card.category === category);
}

export function getCardById(id: string): BirthdayCardImage | undefined {
  return birthdayCards.find(card => card.id === id);
}
