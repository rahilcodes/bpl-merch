const postgres = require('postgres');
const sql = postgres('postgresql://postgres:w4%24%257-tGvY%3FLWw%25@db.ptrvemibcehswyaaimne.supabase.co:5432/postgres');

async function main() {
  try {
    // 1. Insert blue-video.mp4
    await sql`
      INSERT INTO product_images (product_id, url, sort_order, is_primary)
      VALUES ('5c5315fd-6a38-4213-a2c5-948d7461b8ac', '/products/blue-jersey/blue-video.mp4', -1, true)
    `;
    console.log("Inserted blue-video.mp4");

    // 2. Insert green-jersey video
    await sql`
      INSERT INTO product_images (product_id, url, sort_order, is_primary)
      VALUES ('4b1d3ae6-bfc2-409e-9140-49d6e30cd113', '/products/green-jersey/bpl merch video.mp4', -1, true)
    `;
    console.log("Inserted bpl merch video.mp4");

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
main();
