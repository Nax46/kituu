const BRAND = '#8b1a1a';
const CREAM = '#F8F4F1';

export function luxuryEmailShell(title: string, bodyHtml: string) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${CREAM};font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" style="max-width:520px;background:#fff;border:1px solid ${BRAND}22;border-radius:4px;overflow:hidden;">
        <tr>
          <td style="background:${BRAND};padding:28px 32px;text-align:center;">
            <p style="margin:0;font-size:28px;font-style:italic;color:#fff;letter-spacing:0.12em;">OnCanvas</p>
            <p style="margin:8px 0 0;font-size:11px;color:#ffffffcc;text-transform:uppercase;letter-spacing:0.35em;font-family:sans-serif;">Luxury Handcrafted Art</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 28px 24px;">
            <h1 style="margin:0 0 16px;font-size:22px;font-weight:normal;color:${BRAND};font-style:italic;">${title}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:20px 28px 28px;border-top:1px solid ${BRAND}15;text-align:center;">
            <p style="margin:0;font-size:11px;color:#888;font-family:sans-serif;">Crafted in Bundi, Rajasthan · oncanvas.in</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function otpEmailHtml(name: string, otp: string, expiryMinutes: number) {
  return luxuryEmailShell(
    'Verify your email',
    `
    <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#4A2511;font-family:sans-serif;">Hi ${name},</p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#4A2511;font-family:sans-serif;">Use this one-time code to complete your OnCanvas registration:</p>
    <p style="margin:0 0 24px;text-align:center;font-size:36px;letter-spacing:0.35em;color:${BRAND};font-weight:bold;font-family:monospace;">${otp}</p>
    <p style="margin:0;font-size:13px;color:#888;font-family:sans-serif;">This code expires in <strong>${expiryMinutes} minutes</strong>. Do not share it with anyone.</p>
    `,
  );
}

export function backInStockHtml(productName: string, productId: number) {
  const url = `https://oncanvas.in/product/${productId}`;
  return luxuryEmailShell(
    'Back in stock',
    `
    <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#4A2511;font-family:sans-serif;">
      Great news — <strong>${productName}</strong> is back in stock.
    </p>
    <p style="margin:0 0 28px;font-size:14px;line-height:1.6;color:#4A2511;font-family:sans-serif;">
      Shop now before it sells out again.
    </p>
    <p style="margin:0;text-align:center;">
      <a href="${url}" style="display:inline-block;background:${BRAND};color:#fff;text-decoration:none;padding:14px 32px;font-size:13px;letter-spacing:0.15em;text-transform:uppercase;font-family:sans-serif;">Shop Now</a>
    </p>
    `,
  );
}

export function customOrderUpdateHtml(
  customerName: string,
  statusLabel: string,
  message: string,
) {
  return luxuryEmailShell(
    'Custom order update',
    `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4A2511;font-family:sans-serif;">Hi ${customerName},</p>
    <p style="margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:0.2em;color:${BRAND};font-family:sans-serif;">Status: ${statusLabel}</p>
    <p style="margin:0;font-size:14px;line-height:1.6;color:#4A2511;font-family:sans-serif;">${message}</p>
    `,
  );
}

export function quotationEmailHtml(
  customerName: string,
  amount: number,
  summary: string,
  validUntil?: string,
) {
  return luxuryEmailShell(
    'Your custom quotation',
    `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4A2511;font-family:sans-serif;">Hi ${customerName},</p>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#4A2511;font-family:sans-serif;">${summary}</p>
    <p style="margin:0 0 8px;font-size:28px;color:${BRAND};font-family:sans-serif;">₹${amount.toLocaleString('en-IN')}</p>
    ${validUntil ? `<p style="margin:0;font-size:13px;color:#888;font-family:sans-serif;">Valid until ${validUntil}</p>` : ''}
    `,
  );
}
