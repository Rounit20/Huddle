import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import QRCode from "qrcode";
import { dbConn } from "@/lib/mongo";
import Team from "@/model/team-model";
import User from "@/model/user-model";
import Request from "@/model/request-model";

export const POST = async (request) => {
  try {
    const { to, toName, toId, subject, body, fromName, fromId, teamId, joinUrl, role } = await request.json();

    if (!to || !subject || !body) {
      return NextResponse.json({ error: "Missing required fields: to, subject, body" }, { status: 400 });
    }

    const emailUser = process.env.EMAIL_USER || process.env.GOOGLE_ACCOUNT_USER;
    const emailPass = process.env.EMAIL_PASS || process.env.GOOGLE_ACCOUNT_PASS;
    const emailHost = process.env.EMAIL_HOST || "smtp.gmail.com";

    if (!emailUser || !emailPass) {
      return NextResponse.json(
        { error: "Email service not configured. Please set EMAIL_USER, EMAIL_PASS in environment variables." },
        { status: 503 }
      );
    }

    const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
    const targetJoinUrl = joinUrl || (teamId ? `${baseUrl}/join/${teamId}` : `${baseUrl}/teams`);

    const qrOptions = {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 240,
      color: { dark: "#111111", light: "#ffffff" },
    };
    const [qrBuffer, qrDataUrl] = await Promise.all([
      QRCode.toBuffer(targetJoinUrl, qrOptions),
      QRCode.toDataURL(targetJoinUrl, qrOptions),
    ]);

    const transporter = nodemailer.createTransport({
      host: emailHost,
      port: 587,
      secure: false,
      auth: { user: emailUser, pass: emailPass },
    });

    const htmlBody = body
      .split("\n")
      .map((line) => `<p style="margin:0 0 8px;color:#e0e0e0;font-family:Inter,sans-serif;font-size:15px;line-height:1.6">${line || "&nbsp;"}</p>`)
      .join("");

    const mailOptions = {
      from: `"${fromName || process.env.GOOGLE_ACCOUNT_APP_NAME || "Huddle"}" <${emailUser}>`,
      to: to,
      subject: subject,
      text: `${body}\n\nJoin Team: ${targetJoinUrl}`,
      attachments: [
        {
          filename: "team-qr.png",
          content: qrBuffer,
          cid: "team-qr-code",
        },
      ],
      html: `
        <div style="background:#0A0A0A;padding:40px 20px;font-family:Inter,sans-serif">
          <div style="max-width:580px;margin:0 auto;background:#111111;border:1px solid #2A2A2A;border-radius:8px;overflow:hidden">
            <div style="background:linear-gradient(135deg,#E8001D,#FF4444);padding:20px 32px">
              <h1 style="margin:0;color:#fff;font-size:20px;font-weight:700;font-family:'Space Grotesk',sans-serif">
                Huddle <span style="font-size:12px;color:rgba(255,255,255,0.8);font-weight:400">by MicroLand</span>
              </h1>
              <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:13px">
                Team Collaboration Invite
              </p>
            </div>
            <div style="padding:32px">
              ${htmlBody}
              <div style="margin-top:24px;text-align:center">
                <a href="${targetJoinUrl}" style="display:inline-block;background:#E8001D;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:6px;font-weight:600;font-size:14px">
                  Join Team on Huddle
                </a>
              </div>
              <div style="margin-top:24px;padding-top:20px;border-top:1px dashed #2A2A2A;text-align:center">
                <p style="margin:0 0 12px;color:#A0A0A0;font-size:13px">Or scan this QR code to join:</p>
                <img src="cid:team-qr-code" alt="Team QR Code" style="width:160px;height:160px;border-radius:8px;background:#ffffff;padding:6px" />
              </div>
            </div>
            <div style="padding:20px 32px;border-top:1px solid #2A2A2A;text-align:center">
              <p style="margin:0;color:#5A5A5A;font-size:12px">
                Sent via Huddle by MicroLand
              </p>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    // Automatically record the invitation in MongoDB so it shows in the user's profile
    if (teamId && fromId) {
      try {
        await dbConn();
        const teamDoc = await Team.findById(teamId);
        if (teamDoc) {
          let recipientId = toId;
          let recipientName = toName;
          if (!recipientId && to) {
            const recipientUser = await User.findOne({ email: to });
            if (recipientUser) {
              recipientId = recipientUser._id;
              recipientName = recipientUser.name;
            }
          }

          const existingReq = recipientId
            ? await Request.findOne({
                "team.id": teamDoc._id,
                "sender.id": fromId,
                "reciever.id": recipientId,
              })
            : null;

          if (!existingReq) {
            await Request.create({
              message: `${fromName || "Team Lead"} invited you to join ${teamDoc.name}${role ? ` as ${role}` : ""} via Email & QR Code`,
              team: {
                name: teamDoc.name,
                id: teamDoc._id,
              },
              sender: {
                name: fromName || "Team Lead",
                id: fromId,
              },
              reciever: {
                name: recipientName || to,
                id: recipientId || fromId,
              },
            });
          }
        }
      } catch (logErr) {
        console.log("Could not record invitation request log:", logErr.message);
      }
    }

    return NextResponse.json(
      { success: true, message: "Email sent successfully", joinUrl: targetJoinUrl, qrDataUrl },
      { status: 200 }
    );
  } catch (error) {
    console.error("sendEmail error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send email" },
      { status: 500 }
    );
  }
};
