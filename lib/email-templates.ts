export function resetPasswordEmail(resetUrl: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Réinitialisation de mot de passe</title>
</head>
<body style="margin:0;padding:0;background:#F7F7F5;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F7F5;padding:40px 16px;">
    <tr><td align="center">
      <table width="100%" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:#ffffff;padding:28px 40px;text-align:center;border-bottom:1px solid #f3f4f6;">
            <table cellpadding="0" cellspacing="0" style="margin:auto;">
              <tr>
                <td style="padding-right:12px;vertical-align:middle;">
                  <table cellpadding="0" cellspacing="0"><tr>
                    <td width="44" height="44" style="background:#F15A24;border-radius:22px;text-align:center;vertical-align:middle;width:44px;height:44px;">
                      <span style="color:#ffffff;font-size:22px;line-height:1;">🔒</span>
                    </td>
                  </tr></table>
                </td>
                <td style="vertical-align:middle;line-height:1.2;">
                  <div style="font-size:20px;font-weight:900;color:#1A3A5C;letter-spacing:-0.3px;text-align:left;">
                    Le Super<span style="color:#F15A24;"> Prix.</span>
                  </div>
                  <div style="font-size:11px;color:#9ca3af;margin-top:2px;font-weight:400;text-align:left;">
                    Le meilleur prix, le bon choix
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Orange accent bar -->
        <tr><td style="height:3px;background:linear-gradient(90deg,#F15A24,#ff7a45);"></td></tr>


        <!-- Body -->
        <tr>
          <td style="padding:40px 40px 32px;">
            <h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#1A3A5C;">
              Réinitialisation de mot de passe
            </h1>
            <p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">
              Vous avez demandé à réinitialiser votre mot de passe.<br/>
              Cliquez sur le bouton ci-dessous — ce lien est valable <strong>1 heure</strong>.
            </p>

            <!-- CTA Button -->
            <table cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
              <tr>
                <td style="background:#F15A24;border-radius:10px;">
                  <a href="${resetUrl}" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;letter-spacing:0.2px;">
                    Réinitialiser mon mot de passe →
                  </a>
                </td>
              </tr>
            </table>

            <p style="margin:0 0 8px;font-size:13px;color:#9ca3af;">
              Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :
            </p>
            <p style="margin:0 0 28px;font-size:12px;word-break:break-all;">
              <a href="${resetUrl}" style="color:#F15A24;">${resetUrl}</a>
            </p>

            <!-- Warning box -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#FFF7ED;border:1px solid #FDBA74;border-radius:8px;padding:14px 16px;">
                  <p style="margin:0;font-size:13px;color:#92400E;line-height:1.5;">
                    ⚠️ Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.
                    Votre mot de passe restera inchangé.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#F9FAFB;border-top:1px solid #F3F4F6;padding:24px 40px;text-align:center;">
            <p style="margin:0 0 4px;font-size:12px;color:#9ca3af;">
              Le Super Prix · Abidjan, Côte d'Ivoire
            </p>
            <p style="margin:0;font-size:12px;color:#d1d5db;">
              Paiement cash à la livraison · contact@lesuperprix.com
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
