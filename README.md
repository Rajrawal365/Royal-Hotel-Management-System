# 📖 Royal Hotel Booking System — Setup & Merge Guide
## By: RAJ RAWAL (23SCSE1010344) | Galgotias University

---

## 📁 Project File Structure

```
royal-hotel/               ← Root folder (open this in VS Code)
│
├── index.html             ← MAIN PAGE (Home + Rooms + Booking)
│
├── pages/
│   └── login.html         ← Login + Register Page
│
├── css/
│   ├── style.css          ← Styles for index.html (main site)
│   └── auth.css           ← Styles for login.html (auth pages)
│
└── js/
    ├── main.js            ← JavaScript for index.html
    └── auth.js            ← JavaScript for login.html
```

---

## 🔗 How Files Are Linked (Merged)

### 1. `index.html` links to:
```html
<!-- In the <head> section: -->
<link rel="stylesheet" href="css/style.css">

<!-- Before </body>: -->
<script src="js/main.js"></script>
```

### 2. `pages/login.html` links to:
```html
<!-- In the <head> section (note the ../ to go up one folder): -->
<link rel="stylesheet" href="../css/auth.css">

<!-- Before </body>: -->
<script src="../js/auth.js"></script>
```

### 3. Navigation between pages:
- `index.html` → `pages/login.html`  via:  `href="pages/login.html"`
- `login.html` → `index.html`        via:  `href="../index.html"`

---

## 🚀 How to Run the Project

### Option A — Simply Double-Click (Easiest)
1. Open the `royal-hotel/` folder
2. Double-click `index.html`
3. It opens in your browser — done!
> ⚠️ Note: This works fine for viewing. For full features use Option B.

### Option B — VS Code Live Server (Recommended)
1. Install **VS Code** → https://code.visualstudio.com
2. Install the **Live Server** extension (by Ritwick Dey)
3. Open the `royal-hotel/` folder in VS Code
4. Right-click `index.html` → **"Open with Live Server"**
5. Browser opens at `http://127.0.0.1:5500`

### Option C — Python Server
```bash
# Open terminal in the royal-hotel/ folder, then run:
python -m http.server 8000
# Then visit: http://localhost:8000
```

---

## ✨ Unique Features Added (Beyond Basic Systems)

| Feature | Description |
|---------|-------------|
| **3 Room Types** | Deluxe (₹3K), Premium Suite (₹5K), Presidential Suite (₹12K) |
| **Interactive Room Cards** | Click a card to select it — highlights and auto-fills the form |
| **Real-time Bill Calculator** | Updates live as you change dates, room, or promo code |
| **3 Promo Codes** | ROYAL20 (20%), SUITE10 (10%), WELCOME5 (5%) |
| **Full GST + Service Tax** | 18% GST + 5% Service Charge calculated automatically |
| **Login + Register System** | User accounts stored in localStorage (no backend needed!) |
| **Password Strength Meter** | Visual bar showing Weak / Fair / Good / Strong |
| **Password Show/Hide** | Toggle visibility on all password fields |
| **Remember Me** | Saves email for next login |
| **Social Login Buttons** | Google & Facebook (UI ready, backend-ready) |
| **Form Validation** | Every field validated with clear error messages |
| **Scroll Animations** | Cards and sections animate as you scroll down |
| **Confirmation Modal** | Popup with unique Booking ID on successful booking |
| **Booking History** | Saved to localStorage for the session |
| **Responsive Design** | Works perfectly on mobile, tablet, and desktop |
| **Luxury Dark-Gold Theme** | Unique aesthetic using Playfair Display + Jost fonts |
| **Sticky Navbar** | Blurs and darkens on scroll |
| **Hamburger Menu** | Mobile-friendly navigation |
| **Hero Stats** | 500+ Rooms, 4.9★ Rating, 25K+ Guests |
| **Toast Notifications** | Green/red feedback messages after actions |

---

## 🎓 Tech Stack Used

| Technology | Purpose |
|------------|---------|
| **HTML5** | Structure and semantic markup |
| **CSS3** | Styling, animations, Grid, Flexbox |
| **JavaScript (ES6+)** | Interactivity, form logic, DOM manipulation |
| **Google Fonts** | Playfair Display (headings) + Jost (body) |
| **Unsplash** | Free high-quality hotel images (CDN) |
| **localStorage** | User accounts + booking history (client-side) |

---

## 📝 Promo Codes to Test

| Code | Discount |
|------|----------|
| `ROYAL20` | 20% off |
| `SUITE10` | 10% off |
| `WELCOME5` | 5% off |

---

## 🐛 Troubleshooting

**Images not loading?**
→ You need an internet connection (images come from Unsplash CDN).

**Login not working?**
→ Register first! Create an account, then sign in.

**CSS not applying?**
→ Make sure the folder structure matches exactly as shown above.

**"Cannot find file" errors?**
→ The `pages/login.html` must be inside the `pages/` subfolder.

---

*Project by RAJ RAWAL | B.Tech CSE | Session 2025-26 | Galgotias University*
