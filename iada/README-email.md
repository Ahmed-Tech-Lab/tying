This project contains a simple appointment form.

To configure email sending (recommended: Netlify functions + SendGrid):

1. Sign up for SendGrid and create an API key.
2. In Netlify, set the following environment variables:
   - SENDGRID_API_KEY (your SendGrid API key)
   - FROM_EMAIL (a verified sender email from your SendGrid account)
   - RECIPIENT_EMAIL (yahyahamdy0123@gmail.com) — this defaults to that email if not set
3. Deploy the site to Netlify or run Netlify dev locally. The submit handler will POST to `/.netlify/functions/send-appointment`.

Alternative (no server required):
 - Use EmailJS (https://www.emailjs.com/) for client-side email sending.
    - Create an EmailJS service and template and note the `service_id`, `template_id`, and `user_id`.
    - Add the EmailJS SDK to `index.html` and call `emailjs.send(...)` inside the `fetch` fallback in `script.js`.
    - This is less secure (client-side keys) but useful for quick demos.

Local dev test:
 - Install Netlify CLI: `npm install -g netlify-cli` and run `netlify dev` in the project root.
 - Set the environment variables locally by creating a `.env` file with the keys, or pass them in.
 - Use the included small script to POST to the function: `node test_send_appointment.js` (requires `node-fetch` locally: `npm i node-fetch`).

3. Deploy the site to Netlify or run Netlify dev locally. The submit handler will POST to `/.netlify/functions/send-appointment`.

Alternative: Use EmailJS (client-side) or any server-side/email provider you prefer.