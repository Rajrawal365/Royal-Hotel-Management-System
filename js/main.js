/* =============================================
   ROYAL HOTEL BOOKING SYSTEM — MAIN SCRIPT
   ============================================= */

'use strict';

// ─── CONSTANTS ───────────────────────────────
const PROMO_CODES = {
  ROYAL20:  { discount: 0.20, label: '20% off applied!' },
  SUITE10:  { discount: 0.10, label: '10% off applied!' },
  WELCOME5: { discount: 0.05, label: '5% Welcome discount!' },
};
const GST_RATE     = 0.18;
const SERVICE_RATE = 0.05;

const ROOMS = [
  {
    id: 'deluxe',
    name: 'Deluxe Room',
    price: 3000,
    guests: 2,
    desc: 'Elegantly appointed room with city views, king bed, and premium amenities for the discerning traveller.',
    amenities: ['🛏 King Bed', '🌆 City View', '📶 Free WiFi', '🛁 Bathtub'],
    badge: 'Best Value',
    img: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80',
  },
  {
    id: 'premium',
    name: 'Premium Suite',
    price: 5000,
    guests: 4,
    desc: 'Expansive luxury suite with panoramic views, private lounge, butler service and exclusive spa access.',
    amenities: ['🛏 Twin King', '🏙 Panorama', '🍾 Mini Bar', '💆 Spa Access'],
    badge: 'Most Popular',
    img: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80',
  },
  {
    id: 'presidential',
    name: 'Presidential Suite',
    price: 12000,
    guests: 6,
    desc: 'The pinnacle of luxury — full floor suite, private terrace, dedicated chef, and personalised concierge.',
    amenities: ['🏛 Full Floor', '🌇 Terrace', '👨‍🍳 Private Chef', '🚗 Limo Service'],
    badge: 'Exclusive',
    img: 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?w=600&q=80',
  },
];

// ─── GLOBAL STATE ─────────────────────────────
let selectedRoom    = null;
let appliedPromo    = null;
let currentDiscount = 0;

// ─── DOM READY ────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  renderRooms();
  initBookingForm();
  initScrollAnimations();
  initBillPanel();

  initParking();

});

// ─── NAVBAR ──────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  hamburger?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
  });

  // Close menu when a link is clicked
  navLinks?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// ─── RENDER ROOM CARDS ────────────────────────
function renderRooms() {
  const grid = document.getElementById('roomsGrid');
  if (!grid) return;

  grid.innerHTML = ROOMS.map(room => `
    <div class="room-card fade-up" data-room="${room.id}" onclick="selectRoom('${room.id}')">
      <span class="room-badge">${room.badge}</span>
      <div class="room-img-wrap">
        <img src="${room.img}" alt="${room.name}" loading="lazy">
        <div class="room-overlay"></div>
      </div>
      <div class="room-body">
        <h3 class="room-name">${room.name}</h3>
        <p class="room-desc">${room.desc}</p>
        <div class="room-amenities">
          ${room.amenities.map(a => `<span class="amenity">${a}</span>`).join('')}
        </div>
        <div class="room-footer">
          <div class="room-price">
            <span class="price-val">₹${room.price.toLocaleString('en-IN')}</span>
            <span class="price-night">/night</span>
          </div>
          <button class="btn-select-room" onclick="selectRoom('${room.id}')">Select Room</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ─── SELECT ROOM ──────────────────────────────
window.selectRoom = function(id) {
  selectedRoom = ROOMS.find(r => r.id === id);
  if (!selectedRoom) return;

  // Update card styles
  document.querySelectorAll('.room-card').forEach(card => {
    card.classList.toggle('selected', card.dataset.room === id);
    const btn = card.querySelector('.btn-select-room');
    if (btn) btn.textContent = card.dataset.room === id ? '✓ Selected' : 'Select Room';
  });

  // Update select dropdown if exists
  const sel = document.getElementById('roomType');
  if (sel) sel.value = id;

  updateBill();

  // Smooth scroll to booking form on mobile
  if (window.innerWidth < 768) {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  showToast(`${selectedRoom.name} selected!`, 'success');
};

// ─── BOOKING FORM ─────────────────────────────
function initBookingForm() {
  const form     = document.getElementById('bookingForm');
  const checkIn  = document.getElementById('checkIn');
  const checkOut = document.getElementById('checkOut');
  const roomType = document.getElementById('roomType');
  const promoBtn = document.getElementById('applyPromo');

  if (!form) return;

  // Set min date to today
  const today = new Date().toISOString().split('T')[0];
  if (checkIn)  { checkIn.min  = today; checkIn.value  = ''; }
  if (checkOut) { checkOut.min = today; checkOut.value = ''; }

  // Date change listeners
  checkIn?.addEventListener('change', () => {
    if (checkOut) {
      const nextDay = new Date(checkIn.value);
      nextDay.setDate(nextDay.getDate() + 1);
      checkOut.min   = nextDay.toISOString().split('T')[0];
      if (checkOut.value && checkOut.value <= checkIn.value) checkOut.value = '';
    }
    updateBill();
  });
  checkOut?.addEventListener('change', updateBill);

  // Room type change
  roomType?.addEventListener('change', () => {
    selectedRoom = ROOMS.find(r => r.id === roomType.value) || null;
    document.querySelectorAll('.room-card').forEach(c => {
      c.classList.toggle('selected', c.dataset.room === roomType.value);
    });
    updateBill();
  });

  // Promo
  promoBtn?.addEventListener('click', applyPromoCode);
  document.getElementById('promoCode')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') applyPromoCode();
  });

  // Form submit
  form.addEventListener('submit', handleBookingSubmit);

  // Live validation on blur
  form.querySelectorAll('.form-input, .form-select').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      field.classList.remove('error');
      const errEl = document.getElementById(`${field.id}Error`);
      if (errEl) errEl.textContent = '';
      updateBill();
    });
  });
}

// ─── PROMO CODE ───────────────────────────────
function applyPromoCode() {
  const input   = document.getElementById('promoCode');
  const msg     = document.getElementById('promoMsg');
  if (!input || !msg) return;

  const code  = input.value.trim().toUpperCase();
  const promo = PROMO_CODES[code];

  if (promo) {
    appliedPromo    = code;
    currentDiscount = promo.discount;
    msg.textContent = `✓ ${promo.label}`;
    msg.className   = 'promo-msg success';
    input.style.borderColor = 'var(--success)';
  } else {
    appliedPromo    = null;
    currentDiscount = 0;
    msg.textContent = code ? 'Invalid promo code.' : 'Enter a promo code.';
    msg.className   = 'promo-msg error';
    input.style.borderColor = '';
  }
  updateBill();
}

// ─── BILL CALCULATION ─────────────────────────
function initBillPanel() {
  const bill = document.getElementById('billCard');
  if (!bill) return;
  bill.innerHTML = `
    <div class="bill-title">📋 Booking Summary</div>
    <div class="bill-placeholder">
      <div class="bill-placeholder-icon">🏨</div>
      Select a room and enter dates to see your bill breakdown.
    </div>`;
}

function updateBill() {
  const bill     = document.getElementById('billCard');
  if (!bill) return;

  const room     = selectedRoom;
  const checkIn  = document.getElementById('checkIn')?.value;
  const checkOut = document.getElementById('checkOut')?.value;

  if (!room || !checkIn || !checkOut) {
    initBillPanel();
    return;
  }

  const nights    = Math.max(1, daysBetween(checkIn, checkOut));
  const base      = room.price * nights;
  const gst       = Math.round(base * GST_RATE);
  const service   = Math.round(base * SERVICE_RATE);
  const discount  = Math.round((base + gst + service) * currentDiscount);
  let parkingCost = 0;

if(document.getElementById("parkingRequired")?.value === "yes"){

    const vehicle =
    document.getElementById("vehicleType")?.value;

    switch(vehicle){

        case "bike":
            parkingCost = 20;
            break;

        case "car":
            parkingCost = 50;
            break;

        case "suv":
            parkingCost = 80;
            break;

        case "ev":
            parkingCost = 100;
            break;
    }

    if(document.getElementById("evCharging")?.checked){
        parkingCost += 50;
    }
}

const total =
base +
gst +
service +
parkingCost -
discount;

  bill.innerHTML = `
    <div class="bill-title">📋 Booking Summary</div>
    <div class="bill-rows">
      <div class="bill-row"><span class="label">Room</span><span class="value">${room.name}</span></div>
      <div class="bill-row"><span class="label">Nights</span><span class="value">${nights}</span></div>
      <div class="bill-row"><span class="label">Rate per Night</span><span class="value">₹${room.price.toLocaleString('en-IN')}</span></div>
      <div class="bill-row"><span class="label">Base Amount</span><span class="value">₹${base.toLocaleString('en-IN')}</span></div>
      <hr class="bill-divider">
      <div class="bill-row"><span class="label">GST (18%)</span><span class="value">₹${gst.toLocaleString('en-IN')}</span></div>
      <div class="bill-row"><span class="label">Service (5%)</span><span class="value">₹${service.toLocaleString('en-IN')}</span></div>
      ${parkingCost > 0 ?
`<div class="bill-row">
<span class="label">Parking</span>
<span class="value">₹${parkingCost}</span>
</div>` : ''}
      ${discount > 0 ? `<div class="bill-row"><span class="label">Promo (${appliedPromo})</span><span class="value bill-discount">−₹${discount.toLocaleString('en-IN')}</span></div>` : ''}
      <hr class="bill-divider">
    </div>
    <div class="bill-total">
      <span class="label">Total Payable</span>
      <span class="value">₹${total.toLocaleString('en-IN')}</span>
    </div>
    <div style="margin-top:1rem;font-size:0.75rem;color:var(--muted);text-align:center;">
      ✓ Free cancellation up to 24hrs before check-in
    </div>`;
}

// ─── FORM VALIDATION ──────────────────────────
function validateField(field) {
  const errEl = document.getElementById(`${field.id}Error`);
  let   msg   = '';

  const val = field.value.trim();
  switch (field.id) {
    case 'fullName':
      if (!val)           msg = 'Full name is required.';
      else if (val.length < 3) msg = 'Name must be at least 3 characters.';
      break;
    case 'email':
      if (!val)           msg = 'Email is required.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) msg = 'Enter a valid email address.';
      break;
    case 'phone':
      if (!val)           msg = 'Phone number is required.';
      else if (!/^[6-9]\d{9}$/.test(val)) msg = 'Enter a valid 10-digit Indian number.';
      break;
    case 'checkIn':
      if (!val)           msg = 'Check-in date is required.';
      break;
    case 'checkOut':
      if (!val)           msg = 'Check-out date is required.';
      else if (val <= document.getElementById('checkIn')?.value) msg = 'Check-out must be after check-in.';
      break;
    case 'roomType':
      if (!val)           msg = 'Please select a room type.';
      break;
    case 'location':
      if (!val)           msg = 'Location is required.';
      break;
  }

  if (errEl) errEl.textContent = msg;
  field.classList.toggle('error', !!msg);
  return !msg;
}

function validateAll() {
  const fields = document.querySelectorAll('#bookingForm .form-input, #bookingForm .form-select');
  let valid = true;
  fields.forEach(f => { if (!validateField(f)) valid = false; });
  if (!selectedRoom) { showToast('Please select a room first.', 'error'); valid = false; }
  return valid;
}

// ─── BOOKING SUBMISSION ───────────────────────
async function handleBookingSubmit(e) {

    e.preventDefault();

    if (!validateAll()) return;

    const btn = document.getElementById("confirmBtn");

    if(btn){
        btn.disabled = true;
        btn.innerHTML = "⏳ Processing...";
    }

    try {

        const bookingData = {
            name: document.getElementById("fullName").value,
            email: document.getElementById("email").value,
            phone: document.getElementById("phone").value,
            city: document.getElementById("location").value,
            parking: document.getElementById("parkingRequired").value,
            vehicleType: document.getElementById("vehicleType")?.value || "",
            checkIn: document.getElementById("checkIn").value,
            checkOut: document.getElementById("checkOut").value
        };

        const response = await fetch(
            "http://localhost:5000/booking",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bookingData)
            }
        );

        const data = await response.json();

        if (data.success) {

            const bookingId =
            "#RH" + Math.floor(100000 + Math.random() * 900000);

            showConfirmationModal(bookingId);

            alert("Booking Saved In MongoDB ✅");

        } else {

            alert("Booking Failed ❌");
        }

    } catch(error) {

        console.log(error);

        alert("Server Connection Error ❌");
    }

    if(btn){
        btn.disabled = false;
        btn.innerHTML = "✦ Confirm Booking";
    }
}
function buildBookingData(bookingId) {
  const checkIn  = document.getElementById('checkIn').value;
  const checkOut = document.getElementById('checkOut').value;
  const nights   = daysBetween(checkIn, checkOut);
  const base     = selectedRoom.price * nights;
  const gst      = Math.round(base * GST_RATE);
  const svc      = Math.round(base * SERVICE_RATE);
  const disc     = Math.round((base + gst + svc) * currentDiscount);
  const total    = base + gst + svc - disc;

  return {
    id: bookingId,
    name:     document.getElementById('fullName').value,
    email:    document.getElementById('email').value,
    phone:    document.getElementById('phone').value,
    location: document.getElementById('location').value,
    room:     selectedRoom.name,
    checkIn, checkOut, nights,
    base, gst, svc, disc, total,
    promo:    appliedPromo || 'None',
    date:     new Date().toISOString(),
  };
}

// ─── CONFIRMATION MODAL ───────────────────────
function showConfirmationModal(bookingId) {
  const overlay = document.getElementById('confirmModal');
  if (!overlay) return;

  const data = buildBookingData(bookingId);

  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-icon">✅</div>
      <h2 class="modal-heading">Booking Confirmed!</h2>
      <p class="modal-sub">Thank you, ${data.name}. Your luxury stay is reserved.</p>
      <div class="booking-id-box">
        <div class="booking-id-label">Booking Reference</div>
        <div class="booking-id-val">${bookingId}</div>
      </div>
      <div class="modal-details">
        <div class="modal-detail-row"><span class="k">Room</span><span class="v">${data.room}</span></div>
        <div class="modal-detail-row"><span class="k">Check-in</span><span class="v">${formatDate(data.checkIn)}</span></div>
        <div class="modal-detail-row"><span class="k">Check-out</span><span class="v">${formatDate(data.checkOut)}</span></div>
        <div class="modal-detail-row"><span class="k">Nights</span><span class="v">${data.nights}</span></div>
        <div class="modal-detail-row"><span class="k">Total Paid</span><span class="v" style="color:var(--gold);font-weight:700;">₹${data.total.toLocaleString('en-IN')}</span></div>
      </div>
      <p style="font-size:0.8rem;color:var(--muted);margin-bottom:1.2rem;">A confirmation will be sent to <strong style="color:var(--text)">${data.email}</strong></p>
      <button class="btn-close-modal" onclick="closeModal()">Done</button>
    </div>`;

  overlay.classList.add('active');
  document.getElementById('bookingForm')?.reset();
  selectedRoom    = null;
  appliedPromo    = null;
  currentDiscount = 0;
  document.querySelectorAll('.room-card').forEach(c => c.classList.remove('selected'));
  initBillPanel();
}

window.closeModal = function() {
  document.getElementById('confirmModal')?.classList.remove('active');
};

// ─── SCROLL ANIMATIONS ────────────────────────
function initScrollAnimations() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}

// ─── TOAST ────────────────────────────────────
window.showToast = function(msg, type = 'success') {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = (type === 'success' ? '✓ ' : '✕ ') + msg;
  toast.className   = `toast ${type}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
};

// ─── UTILITIES ────────────────────────────────
function daysBetween(d1, d2) {
  if (!d1 || !d2) return 0;
  return Math.round((new Date(d2) - new Date(d1)) / 86400000);
}

function formatDate(str) {
  if (!str) return '—';
  return new Date(str).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function initParking() {

    const parkingRequired =
    document.getElementById("parkingRequired");

    const parkingOptions =
    document.getElementById("parkingOptions");

    if(!parkingRequired || !parkingOptions) return;

    parkingRequired.addEventListener("change", () => {

        parkingOptions.style.display =
        parkingRequired.value === "yes"
        ? "block"
        : "none";
    });
}
function callReception() {

    alert(
        "Reception Contact\n\nPhone: +91 9876543210"
    );
}

function callSecurity() {

    alert(
        "Security Contact\n\nPhone: +91 9876543211"
    );
}

function callDoctor() {

    alert(
        "Emergency Doctor\n\nPhone: +91 9876543212"
    );
}

function callParking() {

    alert(
        "Parking Assistance\n\nPhone: +91 9876543213"
    );
}

