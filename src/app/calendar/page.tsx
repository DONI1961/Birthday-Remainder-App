"use client";

import { useState, useEffect, useMemo } from "react";
import { Navigation } from "@/components/navigation";
import { Calendar } from "@/components/ui/calendar";
import { ContactCard } from "@/components/contact-card";
import { MessagePreviewDialog } from "@/components/message-preview-dialog";
import { ImmersiveBackground } from "@/components/immersive-background";
import { Contact } from "@/lib/types";
import { getContacts, updateContact, addMessageLog } from "@/lib/storage";
import { generateWhatsAppUrl } from "@/lib/whatsapp";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CalendarDays, 
  PartyPopper, 
  Cake, 
  Search, 
  Sparkles,
  ChevronRight,
  Gift,
  Bell
} from "lucide-react";
import { toast } from "sonner";
import { format, isSameDay, isSameMonth, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { Input } from "@/components/ui/input";
import { Card3D } from "@/components/card-3d";
import { cn } from "@/lib/utils";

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
  const selectedDateBirthdays = useMemo(() => contacts.filter((contact) => {
    if (!date) return false;
    return (
      contact.birthdayDay === date.getDate() &&
      contact.birthdayMonth === date.getMonth() + 1
    );
  }), [contacts, date]);

  // Get all birthdays for the current month shown in calendar
  const currentMonthBirthdays = useMemo(() => {
    if (!date) return [];
    return contacts.filter(c => c.birthdayMonth === date.getMonth() + 1)
      .sort((a, b) => a.birthdayDay - b.birthdayDay);
  }, [contacts, date]);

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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col md:flex-row bg-background/50">
      <ImmersiveBackground />
      <Navigation />
      
      <main className="flex-1 pb-28 md:pb-12 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 lg:py-12 space-y-10">
          
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 text-xs font-bold tracking-wider uppercase">
                <Sparkles className="h-3 w-3" />
                Celebration Hub
              </div>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                Birthday{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500">
                  Calendar
                </span>
              </h1>
              <p className="text-muted-foreground text-lg max-w-xl">
                Never miss a special moment. Keep track of every smile, every candle, and every wish.
              </p>
            </div>
            
            <div className="flex gap-4">
              <div className="flex flex-col items-center justify-center p-4 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 min-w-[100px]">
                <span className="text-3xl font-bold text-indigo-500">{contacts.length}</span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Contacts</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 min-w-[100px]">
                <span className="text-3xl font-bold text-rose-500">{currentMonthBirthdays.length}</span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">This Month</span>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Calendar & Monthly Summary */}
            <div className="lg:col-span-5 xl:col-span-4 space-y-8">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <Card3D className="p-1 rounded-[32px] overflow-hidden border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl" tiltAmount={3}>
                  <div className="p-6">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      className="w-full flex justify-center"
                      classNames={{
                        months: "w-full",
                        month: "w-full space-y-4",
                        caption: "flex justify-between items-center px-2",
                        caption_label: "text-lg font-serif font-bold",
                        nav: "flex items-center gap-1",
                        table: "w-full border-collapse space-y-1",
                        head_row: "flex w-full mb-2",
                        head_cell: "text-muted-foreground flex-1 font-bold text-[10px] uppercase tracking-widest",
                        row: "flex w-full mt-2",
                        cell: "relative p-0 text-center flex-1 aspect-square",
                        day: cn(
                          "h-full w-full p-0 font-medium transition-all rounded-xl hover:bg-white/10 hover:scale-105 active:scale-95"
                        ),
                        day_selected: "bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/40 hover:from-indigo-500 hover:to-purple-600",
                        day_today: "bg-white/10 text-foreground border border-white/20",
                        day_outside: "text-muted-foreground/30 opacity-50",
                      }}
                      modifiers={{
                        birthday: (date) => contacts.some(c => c.birthdayDay === date.getDate() && c.birthdayMonth === date.getMonth() + 1)
                      }}
                      modifiersClassNames={{
                        birthday: "before:absolute before:bottom-1.5 before:left-1/2 before:-translate-x-1/2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-rose-500 before:animate-pulse"
                      }}
                    />
                  </div>
                </Card3D>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="rounded-[32px] overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 p-6 space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl font-bold flex items-center gap-2">
                    <Gift className="h-5 w-5 text-indigo-500" />
                    Month Summary
                  </h3>
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">
                    {date ? format(date, "MMMM") : ""}
                  </span>
                </div>
                
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {currentMonthBirthdays.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8 italic">No birthdays this month</p>
                  ) : (
                    currentMonthBirthdays.map((c) => (
                      <div 
                        key={c.id} 
                        onClick={() => setDate(new Date(new Date().getFullYear(), c.birthdayMonth - 1, c.birthdayDay))}
                        className={cn(
                          "group flex items-center gap-4 p-3 rounded-2xl transition-all cursor-pointer hover:bg-white/10",
                          date?.getDate() === c.birthdayDay ? "bg-indigo-500/20 ring-1 ring-indigo-500/50" : ""
                        )}
                      >
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-rose-500/20 flex items-center justify-center font-bold text-sm">
                          {c.birthdayDay}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate group-hover:text-indigo-400 transition-colors">{c.name}</p>
                          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">
                            In {getDaysUntil(c)} days
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            </div>

            {/* Right Column: Selected Date Details */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-3xl bg-indigo-500 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                    <Cake className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="font-serif text-3xl font-black">
                      {date ? format(date, "MMMM do") : "Select a day"}
                    </h2>
                    <p className="text-sm text-muted-foreground font-medium">
                      {selectedDateBirthdays.length} Celebration{selectedDateBirthdays.length !== 1 ? 's' : ''} scheduled
                    </p>
                  </div>
                </div>

                <div className="relative group min-w-[240px]">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
                  <Input
                    placeholder="Search by name..."
                    className="pl-11 h-12 rounded-2xl bg-white/5 border-white/10 focus-visible:ring-indigo-500/50 transition-all text-sm font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </motion.div>

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                key={date?.toISOString()}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <AnimatePresence mode="popLayout">
                  {selectedDateBirthdays.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="col-span-full flex flex-col items-center justify-center py-24 text-center rounded-[32px] bg-white/5 border border-dashed border-white/10"
                    >
                      <div className="h-24 w-24 rounded-full bg-white/5 flex items-center justify-center mb-6 relative">
                        <CalendarDays className="h-12 w-12 text-muted-foreground/20" />
                        <div className="absolute inset-0 bg-indigo-500/5 rounded-full animate-ping" />
                      </div>
                      <h3 className="text-xl font-serif font-bold text-muted-foreground">Peaceful day ahead!</h3>
                      <p className="text-sm text-muted-foreground/60 max-w-xs mt-2 font-medium">
                        No birthdays are marked for this date. Check another day or add a new contact to celebrate.
                      </p>
                    </motion.div>
                  ) : (
                    selectedDateBirthdays
                      .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map((contact) => (
                        <motion.div
                          key={contact.id}
                          variants={itemVariants}
                          exit={{ opacity: 0, scale: 0.95 }}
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
              </motion.div>

              {/* Bonus Section: Upcoming Notifications */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="rounded-3xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-rose-500/10 border border-white/10 p-6 flex items-center gap-6"
              >
                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Bell className="h-6 w-6 text-indigo-400" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm uppercase tracking-widest text-indigo-400">Smart Alerts</h4>
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed mt-1">
                    Automatic wishes are sent at 9:00 AM on the birthday if enabled. You can always customize the message before sending manually.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>

      <MessagePreviewDialog
        contact={previewContact}
        open={showPreview}
        onOpenChange={setShowPreview}
        onSend={handleSend}
      />

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.8);
        }
      `}</style>
    </div>
  );
}
