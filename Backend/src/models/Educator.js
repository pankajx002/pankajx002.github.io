import mongoose from "mongoose";

const educatorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
    },
    youtubeLink: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["JEE", "NEET", "Government Exams"],
      required: true,
    },
    recommendedBooks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Educator", educatorSchema);
