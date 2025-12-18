export type Relationship = 
  | 'friend' 
  | 'best_friend' 
  | 'sibling' 
  | 'cousin' 
  | 'partner' 
  | 'parent' 
  | 'grandparent' 
  | 'colleague' 
  | 'other';

export type MessageVibe = 
  | 'funny' 
  | 'emotional' 
  | 'simple' 
  | 'formal' 
  | 'romantic';

export interface Contact {
  id: string;
  name: string;
  whatsappNumber: string;
  birthdayDay: number;
  birthdayMonth: number;
  birthdayYear?: number;
  relationship: Relationship;
  messageVibe: MessageVibe;
  photos: string[];
  autoSendEnabled: boolean;
  sendTime: string;
  customMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export type MessageStatus = 'sent' | 'failed' | 'pending';

export interface MessageLog {
  id: string;
  contactId: string;
  contactName: string;
  sentAt: string;
  status: MessageStatus;
  messagePreview: string;
  imageUsed?: string;
  errorMessage?: string;
}

export interface BirthdayCardImage {
  id: string;
  url: string;
  category: 'cake' | 'balloons' | 'floral' | 'confetti' | 'elegant';
  name: string;
}
