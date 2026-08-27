// Global API Configuration
const API_BASE_URL = window.ENV_API_URL || 'http://localhost:8080';

document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const storedUserRaw = localStorage.getItem('evoria_user');
  const currentUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;

  if (storedUserRaw) {
    try {
      const storedUser = JSON.parse(storedUserRaw);
      if (storedUser.name) {
        const nameElems = document.querySelectorAll('.user-name, h2');
        nameElems.forEach((el) => {
          if (el.tagName === 'H2' && el.textContent.includes('Welcome back')) {
            el.textContent = `Welcome back, ${storedUser.name.split(' ')[0]}! 👋`;
          }
        });
      }
    } catch (e) {}
  }

  // Theme Toggle Logic
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIcon = document.getElementById('themeIcon');
  const htmlElem = document.documentElement;

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = htmlElem.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      htmlElem.setAttribute('data-theme', newTheme);
      themeIcon.className = newTheme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
      localStorage.setItem('evoria_theme', newTheme);
    });
  }

  const savedTheme = localStorage.getItem('evoria_theme');
  if (savedTheme) {
    htmlElem.setAttribute('data-theme', savedTheme);
    if (themeIcon) themeIcon.className = savedTheme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  }

  // Wishlist Storage Sync Helper
  const getStoredWishlist = () => {
    const raw = localStorage.getItem('evoria_wishlist');
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    return [
      {
        id: '102',
        title: 'Global AI & Web3 Innovators Summit',
        image: '../assets/tech_conf.png',
        date: 'Nov 02, 2026',
        venue: 'Silicon Tech Convention Center',
        price: '₹149'
      }
    ];
  };

  const saveStoredWishlist = (items) => {
    localStorage.setItem('evoria_wishlist', JSON.stringify(items));
  };

  const addNotification = (title, message, type = 'wishlist') => {
    const raw = localStorage.getItem('evoria_notifications');
    let list = [];
    if (raw) {
      try { list = JSON.parse(raw); } catch (e) {}
    }
    list.unshift({
      id: 'n-' + Date.now(),
      type,
      title,
      message,
      time: 'Just now',
      unread: true
    });
    localStorage.setItem('evoria_notifications', JSON.stringify(list));
  };

  // Sync Stat Card Counter
  const updateWishlistStatCard = () => {
    const statWishlist = document.getElementById('statWishlist');
    if (statWishlist) {
      const items = getStoredWishlist();
      statWishlist.textContent = items.length;
    }
  };

  updateWishlistStatCard();

  // Sync Initial Active Heart States
  const wishlistBtns = document.querySelectorAll('.wishlist-btn');
  fetch(`${API_BASE_URL}/events`)
    .then((response) => response.ok ? response.json() : [])
    .then((events) => {
      document.querySelectorAll('.event-card').forEach((card) => {
        const title = card.querySelector('.event-title')?.textContent.trim();
        const event = events.find((item) => item.title === title);
        if (event) card.dataset.eventId = event.id;
      });
    })
    .catch(() => {});

  wishlistBtns.forEach((btn) => {
    const card = btn.closest('.event-card');
    if (card) {
      const titleElem = card.querySelector('.event-title');
      if (titleElem) {
        const title = titleElem.textContent.trim();
        const storedList = getStoredWishlist();
        const exists = storedList.some(item => item.title === title);
        btn.classList.toggle('active', exists);
      }
    }
  });

  // Global Click Listener for Wishlist Heart Toggle
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.wishlist-btn');
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();

    const card = btn.closest('.event-card');
    if (!card) return;

    const titleElem = card.querySelector('.event-title');
    const title = titleElem ? titleElem.textContent.trim() : 'Event';
    let storedList = getStoredWishlist();
    const existingIdx = storedList.findIndex(item => item.title === title);

    if (existingIdx >= 0) {
      storedList.splice(existingIdx, 1);
      btn.classList.remove('active');
    } else {
      const imgElem = card.querySelector('.event-img');
      const image = imgElem ? imgElem.getAttribute('src') : '../assets/music_fest.png';
      const dateElem = card.querySelector('.event-meta div:nth-child(1)');
      const dateText = dateElem ? dateElem.textContent.trim() : 'Oct 15, 2026';
      const venueElem = card.querySelector('.event-meta div:nth-child(2)');
      const venueText = venueElem ? venueElem.textContent.trim() : 'Cyber Arena';
      const priceElem = card.querySelector('.event-price');
      const priceText = priceElem ? priceElem.textContent.trim() : '$89';

      storedList.push({
        id: 'ev-' + Date.now(),
        title,
        image,
        date: dateText,
        venue: venueText,
        price: priceText
      });
      btn.classList.add('active');
      addNotification('Saved to Wishlist', `"${title}" was added to your Wishlist Board.`, 'wishlist');
    }

    saveStoredWishlist(storedList);
    updateWishlistStatCard();

    try {
      const eventId = Number(card.dataset.eventId);
      if (!eventId || !currentUser?.id) return;
      await fetch(existingIdx >= 0 ? `${API_BASE_URL}/wishlist/event/${eventId}` : `${API_BASE_URL}/wishlist`, {
        method: existingIdx >= 0 ? 'DELETE' : 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: existingIdx >= 0 ? undefined : JSON.stringify({ eventId })
      });
    } catch (err) {}
  });

  // Ticket Modal Toggle
  const ticketModal = document.getElementById('ticketModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const viewTicketBtns = document.querySelectorAll('.view-ticket-btn');

  viewTicketBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (ticketModal) ticketModal.classList.add('active');
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', () => {
      if (ticketModal) ticketModal.classList.remove('active');
    });
  }

  // -------------------------------------------------------------
  // EVENT CALENDAR DATE CLICK HANDLER & SIDE PANEL RENDERING
  // -------------------------------------------------------------
  const calGrid = document.getElementById("dashboardCalendarGrid");
  const calTitle = document.getElementById("calSelectedDateTitle");
  const calEventsList = document.getElementById("calEventsList");

  let calendarEvents = [];

  function formatTime12Hour(timeStr) {
    if (!timeStr) return "08:00 PM";
    if (/am|pm/i.test(timeStr)) return timeStr;
    const parts = timeStr.split(":");
    if (parts.length < 2) return timeStr;
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1].substring(0, 2);
    if (isNaN(hours)) return timeStr;
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedHours = hours < 10 ? "0" + hours : hours;
    return `${formattedHours}:${minutes} ${ampm}`;
  }

  function markCalendarEventDays() {
    if (!calGrid) return;
    const dayCells = calGrid.querySelectorAll(".cal-day");

    dayCells.forEach(cell => cell.classList.remove("has-event"));

    calendarEvents.forEach(e => {
      if (!e.eventDate) return;
      const parts = e.eventDate.split("-");
      const dayNum = parseInt(parts[parts.length - 1], 10);

      dayCells.forEach(cell => {
        const cellDay = parseInt(cell.textContent.trim(), 10);
        if (cellDay === dayNum) {
          cell.classList.add("has-event");
        }
      });
    });
  }

  async function loadCalendarEvents() {
    try {
      const response = await fetch(`${API_BASE_URL}/events`);
      if (response.ok) {
        const events = await response.json();
        if (events && events.length > 0) {
          calendarEvents = events.filter(e => (e.status || "UPCOMING") !== "COMPLETED" && (e.status || "UPCOMING") !== "CANCELLED");
        }
      }
    } catch (e) {}

    if (!calendarEvents.length) {
      calendarEvents = [
        { id: 1, title: "Neon Symphony Electronic Night", ticketPrice: 89, eventDate: "2026-10-15", eventTime: "20:00", venueName: "Cyber Arena", categoryName: "Music", imageUrl: "../assets/music_fest.png" },
        { id: 2, title: "Global AI & Web3 Innovators Summit", ticketPrice: 149, eventDate: "2026-11-02", eventTime: "09:30", venueName: "Silicon Tech Convention Center", categoryName: "Conference", imageUrl: "../assets/tech_conf.png" },
        { id: 3, title: "International Culinary & Wine Tasting", ticketPrice: 120, eventDate: "2026-11-20", eventTime: "18:00", venueName: "Grand Palais", categoryName: "Food", imageUrl: "../assets/food_fest.png" }
      ];
    }

    markCalendarEventDays();
    renderCalendarDateEvents("15");
  }

  function renderCalendarDateEvents(dayNum) {
    if (!calEventsList) return;

    if (calTitle) {
      calTitle.innerHTML = `<i class="fa-solid fa-calendar-day" style="color:var(--amber);"></i> Events on Day ${dayNum}`;
    }

    const matching = calendarEvents.filter(e => {
      if (!e.eventDate) return false;
      const parts = e.eventDate.split("-");
      const eventDay = parseInt(parts[parts.length - 1], 10);
      return eventDay === parseInt(dayNum, 10);
    });

    if (!matching.length) {
      calEventsList.innerHTML = `
        <div style="text-align:center; padding:36px 20px; background:rgba(0,0,0,0.2); border:1px dashed var(--border-card); border-radius:14px;">
          <i class="fa-solid fa-calendar-xmark" style="font-size:32px; color:var(--text-muted); margin-bottom:10px;"></i>
          <div style="font-size:14px; font-weight:700;">No Events Scheduled on Day ${dayNum}</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">Try clicking another date on the calendar grid!</div>
        </div>
      `;
      return;
    }

    calEventsList.innerHTML = matching.map(e => {
      const id = e.id || e.eventId || 1;
      const title = e.title || "Live Event";
      const price = e.ticketPrice || 89;
      const venue = e.venueName || e.venue || "Cyber Arena";
      const time = formatTime12Hour(e.eventTime);
      const img = e.imageUrl || "../assets/music_fest.png";

      return `
        <div class="event-card" style="background:rgba(0,0,0,0.3); border:1px solid var(--border-card); border-radius:14px; padding:14px; display:flex; gap:14px; align-items:center;">
          <img src="${img}" style="width:70px; height:70px; border-radius:10px; object-fit:cover;" onerror="this.src='../assets/music_fest.png'">
          <div style="flex:1;">
            <div style="font-size:14px; font-weight:800; color:#FFF;">${title}</div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:3px;"><i class="fa-solid fa-clock" style="color:var(--primary-light);"></i> ${time} | ${venue}</div>
            <div style="font-size:15px; font-weight:800; color:var(--amber); margin-top:4px;">₹${price}</div>
          </div>
          <button type="button" class="btn-sm btn-primary cal-book-btn" data-event-id="${id}" data-title="${title}">Book Now</button>
        </div>
      `;
    }).join("");

    calEventsList.querySelectorAll(".cal-book-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const eventId = Number(btn.dataset.eventId);
        const title = btn.dataset.title || "Event";

        let bookingId = null;
        if (token && currentUser) {
          try {
            const res = await fetch(`${API_BASE_URL}/bookings`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(token ? { "Authorization": `Bearer ${token}` } : {})
              },
              body: JSON.stringify({ eventId, ticketCount: 1 })
            });
            if (res.ok) {
              const b = await res.json();
              bookingId = b.bookingId || b.id;
            }
          } catch (err) {}
        }
        if (!bookingId) bookingId = String(Date.now()).slice(-6);

        // Find the event to get its organizerEmail for cross-dashboard matching
        const calEventObj = calendarEvents.find(ev => String(ev.id) === String(eventId));

        const localBooking = {
          id: bookingId,
          bookingId: bookingId,
          eventId: eventId,
          eventTitle: title,
          eventName: title,
          totalAmount: calEventObj?.ticketPrice || 89,
          venueName: calEventObj?.venueName || calEventObj?.venue || "Cyber Arena",
          eventDate: calEventObj?.eventDate || "2026-10-15",
          ticketCount: 1,
          bookingStatus: "CONFIRMED",
          userId: currentUser?.id || currentUser?.userId || null,
          userEmail: currentUser?.email || localStorage.getItem("email") || null,
          userName: currentUser?.fullName || currentUser?.name || "Verified Guest",
          organizerEmail: calEventObj?.organizerEmail || "organizer@evoria.com"
        };

        const rawBookings = localStorage.getItem("evoria_bookings");
        let bList = [];
        if (rawBookings) {
          try { bList = JSON.parse(rawBookings); } catch (e) {}
        }
        if (!bList.some(existing => String(existing.id || existing.bookingId) === String(bookingId))) {
          bList.unshift(localBooking);
        }
        localStorage.setItem("evoria_bookings", JSON.stringify(bList));

        addNotification("Booking Confirmed", `Ticket for "${title}" booked via Calendar.`, "booking");
        alert(`Booked ticket for "${title}"! Redirecting to payment...`);
        window.location.href = `mock-payment.html?bookingId=${encodeURIComponent(bookingId)}`;
      });
    });
  }

  if (calGrid) {
    calGrid.addEventListener("click", (e) => {
      const dayCell = e.target.closest(".cal-day");
      if (!dayCell) return;

      calGrid.querySelectorAll(".cal-day").forEach(c => c.classList.remove("active"));
      dayCell.classList.add("active");

      const dayNum = dayCell.textContent.trim();
      renderCalendarDateEvents(dayNum);
    });
  }

  // -------------------------------------------------------------
  // CATEGORY CHIP FILTER — filter Recommended Events by category
  // -------------------------------------------------------------
  const categoryChipsContainer = document.getElementById("categoryChips");
  const recommendedGrid = document.getElementById("recommendedEventsGrid");

  if (categoryChipsContainer && recommendedGrid) {
    categoryChipsContainer.addEventListener("click", (e) => {
      const chip = e.target.closest(".category-chip");
      if (!chip) return;

      // Toggle active state
      categoryChipsContainer.querySelectorAll(".category-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");

      const selectedCat = (chip.dataset.cat || "All").toLowerCase().trim();

      // Show/hide event cards based on category badge text
      recommendedGrid.querySelectorAll(".event-card").forEach(card => {
        const badge = card.querySelector(".event-badge");
        const cardCat = badge ? badge.textContent.toLowerCase().trim() : "";

        if (selectedCat === "all" || cardCat === selectedCat) {
          card.style.display = "";
        } else {
          card.style.display = "none";
        }
      });
    });
  }

  loadCalendarEvents();
});
