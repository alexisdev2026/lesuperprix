import nodemailer from "nodemailer";

// SMTP_HOST doit correspondre au certificat TLS du serveur
// (LWS : mail01.lwspanel.com, et non mail.lesuperprix.com).
const port = Number(process.env.SMTP_PORT ?? 465);

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? "mail01.lwspanel.com",
  port,
  secure: port === 465, // 465 = TLS direct, 587 = STARTTLS
  auth: {
    user: process.env.SMTP_USER ?? "noreply@lesuperprix.com",
    pass: process.env.SMTP_PASS,
  },
  // Échoue vite au lieu de faire attendre le visiteur 2 minutes
  connectionTimeout: 10_000,
  greetingTimeout:   10_000,
  socketTimeout:     20_000,
});

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}) {
  return transporter.sendMail({
    from: `"Le Super Prix" <${process.env.SMTP_USER ?? "noreply@lesuperprix.com"}>`,
    ...options,
  });
}
