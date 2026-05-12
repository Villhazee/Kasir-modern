import type { Product } from "./types";

export const PRODUCTS: Product[] = [
  // Makanan
  { id: "f1", name: "Nasi Goreng Spesial", price: 25000, category: "Makanan", emoji: "🍛", stock: 30 },
  { id: "f2", name: "Mie Ayam Bakso", price: 22000, category: "Makanan", emoji: "🍜", stock: 25 },
  { id: "f3", name: "Ayam Geprek", price: 20000, category: "Makanan", emoji: "🍗", stock: 40 },
  { id: "f4", name: "Sate Ayam", price: 28000, category: "Makanan", emoji: "🍢", stock: 20 },
  { id: "f5", name: "Soto Ayam", price: 18000, category: "Makanan", emoji: "🍲", stock: 18 },
  { id: "f6", name: "Bakso Urat", price: 23000, category: "Makanan", emoji: "🍝", stock: 22 },

  // Minuman
  { id: "d1", name: "Es Teh Manis", price: 5000, category: "Minuman", emoji: "🧋", stock: 100 },
  { id: "d2", name: "Es Jeruk", price: 8000, category: "Minuman", emoji: "🥤", stock: 60 },
  { id: "d3", name: "Kopi Susu", price: 18000, category: "Minuman", emoji: "☕", stock: 50 },
  { id: "d4", name: "Air Mineral", price: 4000, category: "Minuman", emoji: "💧", stock: 120 },
  { id: "d5", name: "Matcha Latte", price: 22000, category: "Minuman", emoji: "🍵", stock: 35 },
  { id: "d6", name: "Lemon Tea", price: 12000, category: "Minuman", emoji: "🍋", stock: 45 },

  // Snack
  { id: "s1", name: "Kentang Goreng", price: 15000, category: "Snack", emoji: "🍟", stock: 50 },
  { id: "s2", name: "Pisang Goreng", price: 10000, category: "Snack", emoji: "🍌", stock: 40 },
  { id: "s3", name: "Roti Bakar", price: 12000, category: "Snack", emoji: "🍞", stock: 30 },
  { id: "s4", name: "Tahu Crispy", price: 13000, category: "Snack", emoji: "🥡", stock: 35 },

  // Dessert
  { id: "ds1", name: "Es Krim Vanilla", price: 15000, category: "Dessert", emoji: "🍦", stock: 25 },
  { id: "ds2", name: "Pancake Cokelat", price: 24000, category: "Dessert", emoji: "🥞", stock: 18 },
  { id: "ds3", name: "Donat Glazed", price: 9000, category: "Dessert", emoji: "🍩", stock: 40 },
  { id: "ds4", name: "Brownies", price: 17000, category: "Dessert", emoji: "🍫", stock: 20 },
];

export const TAX_RATE = 0.11; // PPN 11%
