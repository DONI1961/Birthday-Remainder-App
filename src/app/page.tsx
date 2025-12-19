"use client";

import { useState, useEffect, Suspense } from "react";
import { Navigation } from "@/components/navigation";
import { ContactCard } from "@/components/contact-card";
import { MessagePreviewDialog } from "@/components/message-preview-dialog";
import { AddContactDialog } from "@/components/add-contact-dialog";
import { OnboardingTour } from "@/components/onboarding-tour";
import { ActionTooltip } from "@/components/action-tooltip";
import { ImmersiveBackground } from "@/components/immersive-background";
import { LoadingScreen } from "@/components/loading-screen";
import { Card3D } from "@/components/card-3d";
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
import { Plus, Cake, Users, CalendarDays, Sparkles, PartyPopper, ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isTourForced = searchParams.get("tour") === "true";
  
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [upcomingBirthdays, setUpcomingBirthdays] = useState<Contact[]>([]);
  const [todaysBirthdays, setTodaysBirthdays] = useState<Contact[]>([]);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [isOnboardingDone, setIsOnboardingDone] = useState(true);

  const loadData = async () => {
    const [contactsData, upcomingData, todaysData] = await Promise.all([
      getContacts(),
      getUpcomingBirthdays(30),
      getTodaysBirthdays(),
    ]);
    setContacts(contactsData);
    setUpcomingBirthdays(upcomingData);
    setTodaysBirthdays(todaysData);
    setIsOnboardingDone(!!localStorage.getItem("hasSeenOnboarding"));
  };

  useEffect(() => {
    loadData().then(() => setLoading(false));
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

  const handleSaveContact = async (contact: Contact) => {
    const existing = contacts.find((c) => c.id === contact.id);
    if (existing) {
      await updateContact(contact);
    } else {
      await addContact(contact);
    }
    await loadData();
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

  if (loading) {
    return <LoadingScreen />;
  }

  const statCards = [
    {
      icon: Cake,
      label: "Today",
      value: todaysBirthdays.length,
      accent: "indigo",
    },
    {
      icon: CalendarDays,
      label: "This Month",
      value: upcomingBirthdays.filter(c => getDaysUntil(c) <= 30).length,
      accent: "rose",
    },
    {
      icon: Users,
      label: "Contacts",
      value: contacts.length,
      accent: "emerald",
    },
    {
      icon: Sparkles,
      label: "Auto-Send",
      value: contacts.filter((c) => c.autoSendEnabled).length,
      accent: "amber",
    },
  ];

  return (
    <div className="flex min-h-[100dvh] flex-col md:flex-row bg-[#02040a]">
      <ImmersiveBackground />
      <Navigation />
      
      <main className="flex-1 pb-32 md:pb-12 overflow-y-auto overflow-x-hidden selection:bg-indigo-500/30">
        <div className="mx-auto max-w-5xl px-6 py-8 md:px-12 lg:py-16">
          
          {/* Premium Header */}
          <header className="mb-12 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 text-indigo-400 font-mono text-[10px] uppercase tracking-[0.3em]"
            >
              <div className="h-[1px] w-8 bg-indigo-500/50" />
              <span>Dashboard</span>
            </motion.div>
            
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-3"
              >
                <h1 className="font-serif text-4xl md:text-6xl font-light tracking-tight text-white leading-[0.9]">
                  Birthday<br />
                  <span className="italic font-normal text-indigo-500">Wishes</span>
                </h1>
                <p className="text-zinc-500 text-base font-light max-w-md leading-relaxed">
                  Never miss a celebration. Keep your loved ones close.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-4"
              >
                  <motion.div whileHover={{ scale: 1.05, rotate: 90 }} whileTap={{ scale: 0.95 }}>
                    <ActionTooltip content="Tap here to add a new contact or import from your phone.">
                      <Button 
                        onClick={() => setShowAddDialog(true)} 
                        size="icon"
                        data-tour="dashboard-add"
                        className="h-9 w-9 rounded-full bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.25)] transition-all duration-500"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </ActionTooltip>
                  </motion.div>
              </motion.div>
            </div>
          </header>

          <OnboardingTour forceShow={isTourForced} onComplete={() => {
            if (isTourForced) {
              router.replace("/");
            }
          }} />

            {/* Onboarding Reminder */}
            {!isOnboardingDone && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10"
              >
                <Card3D 
                  className="p-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 backdrop-blur-xl relative overflow-hidden group" 
                  tiltAmount={4}
                >
                  <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Sparkles className="h-20 w-20 text-indigo-400" />
                  </div>
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <h3 className="font-serif text-xl text-white">New to Birthday Wishes?</h3>
                      <p className="text-zinc-400 text-sm font-light max-w-md">
                        Take a quick tour to see how AI-powered messages and auto-send can help you never miss a celebration.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button 
                        onClick={() => {
                          localStorage.setItem("hasSeenOnboarding", "true");
                          setIsOnboardingDone(true);
                        }}
                        variant="ghost"
                        size="sm"
                        className="text-zinc-500 hover:text-white"
                      >
                        Dismiss
                      </Button>
                      <Button 
                        onClick={() => {
                          localStorage.removeItem("hasSeenOnboarding");
                          router.push("/?tour=true");
                        }}
                        size="sm"
                        className="rounded-full px-6 bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                      >
                        Start Tour
                        <ArrowRight className="h-3.5 w-3.5 ml-2" />
                      </Button>
                    </div>
                  </div>
                </Card3D>
              </motion.div>
            )}

            {/* Stats Grid */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8"
            >
              {statCards.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                >
                  <Card3D 
                    className={cn(
                      "p-3 rounded-xl border border-white/5 bg-zinc-900/30 backdrop-blur-xl",
                      "hover:border-white/10 transition-all duration-500"
                    )} 
                    tiltAmount={4}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-1.5">
                        <div className={cn(
                          "h-7 w-7 rounded-lg flex items-center justify-center",
                          stat.accent === "indigo" && "bg-indigo-500/10 text-indigo-400",
                          stat.accent === "rose" && "bg-rose-500/10 text-rose-400",
                          stat.accent === "emerald" && "bg-emerald-500/10 text-emerald-400",
                          stat.accent === "amber" && "bg-amber-500/10 text-amber-400",
                        )}>
                          <stat.icon className="h-3.5 w-3.5" />
                        </div>
                        <p className="text-[8px] uppercase tracking-[0.2em] text-zinc-600 font-bold">{stat.label}</p>
                      </div>
                      <p className="text-xl font-serif text-white">{stat.value}</p>
                    </div>
                  </Card3D>
                </motion.div>
              ))}
            </motion.div>

          {/* Today's Birthdays */}
          {todaysBirthdays.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-12"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div
                    className="h-8 w-8 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center shadow-lg shadow-rose-500/20"
                  >
                    <PartyPopper className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl text-white">
                      Today&apos;s <span className="text-rose-400 italic">Celebrations</span>
                    </h2>
                    <p className="text-zinc-500 text-[10px] font-light">Don&apos;t forget to wish them!</p>
                  </div>
                </div>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                {todaysBirthdays.map((contact, index) => (
                  <motion.div
                    key={contact.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <ContactCard
                      contact={contact}
                      daysUntil={0}
                      onPreview={handlePreview}
                      onSend={(c) => handlePreview(c)}
                      onToggleAutoSend={handleToggleAutoSend}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {/* Upcoming Birthdays */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <CalendarDays className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl text-white">
                      Upcoming <span className="text-indigo-400 italic">Events</span>
                    </h2>
                    <p className="text-zinc-500 text-[10px] font-light">Plan ahead for your loved ones</p>
                  </div>
                </div>
              </div>
              
              {upcomingBirthdays.length === 0 ? (
                <Card3D className="border border-dashed border-zinc-800 bg-zinc-900/20 rounded-[20px]" tiltAmount={4}>
                  <div className="flex flex-col items-center justify-center py-8 text-center px-6">
                    <div className="relative mb-3">
                      <div className="h-12 w-12 rounded-full border border-dashed border-zinc-700 flex items-center justify-center">
                        <Users className="h-4 w-4 text-zinc-700" />
                      </div>
                      <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full" />
                    </div>
                    <h3 className="font-serif text-lg text-zinc-400 mb-0.5">No contacts yet</h3>
                    <p className="text-zinc-600 font-light text-[10px] mb-4 max-w-xs">
                      Add friends and family to never miss their birthdays
                    </p>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button 
                        onClick={() => setShowAddDialog(true)} 
                        size="sm" 
                        className="gap-2 rounded-full px-5 h-8 bg-white text-black hover:bg-zinc-200 shadow-lg text-xs"
                      >
                        <Plus className="h-3 w-3" />
                        Add Contact
                      </Button>
                    </motion.div>
                  </div>
                </Card3D>
              ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {upcomingBirthdays.slice(0, 6).map((contact, index) => (
                  <motion.div
                    key={contact.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * index }}
                  >
                    <ContactCard
                      contact={contact}
                      daysUntil={getDaysUntil(contact)}
                      onPreview={handlePreview}
                      onSend={(c) => handlePreview(c)}
                      onToggleAutoSend={handleToggleAutoSend}
                    />
                  </motion.div>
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

export default function Dashboard() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <DashboardContent />
    </Suspense>
  );
}
