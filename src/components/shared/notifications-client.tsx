"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/utils/format";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string | Date;
}

export function NotificationsClient({
  initialNotifications,
}: {
  initialNotifications: NotificationItem[];
}) {
  const [items, setItems] = useState<NotificationItem[]>(initialNotifications);
  const [loading, setLoading] = useState(false);

  const unreadCount = items.filter((i) => !i.isRead).length;

  const markRead = async (notificationId: string) => {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === notificationId ? { ...item, isRead: true } : item
        )
      );
    }
  };

  const markAllRead = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (res.ok) {
        setItems((prev) => prev.map((i) => ({ ...i, isRead: true })));
        toast.success("All notifications marked as read.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Notifications</CardTitle>
          <p className="text-xs text-muted mt-0.5">
            {unreadCount} unread updates
          </p>
        </div>
        {unreadCount > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={markAllRead}
          >
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </Button>
        ) : null}
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            description="Status updates for internship approvals, team invitations, and weekly reports will appear here."
          />
        ) : (
          <div className="divide-y divide-hairline">
            {items.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 ${
                  item.isRead ? "opacity-80" : ""
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {!item.isRead ? (
                      <span className="h-2.5 w-2.5 rounded-full border border-[#1E293B] bg-[#7C3AED]" />
                    ) : null}
                    <p className="font-heading text-[14px] font-bold text-[#1E293B]">
                      {item.title}
                    </p>
                    <Badge tone={item.isRead ? "neutral" : "info"}>
                      {item.type.replaceAll("_", " ")}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted">{item.message}</p>
                  <p className="text-xs text-dim">
                    {formatDateTime(item.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.linkUrl ? (
                    <Link
                      href={item.linkUrl}
                      className="inline-flex h-9 items-center rounded-full border-2 border-[#1E293B] bg-white px-3.5 font-heading text-xs font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] hover:bg-[#FBBF24] transition-colors"
                    >
                      Open
                    </Link>
                  ) : null}
                  {!item.isRead ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => markRead(item.id)}
                    >
                      Mark read
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
