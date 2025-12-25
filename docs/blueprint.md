# **App Name**: ZYPSO SmartMart

## Core Features:

- Admin Authentication: Secure admin login system with a secret code stored in `admin.js` to protect the admin dashboard.
- Product Management: Admin panel to view, add, edit, and delete grocery products with details like name, category, price, discount, stock, image URL, and availability.
- Order Management: Admin section to view customer orders with details like customer info, ordered items, order date, and status (Pending/Confirmed/Delivered/Cancelled).
- Real-time Order Notification: Plays a sound notification in the admin dashboard via JavaScript Audio API whenever a new order is placed by a customer.
- Product Display and Search: Customer-facing home page with categorized product listings, search bar, and product cards displaying image, price, and discount.
- Shopping Cart Functionality: Customer shopping cart system with features to increase/decrease quantity, remove items, and auto-calculate the bill amount.
- Checkout Process: Customer checkout page to enter name, mobile number, and address; order is saved to LocalStorage and triggers admin notification.

## Style Guidelines:

- Primary color: Fresh Green (#4CAF50) to evoke a sense of health and nature, aligning with grocery theme.
- Background color: Light Green (#F1F8E9) for a clean, calming backdrop.
- Accent color: Complementary Yellow-Orange (#FFB300) to highlight key actions and elements, ensuring they stand out against the green palette.
- Body and headline font: 'PT Sans' sans-serif for a modern, approachable feel; suitable for both headlines and body text.
- Code font: 'Source Code Pro' for any displayed code snippets (e.g., within admin panel).
- Use modern, outlined icons for categories, cart actions, and product details.
- Subtle hover animations on product cards and buttons for a smooth user experience.