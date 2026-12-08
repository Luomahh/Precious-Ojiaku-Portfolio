// Vercel serverless function: receives the contact form and emails it to you via Resend.
// Needs ONE environment variable on Vercel: RESEND_API_KEY   (optional: CONTACT_TO)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const { name = "", email = "", message = "", website = "" } = req.body || {};

  if (website) return res.status(200).json({ success: true });          // honeypot: bots fill this hidden field

  const n = String(name).trim(), e = String(email).trim(), m = String(message).trim();
  if (!n || !m || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
    return res.status(400).json({ success: false, message: "Please fill in all fields with a valid email." });
  }
  if (n.length > 100 || e.length > 200 || m.length > 5000) {
    return res.status(400).json({ success: false, message: "Message is too long." });
  }
  if (!process.env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set");
    return res.status(500).json({ success: false, message: "Mail service is not configured." });
  }

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO || "precious.oluoma.ojiaku@gmail.com"],
        reply_to: e,                                                    // hitting Reply answers the visitor
        subject: "Portfolio enquiry from " + n,
        text: m + "\n\nFrom: " + n + " <" + e + ">",
        html: "<p><strong>" + esc(n) + "</strong> &lt;" + esc(e) + "&gt;</p><p style=\"white-space:pre-wrap\">" + esc(m) + "</p>"
      })
    });
    if (!r.ok) {
      console.error("Resend error", r.status, await r.text());
      return res.status(502).json({ success: false, message: "Could not send the message." });
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};