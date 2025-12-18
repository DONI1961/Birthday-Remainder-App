"use client";

import { useState } from "react";
import { Navigation } from "@/components/navigation";
import { birthdayCards, getCardsByCategory } from "@/lib/birthday-cards";
import { BirthdayCardImage } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Copy, Check, ExternalLink, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const categories: { value: BirthdayCardImage["category"] | "all"; label: string; emoji: string }[] = [
  { value: "all", label: "All", emoji: "✨" },
  { value: "cake", label: "Cakes", emoji: "🎂" },
  { value: "balloons", label: "Balloons", emoji: "🎈" },
  { value: "floral", label: "Floral", emoji: "🌸" },
  { value: "confetti", label: "Confetti", emoji: "🎊" },
  { value: "elegant", label: "Elegant", emoji: "💫" },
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
    <div className="flex min-h-[100dvh] flex-col md:flex-row">
      <Navigation />
      <main className="flex-1 pb-28 md:pb-0 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-serif text-2xl font-bold tracking-tight">
              Gallery
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {birthdayCards.length} birthday cards
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex gap-2 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4"
          >
            {categories.map((cat) => (
              <Button
                key={cat.value}
                variant={selectedCategory === cat.value ? "default" : "outline"}
                size="sm"
                className="rounded-full gap-1.5 shrink-0 h-9"
                onClick={() => setSelectedCategory(cat.value)}
              >
                <span>{cat.emoji}</span>
                <span className="text-xs">{cat.label}</span>
              </Button>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
          >
            {displayedCards.map((card, index) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.03 }}
              >
                <Card
                  className="overflow-hidden cursor-pointer active:scale-[0.97] transition-transform"
                  onClick={() => setSelectedCard(card)}
                >
                  <CardContent className="p-0">
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={card.url}
                        alt={card.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-2">
                      <p className="font-medium text-xs truncate">
                        {card.name}
                      </p>
                      <Badge variant="secondary" className="text-[10px] mt-1 px-1.5 py-0 h-5">
                        {card.category}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </main>

      <Dialog open={!!selectedCard} onOpenChange={() => setSelectedCard(null)}>
        <DialogContent className="max-w-[90vw] sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">{selectedCard?.name}</DialogTitle>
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
                  className="flex-1 gap-2 h-11 rounded-xl"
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
                  size="icon"
                  className="h-11 w-11 rounded-xl shrink-0"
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
