import nodemailer from "nodemailer";

// In-memory record of sent invitations to prevent duplicate emails
// Map of `${teamId}_${candidateId}` -> { sentAt, email, subject }
const sentInvitations = new Map();

// Recent invitation logs for inspection/debugging
const sentHistory = [];

let transporter = null;

if (process.env.GOOGLE_ACCOUNT_USER && process.env.GOOGLE_ACCOUNT_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 587,
    auth: {
      user: process.env.GOOGLE_ACCOUNT_USER,
      pass: process.env.GOOGLE_ACCOUNT_PASS,
    },
  });
} else if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_PORT === "465",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Check if a candidate has already been sent an invitation for this team
 */
export function hasBeenInvited(teamId, candidateId) {
  const key = `${teamId}_${candidateId}`;
  return sentInvitations.has(key);
}

/**
 * Dispatch an invitation email or record in simulation mode
 */
export async function sendInvitationEmail({ teamId, candidateId, candidateEmail, candidateName, subject, body, joinUrl, qrDataUrl }) {
  const key = `${teamId}_${candidateId}`;

  if (sentInvitations.has(key)) {
    throw new Error(`Invitation already sent to ${candidateName || candidateEmail} for this team.`);
  }

  const qrBase64 = qrDataUrl?.startsWith("data:image/")
    ? qrDataUrl.split(",")[1]
    : null;

  const emailPayload = {
    to: candidateEmail,
    from: process.env.SMTP_FROM || "Hackathon Team Finder <teammates@hackathon.dev>",
    subject: subject || "Hackathon Team Invitation",
    text: body,
    ...(qrBase64
      ? {
          attachments: [
            {
              filename: "team-qr.png",
              content: qrBase64,
              encoding: "base64",
              cid: "team-qr-code",
            },
          ],
        }
      : {}),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="color: #4338ca; margin-bottom: 6px;">Hackathon Team Invitation</h2>
          <p style="color: #64748b; font-size: 14px; margin-top: 0;">You've been invited to join an ambitious hackathon project!</p>
        </div>
        
        <div style="white-space: pre-line; line-height: 1.6; color: #334155; font-size: 15px; background: #f8fafc; padding: 18px; border-radius: 8px; border-left: 4px solid #6366f1;">
          ${body.replace(/\n/g, "<br/>")}
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${joinUrl}" style="background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">
            Accept Invite & Join Team
          </a>
        </div>

        ${qrBase64 ? `
          <div style="text-align: center; margin-top: 24px; padding-top: 20px; border-top: 1px dashed #cbd5e1;">
            <p style="font-size: 13px; color: #64748b; margin-bottom: 12px;">Or scan this QR code directly from your mobile device:</p>
            <img src="cid:team-qr-code" alt="Team QR Code" style="width: 160px; height: 160px; border-radius: 8px; border: 1px solid #e2e8f0;"/>
          </div>
        ` : ""}

        <div style="text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8;">
          Find Your Hackathon Mates • Agentic AI Concierge
        </div>
      </div>
    `
  };

  let mode = "simulation";
  if (transporter) {
    try {
      await transporter.sendMail(emailPayload);
      mode = "smtp";
    } catch (err) {
      console.warn("SMTP send failed, recording simulation:", err.message);
    }
  }

  const record = {
    teamId,
    candidateId,
    candidateEmail,
    candidateName,
    subject,
    sentAt: new Date().toISOString(),
    mode
  };

  sentInvitations.set(key, record);
  sentHistory.unshift(record);

  return {
    success: true,
    sentAt: record.sentAt,
    mode,
    message: `Invitation successfully dispatched to ${candidateEmail}`
  };
}

/**
 * Retrieve invitation records for a team
 */
export function getTeamSentInvites(teamId) {
  const list = [];
  for (const [key, value] of sentInvitations.entries()) {
    if (value.teamId === teamId) {
      list.push(value);
    }
  }
  return list;
}
