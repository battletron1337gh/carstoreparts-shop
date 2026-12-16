/**
 * Create admin user in Supabase Auth.
 * Uses service role key.
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'info@carstoreparts.nl';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

async function main() {
  if (!ADMIN_PASSWORD) {
    console.error('Set ADMIN_PASSWORD environment variable');
    process.exit(1);
  }

  // Try to create user
  const { data, error } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
  });

  if (error) {
    if (error.message.includes('already been registered')) {
      console.log(`Admin user ${ADMIN_EMAIL} already exists.`);
    } else {
      console.error('Error creating admin:', error.message);
      process.exit(1);
    }
  } else {
    console.log(`Admin user created: ${data.user.email}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
