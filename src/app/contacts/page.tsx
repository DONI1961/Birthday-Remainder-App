"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { AddContactDialog } from "@/components/add-contact-dialog";
import { MessagePreviewDialog } from "@/components/message-preview-dialog";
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
import { Card, CardContent } from "@/components/ui/card";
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
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";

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
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadContacts = () => {
    setContacts(getContacts());
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.whatsappNumber.includes(searchQuery)
  );

  const handleSaveContact = (contact: Contact) => {
    if (editingContact) {
      updateContact(contact);
      toast.success("Contact updated!");
    } else {
      addContact(contact);
      toast.success("Contact added!");
    }
    loadContacts();
    setEditingContact(null);
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteContact(deleteId);
      loadContacts();
      toast.success("Contact deleted");
      setDeleteId(null);
    }
  };

  const handleToggleAutoSend = (contact: Contact, enabled: boolean) => {
    updateContact({ ...contact, autoSendEnabled: enabled });
    loadContacts();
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

  return (
    <div className="flex min-h-[100dvh] flex-col md:flex-row">
      <Navigation />
      <main className="flex-1 pb-28 md:pb-0 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-cyan-600 to-indigo-600 bg-clip-text text-transparent">
                  Contacts
                </span>
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                {contacts.length} people
              </p>
            </div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                onClick={() => setShowAddDialog(true)} 
                size="icon"
                className="h-11 w-11 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 shadow-lg shadow-indigo-500/30"
              >
                <Plus className="h-5 w-5" />
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative group"
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-cyan-500 transition-colors" />
            <Input
              placeholder="Search by name or number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 rounded-xl bg-card border-cyan-100/50 focus:border-cyan-500 focus:ring-cyan-500/20"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-3"
          >
            {filteredContacts.length === 0 ? (
              <Card className="border-dashed border-cyan-200/50 bg-cyan-50/5 dark:bg-cyan-950/5">
                <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="h-12 w-12 rounded-full bg-cyan-100/50 dark:bg-cyan-950/50 flex items-center justify-center mb-4 text-cyan-500">
                    <Users className="h-6 w-6" />
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {searchQuery
                      ? "No contacts match your search"
                      : "No contacts yet"}
                  </p>
                  {!searchQuery && (
                    <Button 
                      onClick={() => setShowAddDialog(true)} 
                      className="mt-4 gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 shadow-lg shadow-indigo-500/20"
                    >
                      <Plus className="h-4 w-4" />
                      Add Contact
                    </Button>
                  )}
                </CardContent>
              </Card>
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
                    <Card className="active:scale-[0.99] transition-all hover:shadow-md border-cyan-100/50 dark:border-cyan-900/50">
                      <CardContent className="p-3">
                        <div className="flex items-center gap-3">
                          <div 
                            className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl cursor-pointer shadow-sm"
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
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cyan-400 to-indigo-500">
                                <span className="font-serif text-lg font-bold text-white">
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
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-semibold text-sm truncate">
                                {contact.name}
                              </h3>
                              <span className="shrink-0 text-sm" title={contact.messageVibe}>
                                {vibeEmojis[contact.messageVibe]}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 bg-indigo-50/50 dark:bg-indigo-950/50 border-indigo-100 dark:border-indigo-900">
                                {relationshipLabels[contact.relationship]}
                              </Badge>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                {format(birthdayDate, "MMM d")}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-900/50">
                              <Sparkles className="h-3 w-3 text-indigo-500" />
                              <Switch
                                checked={contact.autoSendEnabled}
                                onCheckedChange={(checked) =>
                                  handleToggleAutoSend(contact, checked)
                                }
                                className="scale-75 data-[state=checked]:bg-indigo-500"
                              />
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-9 w-9 rounded-lg hover:bg-cyan-50 dark:hover:bg-cyan-950 text-cyan-600 dark:text-cyan-400"
                              onClick={() => {
                                setPreviewContact(contact);
                                setShowPreview(true);
                              }}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="icon" variant="ghost" className="h-9 w-9 rounded-lg">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="rounded-xl border-cyan-100">
                                <DropdownMenuItem
                                  className="rounded-lg"
                                  onClick={() => {
                                    setEditingContact(contact);
                                    setShowAddDialog(true);
                                  }}
                                >
                                  <Edit className="h-4 w-4 mr-2 text-indigo-500" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive rounded-lg"
                                  onClick={() => setDeleteId(contact.id)}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </div>
      </main>

      <AddContactDialog
        open={showAddDialog}
        onOpenChange={(open) => {
          setShowAddDialog(open);
          if (!open) setEditingContact(null);
        }}
        onSave={handleSaveContact}
        editContact={editingContact}
      />

      <MessagePreviewDialog
        contact={previewContact}
        open={showPreview}
        onOpenChange={setShowPreview}
        onSend={handleSend}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="max-w-[90vw] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Contact?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this contact.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2">
            <AlertDialogCancel className="flex-1 m-0">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
