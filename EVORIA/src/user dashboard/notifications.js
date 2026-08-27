const API_BASE_URL = window.ENV_API_URL || 'http://localhost:5000/api';

const defaultNotifications = [
  {
    id: 'n1',
    type: 'booking',
    title: 'Booking Confirmed',
    message: 'Neon Symphony Electronic Night VIP tickets have been issued to your digital wallet.',
    time: '10 mins ago',
    unread: true
  },
  {
    id: 'n2',
    type: 'wishlist',
    title: 'Saved to Wishlist Board',
    message: 'Global AI & Web3 Innovators Summit was saved to your Wishlist Board.',
    time: '1 hour ago',
    unread: true
  },
  {
    id: 'n3',
    type: 'event',
    title: 'Upcoming Event Reminder',
    message: 'Neon Symphony starts in 3 days. Venue gates open at 07:30 PM.',
    time: '1 day ago',
    unread: false
  }
];

document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('evoria_user') || 'null');
  const notifList = document.getElementById('notifList');
  const emptyNotif = document.getElementById('emptyNotif');
  const markAllReadBtn = document.getElementById('markAllReadBtn');

  const getStoredNotifications = () => {
    const raw = localStorage.getItem('evoria_notifications');
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    localStorage.setItem('evoria_notifications', JSON.stringify(defaultNotifications));
    return defaultNotifications;
  };

  const saveNotifications = (list) => {
    localStorage.setItem('evoria_notifications', JSON.stringify(list));
  };

  const getIconForType = (type) => {
    switch (type) {
      case 'booking':
        return `<div class="notif-icon-wrap" style="background:rgba(16,185,129,0.15); color:#10B981;"><i class="fa-solid fa-circle-check"></i></div>`;
      case 'wishlist':
        return `<div class="notif-icon-wrap" style="background:rgba(244,63,94,0.15); color:#F43F5E;"><i class="fa-solid fa-heart"></i></div>`;
      case 'coupon':
        return `<div class="notif-icon-wrap" style="background:rgba(245,158,11,0.15); color:#F59E0B;"><i class="fa-solid fa-ticket"></i></div>`;
      default:
        return `<div class="notif-icon-wrap" style="background:rgba(139,92,246,0.15); color:#8B5CF6;"><i class="fa-solid fa-bell"></i></div>`;
    }
  };

  const renderNotifications = (items) => {
    notifList.innerHTML = '';

    if (!items || items.length === 0) {
      notifList.style.display = 'none';
      emptyNotif.style.display = 'flex';
      return;
    }

    notifList.style.display = 'flex';
    emptyNotif.style.display = 'none';

    items.forEach((n) => {
      const card = document.createElement('div');
      card.className = `notif-card ${n.unread ? 'unread' : ''}`;
      card.innerHTML = `
        <div style="display:flex; align-items:center; gap:16px;">
          ${getIconForType(n.type)}
          <div>
            <h4 style="font-size:15px; font-weight:700;">${n.title}</h4>
            <p style="font-size:13px; color:var(--text-muted); margin-top:2px;">${n.message}</p>
          </div>
        </div>
        <div style="font-size:11.5px; color:var(--text-muted); white-space:nowrap;">${n.time}</div>
      `;
      notifList.appendChild(card);
    });
  };

  // Load from Backend API Endpoint GET /api/notifications (keeping exact backend URL intact)
  const fetchNotificationsFromAPI = async () => {
    try {
      if (!user?.id) throw new Error('Please sign in again.');
      const response = await fetch(`${API_BASE_URL}/notifications/user/${user.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const notifications = data.map((item) => ({
            id: item.notificationId,
            type: (item.notificationType || 'event').toLowerCase(),
            title: item.title,
            message: item.message,
            time: '',
            unread: !item.read
          }));
          saveNotifications(notifications);
          renderNotifications(notifications);
          return;
        }
      }
    } catch (err) {
      console.warn('Backend GET /notifications fallback to local store:', err);
    }
    renderNotifications(getStoredNotifications());
  };

  fetchNotificationsFromAPI();

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', async () => {
      let current = getStoredNotifications();
      current = current.map(item => ({ ...item, unread: false }));
      saveNotifications(current);
      renderNotifications(current);

      try {
        await fetch(`${API_BASE_URL}/notifications/read-all`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch (e) {}
    });
  }
});
