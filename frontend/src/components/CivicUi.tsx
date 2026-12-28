import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, ShieldCheck } from 'lucide-react';
import { notificationsApi } from '../services/api';
import type { NotificationDto } from '../types/gov';

export const CivicConnectLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="inline-flex items-center gap-2.5 select-none">
    <div className="relative w-10 h-10 rounded-xl bg-[#315B43] text-[#FFFFFF] flex items-center justify-center shadow-sm">
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1">
        <path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M2 20h20M12 3l9 7H3l9-7Z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="w-2 h-2 rounded-full bg-[#DDEBDD] absolute top-1 right-1 animate-pulse" />
    </div>
    {!compact && (
      <div className="leading-tight">
        <div className="font-display font-extrabold text-lg text-[#26352B]">
          Civic<span className="text-[#315B43]">Connect</span>
        </div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Public Services Demo Portal
        </div>
      </div>
    )}
  </div>
);

export const DemoDisclaimerBanner: React.FC = () => (
  <div className="bg-[#DDEBDD] text-[#26352B] border-b border-[#315B43]/15 text-[11px] py-1.5 px-4 text-center font-medium">
    <span className="inline-flex items-center gap-1.5">
      <ShieldCheck className="w-3.5 h-3.5 text-[#315B43] shrink-0" />
      <strong>Demonstration Platform:</strong> CivicConnect showcases simulated government workflows &amp; templates and does not submit legal requests to an official government agency.
    </span>
  </div>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    SUBMITTED: 'bg-amber-50 text-amber-800 border-amber-200',
    UNDER_REVIEW: 'bg-blue-50 text-blue-800 border-blue-200',
    DOCUMENTS_REQUIRED: 'bg-orange-50 text-orange-800 border-orange-200',
    APPROVED: 'bg-teal-50 text-teal-800 border-teal-200',
    COMPLETED: 'bg-[#DDEBDD] text-[#315B43] border-[#315B43]/30',
    REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
    CANCELLED: 'bg-slate-100 text-slate-600 border-slate-300',
    REPORTED: 'bg-amber-50 text-amber-800 border-amber-200',
    ACKNOWLEDGED: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    ASSIGNED: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    IN_PROGRESS: 'bg-blue-50 text-blue-800 border-blue-200',
    RESOLVED: 'bg-[#DDEBDD] text-[#315B43] border-[#315B43]/30',
    CLOSED: 'bg-slate-100 text-slate-700 border-slate-300',
    REOPENED: 'bg-orange-50 text-orange-800 border-orange-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const styles: Record<string, string> = {
    LOW: 'bg-slate-100 text-slate-700',
    MEDIUM: 'bg-sky-100 text-sky-800',
    HIGH: 'bg-orange-100 text-orange-800',
    CRITICAL: 'bg-rose-100 text-rose-800',
  };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-bold ${styles[priority] || 'bg-slate-100 text-slate-700'}`}>
      {priority}
    </span>
  );
};

export const NotificationBell: React.FC<{
  onOpenNotification?: (n: NotificationDto) => void;
}> = ({ onOpenNotification }) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationDto[]>([]);
  const [unread, setUnread] = useState(0);

  const load = async () => {
    try {
      const [list, count] = await Promise.all([notificationsApi.list(), notificationsApi.unreadCount()]);
      setItems(list);
      setUnread(count);
    } catch {
      // ignore transient error
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, []);

  const handleClick = async (n: NotificationDto) => {
    if (!n.read) {
      await notificationsApi.markRead(n.id);
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      setUnread((c) => Math.max(0, c - 1));
    }
    setOpen(false);
    onOpenNotification?.(n);
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => setOpen((o) => !o)}
        className="relative p-2.5 rounded-xl bg-[#DDEBDD]/60 hover:bg-[#DDEBDD] text-[#26352B] transition"
      >
        <Bell className="w-5 h-5 text-[#315B43]" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-[#F8F8F2] flex items-center justify-between">
            <span className="text-xs font-bold text-[#26352B]">Notifications ({unread} unread)</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={async () => {
                  await notificationsApi.markAllRead();
                  setItems((prev) => prev.map((x) => ({ ...x, read: true })));
                  setUnread(0);
                }}
                className="text-xs font-bold text-[#315B43] hover:underline inline-flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No notifications yet.</div>
            ) : (
              items.slice(0, 15).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleClick(n)}
                  className={`w-full text-left px-4 py-3 hover:bg-[#F8F8F2] transition flex gap-2.5 ${!n.read ? 'bg-[#DDEBDD]/35' : ''}`}
                >
                  <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${!n.read ? 'bg-[#315B43]' : 'bg-slate-300'}`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[#26352B] truncate">{n.title}</div>
                    <div className="text-xs text-slate-600 line-clamp-2 mt-0.5">{n.message}</div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      {new Date(n.createdAt).toLocaleString()} {n.referenceNumber ? `· ${n.referenceNumber}` : ''}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
