"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { MessageLog } from "@/lib/types";
import { getMessageLogs } from "@/lib/storage";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle, XCircle, Clock, History, Filter } from "lucide-react";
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
      <Badge variant={variants[status]} className="capitalize">
        {status}
      </Badge>
    );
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
                Message History
              </h1>
              <p className="text-muted-foreground mt-1">
                Track all your birthday messages
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-3"
          >
            {filteredLogs.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                    <History className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">No messages yet</h3>
                  <p className="text-muted-foreground max-w-sm">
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
                  transition={{ delay: index * 0.05 }}
                >
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {log.imageUsed && (
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                            <img
                              src={log.imageUsed}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {getStatusIcon(log.status)}
                            <h3 className="font-semibold">{log.contactName}</h3>
                            {getStatusBadge(log.status)}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {format(
                              new Date(log.sentAt),
                              "MMM d, yyyy 'at' h:mm a"
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground line-clamp-2 bg-muted/50 rounded-lg p-3">
                            {log.messagePreview}
                          </p>
                          {log.errorMessage && (
                            <p className="text-sm text-destructive mt-2">
                              Error: {log.errorMessage}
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
