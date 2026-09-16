import type { Category, Offer } from "@/lib/types";

export const WHATSAPP_NUMBER = "917065893906";
export const CONTACT_EMAIL = "youmrsfood@gmail.com";
export const CONTACT_PHONE = "+91 70658 93906";
export const ADDRESS = "Nawada, Gautam Buddh Nagar, UP – 203201";
export const WORKING_HOURS = "Daily: 9:00 AM – 10:00 PM";

export const FALLBACK_CATEGORIES: Category[] = [
  { id: "cake", name: "Cakes", emoji: "🎂" },
  { id: "pizza", name: "Pizza", emoji: "🍕" },
  { id: "fastfood", name: "Fast Food", emoji: "🍔" },
  { id: "hotelfood", name: "Indian & Thali", emoji: "🍛" },
  { id: "sweet", name: "Sweets", emoji: "🍬" },
  { id: "drinks", name: "Ice Cream & Shakes", emoji: "🥤" },
  { id: "accessories", name: "Party Decor", emoji: "🎈" },
];

export const FALLBACK_OFFERS: Offer[] = [
  {
    id: "o1",
    badge: "🔥 Hot Deal",
    title: "First Order",
    discount: "20% OFF",
    desc: "New customers get flat 20% off on their first order. Use code: FIRST20",
    emoji: "🎉",
    bgColor: "gold-bg",
  },
  {
    id: "o2",
    badge: "⏰ Limited",
    title: "Weekend Special",
    discount: "15% OFF",
    desc: "Every Saturday & Sunday — enjoy 15% off on all pizza orders. Don't miss it!",
    emoji: "🍕",
    bgColor: "red-bg",
  },
  {
    id: "o3",
    badge: "🎂 Celebrate",
    title: "Cake + Sweets",
    discount: "Combo",
    desc: "Order any cake with sweets and get free home delivery anywhere in Nawada.",
    emoji: "🍬",
    bgColor: "dark-bg",
  },
];

export const REVIEWS = [
  {
    text: "Ordered a custom birthday cake and it was absolutely stunning! The taste was divine and delivery was on time. Best cake in Nawada!",
    name: "Priya Sharma",
    loc: "📍 Nawada",
    avatar: "P",
  },
  {
    text: "Pizza was so fresh and crispy! Just WhatsApp the order and within 30 minutes it was at my door. Highly recommend Yoursmfood!",
    name: "Rahul Verma",
    loc: "📍 Sector 27, GB Nagar",
    avatar: "R",
  },
  {
    text: "The sweets are authentic and taste like homemade. Got gulab jamun and kaju katli for Diwali — everyone loved them. Will order again!",
    name: "Anita Singh",
    loc: "📍 Nawada Colony",
    avatar: "A",
  },
];

export const DELIVERY_AREAS = [
  { name: "Nawada", pin: "203201" },
  { name: "Sector 27", pin: "GB Nagar" },
  { name: "Sector 36", pin: "Noida" },
  { name: "Nawada Colony", pin: "Near Market" },
  { name: "Bisrakh", pin: "GB Nagar" },
  { name: "Dadri Road", pin: "Nearby Areas" },
  { name: "Kasna", pin: "Greater Noida" },
  { name: "Surajpur", pin: "GB Nagar" },
];
