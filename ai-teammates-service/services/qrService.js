import QRCode from "qrcode";

/**
 * Generate a public join link and base64 QR Code for a hackathon team
 * @param {string} teamId
 * @param {string} baseUrl
 * @returns {Promise<{joinUrl: string, qrDataUrl: string}>}
 */
export async function generateTeamQR(teamId, baseUrl = process.env.PUBLIC_APP_URL || "http://localhost:3000") {
  const joinUrl = `${baseUrl.replace(/\/$/, "")}/join/${teamId}`;
  
  try {
    const qrDataUrl = await QRCode.toDataURL(joinUrl, {
      errorCorrectionLevel: "H",
      type: "image/png",
      margin: 2,
      color: {
        dark: "#1e1b4b", // deep indigo/slate
        light: "#ffffff",
      },
      width: 320,
    });

    return { joinUrl, qrDataUrl };
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw error;
  }
}
