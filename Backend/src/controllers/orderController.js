import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Address from "../models/Address.js";
import { calculatePricing, incrementCouponUsage } from "../utils/pricingEngine.js";

const computeOrderDetails = (items) => {
  const orderItems = items.map((item) => ({
    book: item.book._id,
    title: item.book.title,
    price: item.book.price,
    quantity: item.quantity,
  }));

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { orderItems, subtotal };
};

export const createOrderFromCart = async (req, res) => {
  try {
    const { paymentOrderId, paymentId, addressId, couponCode } = req.body;

    if (!paymentOrderId) {
      return res.status(400).json({ message: "Payment order id is required" });
    }

    if (!addressId) {
      return res.status(400).json({ message: "Address is required" });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate("items.book");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const address = await Address.findById(addressId);
    if (!address) {
      return res.status(404).json({ message: "Address not found" });
    }

    const { orderItems, subtotal } = computeOrderDetails(cart.items);

    // Calculate pricing with BOGO and coupons
    const pricing = await calculatePricing(
      cart.items.map((item) => ({
        ...item.toObject(),
        price: item.book.price,
      })),
      couponCode
    );

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      address: {
        name: address.name,
        phone: address.phone,
        address: address.address,
        city: address.city,
        state: address.state,
        zipCode: address.zipCode,
        country: address.country,
      },
      subtotal,
      discount: pricing.bogoDiscount + pricing.couponDiscount,
      discountReason: pricing.discountReason,
      couponCode: couponCode || null,
      deliveryCharges: pricing.deliveryCharges,
      totalAmount: pricing.totalAmount,
      paymentOrderId,
      paymentId: paymentId || "test_payment_success",
      status: "Paid",
    });

    // Increment coupon usage
    if (couponCode) {
      await incrementCouponUsage(couponCode);
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    // Populate populated fields in response
    await order.populate("user");

    return res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create order", error: error.message });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.book")
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const validStatuses = ["Pending", "Paid", "Shipped", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findByIdAndUpdate(orderId, { status }, { new: true }).populate(
      "items.book"
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update order", error: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user")
      .populate("items.book")
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};
