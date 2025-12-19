"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { ImmersiveBackground } from "@/components/immersive-background";
import { Card3D } from "@/components/card-3d";
import { MessageLog } from "@/lib/types";
import { getMessageLogs } from "@/lib/storage";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle, XCircle, Clock, History, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function HistoryPage() {
  const [logs, setLogs] = useState<MessageLog[]>([]);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const loadLogs = async () => {
      const data = await getMessageLogs();
      setLogs(data);
    };
    loadLogs();
  }, []);

  const filteredLogs =
    filter === "all" ? logs : logs.filter((log) => log.status === filter);

  const getStatusIcon = (status: MessageLog["status"]) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="h-4 w-4 text-emerald-400" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-rose-400" />;
      case "pending":
        return <Clock className="h-4 w-4 text-amber-400" />;
    }
  };

  const getStatusBadge = (status: MessageLog["status"]) => {
    const styles: Record<string, string> = {
      sent: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      failed: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    };
    return (
      <Badge className={cn("capitalize text-[10px] px-2.5 py-0.5 h-auto font-medium", styles[status])}>
        {status}
      </Badge>
    );
  };

  const sentCount = logs.filter(l => l.status === "sent").length;
  const failedCount = logs.filter(l => l.status === "failed").length;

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
              <span>Message Archive</span>
            </motion.div>
            
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-4"
              >
                <h1 className="font-serif text-5xl md:text-7xl font-light tracking-tight text-white leading-[0.9]">
                  Message<br />
                  <span className="italic font-normal text-indigo-500">History</span>
                </h1>
                <p className="text-zinc-500 text-lg font-light max-w-md leading-relaxed">
                  <span className="text-white font-normal">{logs.length}</span> messages in your archive
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-12"
              >
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Delivered</p>
                  <p className="text-4xl font-serif text-emerald-400">{sentCount}</p>
                </div>
                <div className="h-12 w-[1px] bg-zinc-800" />
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Failed</p>
                  <p className="text-4xl font-serif text-rose-400">{failedCount}</p>
                </div>
              </motion.div>
            </div>
          </header>

          {/* Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-10"
          >
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-40 h-12 rounded-full bg-zinc-900/50 border-white/5 focus:ring-indigo-500/50 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-white/10 bg-zinc-900/95 backdrop-blur-xl">
                <SelectItem value="all" className="rounded-xl text-zinc-300 focus:bg-white/5 focus:text-white">All Messages</SelectItem>
                <SelectItem value="sent" className="rounded-xl text-zinc-300 focus:bg-white/5 focus:text-white">Sent</SelectItem>
                <SelectItem value="failed" className="rounded-xl text-zinc-300 focus:bg-white/5 focus:text-white">Failed</SelectItem>
                <SelectItem value="pending" className="rounded-xl text-zinc-300 focus:bg-white/5 focus:text-white">Pending</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>

          {/* Messages List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            {filteredLogs.length === 0 ? (
              <Card3D className="border border-dashed border-zinc-800 bg-zinc-900/20 rounded-[40px]" tiltAmount={5}>
                <div className="flex flex-col items-center justify-center py-20 text-center px-6">
                  <div className="relative mb-6">
                    <div className="h-24 w-24 rounded-full border border-dashed border-zinc-700 flex items-center justify-center">
                      <History className="h-10 w-10 text-zinc-700" />
                    </div>
                    <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full" />
                  </div>
                  <h3 className="font-serif text-2xl text-zinc-400 mb-2">No messages yet</h3>
                  <p className="text-zinc-600 font-light max-w-xs">
                    {filter === "all"
                      ? "Your sent birthday messages will appear here"
                      : `No ${filter} messages found`}
                  </p>
                </div>
              </Card3D>
            ) : (
              filteredLogs.map((log, index) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <div className={cn(
                    "p-5 rounded-[28px] border border-white/5 bg-zinc-900/40 backdrop-blur-xl",
                    "hover:border-white/10 hover:bg-zinc-900/60 transition-all duration-300"
                  )}>
                    <div className="flex items-start gap-4">
                      {log.imageUsed ? (
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white/10">
                          <img
                            src={log.imageUsed}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="h-14 w-14 shrink-0 flex items-center justify-center rounded-2xl bg-zinc-800/50 border border-white/5">
                          {getStatusIcon(log.status)}
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-white text-base truncate">{log.contactName}</h3>
                          {getStatusBadge(log.status)}
                        </div>
                        <p className="text-xs text-zinc-500 mb-3 flex items-center gap-1.5">
                          <MessageCircle className="h-3 w-3" />
                          {format(
                            new Date(log.sentAt),
                            "MMM d, yyyy 'at' h:mm a"
                          )}
                        </p>
                        <div className="p-4 rounded-2xl bg-zinc-800/30 border border-white/5">
                          <p className="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                            {log.messagePreview}
                          </p>
                        </div>
                        {log.errorMessage && (
                          <p className="text-xs text-rose-400 mt-3 flex items-center gap-1.5">
                            <XCircle className="h-3 w-3" />
                            {log.errorMessage}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
