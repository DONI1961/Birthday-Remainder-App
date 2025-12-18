"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { ContactCard } from "@/components/contact-card";
import { MessagePreviewDialog } from "@/components/message-preview-dialog";
import { AddContactDialog } from "@/components/add-contact-dialog";
import { ImmersiveBackground } from "@/components/immersive-background";
import { LoadingScreen } from "@/components/loading-screen";
import { Card3D, FloatingCard3D } from "@/components/card-3d";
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
import { Plus, Cake, Users, CalendarDays, Sparkles, PartyPopper, HelpCircle, Sun, Moon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Dashboard() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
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
    // Simulate initial app loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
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

  if (loading) {
    return <LoadingScreen />;
  }

  const statCards = [
    {
      icon: Cake,
      label: "Today",
      value: todaysBirthdays.length,
      gradient: "from-cyan-500 to-sky-600",
      bgGradient: "from-cyan-500/20 to-sky-500/10",
      shadow: "shadow-cyan-500/20",
    },
    {
      icon: CalendarDays,
      label: "This Month",
      value: upcomingBirthdays.filter(c => getDaysUntil(c) <= 30).length,
      gradient: "from-indigo-500 to-blue-600",
      bgGradient: "from-indigo-500/20 to-blue-500/10",
      shadow: "shadow-indigo-500/20",
    },
    {
      icon: Users,
      label: "Contacts",
      value: contacts.length,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-500/20 to-teal-500/10",
      shadow: "shadow-emerald-500/20",
    },
    {
      icon: Sparkles,
      label: "Auto-Send",
      value: contacts.filter((c) => c.autoSendEnabled).length,
      gradient: "from-sky-500 to-indigo-600",
      bgGradient: "from-sky-500/20 to-indigo-500/10",
      shadow: "shadow-sky-500/20",
    },
  ];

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
                  Birthday Wishes
                </span>
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                Never miss a birthday again
              </p>
            </div>
            <div className="flex items-center gap-2">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="md:hidden">
                <Button 
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-full text-muted-foreground hover:text-cyan-500 hover:bg-cyan-500/10 transition-colors"
                >
                  <Sun className="h-5 w-5 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={() => router.push("/welcome")} 
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-full text-muted-foreground hover:text-cyan-500 hover:bg-cyan-500/10 transition-colors"
                >
                  <HelpCircle className="h-5 w-5" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05, rotate: 90 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={() => setShowAddDialog(true)} 
                  size="icon"
                  className="h-12 w-12 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 shadow-xl shadow-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/40 transition-all duration-300"
                >
                  <Plus className="h-5 w-5" />
                </Button>
              </motion.div>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {statCards.map((stat, index) => (
              <FloatingCard3D key={stat.label} delay={0.1 + index * 0.05}>
                <Card3D className={`p-0 ${stat.shadow}`} tiltAmount={12}>
                  <div className={`p-3 md:p-4 bg-gradient-to-br ${stat.bgGradient} rounded-2xl`}>
                    <div className="flex flex-col gap-2 md:gap-3">
                      <div className={`flex h-9 w-9 md:h-11 md:w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg`}>
                        <stat.icon className="h-4 w-4 md:h-5 md:w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider font-medium">{stat.label}</p>
                        <p className="text-xl md:text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                          {stat.value}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card3D>
              </FloatingCard3D>
            ))}
          </div>

          {todaysBirthdays.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <motion.div
                  animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-sky-600 shadow-lg shadow-cyan-500/30"
                >
                  <PartyPopper className="h-5 w-5 text-white" />
                </motion.div>
                <div>
                  <h2 className="font-semibold text-lg bg-gradient-to-r from-cyan-600 to-sky-600 bg-clip-text text-transparent">
                    Today&apos;s Birthdays
                  </h2>
                  <p className="text-xs text-muted-foreground">Don&apos;t forget to wish them!</p>
                </div>
              </div>
              <div className="space-y-3">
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

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-indigo-500/30">
                <CalendarDays className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-lg bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                  Upcoming Birthdays
                </h2>
                <p className="text-xs text-muted-foreground">Plan ahead for your loved ones</p>
              </div>
            </div>
            {upcomingBirthdays.length === 0 ? (
              <Card3D className="border-dashed border-2" tiltAmount={5}>
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 mb-4"
                  >
                    <Users className="h-8 w-8 text-indigo-500" />
                  </motion.div>
                  <h3 className="font-semibold text-lg mb-1">No contacts yet</h3>
                  <p className="text-muted-foreground text-sm mb-5 max-w-xs">
                    Add friends and family to never miss their birthdays
                  </p>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      onClick={() => setShowAddDialog(true)} 
                      size="lg" 
                      className="gap-2 rounded-full px-8 bg-gradient-to-r from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/30 hover:shadow-xl"
                    >
                      <Plus className="h-4 w-4" />
                      Add Contact
                    </Button>
                  </motion.div>
                </div>
              </Card3D>
            ) : (
              <div className="space-y-3">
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
