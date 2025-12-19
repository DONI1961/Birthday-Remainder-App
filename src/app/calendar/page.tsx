"use client";

import Link from "next/link";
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
  Cake, 
  Search, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Calendar as CalendarIcon,
  Star
} from "lucide-react";
import { toast } from "sonner";
import { format, addMonths, subMonths } from "date-fns";
import { Input } from "@/components/ui/input";
import { Card3D } from "@/components/card-3d";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    const data = await getContacts();
    setContacts(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePreview = (contact: Contact) => {
    setPreviewContact(contact);
    setShowPreview(true);
  };

  const handleSend = async (contact: Contact, message: string) => {
    const url = generateWhatsAppUrl(contact.whatsappNumber, message);
    window.open(url, "_blank");
    
    await addMessageLog({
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

  const handleToggleAutoSend = async (contact: Contact, enabled: boolean) => {
    const updated = { ...contact, autoSendEnabled: enabled };
    await updateContact(updated);
    await loadData();
    toast.success(enabled ? "Auto-send enabled" : "Auto-send disabled");
  };

  const selectedDateBirthdays = useMemo(() => contacts.filter((contact) => {
    if (!date) return false;
    return (
      contact.birthdayDay === date.getDate() &&
      contact.birthdayMonth === date.getMonth() + 1
    );
  }), [contacts, date]);

  const currentMonthBirthdays = useMemo(() => {
    return contacts.filter(c => c.birthdayMonth === currentMonth.getMonth() + 1)
      .sort((a, b) => a.birthdayDay - b.birthdayDay);
  }, [contacts, currentMonth]);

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
    <div className="flex min-h-[100dvh] flex-col md:flex-row bg-[#02040a]">
      <ImmersiveBackground />
      <Navigation />
      
      <main className="flex-1 pb-32 md:pb-12 overflow-y-auto overflow-x-hidden selection:bg-indigo-500/30">
        <div className="mx-auto max-w-[1400px] px-4 py-8 md:px-12 md:py-12 lg:py-20">
          
          {/* Minimalist Premium Header */}
          <header className="mb-10 md:mb-16 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 text-indigo-400 font-mono text-[10px] md:text-xs uppercase tracking-[0.3em]"
            >
              <div className="h-[1px] w-8 md:w-12 bg-indigo-500/50" />
              <span>Celebration Management</span>
            </motion.div>
            
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-4"
              >
                <h1 className="font-serif text-3xl sm:text-5xl md:text-7xl font-light tracking-tight text-white leading-[0.9]">
                  Birthday<br />
                  <span className="italic font-normal text-indigo-500">Calendar</span>
                </h1>
                <p className="text-zinc-500 text-base md:text-lg font-light max-w-lg leading-relaxed">
                  A sophisticated overview of all upcoming celebrations and special moments.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-6 md:gap-10"
              >
                <div className="space-y-1">
                  <p className="text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Total Network</p>
                  <p className="text-2xl md:text-3xl font-serif text-white">{contacts.length}</p>
                </div>
                <div className="h-8 md:h-10 w-[1px] bg-zinc-800" />
                <div className="space-y-1">
                  <p className="text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Monthly Events</p>
                  <p className="text-2xl md:text-3xl font-serif text-white">{currentMonthBirthdays.length}</p>
                </div>
              </motion.div>
            </div>
          </header>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* Left side: The Calendar Unit */}
            <div className="xl:col-span-4 space-y-8 md:space-y-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                {/* Decorative glows */}
                <div className="absolute -top-10 -left-10 md:-top-20 md:-left-20 w-48 h-48 md:w-64 md:h-64 bg-indigo-600/20 blur-[80px] md:blur-[120px] rounded-full pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 md:-bottom-20 md:-right-20 w-48 h-48 md:w-64 md:h-64 bg-rose-600/10 blur-[80px] md:blur-[120px] rounded-full pointer-events-none" />

                <Card3D 
                  className="rounded-[24px] md:rounded-[32px] border border-white/5 bg-zinc-900/40 backdrop-blur-3xl p-3 sm:p-4 md:p-6 overflow-hidden shadow-2xl" 
                  tiltAmount={5}
                >
                    <div className="relative z-10">
                    <div className="flex items-center justify-between md:justify-center mb-4 md:mb-6 px-1">
                      <div className="flex items-center gap-3 md:gap-6">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4 md:h-5 md:w-5 text-indigo-500 md:hidden" />
                          <span className="font-serif text-base md:text-xl text-white tracking-tight">{format(currentMonth, "MMMM yyyy")}</span>
                        </div>
                        <div className="flex items-center gap-2 md:gap-2.5">
                          <button 
                            onClick={() => setCurrentMonth(prev => subMonths(prev, 1))}
                            className="p-1 hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white"
                          >
                            <ChevronLeft className="h-3.5 w-3.5 md:h-4 md:w-4" />
                          </button>
                          <button 
                            onClick={() => setCurrentMonth(prev => addMonths(prev, 1))}
                            className="p-1 hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white"
                          >
                            <ChevronRight className="h-3.5 w-3.5 md:h-4 md:w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-1 md:hidden">
                        <div className="h-1 w-1 rounded-full bg-zinc-800" />
                        <div className="h-1 w-1 rounded-full bg-zinc-800" />
                        <div className="h-1 w-1 rounded-full bg-indigo-500" />
                      </div>
                    </div>

                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      month={currentMonth}
                      onMonthChange={setCurrentMonth}
                      className="w-full"
                      classNames={{
                        months: "w-full",
                        month: "w-full space-y-3 md:space-y-6",
                        caption: "hidden", // We use our custom header
                        nav: "hidden",
                        month_grid: "w-full border-collapse",
                        weekdays: "flex w-full mb-2 md:mb-4",
                        weekday: "text-zinc-600 flex-1 font-mono text-[8px] md:text-[10px] uppercase tracking-[0.2em] text-center",
                        week: "flex w-full mt-1 md:mt-2",
                        day: "relative p-0 text-center flex-1 aspect-square flex items-center justify-center",
                        day_button: cn(
                          "h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 lg:h-11 lg:w-11 p-0 font-light text-[11px] md:text-base transition-all rounded-full flex items-center justify-center hover:bg-white/10 hover:text-white z-10 relative overflow-visible data-[selected-single=true]:bg-indigo-600! data-[selected-single=true]:text-white! data-[selected-single=true]:shadow-[0_0_20px_rgba(79,70,229,0.4)] data-[selected-single=true]:scale-110"
                        ),
                        day_selected: "z-20",
                        day_today: "bg-transparent text-indigo-400 font-bold ring-2 ring-indigo-500/30 ring-offset-2 ring-offset-zinc-900 z-10",
                        day_outside: "text-zinc-800 opacity-20",
                        today: "bg-transparent", // Override base shadcn today bg
                      }}
                      modifiers={{
                        birthday: (date) => contacts.some(c => c.birthdayDay === date.getDate() && c.birthdayMonth === date.getMonth() + 1)
                      }}
                      modifiersClassNames={{
                        birthday: "relative [&>button]:after:absolute [&>button]:after:top-1 [&>button]:after:right-1 [&>button]:after:h-2 [&>button]:after:w-2 [&>button]:after:rounded-full [&>button]:after:bg-rose-500 [&>button]:after:shadow-[0_0_8px_rgba(244,63,94,0.6)] [&>button]:after:z-20 [&>button]:before:absolute [&>button]:before:inset-1 [&>button]:before:rounded-full [&>button]:before:bg-rose-500/10 [&>button]:before:pointer-events-none"
                      }}
                    />
                  </div>
                </Card3D>
              </motion.div>

              {/* Monthly Summary Horizontal Scroller */}
              <div className="space-y-4 md:space-y-6">
                <div className="flex items-center justify-between px-2">
                  <h3 className="font-serif text-lg md:text-xl text-white">Monthly <span className="text-zinc-500">Recap</span></h3>
                  <Link href="/contacts" className="flex items-center gap-2 text-indigo-400 text-[9px] md:text-[10px] font-mono uppercase tracking-widest cursor-pointer group hover:text-indigo-300 transition-colors">
                    <span>View all</span>
                    <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>

                <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar snap-x no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                  {currentMonthBirthdays.map((c) => (
                    <motion.div
                      key={c.id}
                      whileHover={{ y: -3 }}
                      onClick={() => setDate(new Date(new Date().getFullYear(), c.birthdayMonth - 1, c.birthdayDay))}
                      className={cn(
                        "flex-shrink-0 w-28 md:w-32 p-3 md:p-4 rounded-[20px] md:rounded-[24px] cursor-pointer transition-all snap-start",
                        date?.getDate() === c.birthdayDay 
                          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" 
                          : "bg-zinc-900/50 border border-white/5 hover:border-white/10"
                      )}
                    >
                      <p className={cn("text-xl md:text-2xl font-serif mb-1.5", date?.getDate() === c.birthdayDay ? "text-white" : "text-zinc-400")}>
                        {c.birthdayDay.toString().padStart(2, '0')}
                      </p>
                      <p className="font-medium text-[9px] md:text-[10px] truncate mb-1">{c.name}</p>
                      <div className="flex items-center gap-1 opacity-60">
                        <Star className="h-2 w-2 md:h-2.5 md:w-2.5 fill-current" />
                        <span className="text-[7px] md:text-[8px] uppercase tracking-widest font-bold">Event</span>
                      </div>
                    </motion.div>
                  ))}
                  {currentMonthBirthdays.length === 0 && (
                    <div className="w-full py-8 md:py-10 text-center text-zinc-600 font-light italic bg-zinc-900/30 rounded-[24px] md:rounded-[28px] border border-dashed border-white/5 text-sm">
                      No events this month
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right side: Active Events Detail */}
            <div className="xl:col-span-8 space-y-8 md:space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div className="space-y-2">
                  <motion.div 
                    key={date?.toISOString()}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="font-serif text-3xl sm:text-4xl md:text-5xl text-white flex items-center gap-4"
                  >
                    {date ? format(date, "do MMMM") : "Select Date"}
                    <div className="h-px flex-1 bg-zinc-800 hidden md:block min-w-[100px]" />
                  </motion.div>
                  <p className="text-zinc-500 text-sm md:text-base font-light">
                    Showing <span className="text-white font-normal">{selectedDateBirthdays.length}</span> celebrations for this day
                  </p>
                </div>

                <div className="relative group w-full sm:w-auto">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-600 group-focus-within:text-indigo-400 transition-colors" />
                  <Input
                    placeholder="Search birthdays..."
                    className="pl-12 h-10 md:h-12 w-full md:w-[260px] rounded-full bg-zinc-900/50 border-white/5 focus:bg-zinc-900 focus:border-indigo-500/50 transition-all text-xs"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={date?.toISOString() + searchQuery}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6"
                >
                  {selectedDateBirthdays.length === 0 ? (
                    <div className="col-span-full py-20 md:py-32 flex flex-col items-center justify-center text-center space-y-6">
                      <div className="relative">
                        <div className="h-24 w-24 md:h-32 md:w-32 rounded-full border border-dashed border-zinc-800 flex items-center justify-center">
                          <Cake className="h-10 w-10 md:h-12 md:w-12 text-zinc-800" />
                        </div>
                        <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-serif text-xl md:text-2xl text-zinc-400">A quiet day</h3>
                        <p className="text-zinc-600 text-sm md:text-base font-light max-w-xs px-4">There are no birthdays scheduled for this specific date in your records.</p>
                      </div>
                    </div>
                  ) : (
                    selectedDateBirthdays
                      .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map((contact, idx) => (
                        <motion.div
                          key={contact.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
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
                </motion.div>
              </AnimatePresence>

              {/* Tip Section */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="p-6 md:p-8 rounded-[32px] md:rounded-[40px] bg-indigo-500/5 border border-indigo-500/10 flex flex-col md:flex-row items-center gap-6 md:gap-8"
              >
                <div className="h-14 w-14 md:h-16 md:w-16 rounded-2xl md:rounded-3xl bg-indigo-600/20 flex items-center justify-center flex-shrink-0 border border-indigo-500/20">
                  <Sparkles className="h-6 w-6 md:h-8 md:w-8 text-indigo-400" />
                </div>
                <div className="flex-1 text-center md:text-left space-y-1">
                  <h4 className="font-serif text-lg md:text-xl text-white">Automated Wishes</h4>
                  <p className="text-zinc-500 text-sm md:text-base font-light leading-relaxed">
                    Our intelligent system can automatically deliver personalized messages at the perfect moment. Ensure auto-send is enabled for your closest contacts.
                  </p>
                </div>
                <div className="hidden md:block flex-shrink-0 h-4 w-4 rounded-full bg-indigo-500 animate-pulse" />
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
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        @font-face {
          font-family: 'Serif';
          src: local('Playfair Display'), local('Georgia'), serif;
        }
        
        .selection\:bg-indigo-500\/30 ::selection {
          background-color: rgba(99, 102, 241, 0.3);
        }
      `}</style>
    </div>
  );
}
