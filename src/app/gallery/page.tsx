"use client";

import { useState } from "react";
import { Navigation } from "@/components/navigation";
import { birthdayCards, getCardsByCategory } from "@/lib/birthday-cards";
import { BirthdayCardImage } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Copy, Check, ExternalLink, Cake, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const categories: { value: BirthdayCardImage["category"]; label: string; emoji: string }[] = [
  { value: "cake", label: "Cakes", emoji: "🎂" },
  { value: "balloons", label: "Balloons", emoji: "🎈" },
  { value: "floral", label: "Floral", emoji: "🌸" },
  { value: "confetti", label: "Confetti", emoji: "🎊" },
  { value: "elegant", label: "Elegant", emoji: "✨" },
];

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCard, setSelectedCard] = useState<BirthdayCardImage | null>(null);
  const [copied, setCopied] = useState(false);

  const displayedCards =
    selectedCategory === "all"
      ? birthdayCards
      : getCardsByCategory(selectedCategory as BirthdayCardImage["category"]);

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Image URL copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Navigation />
      <main className="flex-1 pb-24 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-serif text-3xl font-bold tracking-tight">
              Birthday Card Gallery
            </h1>
            <p className="text-muted-foreground mt-1">
              Beautiful images for your birthday messages
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
              <TabsList className="flex-wrap h-auto gap-1">
                <TabsTrigger value="all" className="gap-1">
                  <Sparkles className="h-4 w-4" />
                  All
                </TabsTrigger>
                {categories.map((cat) => (
                  <TabsTrigger key={cat.value} value={cat.value} className="gap-1">
                    <span>{cat.emoji}</span>
                    {cat.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={selectedCategory} className="mt-6">
                <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                  {displayedCards.map((card, index) => (
                    <motion.div
                      key={card.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card
                        className="overflow-hidden cursor-pointer group hover:shadow-lg transition-all"
                        onClick={() => setSelectedCard(card)}
                      >
                        <CardContent className="p-0">
                          <div className="aspect-square overflow-hidden">
                            <img
                              src={card.url}
                              alt={card.name}
                              className="h-full w-full object-cover transition-transform group-hover:scale-105"
                            />
                          </div>
                          <div className="p-3">
                            <p className="font-medium text-sm truncate">
                              {card.name}
                            </p>
                            <Badge variant="secondary" className="text-xs mt-1">
                              {card.category}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>

      <Dialog open={!!selectedCard} onOpenChange={() => setSelectedCard(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedCard?.name}</DialogTitle>
          </DialogHeader>
          {selectedCard && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl">
                <img
                  src={selectedCard.url}
                  alt={selectedCard.name}
                  className="w-full"
                />
              </div>
              <div className="flex items-center gap-2">
                <Badge>{selectedCard.category}</Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1 gap-2"
                  onClick={() => handleCopyUrl(selectedCard.url)}
                >
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied ? "Copied!" : "Copy URL"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => window.open(selectedCard.url, "_blank")}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
