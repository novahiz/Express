const fs = require('fs');

function readEnvFile(path) {
  if (!fs.existsSync(path)) {
    return {};
  }

  return Object.fromEntries(
    fs
      .readFileSync(path, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const separatorIndex = line.indexOf('=');
        return [line.slice(0, separatorIndex).trim(), line.slice(separatorIndex + 1).trim()];
      })
  );
}

function requireValue(values, key) {
  const value = values[key];
  if (!value || !value.trim()) {
    throw new Error(`Missing required value: ${key}`);
  }
  return value.trim();
}

async function main() {
  const publicEnv = readEnvFile('.env');
  const serverEnv = readEnvFile('.env.server.local');

  const supabaseUrl = requireValue(publicEnv, 'EXPO_PUBLIC_SUPABASE_URL');
  const accessToken = requireValue(serverEnv, 'SUPABASE_ACCESS_TOKEN');
  const smtpEmail = requireValue(serverEnv, 'GOOGLE_SMTP_EMAIL');
  const smtpPassword = requireValue(serverEnv, 'GOOGLE_SMTP_APP_PASSWORD').replace(/\s+/g, '');
  const senderName = serverEnv.GOOGLE_SMTP_SENDER_NAME?.trim() || 'OM Express';
  const projectRef = new URL(supabaseUrl).host.split('.')[0];

  const confirmationTemplate = fs.readFileSync('supabase/templates/confirmation.html', 'utf8');
  const recoveryTemplate = fs.readFileSync('supabase/templates/recovery.html', 'utf8');

  const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/config/auth`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      external_email_enabled: true,
      mailer_autoconfirm: false,
      smtp_admin_email: smtpEmail,
      smtp_host: 'smtp.gmail.com',
      smtp_port: '465',
      smtp_user: smtpEmail,
      smtp_pass: smtpPassword,
      smtp_sender_name: senderName,
      mailer_otp_length: 6,
      mailer_otp_exp: 3600,
      mailer_subjects_confirmation: 'Confirmez votre inscription OM Express',
      mailer_templates_confirmation_content: confirmationTemplate,
      mailer_subjects_recovery: 'Code de reinitialisation OM Express',
      mailer_templates_recovery_content: recoveryTemplate,
    }),
  });

  if (!response.ok) {
    throw new Error(`Supabase Auth config update failed (${response.status}): ${await response.text()}`);
  }

  const config = await response.json();
  const recoveryUsesToken = config.mailer_templates_recovery_content?.includes('{{ .Token }}');
  const recoveryUsesLink = config.mailer_templates_recovery_content?.includes('{{ .ConfirmationURL }}');

  if (!recoveryUsesToken || recoveryUsesLink || config.mailer_otp_length !== 6) {
    throw new Error('Supabase Auth config verification failed after update.');
  }

  console.log(`Supabase Auth config updated for project ${projectRef}.`);
  console.log(`Sender email: ${smtpEmail}`);
  console.log(`Sender name: ${senderName}`);
  console.log('SMTP host: smtp.gmail.com:465');
  console.log('Recovery template: numeric OTP via {{ .Token }}');
  console.log('OTP length: 6');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
