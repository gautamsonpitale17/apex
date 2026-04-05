/** Apex Store catalog — used by the store section and cart */
import creatineImg from "../assets/creatine-apex.jpg";
import wheyImg from "../assets/whey-apex.webp";
import shakerImg from "../assets/shaker-apex.webp";
import peanutButterImg from "../assets/peanut-butter-apex.webp";

export const PRODUCTS = [
  { id: 1, name: "Creatine", price: 899, cat: "Supplements", img: creatineImg, badge: "Best Seller" },
  { id: 2, name: "Whey Protein", price: 5499, cat: "Supplements", img: wheyImg, badge: "AI Pick" },
  { id: 3, name: "Shaker", price: 499, cat: "Accessories", img: shakerImg, badge: "New" },
  { id: 4, name: "Peanut Butter", price: 399, cat: "Supplements", img: peanutButterImg, badge: null },
];

export function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id) ?? null;
}
