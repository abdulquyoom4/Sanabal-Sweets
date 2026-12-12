export const SHOP = {
  name: "Sanabal Sweets",
  tagline: "Sweets & Bakers",
  phone: process.env.NEXT_PUBLIC_SHOP_PHONE || "+92 310 8191215",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "923108191215",
  address: "Malakwal Bhera Road, Mid Mor",
  mapUrl: "https://maps.app.goo.gl/bkq6ZT7FVU5HVxvp9",
  hours: "Daily, 9:00 am – 11:00 pm",
};
export const FREE_DELIVERY_OVER = 3000;
export const DELIVERY_FEE = 150;
export const deliveryFor = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE);
export const money = (n: number) => "Rs " + n.toLocaleString("en-PK");

export const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
export const STATUS_FLOW = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered"];
