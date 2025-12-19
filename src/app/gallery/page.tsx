"use client";

import { useState } from "react";
import { Navigation } from "@/components/navigation";
import { ImmersiveBackground } from "@/components/immersive-background";
import { Card3D } from "@/components/card-3d";
import { birthdayCards, getCardsByCategory } from "@/lib/birthday-cards";
import { BirthdayCardImage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Copy, Check, ExternalLink, Images } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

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
              <span>Card Collection</span>
            </motion.div>
            
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-4"
              >
                <h1 className="font-serif text-5xl md:text-7xl font-light tracking-tight text-white leading-[0.9]">
                  Birthday<br />
                  <span className="italic font-normal text-indigo-500">Gallery</span>
                </h1>
                <p className="text-zinc-500 text-lg font-light max-w-md leading-relaxed">
                  <span className="text-white font-normal">{birthdayCards.length}</span> curated cards for every celebration
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-12"
              >
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Categories</p>
                  <p className="text-4xl font-serif text-white">{categories.length - 1}</p>
                </div>
                <div className="h-12 w-[1px] bg-zinc-800" />
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Showing</p>
                  <p className="text-4xl font-serif text-white">{displayedCards.length}</p>
                </div>
              </motion.div>
            </div>
          </header>

          {/* Category Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-6 px-6 mb-10"
          >
            {categories.map((cat) => (
              <Button
                key={cat.value}
                variant="ghost"
                onClick={() => setSelectedCategory(cat.value)}
                className={cn(
                  "rounded-full gap-2 shrink-0 h-12 px-6 transition-all duration-300",
                  selectedCategory === cat.value
                    ? "bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:bg-white hover:text-black"
                    : "bg-zinc-900/50 text-zinc-400 border border-white/5 hover:bg-zinc-800 hover:text-white"
                )}
              >
                <span className="text-base">{cat.emoji}</span>
                <span className="text-sm font-medium">{cat.label}</span>
              </Button>
            ))}
          </motion.div>

          {/* Cards Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
          >
            {displayedCards.map((card, index) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.03 }}
              >
                <Card3D
                  className={cn(
                    "overflow-hidden cursor-pointer rounded-[28px] border border-white/5 bg-zinc-900/40",
                    "hover:border-white/10 transition-all duration-300"
                  )}
                  tiltAmount={10}
                  onClick={() => setSelectedCard(card)}
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={card.url}
                      alt={card.name}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <p className="font-medium text-sm text-white truncate">
                      {card.name}
                    </p>
                    <Badge className="text-[10px] px-2.5 py-0.5 h-auto bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-medium capitalize">
                      {card.category}
                    </Badge>
                  </div>
                </Card3D>
              </motion.div>
            ))}
          </motion.div>

          {/* Empty State */}
          {displayedCards.length === 0 && (
            <Card3D className="border border-dashed border-zinc-800 bg-zinc-900/20 rounded-[40px]" tiltAmount={5}>
              <div className="flex flex-col items-center justify-center py-20 text-center px-6">
                <div className="relative mb-6">
                  <div className="h-24 w-24 rounded-full border border-dashed border-zinc-700 flex items-center justify-center">
                    <Images className="h-10 w-10 text-zinc-700" />
                  </div>
                  <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full" />
                </div>
                <h3 className="font-serif text-2xl text-zinc-400 mb-2">No cards in this category</h3>
                <p className="text-zinc-600 font-light max-w-xs">
                  Try selecting a different category to see more cards
                </p>
              </div>
            </Card3D>
          )}
        </div>
      </main>

      {/* Card Preview Dialog */}
      <Dialog open={!!selectedCard} onOpenChange={() => setSelectedCard(null)}>
        <DialogContent className="max-w-[90vw] sm:max-w-lg rounded-[32px] border-white/10 bg-zinc-900/95 backdrop-blur-xl p-0 overflow-hidden">
          <div className="relative">
            {selectedCard && (
              <>
                <div className="overflow-hidden">
                  <img
                    src={selectedCard.url}
                    alt={selectedCard.name}
                    className="w-full"
                  />
                </div>
                <div className="p-6 space-y-5">
                  <DialogHeader>
                    <DialogTitle className="font-serif text-2xl text-white">{selectedCard.name}</DialogTitle>
                  </DialogHeader>
                  <Badge className="text-xs px-3 py-1 h-auto bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-medium capitalize">
                    {selectedCard.category}
                  </Badge>
                  <div className="flex gap-3">
                    <Button
                      className="flex-1 gap-2 h-14 rounded-full bg-white text-black hover:bg-zinc-200 transition-all"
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
                      className="h-14 w-14 rounded-full shrink-0 border-white/10 bg-zinc-800 hover:bg-zinc-700 text-white"
                      onClick={() => window.open(selectedCard.url, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
