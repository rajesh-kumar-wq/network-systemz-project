export function getOrderTotals(cart = []) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = subtotal > 3000 ? 300 : 0;
  const shipping = subtotal > 0 ? (subtotal > 1999 ? 0 : 99) : 0;
  const total = subtotal - discount + shipping;

  return { subtotal, discount, shipping, total };
}
