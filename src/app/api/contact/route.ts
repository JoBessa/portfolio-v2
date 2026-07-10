import nodemailer from "nodemailer";
import {
  renderContactEmailHtml,
  renderContactEmailText,
} from "@/lib/contact-email";

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const MAX_NAME = 100;
const MAX_EMAIL = 200;
const MAX_MESSAGE = 5000;

// Neutralise toute tentative d'injection d'en-têtes SMTP.
const clean = (value: unknown, max: number): string =>
  typeof value === "string"
    ? value
        .replace(/[\r\n]+/g, " ")
        .trim()
        .slice(0, max)
    : "";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps invalide." }, { status: 400 });
  }

  const name = clean(body.name, MAX_NAME);
  const email = clean(body.email, MAX_EMAIL);
  const message =
    typeof body.message === "string"
      ? body.message.trim().slice(0, MAX_MESSAGE)
      : "";

  if (!name || !email || !message) {
    return Response.json(
      { error: "Tous les champs sont requis." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Email invalide." }, { status: 400 });
  }

  // Vérification anti-bot Turnstile — active dès que la clé est configurée.
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret) {
    const verify = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({
        secret: turnstileSecret,
        response:
          typeof body.turnstileToken === "string" ? body.turnstileToken : "",
      }),
    });
    const outcome: { success: boolean } = await verify.json();
    if (!outcome.success) {
      return Response.json(
        { error: "Vérification anti-bot échouée." },
        { status: 403 },
      );
    }
  }

  // Envoi via Gmail SMTP (mot de passe d'application requis).
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const to = process.env.CONTACT_EMAIL;
  if (!user || !pass || !to) {
    console.error(
      "[contact] GMAIL_USER, GMAIL_APP_PASSWORD ou CONTACT_EMAIL manquant dans l'environnement.",
    );
    return Response.json(
      { error: "Envoi d'email non configuré." },
      { status: 500 },
    );
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({
      from: { name: `Portfolio — ${name}`, address: user },
      to,
      // Répondre au mail répond directement à l'expéditeur du formulaire.
      replyTo: { name, address: email },
      subject: `[Portfolio] - ${name}`,
      text: renderContactEmailText({ name, email, message }),
      html: renderContactEmailHtml({ name, email, message }),
    });
  } catch (error) {
    console.error("[contact] Échec de l'envoi :", error);
    return Response.json(
      { error: "L'envoi du message a échoué." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
