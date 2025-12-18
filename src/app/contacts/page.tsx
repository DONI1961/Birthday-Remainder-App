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
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Send,
  Calendar,
  Phone,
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
    <div className="flex min-h-screen flex-col md:flex-row">
      <Navigation />
      <main className="flex-1 pb-24 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight">
                Contacts
              </h1>
              <p className="text-muted-foreground mt-1">
                Manage your birthday contacts
              </p>
            </div>
            <Button onClick={() => setShowAddDialog(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Contact
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative"
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-3"
          >
            {filteredContacts.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? "No contacts match your search"
                      : "No contacts yet. Add your first contact!"}
                  </p>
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
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                            {contact.photos[0] ? (
                              <img
                                src={contact.photos[0]}
                                alt={contact.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-accent">
                                <span className="font-serif text-lg font-bold text-primary/60">
                                  {contact.name.charAt(0)}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold truncate">
                                {contact.name}
                              </h3>
                              <Badge variant="outline" className="text-xs shrink-0">
                                {relationshipLabels[contact.relationship]}
                              </Badge>
                              <span className="shrink-0" title={contact.messageVibe}>
                                {vibeEmojis[contact.messageVibe]}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />
                                {format(birthdayDate, "MMM d")}
                              </span>
                              <span className="flex items-center gap-1">
                                <Phone className="h-3.5 w-3.5" />
                                {contact.whatsappNumber}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="hidden sm:flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">
                                Auto
                              </span>
                              <Switch
                                checked={contact.autoSendEnabled}
                                onCheckedChange={(checked) =>
                                  handleToggleAutoSend(contact, checked)
                                }
                              />
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setPreviewContact(contact);
                                setShowPreview(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="sm" variant="ghost">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    setEditingContact(contact);
                                    setShowAddDialog(true);
                                  }}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setPreviewContact(contact);
                                    setShowPreview(true);
                                  }}
                                >
                                  <Send className="h-4 w-4 mr-2" />
                                  Send Message
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive"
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
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Contact?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this contact and all their settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
