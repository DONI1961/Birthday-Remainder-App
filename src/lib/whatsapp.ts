import { Contact, MessageLog } from './types';
import { generateMessage } from './templates';
import { addMessageLog } from './storage';

export function formatPhoneNumber(number: string): string {
  return number.replace(/\D/g, '');
}

export function generateWhatsAppUrl(phoneNumber: string, message: string): string {
  const formattedNumber = formatPhoneNumber(phoneNumber);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
}

export function sendBirthdayMessage(contact: Contact): MessageLog {
  const message = generateMessage(contact.name, contact.relationship, contact.messageVibe);
  const whatsappUrl = generateWhatsAppUrl(contact.whatsappNumber, message);
  
  const log: MessageLog = {
    id: crypto.randomUUID(),
    contactId: contact.id,
    contactName: contact.name,
    sentAt: new Date().toISOString(),
    status: 'pending',
    messagePreview: message,
    imageUsed: contact.photos[0],
  };
  
  if (typeof window !== 'undefined') {
    window.open(whatsappUrl, '_blank');
    log.status = 'sent';
  }
  
  addMessageLog(log);
  return log;
}

export function getMessagePreview(contact: Contact): string {
  if (contact.customMessage && contact.customMessage.trim().length > 0) {
    return contact.customMessage;
  }
  return generateMessage(contact.name, contact.relationship, contact.messageVibe);
}
