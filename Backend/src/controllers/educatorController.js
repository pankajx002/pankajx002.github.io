import Educator from "../models/Educator.js";

export const getCategories = async (_req, res) => {
  return res.json(["JEE", "NEET", "Government Exams"]);
};

export const getEducators = async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};
    const educators = await Educator.find(query).populate("recommendedBooks").sort({ createdAt: -1 });

    return res.json({ educators });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch educators", error: error.message });
  }
};

export const getEducatorById = async (req, res) => {
  try {
    const educator = await Educator.findById(req.params.id).populate("recommendedBooks");

    if (!educator) {
      return res.status(404).json({ message: "Educator not found" });
    }

    return res.json(educator);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch educator", error: error.message });
  }
};

export const createEducator = async (req, res) => {
  try {
    const educator = await Educator.create(req.body);
    return res.status(201).json(educator);
  } catch (error) {
    return res.status(400).json({ message: "Failed to create educator", error: error.message });
  }
};

export const updateEducator = async (req, res) => {
  try {
    const educator = await Educator.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!educator) {
      return res.status(404).json({ message: "Educator not found" });
    }

    return res.json(educator);
  } catch (error) {
    return res.status(400).json({ message: "Failed to update educator", error: error.message });
  }
};

export const deleteEducator = async (req, res) => {
  try {
    const educator = await Educator.findByIdAndDelete(req.params.id);
    if (!educator) {
      return res.status(404).json({ message: "Educator not found" });
    }

    return res.json({ message: "Educator deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete educator", error: error.message });
  }
};
