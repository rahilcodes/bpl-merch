const postgres = require('postgres');
const sql = postgres('postgresql://postgres:w4%24%257-tGvY%3FLWw%25@db.ptrvemibcehswyaaimne.supabase.co:5432/postgres');

async function main() {
  try {
    await sql`
      UPDATE product_images 
      SET url = '/products/green-jersey/green-video.mp4' 
      WHERE product_id = '4b1d3ae6-bfc2-409e-9140-49d6e30cd113' AND url = '/products/green-jersey/bpl merch video.mp4'
    `;
    console.log("Updated bpl merch video.mp4 to green-video.mp4");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
main();
