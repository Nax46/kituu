const express = require("express");
const nodemailer = require("nodemailer");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

app.use(express.json());


// Email Validation Regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// Mail Setup
const transporter = nodemailer.createTransport({

  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

});


// API Route
app.post("/send-user-details", async (req, res) => {

  const { name, email, phone } = req.body;


  // Empty Field Validation
  if (!name || !email || !phone) {

    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });

  }


  // Email Validation
  if (!emailRegex.test(email)) {

    return res.status(400).json({
      success: false,
      message: "Invalid Email",
    });

  }


  try {

    // Send Email
    await transporter.sendMail({

      from: process.env.EMAIL_USER,

      // Admin Email
      to: process.env.EMAIL_USER,

      subject: "New User Registered",

      html: `
        <div style="font-family: Arial; padding:20px;">

          <h2 style="color:blue;">
            New Website User
          </h2>

          <hr>

          <p><b>Name:</b> ${name}</p>

          <p><b>Email:</b> ${email}</p>

          <p><b>Phone:</b> ${phone}</p>

        </div>
      `,

    });


    res.json({
      success: true,
      message: "Mail Sent Successfully",
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Mail Failed",
    });

  }

});


// Server Start
app.listen(3000, () => {

  console.log("Server Running");

});