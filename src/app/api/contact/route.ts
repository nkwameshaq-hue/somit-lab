import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

type Body = {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  inquiryType?: unknown;
};

const MAX_BODY_BYTES = 16 * 1024;
const INQUIRY_TYPES = ["Investment", "Partnership", "Media", "Careers", "General"] as const;

function escapeHtml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
  const to = process.env.CONTACT_TO_EMAIL || process.env.CONTACT_EMAIL_TO || process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !to) {
    return NextResponse.json(
      {
        error:
          "Email is not configured. Set RESEND_API_KEY and a destination email in your environment variables.",
      },
      { status: 503 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
  }

  let body: Body;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
    }
    body = JSON.parse(rawBody) as Body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new Error("Body must be a JSON object.");
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = asTrimmedString(body.name);
  const email = asTrimmedString(body.email);
  const subject = asTrimmedString(body.subject);
  const message = asTrimmedString(body.message);
  const requestedInquiryType = asTrimmedString(body.inquiryType) || "General";
  const inquiryType = (INQUIRY_TYPES as readonly string[]).includes(requestedInquiryType)
    ? requestedInquiryType
    : "";

  if (!name || !email || !subject || !message) {
    return NextResponse.json(
      { error: "Name, email, subject, and message are required." },
      { status: 400 }
    );
  }

  if (name.length > 120 || email.length > 254 || subject.length > 180 || message.length > 5000) {
    return NextResponse.json({ error: "One or more fields exceed the allowed length." }, { status: 400 });
  }

  if (!inquiryType) {
    return NextResponse.json({ error: "Invalid inquiry type." }, { status: 400 });
  }

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailOk) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }

  const resend = new Resend(apiKey);
  const safe = {
    name: escapeHtml(name),
    email: escapeHtml(email),
    inquiryType: escapeHtml(inquiryType),
    message: escapeHtml(message).replaceAll("\n", "<br/>"),
  };

  const html = `
    <h2>New inquiry — SoMIT Lab website</h2>
    <p><strong>Type:</strong> ${safe.inquiryType}</p>
    <p><strong>From:</strong> ${safe.name} &lt;${safe.email}&gt;</p>
    <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
    <hr />
    <p>${safe.message}</p>
  `;

  const { error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: email,
    subject: `[SoMIT] ${inquiryType}: ${subject.replace(/[\r\n]/g, " ")}`,
    html,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message || "Failed to send email." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
