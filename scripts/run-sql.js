const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const file = process.argv[2];
(async () => {
  const sql = fs.readFileSync(file, 'utf8');
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false }
  });
  const { data, error } = await supabase.rpc('exec_sql', { sql_input: sql });
  if (error) {
    console.error(error);
    process.exit(1);
  }
  console.log('Migration applied.');
})().catch(err => { console.error(err); process.exit(1); });
