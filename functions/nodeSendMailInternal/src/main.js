import { Resend } from 'resend';
import mjml2html from 'mjml';
import { Client, Users } from 'node-appwrite';

export default async ({ req, res, log }) => {
  const bodyText = req.bodyText;

  const json = JSON.parse(bodyText ?? '{}');

  const client = new Client()
    .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
    .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(req.headers['x-appwrite-key']);

  const users = new Users(client);

  const user = await users.get(json.userId);

  const userEmail = user.email;

  const htmlOutput = mjml2html(json.html, {
    beautify: false,
    keepComments: false,
    validationLevel: 'skip'
  });

  const resend = new Resend(process.env.RESEND_ID);
  const response = await resend.emails.send({
    from: 'Mail Memo <noreply@resend.mail-memo.almostapps.eu>',
    to: [userEmail],
    subject: json.subject,
    html: htmlOutput.html,
  });

  log(response);

  return res.send("OK");
};
