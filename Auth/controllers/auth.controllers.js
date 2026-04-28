const userModel = require("../models/user.model.js");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const redis = require("../databases/redis.js");
const{publish} = require("../broker/broker.js");
async function registerController(req, res) {
  try {
    const { username, password, email, fullname, role, addresses } = req.body;

    const isUserPresent = await userModel.findOne({
      $or: [{ username }, { email }],
    });
    if (isUserPresent) {
      return res.status(401).json({ success: false, message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      username,
      password: hashed,
      email,
      role,
      addresses,
      fullname: {
        firstname: fullname.firstname,
        lastname: fullname.lastname,
      },
    });

      await Promise.all([
        publish("user_created", JSON.stringify({
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          fullname: user.fullname,
          addresses: user.addresses
        })),
        publish("seller-dashboard-user-created", JSON.stringify({
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          fullname: user.fullname,
          addresses: user.addresses
        }))
      ]);

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token);

    return res
      .status(201)
      .json({ success: true, message: "User has been registered successfully", data: null });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error in your register controller" });
  }
}

async function loginController(req, res) {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: "User does not exist" });
    }
    const isPassword = await bcrypt.compare(password, user.password);
    if (!isPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token, { httpOnly: true });
    return res
      .status(201)
      .json({ success: true, message: "User has been logged in successfully", data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Error in your login controller" });
  }
}

async function logoutController( req, res)  {
  try {

    const token = req.cookies?.token;
    if(token){
      await redis.set(`Blacklist:${token}` , 'true' , 'EX',24*60*60);
    }
    res
      .clearCookie("token")
      .status(200)
      .send({ success: true, message: "User logged out successfully", data: null });
  } catch (error) {
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

async function getUserController(req,res){
  return res.status(200).json({success:true, message:"User fetched successfully" , data:req.user});
}


async function getAddresses(req,res){

  const id = req.user._id;

  if(!id){
    return res.status(400).json({success:false, message:"User does not exist"});
  }

  const address = await userModel.findById(id).select('addresses');
  if(!address){
    return res.status(400).json({success:false, message:"Address does not exists for this user"});
  }

  return res.status(200).json({success:true, message:"addresses fetched successfully" , data:address.addresses});
}


async function postAddresses(req,res){
  const id = req.user._id;
  

 
  const{street , city , state , zip , country} = req.body;
  const user = await userModel.findByIdAndUpdate({_id:id } , {
    $push:{
      addresses:{
        street , 
        city,
        state,
        zip,
        country
      }
    }
  },{new:true});

  if(!user){
    return res.status(400).json({success:false, message:"User does not exist to perform this action"});
  }
  
  return res.status(201).json({success:true, message:"Addresses posted successfully" , data:user.addresses});

}

async function deleteAddresses(req,res){
  const{addressId} = req.params;
  const id = req.user._id;
  if(!id){
    return res.status(400).json({success:false, message:"Id Invalid"});
  }

  const user = await userModel.findByIdAndUpdate({_id:id} , {
    $pull:{
      addresses:{
        _id:addressId
      }
    }
  },{new:true});

  if(!user){
    return res.status(400).json({success:false, message:"User does not exist to perform this action"});
  }

  return res.status(200).json({success:true, message:"Address deleted successfully" , data:user.addresses}); 
}







module.exports = { registerController , loginController , logoutController  , getUserController, getAddresses , postAddresses , deleteAddresses};
