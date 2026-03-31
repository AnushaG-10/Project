const { register, login, generate, getReportByPath, getmail, postmail, getPostMails } = require("../Controllers/authControllers");
const { CheckUser } = require("../Middlewares/authMiddlewares");

const router=require("express").Router();

router.post('/register',register);
router.post("/get-report", getReportByPath);
router.post("/generate-reports", generate);
router.post("/post-mail",postmail)
router.post("/get-mail",getmail);
router.post('/',CheckUser);
router.post('/login',login);
router.post('/getpostmails',getPostMails);

module.exports=router;