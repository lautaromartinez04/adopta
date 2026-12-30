import nodemailer from "nodemailer";

interface SendMailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export async function sendMail(options: SendMailOptions): Promise<{
  sent: boolean;
  simulated?: boolean;
}> {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || "Adoptá <no-reply@adopta.com.ar>";

  if (!host) {
    console.log("================ EMAIL SIMULADO (SIN SMTP) ================");
    console.log(`Para: ${options.to}`);
    console.log(`Asunto: ${options.subject}`);
    console.log(options.text);
    console.log("===========================================================");
    return { sent: true, simulated: true };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    ...(user && pass ? { auth: { user, pass } } : {}),
  });

  await transporter.sendMail({
    from,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  });

  return { sent: true, simulated: false };
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
}) {
  const subject = "Restablecé tu contraseña en Adoptá";
  const text = [
    `Hola ${params.name},`,
    "",
    "Recibimos un pedido para restablecer tu contraseña en Adoptá.",
    "Usá el siguiente enlace (válido por 1 hora):",
    params.resetUrl,
    "",
    "Si no pediste este cambio, podés ignorar este correo.",
  ].join("\n");

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #2B241D;">
      <h2 style="color: #D96B43;">Restablecé tu contraseña en Adoptá</h2>
      <p>Hola <strong>${params.name}</strong>,</p>
      <p>Recibimos un pedido para restablecer tu contraseña. Hacé clic en el botón de abajo (el enlace vence en 1 hora):</p>
      <p style="margin: 24px 0;">
        <a href="${params.resetUrl}" style="display:inline-block; background:#D96B43; color:#FFFFFF; text-decoration:none; font-weight:700; padding:12px 22px; border-radius:12px;">
          Restablecer contraseña
        </a>
      </p>
      <p style="font-size: 13px; color: #6E6256;">
        Si el botón no funciona, copiá y pegá este enlace en tu navegador:<br/>
        <a href="${params.resetUrl}" style="color:#BF5832;">${params.resetUrl}</a>
      </p>
      <p style="font-size: 12px; color: #8C7E70;">Si no pediste este cambio, podés ignorar este correo.</p>
    </div>
  `;

  return sendMail({ to: params.to, subject, text, html });
}

export async function sendRenewalReminderEmail(params: {
  to: string;
  authorName: string;
  animalQuestionLabel: string;
  renewUrl: string;
  adoptedUrl: string;
}) {
  const subject = `¿${params.animalQuestionLabel} sigue disponible para adopción?`;
  const text = [
    `Hola ${params.authorName},`,
    "",
    `Pasó 1 mes desde tu publicación en Adoptá. ¿${params.animalQuestionLabel} sigue disponible para adopción?`,
    "",
    `• Sí, sigue disponible (renovar por 1 mes más): ${params.renewUrl}`,
    `• Ya fue adoptado: ${params.adoptedUrl}`,
    "",
    "Si no renovás la publicación en el plazo de 1 mes, se eliminará automáticamente junto con sus fotos para mantener el catálogo actualizado.",
  ].join("\n");

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 540px; margin: 0 auto; color: #2B241D;">
      <h2 style="color: #D96B43;">¿${params.animalQuestionLabel} sigue disponible para adopción?</h2>
      <p>Hola <strong>${params.authorName}</strong>,</p>
      <p>Pasó 1 mes desde tu publicación en <strong>Adoptá</strong>. Contanos con un clic si todavía busca familia:</p>
      <p style="margin: 24px 0;">
        <a href="${params.renewUrl}" style="display:inline-block; background:#5E7A60; color:#FFFFFF; text-decoration:none; font-weight:700; padding:12px 20px; border-radius:12px; margin-right:10px;">
          Sí, renovar por 1 mes
        </a>
        <a href="${params.adoptedUrl}" style="display:inline-block; background:#D96B43; color:#FFFFFF; text-decoration:none; font-weight:700; padding:12px 20px; border-radius:12px;">
          ¡Ya fue adoptado!
        </a>
      </p>
      <p style="font-size: 12px; color: #6E6256;">
        Para mantener el catálogo limpio y sin publicaciones viejas, si pasa 1 mes sin renovar, la publicación y sus fotos se eliminarán automáticamente.
      </p>
    </div>
  `;

  return sendMail({ to: params.to, subject, text, html });
}
