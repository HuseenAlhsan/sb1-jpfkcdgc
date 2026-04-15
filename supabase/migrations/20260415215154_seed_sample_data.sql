/*
  # Seed Sample E-Commerce Data

  ## Overview
  Populates the database with:
  - 4 categories (Men, Women, Kids, Accessories)
  - 12 realistic products with images, sizes, colors, tags
*/

-- CATEGORIES
INSERT INTO categories (name, slug, description, image_url, display_order) VALUES
  ('Men', 'men', 'Premium menswear collection', 'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=800', 1),
  ('Women', 'women', 'Elegant womenswear collection', 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800', 2),
  ('Kids', 'kids', 'Comfortable and stylish kidswear', 'https://images.pexels.com/photos/35537/child-children-girl-happy.jpg?auto=compress&cs=tinysrgb&w=800', 3),
  ('Accessories', 'accessories', 'Luxury accessories and more', 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800', 4)
ON CONFLICT (slug) DO NOTHING;

-- PRODUCTS (using a DO block to resolve category ids dynamically)
DO $$
DECLARE
  men_id uuid;
  women_id uuid;
  kids_id uuid;
  acc_id uuid;
  p1 uuid; p2 uuid; p3 uuid; p4 uuid; p5 uuid; p6 uuid;
  p7 uuid; p8 uuid; p9 uuid; p10 uuid; p11 uuid; p12 uuid;
BEGIN
  SELECT id INTO men_id FROM categories WHERE slug = 'men';
  SELECT id INTO women_id FROM categories WHERE slug = 'women';
  SELECT id INTO kids_id FROM categories WHERE slug = 'kids';
  SELECT id INTO acc_id FROM categories WHERE slug = 'accessories';

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    men_id, 'Black Oversized Hoodie', 'black-oversized-hoodie',
    'A premium heavyweight cotton hoodie with a relaxed, oversized silhouette. Features a spacious kangaroo pocket and adjustable drawstring hood. Perfect for casual days and street-style looks.',
    49.00, 69.00,
    'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['XS','S','M','L','XL','XXL'], ARRAY['Black','Charcoal','Navy'],
    ARRAY['hoodies','casual','streetwear'], 150, true, true, 4.8, 124
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p1;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    men_id, 'Classic White T-Shirt', 'classic-white-t-shirt',
    'A timeless essential crafted from 100% organic pima cotton. Ultra-soft, breathable, and pre-shrunk for a lasting fit. The perfect base for any outfit.',
    25.00, 35.00,
    'https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['XS','S','M','L','XL','XXL'], ARRAY['White','Black','Grey','Navy'],
    ARRAY['t-shirts','basics','essentials'], 300, true, true, 4.6, 89
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p2;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    men_id, 'Slim Fit Jeans', 'slim-fit-jeans',
    'Premium denim jeans with a modern slim fit. Crafted from stretch denim for all-day comfort. Features classic 5-pocket styling with subtle distressing for a contemporary look.',
    60.00, 85.00,
    'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['28','30','32','34','36','38'], ARRAY['Indigo Blue','Black','Light Wash'],
    ARRAY['jeans','denim','slim-fit'], 120, false, true, 4.5, 76
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p3;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    men_id, 'Premium Leather Jacket', 'premium-leather-jacket',
    'A sophisticated genuine leather jacket with a tailored silhouette. Features a classic biker collar, YKK zippers, and quilted lining for warmth. A wardrobe investment that gets better with age.',
    120.00, 180.00,
    'https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['S','M','L','XL','XXL'], ARRAY['Black','Brown','Tan'],
    ARRAY['jackets','leather','luxury'], 45, true, false, 4.9, 43
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p4;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    acc_id, 'Sports Sneakers', 'sports-sneakers',
    'High-performance athletic sneakers with responsive cushioning technology. Engineered knit upper provides breathability and a snug fit. Versatile enough for the gym or the street.',
    85.00, 110.00,
    'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['38','39','40','41','42','43','44','45'], ARRAY['White','Black','Grey','Red'],
    ARRAY['sneakers','sports','athletic'], 200, true, true, 4.7, 156
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p5;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    women_id, 'Elegant Evening Dress', 'elegant-evening-dress',
    'A breathtaking floor-length gown crafted from premium chiffon. Features a plunging neckline, elegant draping, and a flowing silhouette. Perfect for formal events and special occasions.',
    95.00, 140.00,
    'https://images.pexels.com/photos/1631181/pexels-photo-1631181.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['XS','S','M','L','XL'], ARRAY['Midnight Black','Champagne','Navy Blue','Rose Gold'],
    ARRAY['dresses','formal','evening','luxury'], 60, true, false, 4.8, 67
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p6;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    men_id, 'Casual Linen Shirt', 'casual-linen-shirt',
    'A relaxed-fit linen shirt perfect for warm weather. Features a classic collar, wooden buttons, and breathable 100% linen fabric. Effortlessly stylish from beach to brunch.',
    40.00, 55.00,
    'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['S','M','L','XL','XXL'], ARRAY['White','Blue','Beige','Olive'],
    ARRAY['shirts','linen','casual','summer'], 180, false, false, 4.3, 52
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p7;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    kids_id, 'Kids Summer Playset', 'kids-summer-playset',
    'A cheerful and comfortable summer set for active kids. Made from soft, durable cotton blend. Includes a printed top and matching shorts, machine washable and built to last.',
    30.00, 42.00,
    'https://images.pexels.com/photos/35537/child-children-girl-happy.jpg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['2-3Y','4-5Y','6-7Y','8-9Y','10-11Y'], ARRAY['Coral','Sky Blue','Mint Green','Yellow'],
    ARRAY['kids','summer','playset'], 220, false, false, 4.6, 38
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p8;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    acc_id, 'Luxury Chronograph Watch', 'luxury-chronograph-watch',
    'A masterpiece of horological engineering with Swiss movement. Features a sapphire crystal face, stainless steel case, and genuine leather strap. Water-resistant to 100m.',
    150.00, 220.00,
    'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY[]::text[], ARRAY['Silver/Black','Gold/Brown','Rose Gold/White'],
    ARRAY['watches','luxury','accessories','gift'], 35, true, true, 4.9, 91
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p9;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    acc_id, 'Designer Sunglasses', 'designer-sunglasses',
    'UV400 protection sunglasses with polarized lenses. Lightweight acetate frames with spring hinges for a comfortable all-day wear. Available in multiple lens and frame combinations.',
    35.00, 55.00,
    'https://images.pexels.com/photos/1032110/pexels-photo-1032110.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY[]::text[], ARRAY['Black/Dark','Tortoise/Brown','Clear/Green'],
    ARRAY['sunglasses','accessories','summer'], 160, false, true, 4.4, 63
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p10;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    women_id, 'Cashmere Turtleneck', 'cashmere-turtleneck',
    'Indulgently soft pure cashmere turtleneck with a ribbed knit texture. A sophisticated essential that transitions seamlessly from day to evening.',
    110.00, 160.00,
    'https://images.pexels.com/photos/7691168/pexels-photo-7691168.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['XS','S','M','L','XL'], ARRAY['Cream','Camel','Black','Burgundy'],
    ARRAY['knitwear','cashmere','luxury','winter'], 75, true, false, 4.7, 44
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p11;

  INSERT INTO products (category_id, name, slug, description, price, compare_price, thumbnail_url, sizes, colors, tags, stock, is_featured, is_bestseller, rating_avg, rating_count)
  VALUES (
    women_id, 'Wide-Leg Trousers', 'wide-leg-trousers',
    'Elegantly tailored wide-leg trousers in a fluid crepe fabric. High-waisted cut with side pockets and a zip closure. A chic statement piece.',
    70.00, 95.00,
    'https://images.pexels.com/photos/6311475/pexels-photo-6311475.jpeg?auto=compress&cs=tinysrgb&w=800',
    ARRAY['XS','S','M','L','XL'], ARRAY['Black','Ivory','Forest Green','Rust'],
    ARRAY['trousers','wide-leg','chic','workwear'], 90, false, false, 4.5, 29
  ) ON CONFLICT (slug) DO NOTHING RETURNING id INTO p12;

  -- PRODUCT IMAGES
  IF p1 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p1, 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=800', 'Black Hoodie Front', 0),
      (p1, 'https://images.pexels.com/photos/6311392/pexels-photo-6311392.jpeg?auto=compress&cs=tinysrgb&w=800', 'Black Hoodie Side', 1),
      (p1, 'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=800', 'Black Hoodie Detail', 2);
  END IF;
  IF p2 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p2, 'https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg?auto=compress&cs=tinysrgb&w=800', 'White T-Shirt Front', 0),
      (p2, 'https://images.pexels.com/photos/5559986/pexels-photo-5559986.jpeg?auto=compress&cs=tinysrgb&w=800', 'White T-Shirt Style', 1);
  END IF;
  IF p3 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p3, 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg?auto=compress&cs=tinysrgb&w=800', 'Jeans Front', 0),
      (p3, 'https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=800', 'Jeans Detail', 1);
  END IF;
  IF p4 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p4, 'https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg?auto=compress&cs=tinysrgb&w=800', 'Leather Jacket Front', 0),
      (p4, 'https://images.pexels.com/photos/2220316/pexels-photo-2220316.jpeg?auto=compress&cs=tinysrgb&w=800', 'Leather Jacket Style', 1);
  END IF;
  IF p5 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p5, 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800', 'Sneakers Side', 0),
      (p5, 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800', 'Sneakers Top', 1);
  END IF;
  IF p6 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p6, 'https://images.pexels.com/photos/1631181/pexels-photo-1631181.jpeg?auto=compress&cs=tinysrgb&w=800', 'Evening Dress Front', 0),
      (p6, 'https://images.pexels.com/photos/1755428/pexels-photo-1755428.jpeg?auto=compress&cs=tinysrgb&w=800', 'Evening Dress Detail', 1);
  END IF;
  IF p7 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p7, 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&w=800', 'Linen Shirt Front', 0),
      (p7, 'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=800', 'Linen Shirt Style', 1);
  END IF;
  IF p8 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p8, 'https://images.pexels.com/photos/35537/child-children-girl-happy.jpg?auto=compress&cs=tinysrgb&w=800', 'Kids Playset', 0);
  END IF;
  IF p9 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p9, 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=800', 'Luxury Watch Face', 0),
      (p9, 'https://images.pexels.com/photos/277390/pexels-photo-277390.jpeg?auto=compress&cs=tinysrgb&w=800', 'Luxury Watch Detail', 1);
  END IF;
  IF p10 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p10, 'https://images.pexels.com/photos/1032110/pexels-photo-1032110.jpeg?auto=compress&cs=tinysrgb&w=800', 'Sunglasses Front', 0),
      (p10, 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=800', 'Sunglasses Style', 1);
  END IF;
  IF p11 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p11, 'https://images.pexels.com/photos/7691168/pexels-photo-7691168.jpeg?auto=compress&cs=tinysrgb&w=800', 'Cashmere Turtleneck Front', 0),
      (p11, 'https://images.pexels.com/photos/6311475/pexels-photo-6311475.jpeg?auto=compress&cs=tinysrgb&w=800', 'Cashmere Turtleneck Style', 1);
  END IF;
  IF p12 IS NOT NULL THEN
    INSERT INTO product_images (product_id, url, alt, display_order) VALUES
      (p12, 'https://images.pexels.com/photos/6311475/pexels-photo-6311475.jpeg?auto=compress&cs=tinysrgb&w=800', 'Wide-Leg Trousers Front', 0);
  END IF;
END $$;
