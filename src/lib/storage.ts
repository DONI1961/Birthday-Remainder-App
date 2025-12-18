import { Contact, MessageLog } from './types';

const CONTACTS_KEY = 'birthday_contacts';
const LOGS_KEY = 'message_logs';

export function getContacts(): Contact[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(CONTACTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveContacts(contacts: Contact[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
}

export function addContact(contact: Contact): void {
  const contacts = getContacts();
  contacts.push(contact);
  saveContacts(contacts);
}

export function updateContact(contact: Contact): void {
  const contacts = getContacts();
  const index = contacts.findIndex(c => c.id === contact.id);
  if (index !== -1) {
    contacts[index] = { ...contact, updatedAt: new Date().toISOString() };
    saveContacts(contacts);
  }
}

export function deleteContact(id: string): void {
  const contacts = getContacts().filter(c => c.id !== id);
  saveContacts(contacts);
}

export function getContactById(id: string): Contact | undefined {
  return getContacts().find(c => c.id === id);
}

export function getMessageLogs(): MessageLog[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(LOGS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveMessageLogs(logs: MessageLog[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function addMessageLog(log: MessageLog): void {
  const logs = getMessageLogs();
  logs.unshift(log);
  saveMessageLogs(logs);
}

export function getTodaysBirthdays(): Contact[] {
  const contacts = getContacts();
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth() + 1;
  
  return contacts.filter(
    contact => contact.birthdayDay === currentDay && contact.birthdayMonth === currentMonth
  );
}

export function getUpcomingBirthdays(days: number = 30): Contact[] {
  const contacts = getContacts();
  const today = new Date();
  
  return contacts
    .map(contact => {
      const birthdayThisYear = new Date(
        today.getFullYear(),
        contact.birthdayMonth - 1,
        contact.birthdayDay
      );
      
      if (birthdayThisYear < today) {
        birthdayThisYear.setFullYear(today.getFullYear() + 1);
      }
      
      const diffTime = birthdayThisYear.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return { contact, daysUntil: diffDays };
    })
    .filter(item => item.daysUntil <= days && item.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .map(item => item.contact);
}
