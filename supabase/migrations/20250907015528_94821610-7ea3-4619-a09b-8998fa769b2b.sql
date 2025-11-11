-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES 
('product-images', 'product-images', true),
('banners', 'banners', true),
('avatars', 'avatars', true);

-- Create storage policies for product-images bucket
CREATE POLICY "product_images_select" ON storage.objects 
FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "product_images_admin_insert" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'product-images' AND is_admin());

CREATE POLICY "product_images_admin_update" ON storage.objects 
FOR UPDATE USING (bucket_id = 'product-images' AND is_admin());

CREATE POLICY "product_images_admin_delete" ON storage.objects 
FOR DELETE USING (bucket_id = 'product-images' AND is_admin());

-- Create storage policies for banners bucket
CREATE POLICY "banners_select" ON storage.objects 
FOR SELECT USING (bucket_id = 'banners');

CREATE POLICY "banners_admin_all" ON storage.objects 
FOR ALL USING (bucket_id = 'banners' AND is_admin());

-- Create storage policies for avatars bucket
CREATE POLICY "avatars_select" ON storage.objects 
FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "avatars_user_insert" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "avatars_user_update" ON storage.objects 
FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "avatars_user_delete" ON storage.objects 
FOR DELETE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create place_order RPC function for atomic order placement
CREATE OR REPLACE FUNCTION public.place_order(
  order_data JSONB,
  items JSONB[]
) RETURNS JSONB AS $$
DECLARE
  new_order_id UUID;
  item JSONB;
  product_stock INTEGER;
  total_amount NUMERIC := 0;
BEGIN
  -- Create the order
  INSERT INTO orders (
    user_id, 
    amount, 
    shipping_address, 
    delivery_slot, 
    payment_method
  ) VALUES (
    auth.uid(),
    (order_data->>'amount')::NUMERIC,
    order_data->'shipping_address',
    order_data->>'delivery_slot',
    order_data->>'payment_method'
  ) RETURNING id INTO new_order_id;

  -- Process each order item
  FOREACH item IN ARRAY items LOOP
    -- Check inventory
    SELECT stock INTO product_stock 
    FROM inventory 
    WHERE product_id = (item->>'product_id')::UUID;
    
    IF product_stock < (item->>'qty')::INTEGER THEN
      RAISE EXCEPTION 'Insufficient stock for product %', item->>'product_id';
    END IF;
    
    -- Insert order item
    INSERT INTO order_items (
      order_id, 
      product_id, 
      unit_price, 
      qty, 
      variant
    ) VALUES (
      new_order_id,
      (item->>'product_id')::UUID,
      (item->>'unit_price')::NUMERIC,
      (item->>'qty')::INTEGER,
      COALESCE(item->'variant', '{}')
    );
    
    -- Update inventory
    UPDATE inventory 
    SET stock = stock - (item->>'qty')::INTEGER 
    WHERE product_id = (item->>'product_id')::UUID;
    
    total_amount := total_amount + ((item->>'unit_price')::NUMERIC * (item->>'qty')::INTEGER);
  END LOOP;

  -- Update order with calculated amount
  UPDATE orders SET amount = total_amount WHERE id = new_order_id;

  -- Log activity
  INSERT INTO activity_logs (user_id, action, entity) VALUES (
    auth.uid(),
    'ORDER_PLACED',
    jsonb_build_object('order_id', new_order_id, 'amount', total_amount)
  );

  RETURN jsonb_build_object(
    'success', true,
    'order_id', new_order_id,
    'amount', total_amount
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Add sample seed data
INSERT INTO categories (name, slug, display_order) VALUES
('Fresh Vegetables', 'fresh-vegetables', 1),
('Fruits', 'fruits', 2),
('Dairy Products', 'dairy-products', 3),
('Snacks', 'snacks', 4),
('Beverages', 'beverages', 5);

-- Get category IDs for products
DO $$
DECLARE
  veg_id UUID;
  fruit_id UUID;
  dairy_id UUID;
  snack_id UUID;
BEGIN
  SELECT id INTO veg_id FROM categories WHERE slug = 'fresh-vegetables';
  SELECT id INTO fruit_id FROM categories WHERE slug = 'fruits';
  SELECT id INTO dairy_id FROM categories WHERE slug = 'dairy-products';
  SELECT id INTO snack_id FROM categories WHERE slug = 'snacks';

  -- Insert sample products
  INSERT INTO products (name, sku, category_id, description, price, mrp, unit, images) VALUES
  ('Fresh Broccoli', 'VEG-001', veg_id, 'Fresh green broccoli, rich in vitamins', 4.99, 5.99, 'lb', ARRAY['/product-images/broccoli.jpg']),
  ('Red Apples', 'FRT-001', fruit_id, 'Crisp and sweet red apples', 3.99, 4.49, 'lb', ARRAY['/product-images/apples.jpg']),
  ('Fresh Bananas', 'FRT-002', fruit_id, 'Sweet yellow bananas', 2.99, 3.49, 'bunch', ARRAY['/product-images/bananas.jpg']),
  ('Whole Milk', 'DRY-001', dairy_id, 'Fresh whole milk', 3.49, 3.99, 'gallon', ARRAY['/product-images/milk.jpg']),
  ('Organic Carrots', 'VEG-002', veg_id, 'Fresh organic carrots', 2.99, 3.49, 'lb', ARRAY['/product-images/carrots.jpg']),
  ('Greek Yogurt', 'DRY-002', dairy_id, 'Creamy Greek yogurt', 5.99, 6.99, 'container', ARRAY['/product-images/yogurt.jpg']),
  ('Potato Chips', 'SNK-001', snack_id, 'Crispy potato chips', 2.49, 2.99, 'bag', ARRAY['/product-images/chips.jpg']),
  ('Fresh Spinach', 'VEG-003', veg_id, 'Fresh baby spinach leaves', 3.99, 4.49, 'bag', ARRAY['/product-images/spinach.jpg']);

  -- Add inventory for each product
  INSERT INTO inventory (product_id, stock, reorder_threshold)
  SELECT id, 50, 10 FROM products;
END $$;

-- Insert sample banners
INSERT INTO banners (image_url, title, subtitle, cta_text, cta_link, position) VALUES
('/banners/hero-grocery.jpg', 'Fresh Groceries Delivered', 'Get the best produce delivered to your door', 'Shop Now', '/category/fresh-vegetables', 1);

-- Insert sample delivery agents
INSERT INTO agents (name, phone, vehicle) VALUES
('John Delivery', '+1234567890', 'Bike'),
('Sarah Express', '+1234567891', 'Car'),
('Mike Quick', '+1234567892', 'Van');

-- Enable realtime for orders and inventory
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE order_items;