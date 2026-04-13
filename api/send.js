import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight request
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed",
    });
  }

  try {
    const { toEmail, fromEmail, subject, values, includeAllFieldsInHtml } =
      req.body;

    // Validate required fields
    if (!toEmail || !fromEmail || !subject) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    // Build HTML email body
    let htmlBody = "<h2>New Form Submission</h2>";

    if (includeAllFieldsInHtml) {
      const entries = Object.entries(values || {});

      const rows = entries
        .map(([key, value]) => {
          const displayValue =
            typeof value === "boolean" ? (value ? "Yes" : "No") : value || "";

          const escapeHtml = (str) =>
            String(str).replace(/[<>&"]/g, (c) => {
              return {
                "<": "&lt;",
                ">": "&gt;",
                "&": "&amp;",
                '"': "&quot;",
              }[c];
            });

          const safeKey = escapeHtml(key);
          const safeValue = escapeHtml(displayValue);

          return `
            <tr>
              <td style="padding:10px 12px;border:1px solid #eee;font-weight:600;background:#fafafa;">
                ${safeKey}
              </td>
              <td style="padding:10px 12px;border:1px solid #eee;">
                ${safeValue}
              </td>
            </tr>
          `;
        })
        .join("");

      htmlBody += `
        <table cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%;max-width:680px;">
          ${rows}
        </table>
      `;
    } else {
      htmlBody += `<pre>${JSON.stringify(values, null, 2)}</pre>`;
    }

    // Send email via Resend
    await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      subject,
      html: htmlBody,
    });

    // Success response
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Resend error:", error);

    return res.status(500).json({
      success: false,
      error: error.message || "Failed to send email",
    });
  }
}
