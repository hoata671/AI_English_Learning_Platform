import { Bell } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { getNotifications, markAllNotificationsRead } from "../../services/notificationService";

function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState("idle");
  const unreadCount = useMemo(() => notifications.filter((item) => !item.isRead).length, [notifications]);

  const loadNotifications = () => {
    setStatus("loading");
    getNotifications()
      .then((data) => {
        setNotifications(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleToggle = () => {
    setIsOpen((current) => !current);
    if (!isOpen) {
      loadNotifications();
    }
  };

  const handleReadAll = async () => {
    await markAllNotificationsRead();
    loadNotifications();
  };

  return (
    <div className="relative">
      <button
        className="relative grid h-11 w-11 place-items-center rounded-2xl border border-line bg-white text-muted transition hover:border-primary hover:text-ink"
        onClick={handleToggle}
        type="button"
      >
        <Bell size={19} />
        {unreadCount ? (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-13 z-50 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="text-sm font-black text-ink">Notifications</p>
              <p className="text-xs text-muted">{unreadCount} unread</p>
            </div>
            <button className="text-xs font-bold text-brand-700" onClick={handleReadAll} type="button">
              Mark all read
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto p-2">
            {status === "loading" ? <p className="p-3 text-sm text-muted">Loading notifications...</p> : null}
            {status !== "loading" && !notifications.length ? (
              <p className="p-5 text-center text-sm text-muted">Chưa có thông báo mới</p>
            ) : null}
            {notifications.map((item) => (
              <div className={`rounded-2xl p-3 ${item.isRead ? "bg-white" : "bg-primary/10"}`} key={item.id}>
                <p className="text-sm font-black text-ink">{item.title}</p>
                <p className="mt-1 text-sm leading-5 text-muted">{item.message}</p>
                <p className="mt-2 text-xs text-muted">{new Date(item.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default NotificationDropdown;

