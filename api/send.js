import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { formData } = req.body;

    await resend.emails.send({
      from: "Your App <onboarding@resend.dev>",
      to: ["your@email.com"],
      subject: "New Form Submission",
      html: `
        <h2>New Submission</h2>
        <pre>${JSON.stringify(formData, null, 2)}</pre>
      `,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
