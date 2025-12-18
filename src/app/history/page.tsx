"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { MessageLog } from "@/lib/types";
import { getMessageLogs } from "@/lib/storage";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle, XCircle, Clock, History } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function HistoryPage() {
  const [logs, setLogs] = useState<MessageLog[]>([]);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    setLogs(getMessageLogs());
  }, []);

  const filteredLogs =
    filter === "all" ? logs : logs.filter((log) => log.status === filter);

  const getStatusIcon = (status: MessageLog["status"]) => {
    switch (status) {
      case "sent":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-destructive" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: MessageLog["status"]) => {
    const variants: Record<string, "default" | "destructive" | "secondary"> = {
      sent: "default",
      failed: "destructive",
      pending: "secondary",
    };
    return (
      <Badge variant={variants[status]} className="capitalize text-[10px] px-1.5 py-0 h-5">
        {status}
      </Badge>
    );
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
                    History
                  </span>
                </h1>
                <p className="text-muted-foreground text-sm mt-0.5">
                  {logs.length} messages
                </p>
              </div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-28 h-10 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-2"
          >
            {filteredLogs.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted mb-3">
                    <History className="h-7 w-7 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold mb-1">No messages yet</h3>
                  <p className="text-muted-foreground text-sm max-w-xs">
                    {filter === "all"
                      ? "Your sent birthday messages will appear here"
                      : `No ${filter} messages found`}
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredLogs.map((log, index) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <Card className="active:scale-[0.99] transition-transform">
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        {log.imageUsed && (
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                            <img
                              src={log.imageUsed}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        {!log.imageUsed && (
                          <div className="h-12 w-12 shrink-0 flex items-center justify-center rounded-xl bg-muted">
                            {getStatusIcon(log.status)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <h3 className="font-semibold text-sm truncate">{log.contactName}</h3>
                            {getStatusBadge(log.status)}
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">
                            {format(
                              new Date(log.sentAt),
                              "MMM d, yyyy 'at' h:mm a"
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2 bg-muted/50 rounded-lg p-2">
                            {log.messagePreview}
                          </p>
                          {log.errorMessage && (
                            <p className="text-xs text-destructive mt-1">
                              {log.errorMessage}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
