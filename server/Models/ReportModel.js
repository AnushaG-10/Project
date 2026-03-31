const bcrypt = require("bcrypt");
const mongoose = require("mongoose");


const reportSchema = new mongoose.Schema({
    imagePath: { type: String, required: true },
    reportText: String,
    type: String, // "normal" or "abnormal"
});


module.exports =mongoose.model("Reports", reportSchema)
