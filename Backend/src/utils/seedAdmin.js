
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Coupon from "../models/Coupon.js";

export const ensureSampleCoupons = async () => {
  try {
    const sampleCoupons = [
      {
        code: "SAVE10",
        discountType: "percentage",
        discountValue: 10,
        minOrderAmount: 0,
        maxDiscount: null,
        usageLimit: null,
        isActive: true,
      },
      {
        code: "FLAT100",
        discountType: "fixed",
        discountValue: 100,
        minOrderAmount: 500,
        maxDiscount: null,
        usageLimit: null,
        isActive: true,
      },
      {
        code: "WELCOME20",
        discountType: "percentage",
        discountValue: 20,
        minOrderAmount: 1000,
        maxDiscount: 500,
        usageLimit: 100,
        isActive: true,
      },
    ];

    for (const coupon of sampleCoupons) {
      const existingCoupon = await Coupon.findOne({ code: coupon.code });
      if (!existingCoupon) {
        await Coupon.create(coupon);
        console.log(`✓ Sample coupon created: ${coupon.code}`);
      }
    }
  } catch (error) {
    console.error("Error creating sample coupons:", error);
  }
};

export const ensureAdminUser = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return;
  }

  const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
  if (existingAdmin) {
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  await User.create({
    name: "ReadifyStore Admin",
    email: adminEmail.toLowerCase(),
    password: hashedPassword,
    role: "admin",
  });

  // eslint-disable-next-line no-console
  console.log("Default admin user created");
};
