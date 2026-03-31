const bcrypt = require("bcrypt");
const mongoose = require("mongoose");


const postMailSchema = new mongoose.Schema({
    imagePath: { type: String, required: true },
    mail:String,
    report: String
});
module.exports =mongoose.model("PostMail", postMailSchema);
