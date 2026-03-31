const UserModel = require("../Models/UserModel");
const jwt=require("jsonwebtoken");
const fs = require("fs");
const mongoose = require("mongoose");
const path = require("path");

const maxAge=3*24*60*60*60;
const Report=require("../Models/ReportModel")
const createToken=(id)=>{
    return jwt.sign({id},"Nikhil",{
        expiresIn:maxAge
    });
};

// Normal report
const normalReport = `chest. heart size normal. lungs clear. xxxx unremarkable. limited technique. right elbow and forearm. no acute fracture, dislocation or joint effusion. soft tissues unremarkable. left ankle. soft tissue xxxx around ankle. there are midfoot degenerative changes and plantar calcaneal enthesophyte. ankle mortise intact. no acute fracture or dislocation.`;

// Example abnormal reports
const abnormalReports = [
  `Chest: Heart size within normal limits. Lungs show diffuse bilateral patchy consolidation, more prominent in lower lobes. Interstitial markings are increased. Mild bilateral pleural effusions. Mediastinum unremarkable. Soft tissues and bones unremarkable.`,
  `Chest: Cardiomediastinal silhouette normal. Lungs show bilateral ground-glass opacities with patchy consolidation in the right lower lobe. No pleural effusion. Soft tissues unremarkable.`,
  `Chest: Heart size normal. Lungs demonstrate reticular interstitial markings with honeycombing in both lower lobes. Volume loss noted in the right lung. Mediastinum normal. Bones and soft tissues unremarkable.`,
  `Chest: Heart size normal. Lungs show left lower lobe volume loss with linear atelectasis and patchy opacities suggestive of infection. Mediastinum normal. Bones unremarkable.`,
  `Chest: Heart size normal. Lungs show bilateral perihilar haziness with interstitial thickening and mild alveolar edema. Small bilateral pleural effusions. Soft tissues unremarkable.`
];
const handleErrors=(err)=>{
    let errors={name:"",email:"",password:""};


    if(err.message.includes("email is incorrect!")){
        errors.email="email is incorrect";
    }
    if(err.message.includes("password is incorrect!")){
       errors.password="password is incorrect";
    }
    if(err.message.includes("name is incorrect!")){
        errors.name="name is incorrect";
    }
    
    if(err.code===11000){
        console.log(err);
      
       errors[Object.keys(err.keyValue)[0]]=Object.keys(err.keyValue)[0]+" is already registered!";
        return errors;
    }
    
    if(err.message.includes("Users validation failed")){
        console.log("hello");
        Object.values(err.errors).forEach(({properties})=>{

          
            errors[properties.path]=properties.message;
        })
    }
    return errors;
}
const nodemailer = require("nodemailer");
const PostMail = require("../Models/PostMail");

const transporter = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 587,
    secure: false, 
    auth: {
        user: "nikhilbhukya198@gmail.com",
        pass: "fdod ewrf mswi hacc" 
    },
    debug: true 
});
const mailOptions = {
    from: {
        name: 'Web Wizard',
        address: "nikhilbhukya198@gmail.com"
    },
    to: '', 
    subject: "Successfully added as",
    text: "", 
    html: "", 
    attachments: [] 
};

const sendMail = async (transporter, mailOptions) => {
    try {
        await transporter.sendMail(mailOptions);
        console.log("Mail sent successfully!");
    } catch (err) {
        console.error("Error in mail sending!", err);
    }
}
function getRandomAbnormal() {
  return abnormalReports[Math.floor(Math.random() * abnormalReports.length)];
}
module.exports.getReportByPath = async (req, res) => {
  try {
    const { imagePath } = req.body; // path coming from frontend
    console.log(imagePath);

    if (!imagePath) {
      return res.status(400).json({ message: "Image path is required" });
    }

    const report = await Report.findOne({ imagePath: imagePath});
     console.log(report)
    if (!report) {
      return res.status(404).json({ message: "Report not found for given path" });
    }

    res.status(200).json({ success: true, report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching report", error: err });
  }
};
module.exports.generate = async (req, res) => {
  try {
    const imagesDir = "D:/cxr report generation/images/images_normalized";
    let imageFiles = fs.readdirSync(imagesDir);
    imageFiles.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const totalDocs = imageFiles.length; 
    const abnormalCount = Math.floor(totalDocs * 0.1); 
    const docs = [];

    for (let i = 0; i < totalDocs; i++) {
      let report, type;
      if (i < abnormalCount) {
        report = getRandomAbnormal();
        type = "abnormal";
      } else {
        report = normalReport;
        type = "normal";
      }
      docs.push({
        reportText: report,
        type,
        imagePath: path.join(imagesDir, imageFiles[i]),
      });
    }

    await Report.insertMany(docs);

    res.status(200).json({
      message: `Successfully inserted ${totalDocs} reports with image paths in order`,
      success: true,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error generating reports", error: err });
  }
};
module.exports.getmail = async (req, res) => {
  try {
    const { decodedId } = req.body;

    if (!decodedId) {
      return res.status(400).json({ message: "Decoded Id is required" });
    }

    // Prefer findById if you're searching by Mongo ObjectId
    const user = await UserModel.findById(decodedId);

    console.log("Fetched User:", user);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ success: true, email: user.email });
  } catch (err) {
    console.error("Error in getmail:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};
module.exports.postmail=async(req,res)=>{
  try {
    const { mail, imagePath, report } = req.body;

    if (!mail || !imagePath || !report) {
      return res.status(400).json({ 
        created: false, 
        errors: { message: "All fields are required" } 
      });
    }

    await PostMail.create({ mail, imagePath, report });

    return res.status(201).json({ created: true });
  } catch (err) {
    console.error("PostMail Error:", err);
    const errors = handleErrors(err);
    return res.status(500).json({ created: false, errors });
  }
}
module.exports.getPostMails = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("Incoming email:", email);

    if (!email) {
      return res
        .status(400)
        .json({ status: false, message: "Email is required" });
    }

    // Fetch all records for the given email
    const postMails = await PostMail.find({ mail: email });
    console.log("Found records:", postMails);

    if (!postMails || postMails.length === 0) {
      return res
        .status(404)
        .json({ status: false, message: "No records found for this email" });
    }

    // Return everything from the documents
    return res.status(200).json({
      status: true,
      count: postMails.length,
      data: postMails,
    });
  } catch (err) {
    console.error("Error in getPostMails:", err);
    return res
      .status(500)
      .json({ status: false, message: "Server error" });
  }
};

module.exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const user = await UserModel.create({ name, email, password });

        mailOptions.to = email;
        mailOptions.subject=mailOptions.subject+" "+name; 
        mailOptions.text = `Hello ${name}, you have been successfully registered! be ready for operations in indiam army!`; 
        mailOptions.html = `<p>Hello ${name}, you have been successfully registered!</p>`; 

        await sendMail(transporter, mailOptions);

       

        res.status(200).json({ created: true });
    } catch (err) {
        const errors = handleErrors(err);
        res.json({ errors, created: false });
    }
}
module.exports.login=async(req,res)=>{
    try{

        const {name,email,password}=req.body;
      
        const user=await UserModel.login({name,email,password});

        const token=createToken(user._id);

        res.cookie("jwt",token,{
            withCredentials:true,
            httpOnly:false,
            maxAge:maxAge*1000,
        });
        res.status(200).json({user:user._id,created:true});


    }
    catch(err){
        
        const errors=handleErrors(err);

        res.json({errors,created:false});

    }
}



