"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { AddContactDialog } from "@/components/add-contact-dialog";
import { MessagePreviewDialog } from "@/components/message-preview-dialog";
import { ContactPicker } from "@/components/contact-picker";
import { ImmersiveBackground } from "@/components/immersive-background";
import { Card3D } from "@/components/card-3d";
import { Contact } from "@/lib/types";
import {
  getContacts,
  addContact,
  updateContact,
  deleteContact,
} from "@/lib/storage";
import { generateWhatsAppUrl } from "@/lib/whatsapp";
import { addMessageLog } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  Search,
  Users,
  MoreVertical,
  Edit,
  Trash2,
  Send,
  Calendar,
  Sparkles,
  BookUser,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const relationshipLabels: Record<string, string> = {
  friend: "Friend",
  best_friend: "Best Friend",
  sibling: "Sibling",
  cousin: "Cousin",
  partner: "Partner",
  parent: "Parent",
  grandparent: "Grandparent",
  colleague: "Colleague",
  other: "Other",
};

const vibeEmojis: Record<string, string> = {
  funny: "😂",
  emotional: "💖",
  simple: "🎂",
  formal: "🎩",
  romantic: "💕",
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [prefillData, setPrefillData] = useState<Partial<Contact> | null>(null);

  const loadContacts = async () => {
    const data = await getContacts();
    setContacts(data);
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.whatsappNumber.includes(searchQuery)
  );

  const handleSaveContact = async (contact: Contact) => {
    if (editingContact) {
      await updateContact(contact);
      toast.success("Contact updated!");
    } else {
      await addContact(contact);
      toast.success("Contact added!");
    }
    await loadContacts();
    setEditingContact(null);
  };

  const handleDelete = async () => {
    if (deleteId) {
      await deleteContact(deleteId);
      await loadContacts();
      toast.success("Contact deleted");
      setDeleteId(null);
    }
  };

  const handleToggleAutoSend = async (contact: Contact, enabled: boolean) => {
    await updateContact({ ...contact, autoSendEnabled: enabled });
    await loadContacts();
  };

  const handleImportSelect = (contactData: Partial<Contact>) => {
    setPrefillData(contactData);
    setShowAddDialog(true);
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

  return (
    <div className="flex min-h-[100dvh] flex-col md:flex-row bg-[#02040a]">
      <ImmersiveBackground />
      <Navigation />
      
      <main className="flex-1 pb-32 md:pb-12 overflow-y-auto overflow-x-hidden selection:bg-indigo-500/30">
        <div className="mx-auto max-w-[1400px] px-6 py-12 md:px-12 lg:py-20">
          
          {/* Premium Header */}
          <header className="mb-12 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 text-indigo-400 font-mono text-xs uppercase tracking-[0.3em]"
            >
              <div className="h-[1px] w-12 bg-indigo-500/50" />
              <span>People Management</span>
            </motion.div>
            
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-4"
              >
                <h1 className="font-serif text-5xl md:text-7xl font-light tracking-tight text-white leading-[0.9]">
                  Your<br />
                  <span className="italic font-normal text-indigo-500">Contacts</span>
                </h1>
                <p className="text-zinc-500 text-lg font-light max-w-md leading-relaxed">
                  <span className="text-white font-normal">{contacts.length}</span> people in your celebration network
                </p>
              </motion.div>

<motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center gap-3"
                >
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      onClick={() => setShowContactPicker(true)} 
                      className="h-14 gap-2 rounded-full bg-indigo-600 text-white px-6 shadow-[0_0_40px_rgba(99,102,241,0.3)] hover:bg-indigo-700 hover:shadow-[0_0_60px_rgba(99,102,241,0.4)]"
                    >
                      <BookUser className="h-5 w-5" />
                      <span className="hidden sm:inline">Import</span>
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      onClick={() => setShowAddDialog(true)} 
                      size="icon"
                      className="h-14 w-14 rounded-full bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.25)]"
                    >
                      <Plus className="h-6 w-6" />
                    </Button>
                  </motion.div>
                </motion.div>
            </div>
          </header>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="relative group mb-10"
          >
            <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-600 group-focus-within:text-indigo-400 transition-colors" />
            <Input
              placeholder="Search by name or number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-14 h-16 w-full rounded-full bg-zinc-900/50 border-white/5 focus:bg-zinc-900 focus:border-indigo-500/50 transition-all text-base"
            />
          </motion.div>

          {/* Contacts List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            {filteredContacts.length === 0 ? (
              <Card3D className="border border-dashed border-zinc-800 bg-zinc-900/20 rounded-[40px]" tiltAmount={5}>
                <div className="flex flex-col items-center justify-center py-20 text-center px-6">
                  <div className="relative mb-6">
                    <div className="h-24 w-24 rounded-full border border-dashed border-zinc-700 flex items-center justify-center">
                      <Users className="h-10 w-10 text-zinc-700" />
                    </div>
                    <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full" />
                  </div>
                  <h3 className="font-serif text-2xl text-zinc-400 mb-2">
                    {searchQuery ? "No matches found" : "No contacts yet"}
                  </h3>
                  <p className="text-zinc-600 font-light mb-8 max-w-xs">
                    {searchQuery 
                      ? "Try a different search term"
                      : "Add friends and family to get started"
                    }
                  </p>
                  {!searchQuery && (
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button 
                        onClick={() => setShowAddDialog(true)} 
                        size="lg" 
                        className="gap-2 rounded-full px-8 h-14 bg-white text-black hover:bg-zinc-200 shadow-lg"
                      >
                        <Plus className="h-4 w-4" />
                        Add Contact
                      </Button>
                    </motion.div>
                  )}
                </div>
              </Card3D>
            ) : (
              filteredContacts.map((contact, index) => {
                const birthdayDate = new Date(
                  2024,
                  contact.birthdayMonth - 1,
                  contact.birthdayDay
                );
                return (
                  <motion.div
                    key={contact.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                  >
                    <div className={cn(
                      "p-5 rounded-[28px] border border-white/5 bg-zinc-900/40 backdrop-blur-xl",
                      "hover:border-white/10 hover:bg-zinc-900/60 transition-all duration-300"
                    )}>
                      <div className="flex items-center gap-4">
                        <div 
                          className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl cursor-pointer ring-2 ring-white/10"
                          onClick={() => {
                            setPreviewContact(contact);
                            setShowPreview(true);
                          }}
                        >
                          {contact.photos[0] ? (
                            <img
                              src={contact.photos[0]}
                              alt={contact.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-600 to-rose-600">
                              <span className="font-serif text-xl font-light text-white">
                                {contact.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div 
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={() => {
                            setPreviewContact(contact);
                            setShowPreview(true);
                          }}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-white text-base truncate">
                              {contact.name}
                            </h3>
                            <span className="shrink-0 text-base" title={contact.messageVibe}>
                              {vibeEmojis[contact.messageVibe]}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge className="text-[10px] px-2.5 py-0.5 h-auto bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-medium">
                              {relationshipLabels[contact.relationship]}
                            </Badge>
                            <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                              <Calendar className="h-3 w-3" />
                              {format(birthdayDate, "MMM d")}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-zinc-800/50 border border-white/5">
                            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                            <Switch
                              checked={contact.autoSendEnabled}
                              onCheckedChange={(checked) =>
                                handleToggleAutoSend(contact, checked)
                              }
                              className="scale-90 data-[state=checked]:bg-indigo-500"
                            />
                          </div>
                          
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-11 w-11 rounded-full hover:bg-indigo-500/10 text-indigo-400"
                            onClick={() => {
                              setPreviewContact(contact);
                              setShowPreview(true);
                            }}
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-11 w-11 rounded-full hover:bg-white/5 text-zinc-500">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-2xl border-white/10 bg-zinc-900/95 backdrop-blur-xl">
                              <DropdownMenuItem
                                className="rounded-xl text-zinc-300 focus:bg-white/5 focus:text-white"
                                onClick={() => {
                                  setEditingContact(contact);
                                  setShowAddDialog(true);
                                }}
                              >
                                <Edit className="h-4 w-4 mr-2 text-indigo-400" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="rounded-xl text-rose-400 focus:bg-rose-500/10 focus:text-rose-400"
                                onClick={() => setDeleteId(contact.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </div>
      </main>

<ContactPicker
          open={showContactPicker}
          onOpenChange={setShowContactPicker}
          onSelectContact={handleImportSelect}
          existingNumbers={contacts.map((c) => c.whatsappNumber)}
        />

        <AddContactDialog
          open={showAddDialog}
          onOpenChange={(open) => {
            setShowAddDialog(open);
            if (!open) {
              setEditingContact(null);
              setPrefillData(null);
            }
          }}
          onSave={handleSaveContact}
          editContact={editingContact}
          prefillData={prefillData}
        />

      <MessagePreviewDialog
        contact={previewContact}
        open={showPreview}
        onOpenChange={setShowPreview}
        onSend={handleSend}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="max-w-[90vw] sm:max-w-md rounded-[32px] border-white/10 bg-zinc-900/95 backdrop-blur-xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl text-white">Delete Contact?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-500">
              This will permanently delete this contact from your network.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-3 sm:gap-3">
            <AlertDialogCancel className="flex-1 m-0 h-12 rounded-full bg-zinc-800 border-white/5 text-white hover:bg-zinc-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="flex-1 h-12 rounded-full bg-rose-600 text-white hover:bg-rose-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
