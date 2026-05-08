import Address from "../models/Address.js";

export const addAddress = async (req, res) => {
  try {
    const { name, phone, address, city, state, zipCode, country, isDefault } = req.body;

    if (!name || !phone || !address || !city || !state || !zipCode) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (isDefault) {
      await Address.updateMany({ user: req.user.id }, { isDefault: false });
    }

    const newAddress = new Address({
      user: req.user.id,
      name,
      phone,
      address,
      city,
      state,
      zipCode,
      country: country || "India",
      isDefault: isDefault || false,
    });

    await newAddress.save();
    res.status(201).json({
      message: "Address added successfully",
      address: newAddress,
    });
  } catch (error) {
    res.status(500).json({ message: "Error adding address", error: error.message });
  }
};

export const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({
      addresses,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching addresses", error: error.message });
  }
};

export const getDefaultAddress = async (req, res) => {
  try {
    const address = await Address.findOne({ user: req.user.id, isDefault: true });
    res.status(200).json({
      address: address || null,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching default address", error: error.message });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, address, city, state, zipCode, country, isDefault } = req.body;

    if (!name || !phone || !address || !city || !state || !zipCode) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (isDefault) {
      await Address.updateMany({ user: req.user.id }, { isDefault: false });
    }

    const updatedAddress = await Address.findByIdAndUpdate(
      id,
      {
        name,
        phone,
        address,
        city,
        state,
        zipCode,
        country: country || "India",
        isDefault: isDefault || false,
      },
      { new: true }
    );

    if (!updatedAddress) {
      return res.status(404).json({ message: "Address not found" });
    }

    res.status(200).json({
      message: "Address updated successfully",
      address: updatedAddress,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating address", error: error.message });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;

    const address = await Address.findByIdAndDelete(id);

    if (!address) {
      return res.status(404).json({ message: "Address not found" });
    }

    res.status(200).json({ message: "Address deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting address", error: error.message });
  }
};

export const setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;

    await Address.updateMany({ user: req.user.id }, { isDefault: false });

    const address = await Address.findByIdAndUpdate(id, { isDefault: true }, { new: true });

    if (!address) {
      return res.status(404).json({ message: "Address not found" });
    }

    res.status(200).json({
      message: "Default address updated",
      address,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating default address", error: error.message });
  }
};
