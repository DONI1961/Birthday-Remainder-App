"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { Calendar } from "@/components/ui/calendar";
import { ContactCard } from "@/components/contact-card";
import { MessagePreviewDialog } from "@/components/message-preview-dialog";
import { ImmersiveBackground } from "@/components/immersive-background";
import { Contact } from "@/lib/types";
import { getContacts, updateContact, addMessageLog } from "@/lib/storage";
import { generateWhatsAppUrl } from "@/lib/whatsapp";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, PartyPopper, Cake, Search, Filter } from "lucide-react";
import { toast } from "sonner";
import { format, isSameDay, isSameMonth } from "date-fns";
import { Input } from "@/components/ui/input";
import { Card3D } from "@/components/card-3d";

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setContacts(getContacts());
  }, []);

  const loadData = () => {
    setContacts(getContacts());
  };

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

  // Get contacts for the selected date
  const selectedDateBirthdays = contacts.filter((contact) => {
    if (!date) return false;
    return (
      contact.birthdayDay === date.getDate() &&
      contact.birthdayMonth === date.getMonth() + 1
    );
  });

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
      <ImmersiveBackground />
      <Navigation />
      <main className="flex-1 pb-28 md:pb-0 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-cyan-600 via-indigo-600 to-emerald-600 bg-clip-text text-transparent">
                  Birthday Calendar
                </span>
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                Visualize all upcoming celebrations
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 border border-indigo-500/20">
              <CalendarDays className="h-6 w-6 text-indigo-500" />
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-5 xl:col-span-4"
            >
              <Card3D className="p-0 overflow-hidden border-none shadow-2xl shadow-indigo-500/10" tiltAmount={5}>
                <div className="bg-gradient-to-br from-indigo-500/5 via-transparent to-cyan-500/5 p-4">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-2xl border-none p-0 w-full flex justify-center scale-105 md:scale-100"
                    modifiers={{
                      birthday: (date) => contacts.some(c => c.birthdayDay === date.getDate() && c.birthdayMonth === date.getMonth() + 1)
                    }}
                    modifiersClassNames={{
                      birthday: "before:absolute before:bottom-1 before:left-1/2 before:-translate-x-1/2 before:w-1 before:h-1 before:rounded-full before:bg-indigo-500 after:absolute after:inset-0 after:rounded-lg after:bg-indigo-500/10"
                    }}
                  />
                </div>
              </Card3D>
              
              <div className="mt-6 space-y-4 hidden lg:block">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 border border-indigo-500/10">
                  <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <PartyPopper className="h-4 w-4 text-indigo-500" />
                    Quick Tip
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Click on a date with a blue dot to see whose birthday it is. You can send wishes directly from the list!
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-7 xl:col-span-8 space-y-4"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-lg flex items-center gap-2">
                  <Cake className="h-5 w-5 text-cyan-500" />
                  {date ? format(date, "MMMM d") : "Select a date"}
                </h2>
                <Badge variant="outline" className="rounded-full bg-indigo-500/5 border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                  {selectedDateBirthdays.length} Celebration{selectedDateBirthdays.length !== 1 ? 's' : ''}
                </Badge>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Filter by name..."
                  className="pl-10 h-11 rounded-xl bg-muted/30 border-none focus-visible:ring-indigo-500/50 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="space-y-3 min-h-[400px]">
                <AnimatePresence mode="popLayout">
                  {selectedDateBirthdays.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center justify-center py-20 text-center"
                    >
                      <div className="h-20 w-20 rounded-full bg-muted/30 flex items-center justify-center mb-4">
                        <CalendarDays className="h-10 w-10 text-muted-foreground/30" />
                      </div>
                      <h3 className="font-medium text-muted-foreground">No birthdays on this day</h3>
                      <p className="text-xs text-muted-foreground/60 max-w-[200px] mt-1">
                        Select another date or add more contacts
                      </p>
                    </motion.div>
                  ) : (
                    selectedDateBirthdays
                      .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map((contact, index) => (
                        <motion.div
                          key={contact.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <ContactCard
                            contact={contact}
                            daysUntil={getDaysUntil(contact)}
                            onPreview={handlePreview}
                            onSend={(c) => handlePreview(c)}
                            onToggleAutoSend={handleToggleAutoSend}
                          />
                        </motion.div>
                      ))
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <MessagePreviewDialog
        contact={previewContact}
        open={showPreview}
        onOpenChange={setShowPreview}
        onSend={handleSend}
      />
    </div>
  );
}

function Badge({ children, variant = "default", className }: { children: React.ReactNode, variant?: "default" | "outline", className?: string }) {
  const variants = {
    default: "bg-indigo-600 text-white",
    outline: "border border-indigo-200 text-indigo-600"
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
