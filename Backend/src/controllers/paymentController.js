import Razorpay from "razorpay";

let razorpayInstance;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    console.log("[Payment] Creating order with amount:", amount);

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Valid amount is required" });
    }

    if (!razorpayInstance) {
      // Fallback for local test mode when keys are missing.
      const testOrderId = `test_order_${Date.now()}`;
      console.log("[Payment] Using test mode, order ID:", testOrderId);
      return res.json({
        orderId: testOrderId,
        amount: Math.round(amount * 100),
        currency: "INR",
        key: "rzp_test_placeholder",
      });
    }

    const order = await razorpayInstance.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    });

    console.log("[Payment] Razorpay order created:", order.id);
    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("[Payment] Error creating order:", error);
    return res.status(500).json({ message: "Failed to create payment order", error: error.message });
  }
};
