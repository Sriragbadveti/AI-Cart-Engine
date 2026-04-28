const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    fullname:{
        firstname:{type:String, required:true},
        lastname:{type:String , required:true}
    },
    role:{
        type:String,
        enum:['user' , 'seller'],
        required:true

    },
    addresses:[{
        street:String,
        city:String,
        state:String,
        zip:String,
        country:String
    }]
})

const userModel = mongoose.model('user', userSchema);

module.exports = userModel;