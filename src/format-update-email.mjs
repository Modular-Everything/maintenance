function renderRow({ name, from, to }) {
  return `        <tr class="change-row">
          <td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;">${name}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;">${from}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;">${to}</td>
        </tr>`;
}

export function formatUpdateEmail({ clientName, changes }) {
  const subject = `Your ${clientName} website has been updated`;
  const rows = changes.map(renderRow).join("\n");

  const html = `<!doctype html>
<html>
  <body style="font-family: -apple-system, Helvetica, Arial, sans-serif; color:#1a1a1a; line-height:1.5;">
    <h2 style="margin-bottom:4px;">Your website has been updated</h2>
    <p>Hi there,</p>
    <p>
      I've just updated the software that powers your website with the latest
      patches and improvements.
    </p>
    <p>
      Keeping these packages current matters even when nothing visibly changes on
      the site: it closes known security vulnerabilities before they can be
      exploited, keeps your site compatible with the wider web ecosystem, and
      avoids the risk and cost of a large, disruptive upgrade if we let things
      fall too far behind. This is part of the ongoing maintenance that keeps
      your site secure and reliable.
    </p>
    <h3>What changed</h3>
    <table style="border-collapse:collapse;width:100%;max-width:480px;">
      <thead>
        <tr>
          <th style="text-align:left;padding:8px 12px;border-bottom:2px solid #1a1a1a;">Package</th>
          <th style="text-align:left;padding:8px 12px;border-bottom:2px solid #1a1a1a;">Previous version</th>
          <th style="text-align:left;padding:8px 12px;border-bottom:2px solid #1a1a1a;">New version</th>
        </tr>
      </thead>
      <tbody>
${rows}
      </tbody>
    </table>

    <p style="margin-top:24px;">
      This email was sent automatically, but the update itself was applied and
      tested manually before going live. No action is needed on your end, however,
      if you notice anything that looks off on your site, please let me know
      by replying to this email.
    </p>
  </body>
</html>`;

  return { subject, html };
}
