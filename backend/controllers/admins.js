const User = require('../models/users.js');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

const AddAdmin = async (req,res) => {
    try {
        const newAdmin = new User({
            name: req.body.name,
            email: req.body.email,
            password: req.body.password,
            role: 'admin',
            memberId: null,
        });

        await newAdmin.save();
        res.status(200).json(newAdmin);
    }
    catch (error) {
        res.status(500).json({message: error.message});
    }
};

const updateAdmin = async (req,res) => {
    try {
        const {id} = req.params;
        const {name, email, password} = req.body;
        const admin = await User.findById(id);
        //console.log(admin);
        if(!admin) {
            return res.status(404).json({message: "Admin Not Found!!"});
        }
        if(name) {
            admin.name = name;
        }
        if(email) {
            admin.email = email;
        }
        if(password) {
            admin.password = password;
        }  
        await admin.save();    
        
        const token = jwt.sign(
            {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                memberId: admin.memberId || null
            },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        const adminObj = admin.toObject();
        delete adminObj.password;

        //res.status(200).json(adminObj);
        res.status(200).json({ admin: adminObj, token });
    }
    catch (error) {
        console.error(error.message);
        res.status(500).json({message: error.message});
    }
};

const deleteAdmin = async (req,res) => {
    try{
        const {id} = req.params;
        const admin = await User.findByIdAndDelete(id);
        if(!admin){
            return res.status(404).json({message: "Admin Not Found!!"});
        }
        res.status(200).json({message: "Admin deleted successfully"});
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

const getAdmins = async(req,res) => {
    try{
        const admins = await User.find({role: 'admin'});
        res.status(200).json(admins);
    }
    catch (error) {
        res.status(500).json({message: error.message});
    }
};

module.exports = {
    AddAdmin,
    updateAdmin,
    deleteAdmin,
    getAdmins
}