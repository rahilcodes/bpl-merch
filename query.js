const postgres = require('postgres');
const sql = postgres('postgresql://postgres:w4%24%257-tGvY%3FLWw%25@db.ptrvemibcehswyaaimne.supabase.co:5432/postgres');
sql`SELECT * FROM product_images`.then(res => {
  console.log(res);
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
