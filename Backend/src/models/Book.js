import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "https://images.unsplash.com/photo-1455885666463-9a3f9f7f2fda?auto=format&fit=crop&w=600&q=80",
    },
    category: {
      type: String,
      enum: ["JEE", "NEET", "Government Exams", "General"],
      default: "General",
    },
    educatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Educator",
      default: null,
    },
    pages: {
      type: Number,
      default: 0,
    },
    language: {
      type: String,
      enum: ["English", "Hindi", "Marathi", "Tamil", "Telugu", "Kannada", "Malayalam"],
      default: "English",
    },
    publisher: {
      type: String,
      default: "",
    },
    stock: {
      type: Number,
      default: 100,
      min: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Book", bookSchema);
