import nodemailer from "nodemailer";

console.log("MAIL USER:", process.env.MAIL_USER);
console.log(
  "MAIL PASSWORD LENGTH:",
  process.env.MAIL_PASSWORD?.length
);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD,
  },
});

export default transporter;