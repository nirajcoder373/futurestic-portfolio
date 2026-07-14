// Optional production auth API. Set MONGODB_URI and JWT_SECRET in server/.env, then run: npm run server
import express from 'express'; import cors from 'cors'; import mongoose from 'mongoose'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken'; import 'dotenv/config';
const app=express(); app.use(cors()); app.use(express.json());
const User=mongoose.model('User',new mongoose.Schema({name:String,email:{type:String,unique:true},password:String}));
const token=user=>jwt.sign({id:user._id,email:user.email},process.env.JWT_SECRET||'replace-me',{expiresIn:'7d'});
app.post('/api/auth/signup',async(req,res)=>{try{const {name,email,password}=req.body;if(!name||!email||!password||password.length<8)return res.status(400).json({message:'Name, email, and 8+ character password required.'});const user=await User.create({name,email,password:await bcrypt.hash(password,12)});res.status(201).json({token:token(user),user:{name,email}})}catch{res.status(409).json({message:'Email already registered.'})}});
app.post('/api/auth/login',async(req,res)=>{const user=await User.findOne({email:req.body.email});if(!user||!await bcrypt.compare(req.body.password,user.password))return res.status(401).json({message:'Invalid email or password.'});res.json({token:token(user),user:{name:user.name,email:user.email}})});
mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/aether').then(()=>app.listen(process.env.PORT||5000,()=>console.log('API ready')));
