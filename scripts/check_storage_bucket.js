const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
(async () => {
  const { data, error } = await supabase.storage.getBucket('product-images');
  if (error) {
    console.log('Bucket error:', error.message);
  } else {
    console.log('Bucket exists:', data.name, 'public:', data.public);
  }
})();
