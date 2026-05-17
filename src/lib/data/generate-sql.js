const fs = require('fs');
const data = JSON.parse(fs.readFileSync('src/lib/data/catalog-export.json', 'utf8'));
let sql = '-- SAMPLE SQL INSERTS FOR BPL PRODUCT CATALOG\n\n';

data.slice(0, 10).forEach(p => {
  sql += `INSERT INTO products (id, name, slug, base_price, status) VALUES ('${p.productId}', '${p.name.replace(/'/g, "''")}', '${p.slug}', ${p.basePrice}, 'active');\n`;
  p.variants.forEach(v => {
    sql += `INSERT INTO product_variants (product_id, sku, size, color, price, stock_quantity) VALUES ('${p.productId}', '${v.sku}', '${v.size}', '${v.color.replace(/'/g, "''")}', ${v.price}, ${v.stockQuantity});\n`;
  });
  sql += '\n';
});

fs.writeFileSync('src/lib/data/schema-inserts.sql', sql);
console.log('Sample SQL generated at src/lib/data/schema-inserts.sql');
