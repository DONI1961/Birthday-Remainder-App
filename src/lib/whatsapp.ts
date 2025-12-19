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

import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

async function shareImage(imageUrl: string, message: string) {
  try {
    // If it's a data URL, we can save it directly
    let path = '';
    if (imageUrl.startsWith('data:')) {
      const fileName = `birthday-${Date.now()}.png`;
      const saved = await Filesystem.writeFile({
        path: fileName,
        data: imageUrl,
        directory: Directory.Cache,
      });
      path = saved.uri;
    } else {
      // It's a remote URL, fetch and convert to base64
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const base64Data = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });

      const fileName = `birthday-${Date.now()}.png`;
      const saved = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache,
      });
      path = saved.uri;
    }

    await Share.share({
      title: 'Happy Birthday!',
      text: message,
      files: [path],
      dialogTitle: 'Share Birthday Wish',
    });

    return true;
  } catch (error) {
    console.error('Error sharing image:', error);
    return false;
  }
}

export async function sendBirthdayMessage(contact: Contact): Promise<MessageLog> {
  const message = generateMessage(contact.name, contact.relationship, contact.messageVibe);

  const log: MessageLog = {
    id: crypto.randomUUID(),
    contactId: contact.id,
    contactName: contact.name,
    sentAt: new Date().toISOString(),
    status: 'pending',
    messagePreview: message,
    imageUsed: contact.photos[0],
  };

  try {
    if (Capacitor.isNativePlatform() && contact.photos && contact.photos.length > 0) {
      const success = await shareImage(contact.photos[0], message);
      if (success) {
        log.status = 'sent';
      }
    } else {
      // Fallback or Web behavior
      const whatsappUrl = generateWhatsAppUrl(contact.whatsappNumber, message);
      window.open(whatsappUrl, '_blank');
      log.status = 'sent';
    }
  } catch (error) {
    console.error("Error sending message:", error);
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
