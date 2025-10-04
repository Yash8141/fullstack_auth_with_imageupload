import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import path from "path";
import { fileURLToPath } from "url";
import { User } from "./models/imageUpload.js";

// Load environment variables
dotenv.config({ path: ".env.local" });
dotenv.config(); // Fallback to .env if .env.local doesn't exist

// Debug: Log environment variables (remove in production)
console.log("Environment check:");
console.log("MONGODB_URI:", process.env.MONGODB_URI ? "Set" : "Not set");
console.log("CLOUD_NAME:", process.env.CLOUD_NAME ? "Set" : "Not set");
console.log("API_KEY:", process.env.API_KEY ? "Set" : "Not set");
console.log("API_SECRET:", process.env.API_SECRET ? "Set" : "Not set");

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// MongoDB connect
mongoose
  .connect(
    "mongodb+srv://yashsolanki1622_db_user:Fguuuml5Lwcj1wsh@cluster0.iolebsr.mongodb.net/" ||
      process.env.MONGODB_URL,
    {
      dbName: "image_uploader_db",
    }
  )
  .then(() => console.log("MongoDB connected"))
  .catch((error) => console.log("MongoDB connection error:", error));

// Cloudinary connect
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const storage = multer.diskStorage({
  destination: "./public/uploads",
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  },
});

const upload = multer({ storage: storage });

// render login ejs file
app.get("/", (req, res) => {
  res.render("login.ejs", { url: null });
});

// render register page
app.get("/register", (req, res) => {
  res.render("register.ejs", { url: null });
});

app.get("/login", (req, res) => {
  res.render("login.ejs", { url: null });
});

app.post("/register", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).render("index.ejs", {
        url: null,
        error: "No file uploaded",
      });
    }

    const file = req.file.path;
    const { name, email, password } = req.body;

    const cloudinaryResponse = await cloudinary.uploader.upload(file, {
      folder: "fullStack_auth_with_fileUpload",
    });

    // creating user
    await User.create({
      name,
      email,
      password,
      file_name: req.file.originalname,
      public_id: cloudinaryResponse.public_id,
      image_url: cloudinaryResponse.secure_url,
    });

    res.redirect("/");
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).render("index.ejs", {
      url: null,
      error: "Upload failed. Please try again.",
    });
  }
});

app.post("/login", async(req, res) => {
  const { email, password } = req.body;
  console.log("body", req.body);
  const user = await User.findOne({ email })
  if (!user) {
      res.render("login.ejs", {message: "User not found"})
  } else if (user.password !== password) {
      res.render('login.ejs',{message: "Incorrect Password"})
  } else {
      res.render("profile.ejs",{user})
  }
});

app.listen(port, () => {
  console.log(`Server is running on port:${port}`);
});

// req,res,next example

// import dotenv from "dotenv";

// import express from "express";
// dotenv.config({ path: ".env.local" });
// dotenv.config();

// const app = express()
// const port = process.env.PORT || 3000;

// app.use((req, res, next) => {
//     console.log(`Request received=${req.url}`)
//     req.customProperty = "Hello from middleware"
//     next()
// })

// app.get("/", (req, res) => {
//     res.send(`Welcome ${req.customProperty}`)
// })

// app.listen(port, () => {
//     console.log(`Server running on port=${port}`)
// })