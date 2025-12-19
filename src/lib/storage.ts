import { supabase } from './supabase';
import { Contact, MessageLog } from './types';

function toSnakeCase(contact: Contact) {
  return {
    id: contact.id,
    name: contact.name,
    whatsapp_number: contact.whatsappNumber,
    birthday_day: contact.birthdayDay,
    birthday_month: contact.birthdayMonth,
    birthday_year: contact.birthdayYear,
    relationship: contact.relationship,
    message_vibe: contact.messageVibe,
    photos: contact.photos,
    auto_send_enabled: contact.autoSendEnabled,
    send_time: contact.sendTime,
    custom_message: contact.customMessage,
    created_at: contact.createdAt,
    updated_at: contact.updatedAt,
  };
}

function toCamelCase(row: Record<string, unknown>): Contact {
  return {
    id: row.id as string,
    name: row.name as string,
    whatsappNumber: row.whatsapp_number as string,
    birthdayDay: row.birthday_day as number,
    birthdayMonth: row.birthday_month as number,
    birthdayYear: row.birthday_year as number | undefined,
    relationship: row.relationship as Contact['relationship'],
    messageVibe: row.message_vibe as Contact['messageVibe'],
    photos: (row.photos as string[]) || [],
    autoSendEnabled: row.auto_send_enabled as boolean,
    sendTime: row.send_time as string,
    customMessage: row.custom_message as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function logToCamelCase(row: Record<string, unknown>): MessageLog {
  return {
    id: row.id as string,
    contactId: row.contact_id as string,
    contactName: row.contact_name as string,
    sentAt: row.sent_at as string,
    status: row.status as MessageLog['status'],
    messagePreview: row.message_preview as string,
    imageUsed: row.image_used as string | undefined,
    errorMessage: row.error_message as string | undefined,
  };
}

export async function getContacts(): Promise<Contact[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .eq('user_id', user.id)
    .order('name');
  
  if (error) {
    console.error('Error fetching contacts:', error);
    return [];
  }
  
  return (data || []).map(toCamelCase);
}

export async function addContact(contact: Contact): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('contacts')
    .insert({ ...toSnakeCase(contact), user_id: user.id });
  
  if (error) {
    console.error('Error adding contact:', error);
    throw error;
  }
}

export async function updateContact(contact: Contact): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('contacts')
    .update({
      ...toSnakeCase(contact),
      updated_at: new Date().toISOString(),
    })
    .eq('id', contact.id)
    .eq('user_id', user.id);
  
  if (error) {
    console.error('Error updating contact:', error);
    throw error;
  }
}

export async function deleteContact(id: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('contacts')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);
  
  if (error) {
    console.error('Error deleting contact:', error);
    throw error;
  }
}

export async function getContactById(id: string): Promise<Contact | undefined> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return undefined;

  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();
  
  if (error || !data) return undefined;
  return toCamelCase(data);
}

export async function getMessageLogs(): Promise<MessageLog[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('message_logs')
    .select('*')
    .eq('user_id', user.id)
    .order('sent_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching message logs:', error);
    return [];
  }
  
  return (data || []).map(logToCamelCase);
}

export async function addMessageLog(log: MessageLog): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('message_logs')
    .insert({
      id: log.id,
      contact_id: log.contactId,
      contact_name: log.contactName,
      sent_at: log.sentAt,
      status: log.status,
      message_preview: log.messagePreview,
      image_used: log.imageUsed,
      error_message: log.errorMessage,
      user_id: user.id,
    });
  
  if (error) {
    console.error('Error adding message log:', error);
    throw error;
  }
}

export async function getTodaysBirthdays(): Promise<Contact[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth() + 1;
  
  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .eq('user_id', user.id)
    .eq('birthday_day', currentDay)
    .eq('birthday_month', currentMonth);
  
  if (error) {
    console.error('Error fetching todays birthdays:', error);
    return [];
  }
  
  return (data || []).map(toCamelCase);
}

export async function getUpcomingBirthdays(days: number = 30): Promise<Contact[]> {
  const contacts = await getContacts();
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

export async function uploadPhoto(file: File): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('contact-photos')
    .upload(filePath, file);

  if (uploadError) {
    console.error('Error uploading photo:', uploadError);
    throw uploadError;
  }

  const { data } = supabase.storage
    .from('contact-photos')
    .getPublicUrl(filePath);

  return data.publicUrl;
}
