"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { ContactCard } from "@/components/contact-card";
import { MessagePreviewDialog } from "@/components/message-preview-dialog";
import { AddContactDialog } from "@/components/add-contact-dialog";
import { Contact } from "@/lib/types";
import {
  getContacts,
  getUpcomingBirthdays,
  getTodaysBirthdays,
  updateContact,
  addContact,
} from "@/lib/storage";
import { generateWhatsAppUrl } from "@/lib/whatsapp";
import { addMessageLog } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Cake, Users, CalendarDays, Sparkles, PartyPopper } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [upcomingBirthdays, setUpcomingBirthdays] = useState<Contact[]>([]);
  const [todaysBirthdays, setTodaysBirthdays] = useState<Contact[]>([]);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const loadData = () => {
    setContacts(getContacts());
    setUpcomingBirthdays(getUpcomingBirthdays(30));
    setTodaysBirthdays(getTodaysBirthdays());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePreview = (contact: Contact) => {
    setPreviewContact(contact);
    setShowPreview(true);
  };

  const handleSend = (contact: Contact, message: string) => {
    const url = generateWhatsAppUrl(contact.whatsappNumber, message);
    window.open(url, "_blank");
    
    addMessageLog({
      id: crypto.randomUUID(),
      contactId: contact.id,
      contactName: contact.name,
      sentAt: new Date().toISOString(),
      status: "sent",
      messagePreview: message,
      imageUsed: contact.photos[0],
    });
    
    toast.success(`Opening WhatsApp for ${contact.name}`);
    setShowPreview(false);
  };

  const handleToggleAutoSend = (contact: Contact, enabled: boolean) => {
    const updated = { ...contact, autoSendEnabled: enabled };
    updateContact(updated);
    loadData();
    toast.success(enabled ? "Auto-send enabled" : "Auto-send disabled");
  };

  const handleSaveContact = (contact: Contact) => {
    const existing = contacts.find((c) => c.id === contact.id);
    if (existing) {
      updateContact(contact);
    } else {
      addContact(contact);
    }
    loadData();
    toast.success("Contact saved!");
  };

  const getDaysUntil = (contact: Contact) => {
    const today = new Date();
    const birthday = new Date(
      today.getFullYear(),
      contact.birthdayMonth - 1,
      contact.birthdayDay
    );
    if (birthday < today) {
      birthday.setFullYear(today.getFullYear() + 1);
    }
    const diff = Math.ceil(
      (birthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diff === 365 || diff === 366 ? 0 : diff;
  };

  return (
    <div className="flex min-h-[100dvh] flex-col md:flex-row">
      <Navigation />
      <main className="flex-1 pb-28 md:pb-0 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight">
                Birthday Wishes
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                Never miss a birthday again
              </p>
            </div>
            <Button 
              onClick={() => setShowAddDialog(true)} 
              size="icon"
              className="h-11 w-11 rounded-full shadow-lg shadow-primary/30"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </motion.div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-gradient-to-br from-primary/15 to-primary/5 border-primary/20 active:scale-[0.98] transition-transform">
                <CardContent className="p-3 md:p-4">
                  <div className="flex flex-col gap-1.5 md:gap-2">
                    <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg md:rounded-xl bg-primary/20">
                      <Cake className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider font-medium">Today</p>
                      <p className="text-lg md:text-xl font-bold">
                        {todaysBirthdays.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="active:scale-[0.98] transition-transform">
                <CardContent className="p-3 md:p-4">
                  <div className="flex flex-col gap-1.5 md:gap-2">
                    <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg md:rounded-xl bg-accent">
                      <CalendarDays className="h-4 w-4 md:h-5 md:w-5 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider font-medium">This Month</p>
                      <p className="text-lg md:text-xl font-bold">
                        {upcomingBirthdays.filter(c => getDaysUntil(c) <= 30).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="active:scale-[0.98] transition-transform">
                <CardContent className="p-3 md:p-4">
                  <div className="flex flex-col gap-1.5 md:gap-2">
                    <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg md:rounded-xl bg-secondary">
                      <Users className="h-4 w-4 md:h-5 md:w-5 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider font-medium">Contacts</p>
                      <p className="text-lg md:text-xl font-bold">{contacts.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card className="active:scale-[0.98] transition-transform">
                <CardContent className="p-3 md:p-4">
                  <div className="flex flex-col gap-1.5 md:gap-2">
                    <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg md:rounded-xl bg-muted">
                      <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider font-medium">Auto-Send</p>
                      <p className="text-lg md:text-xl font-bold">
                        {contacts.filter((c) => c.autoSendEnabled).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {todaysBirthdays.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
                  <PartyPopper className="h-4 w-4 text-primary-foreground" />
                </div>
                <h2 className="font-semibold text-base">
                  Today&apos;s Birthdays
                </h2>
              </div>
              <div className="space-y-3">
                {todaysBirthdays.map((contact) => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    daysUntil={0}
                    onPreview={handlePreview}
                    onSend={(c) => handlePreview(c)}
                    onToggleAutoSend={handleToggleAutoSend}
                  />
                ))}
              </div>
            </motion.section>
          )}

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent">
                <CalendarDays className="h-4 w-4 text-accent-foreground" />
              </div>
              <h2 className="font-semibold text-base">
                Upcoming Birthdays
              </h2>
            </div>
            {upcomingBirthdays.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted mb-3">
                    <Users className="h-7 w-7 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold mb-1">No contacts yet</h3>
                  <p className="text-muted-foreground text-sm mb-4 max-w-xs">
                    Add friends and family to never miss their birthdays
                  </p>
                  <Button onClick={() => setShowAddDialog(true)} size="lg" className="gap-2 rounded-full px-6">
                    <Plus className="h-4 w-4" />
                    Add Contact
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {upcomingBirthdays.slice(0, 6).map((contact) => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    daysUntil={getDaysUntil(contact)}
                    onPreview={handlePreview}
                    onSend={(c) => handlePreview(c)}
                    onToggleAutoSend={handleToggleAutoSend}
                  />
                ))}
              </div>
            )}
          </motion.section>
        </div>
      </main>

      <MessagePreviewDialog
        contact={previewContact}
        open={showPreview}
        onOpenChange={setShowPreview}
        onSend={handleSend}
      />

      <AddContactDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onSave={handleSaveContact}
      />
    </div>
  );
}
