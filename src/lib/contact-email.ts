// Template de l'email envoyé par le formulaire de contact.
// Styles inline uniquement : c'est la seule chose que les clients mail
// (Gmail en tête) respectent. Esthétique carte terminal, comme le site.

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const MONO =
  "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

function row(label: string, value: string): string {
  return `
    <tr>
      <td style="padding:0 0 4px;font-family:${MONO};font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#10b981;">$ ${label}</td>
    </tr>
    <tr>
      <td style="padding:0 0 16px;font-family:${MONO};font-size:14px;line-height:1.5;color:#e4e4e7;">${value}</td>
    </tr>`;
}

export function renderContactEmailHtml(payload: ContactPayload): string {
  const name = escapeHtml(payload.name);
  const email = escapeHtml(payload.email);
  const message = escapeHtml(payload.message);
  const date = escapeHtml(
    new Date().toLocaleString("fr-FR", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Europe/Paris",
    }),
  );

  return `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:24px;background:#f4f4f5;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#0a0a0a;border:1px solid #27272a;border-radius:12px;overflow:hidden;">
            <!-- Barre de fenêtre terminal -->
            <tr>
              <td style="padding:10px 16px;border-bottom:1px solid #27272a;">
                <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#f87171;"></span>
                <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#facc15;margin-left:4px;"></span>
                <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#34d399;margin-left:4px;"></span>
                <span style="font-family:${MONO};font-size:12px;color:#a1a1aa;margin-left:10px;">~/contact — nouveau message</span>
              </td>
            </tr>
            <!-- Contenu -->
            <tr>
              <td style="padding:24px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${row("nom", name)}
                  ${row("email", `<a href="mailto:${email}" style="color:#34d399;text-decoration:none;">${email}</a>`)}
                  ${row("date", date)}
                  <tr>
                    <td style="padding:0 0 6px;font-family:${MONO};font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#10b981;">$ message</td>
                  </tr>
                  <tr>
                    <td style="padding:14px 16px;background:#18181b;border:1px solid #27272a;border-radius:8px;font-family:${MONO};font-size:14px;line-height:1.6;color:#d4d4d8;white-space:pre-wrap;">${message}</td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderContactEmailText(payload: ContactPayload): string {
  return [
    `Nouveau message depuis le portfolio`,
    ``,
    `Nom     : ${payload.name}`,
    `Email   : ${payload.email}`,
    ``,
    `Message :`,
    payload.message,
  ].join("\n");
}
