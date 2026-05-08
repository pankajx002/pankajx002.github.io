import Coupon from "../models/Coupon.js";

const DELIVERY_FREE_THRESHOLD = 499;
const DELIVERY_CHARGES = 50;

export const calculatePricing = async (items, couponCode = null) => {
  if (!items || items.length === 0) {
    return {
      subtotal: 0,
      discount: 0,
      discountReason: "",
      couponDiscount: 0,
      deliveryCharges: DELIVERY_CHARGES,
      totalAmount: DELIVERY_CHARGES,
    };
  }

  // Calculate subtotal
  let subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Apply BOGO (Buy 3 Get 1 Free) - cheapest item becomes free in every 4 items
  let bogoDiscount = calculateBOGODiscount(items);
  const subtotalAfterBOGO = subtotal - bogoDiscount;

  // Apply coupon
  let couponDiscount = 0;
  let couponData = null;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon && coupon.isActive && (!coupon.expiryDate || new Date() <= coupon.expiryDate)) {
      if (subtotalAfterBOGO >= coupon.minOrderAmount) {
        if (coupon.discountType === "percentage") {
          couponDiscount = (subtotalAfterBOGO * coupon.discountValue) / 100;
          if (coupon.maxDiscount && couponDiscount > coupon.maxDiscount) {
            couponDiscount = coupon.maxDiscount;
          }
        } else {
          couponDiscount = coupon.discountValue;
        }
        couponData = coupon;
      }
    }
  }

  const subtotalAfterDiscount = subtotalAfterBOGO - couponDiscount;

  // Calculate delivery charges
  const deliveryCharges = subtotalAfterDiscount >= DELIVERY_FREE_THRESHOLD ? 0 : DELIVERY_CHARGES;

  // Calculate final total
  const totalAmount = subtotalAfterDiscount + deliveryCharges;

  const discountReason = [];
  if (bogoDiscount > 0) discountReason.push("Buy 3 Get 1 Free");
  if (couponCode && couponDiscount > 0) discountReason.push(`Coupon ${couponCode}`);

  return {
    subtotal,
    discount: bogoDiscount + couponDiscount,
    discountReason: discountReason.join(" + "),
    bogoDiscount,
    couponDiscount,
    couponCode: couponCode || null,
    deliveryCharges,
    totalAmount,
    deliveryFreeAt: DELIVERY_FREE_THRESHOLD,
  };
};

const calculateBOGODiscount = (items) => {
  // Collect all items with their prices
  const allItems = [];
  items.forEach((item) => {
    for (let i = 0; i < item.quantity; i++) {
      allItems.push({
        bookId: item._id || item.book,
        price: item.price,
      });
    }
  });

  // Sort by price (ascending) so cheapest is at lower index
  allItems.sort((a, b) => b.price - a.price); // Descending - most expensive first

  let discount = 0;
  // For every 4 items, make the cheapest one (at index 3) free
  for (let i = 3; i < allItems.length; i += 4) {
    discount += allItems[i].price;
  }

  console.log(`[PricingEngine] BOGO Calculation: ${allItems.length} items, discount: ₹${discount}`);
  return discount;
};

export const validateCouponForCheckout = async (couponCode, cartTotal) => {
  if (!couponCode) {
    return { valid: true, message: "No coupon applied" };
  }

  const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });

  if (!coupon) {
    return { valid: false, message: "Coupon not found" };
  }

  if (!coupon.isActive) {
    return { valid: false, message: "Coupon is inactive" };
  }

  if (coupon.expiryDate && new Date() > coupon.expiryDate) {
    return { valid: false, message: "Coupon has expired" };
  }

  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return { valid: false, message: "Coupon usage limit exceeded" };
  }

  if (cartTotal < coupon.minOrderAmount) {
    return {
      valid: false,
      message: `Minimum order amount of ₹${coupon.minOrderAmount} required`,
    };
  }

  return { valid: true, coupon };
};

export const incrementCouponUsage = async (couponCode) => {
  if (!couponCode) return;

  await Coupon.findOneAndUpdate(
    { code: couponCode.toUpperCase() },
    { $inc: { usageCount: 1 } }
  );
};
