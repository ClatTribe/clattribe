const nodemailer = require('nodemailer');


function senders() {
  const list = [];
  if (process.env.INFO_SMTP_PASS) {
    const port = Number(process.env.INFO_SMTP_PORT || 465);
    list.push({
      id: 'info',
      host: process.env.INFO_SMTP_HOST || 'cpl28.main-hosting.eu',
      port,
      secure: port === 465,
      user: String(process.env.INFO_SMTP_USER || 'hello@clatutor.com').trim(),
      // a stray space, line break or quote mark pasted into Vercel must not break every email
      pass: String(process.env.INFO_SMTP_PASS).trim().replace(/^(["'])(.*)\1$/, "$2"),
      ownFrom: true,
    });
  }
  const gpass = String(process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (gpass && process.env.GMAIL_USER) {
    list.push({ id: 'gmail', host: 'smtp.gmail.com', port: 465, secure: true, user: String(process.env.GMAIL_USER).trim(), pass: gpass, ownFrom: true });
  }
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS) {
    list.push({ id: 'smtp', host: SMTP_HOST, port: Number(SMTP_PORT), secure: Number(SMTP_PORT) === 465, user: SMTP_USER, pass: SMTP_PASS, ownFrom: false });
  }
  return list;
}

const _transports = {};
function transportFor(s) {
  if (!_transports[s.id]) {
    _transports[s.id] = nodemailer.createTransport({
      host: s.host,
      port: s.port,
      secure: s.secure,
      auth: { user: s.user, pass: s.pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return _transports[s.id];
}

function parseFrom(from) {
  if (from && typeof from === 'object') return { name: from.name || '', address: from.address || '' };
  const str = String(from || '');
  const address = (str.match(/<([^>]+)>/) || [])[1] || (str.includes('@') ? str.trim() : '');
  const name = str.replace(/<[^>]*>/, '').replace(/"/g, '').trim();
  return { name, address };
}

function asMailbox(msg, user) {
  const { name, address } = parseFrom(msg.from);
  const replyTo = msg.replyTo || (address && address.toLowerCase() !== user.toLowerCase() ? address : undefined);
  return { ...msg, from: { name: name || process.env.EMAIL_FROM_NAME || 'CLATutor', address: user }, replyTo };
}

function getTransporter() {
  const list = senders();
  if (!list.length) {
    throw new Error('No email sender configured. Set INFO_SMTP_PASS (preferred) or SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS.');
  }
  return {
    senders: list.map((s) => s.id), // which senders are configured (ids only, never secrets)
    async sendMail(msg) {
      const attempts = [];
      for (const s of list) {
        try {
          return await transportFor(s).sendMail(s.ownFrom ? asMailbox(msg, s.user) : msg);
        } catch (e) {
          attempts.push({ sender: s.id, error: String((e && e.message) || e).slice(0, 200) });
        }
      }
      const err = new Error(attempts.map((a) => `${a.sender}: ${a.error}`).join(' | ') || 'Email could not be sent');
      err.attempts = attempts;
      throw err;
    },
  };
}

function getFromAddress() {
  const name = process.env.EMAIL_FROM_NAME || 'CLATutor';
  const addr = process.env.EMAIL_FROM_ADDR || (process.env.INFO_SMTP_PASS ? String(process.env.INFO_SMTP_USER || 'hello@clatutor.com').trim() : 'hello@clatutor.com');
  return `"${name}" <${addr}>`;
}

module.exports = { getTransporter, getFromAddress };
