export type NotificationType =
  | "info" | "success" | "warning" | "error" | "match" | "payment";

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type?: NotificationType;
  actionUrl?: string;
  isRead?: boolean;
  createdAt?: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

/** Load both notification data and its unread count without changing UI state. */
export async function loadNotifications(accessToken: string | null, signal: AbortSignal) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const [response, countResponse] = await Promise.all([
    fetch(`${API_BASE_URL}/notifications/user`, { headers, signal }),
    fetch(`${API_BASE_URL}/notifications/unread-count`, { headers, signal }),
  ]);
  const [data, countData] = await Promise.all([
    response.json().catch(() => ({})),
    countResponse.json().catch(() => ({})),
  ]);
  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || "We couldn't load your notifications.");
  }
  if (!countResponse.ok || countData?.success === false) {
    throw new Error(countData?.message || "We couldn't load your unread notifications.");
  }
  return {
    notifications: (data?.data?.notifications || []) as NotificationItem[],
    unreadCount: Number(countData?.data?.unreadCount || 0),
  };
}
