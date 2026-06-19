const nodemailer = require("nodemailer");
require("dotenv").config();

// ── Transporter ──────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD, // Gmail App Password (not your real password)
  },
});

// ── OTP Store (in-memory, simple & free) ─────────────────────
// { email: { otp, expiresAt } }
const otpStore = {};

// Generate a 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Save OTP with 10 min expiry
const saveOTP = (email, otp) => {
  otpStore[email] = {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
  };
};

// Verify OTP
const verifyOTP = (email, otp) => {
  const record = otpStore[email];
  if (!record) return { valid: false, message: "OTP not found. Please request a new one." };
  if (Date.now() > record.expiresAt) {
    delete otpStore[email];
    return { valid: false, message: "OTP expired. Please request a new one." };
  }
  if (record.otp !== otp) return { valid: false, message: "Invalid OTP. Please try again." };
  delete otpStore[email]; // one-time use
  return { valid: true };
};

// ── Send OTP Email ────────────────────────────────────────────
const sendOTPEmail = async (email, name) => {
  const otp = generateOTP();
  saveOTP(email, otp);

  const mailOptions = {
    from: `"RideX" <${process.env.EMAIL}>`,
    to: email,
    subject: "Verify your RideX account",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#0a0a0a;border:1px solid #1c1c1c;border-radius:16px;overflow:hidden;">
        <div style="background:#111;padding:28px 32px;border-bottom:1px solid #1c1c1c;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:36px;height:36px;background:#2563eb;border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <span style="color:white;font-weight:900;font-size:18px;">R</span>
            </div>
            <span style="color:white;font-weight:900;font-size:20px;">RideX</span>
          </div>
        </div>
        <div style="padding:32px;">
          <p style="color:#888;font-size:13px;margin:0 0 8px;">Hello, ${name} 👋</p>
          <h2 style="color:white;font-size:22px;font-weight:800;margin:0 0 16px;">Verify your email</h2>
          <p style="color:#555;font-size:14px;line-height:1.6;margin:0 0 28px;">
            Use the OTP below to verify your account. It expires in <strong style="color:#888;">10 minutes</strong>.
          </p>
          <div style="background:#111;border:1px solid #222;border-radius:12px;padding:24px;text-align:center;margin-bottom:28px;">
            <div style="letter-spacing:12px;font-size:36px;font-weight:900;color:#3b82f6;">${otp}</div>
          </div>
          <p style="color:#333;font-size:12px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
        <div style="padding:20px 32px;border-top:1px solid #1c1c1c;background:#0a0a0a;">
          <p style="color:#333;font-size:11px;margin:0;">© 2026 RideX. All rights reserved.</p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
  return otp; // only for logging, don't send to frontend
};

// ── Send Booking Confirmation Email ──────────────────────────
const sendBookingConfirmationEmail = async ({ userEmail, userName, bus, seats, totalPrice }) => {
  const mailOptions = {
    from: `"RideX" <${process.env.EMAIL}>`,
    to: userEmail,
    subject: "🎉 Booking Confirmed — RideX",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#0a0a0a;border:1px solid #1c1c1c;border-radius:16px;overflow:hidden;">
        <div style="background:#111;padding:28px 32px;border-bottom:1px solid #1c1c1c;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:36px;height:36px;background:#2563eb;border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <span style="color:white;font-weight:900;font-size:18px;">R</span>
            </div>
            <span style="color:white;font-weight:900;font-size:20px;">RideX</span>
          </div>
        </div>
        <div style="padding:32px;">
          <p style="color:#888;font-size:13px;margin:0 0 8px;">Hello, ${userName} 👋</p>
          <h2 style="color:white;font-size:22px;font-weight:800;margin:0 0 4px;">Booking Confirmed!</h2>
          <p style="color:#555;font-size:14px;margin:0 0 28px;">Your ticket is booked. Have a great journey!</p>

          <!-- Ticket Card -->
          <div style="background:#111;border:1px solid #1c1c1c;border-radius:12px;overflow:hidden;margin-bottom:24px;">
            <div style="background:#0f1a3a;padding:16px 20px;border-bottom:1px solid #1a2a5e;">
              <span style="color:#3b82f6;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">🎫 Your Ticket</span>
            </div>
            <div style="padding:20px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
                <div>
                  <div style="color:#555;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">From</div>
                  <div style="color:white;font-size:18px;font-weight:800;">${bus.from}</div>
                </div>
                <div style="color:#3b82f6;font-size:20px;">→</div>
                <div style="text-align:right;">
                  <div style="color:#555;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">To</div>
                  <div style="color:white;font-size:18px;font-weight:800;">${bus.to}</div>
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div style="background:#0d0d0d;border:1px solid #1c1c1c;border-radius:8px;padding:12px;">
                  <div style="color:#444;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Bus</div>
                  <div style="color:#e5e5e5;font-size:13px;font-weight:600;">${bus.name}</div>
                </div>
                <div style="background:#0d0d0d;border:1px solid #1c1c1c;border-radius:8px;padding:12px;">
                  <div style="color:#444;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Date</div>
                  <div style="color:#e5e5e5;font-size:13px;font-weight:600;">${bus.journeyDate}</div>
                </div>
                <div style="background:#0d0d0d;border:1px solid #1c1c1c;border-radius:8px;padding:12px;">
                  <div style="color:#444;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Departure</div>
                  <div style="color:#e5e5e5;font-size:13px;font-weight:600;">${bus.departure}</div>
                </div>
                <div style="background:#0d0d0d;border:1px solid #1c1c1c;border-radius:8px;padding:12px;">
                  <div style="color:#444;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Arrival</div>
                  <div style="color:#e5e5e5;font-size:13px;font-weight:600;">${bus.arrival}</div>
                </div>
                <div style="background:#0d0d0d;border:1px solid #1c1c1c;border-radius:8px;padding:12px;">
                  <div style="color:#444;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Seats</div>
                  <div style="color:#e5e5e5;font-size:13px;font-weight:600;">${seats.join(", ")}</div>
                </div>
                <div style="background:#0f1a3a;border:1px solid #1a2a5e;border-radius:8px;padding:12px;">
                  <div style="color:#6b8cff;font-size:10px;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Total Paid</div>
                  <div style="color:#3b82f6;font-size:16px;font-weight:800;">₹${totalPrice}</div>
                </div>
              </div>
            </div>
          </div>
          <p style="color:#333;font-size:12px;text-align:center;">Thank you for choosing RideX! 🚌</p>
        </div>
        <div style="padding:20px 32px;border-top:1px solid #1c1c1c;background:#0a0a0a;">
          <p style="color:#333;font-size:11px;margin:0;">© 2026 RideX. All rights reserved.</p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

// ── Send Cancellation Email ───────────────────────────────────
const sendCancellationEmail = async ({ userEmail, userName, bus, seats }) => {
  const mailOptions = {
    from: `"RideX" <${process.env.EMAIL}>`,
    to: userEmail,
    subject: "Booking Cancelled — RideX",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#0a0a0a;border:1px solid #1c1c1c;border-radius:16px;overflow:hidden;">
        <div style="background:#111;padding:28px 32px;border-bottom:1px solid #1c1c1c;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:36px;height:36px;background:#2563eb;border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <span style="color:white;font-weight:900;font-size:18px;">R</span>
            </div>
            <span style="color:white;font-weight:900;font-size:20px;">RideX</span>
          </div>
        </div>
        <div style="padding:32px;">
          <p style="color:#888;font-size:13px;margin:0 0 8px;">Hello, ${userName} 👋</p>
          <h2 style="color:white;font-size:22px;font-weight:800;margin:0 0 4px;">Booking Cancelled</h2>
          <p style="color:#555;font-size:14px;margin:0 0 28px;">Your booking has been successfully cancelled.</p>

          <div style="background:#111;border:1px solid #2a1515;border-radius:12px;overflow:hidden;margin-bottom:24px;">
            <div style="background:#1a0f0f;padding:16px 20px;border-bottom:1px solid #2a1515;">
              <span style="color:#ef4444;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">❌ Cancelled Ticket</span>
            </div>
            <div style="padding:20px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
                <div>
                  <div style="color:#555;font-size:10px;text-transform:uppercase;margin-bottom:4px;">From</div>
                  <div style="color:#888;font-size:18px;font-weight:800;text-decoration:line-through;">${bus.from}</div>
                </div>
                <div style="color:#444;font-size:20px;">→</div>
                <div style="text-align:right;">
                  <div style="color:#555;font-size:10px;text-transform:uppercase;margin-bottom:4px;">To</div>
                  <div style="color:#888;font-size:18px;font-weight:800;text-decoration:line-through;">${bus.to}</div>
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div style="background:#0d0d0d;border:1px solid #1c1c1c;border-radius:8px;padding:12px;">
                  <div style="color:#444;font-size:10px;text-transform:uppercase;margin-bottom:4px;">Bus</div>
                  <div style="color:#666;font-size:13px;font-weight:600;">${bus.name}</div>
                </div>
                <div style="background:#0d0d0d;border:1px solid #1c1c1c;border-radius:8px;padding:12px;">
                  <div style="color:#444;font-size:10px;text-transform:uppercase;margin-bottom:4px;">Date</div>
                  <div style="color:#666;font-size:13px;font-weight:600;">${bus.journeyDate}</div>
                </div>
                <div style="background:#0d0d0d;border:1px solid #1c1c1c;border-radius:8px;padding:12px;">
                  <div style="color:#444;font-size:10px;text-transform:uppercase;margin-bottom:4px;">Seats</div>
                  <div style="color:#666;font-size:13px;font-weight:600;">${seats.join(", ")}</div>
                </div>
              </div>
            </div>
          </div>
          <p style="color:#333;font-size:12px;text-align:center;">We hope to see you again soon. 🚌</p>
        </div>
        <div style="padding:20px 32px;border-top:1px solid #1c1c1c;background:#0a0a0a;">
          <p style="color:#333;font-size:11px;margin:0;">© 2026 RideX. All rights reserved.</p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendOTPEmail,
  verifyOTP,
  saveOTP,
  sendBookingConfirmationEmail,
  sendCancellationEmail,
};