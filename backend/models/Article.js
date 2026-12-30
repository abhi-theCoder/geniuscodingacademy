const mongoose = require("mongoose");

// Blog articles sent by GrowTell (see routes/growtell.js)
const ArticleSchema = new mongoose.Schema({
  articleId: { type: String, required: true, unique: true },
  slug: { type: String, required: true, index: true },
  title: { type: String, required: true },
  metaTitle: { type: String },
  description: { type: String, default: "" },
  html: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Article", ArticleSchema);
