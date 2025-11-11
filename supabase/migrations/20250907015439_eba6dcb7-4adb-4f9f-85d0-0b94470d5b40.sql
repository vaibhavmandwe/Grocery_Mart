-- Enable RLS on all tables and create comprehensive policies

-- Enable RLS on all tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Function to get current user role (security definer to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN (SELECT role::text FROM profiles WHERE user_id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN get_current_user_role() IN ('super_admin', 'product_manager', 'order_manager', 'delivery_manager');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;

-- CATEGORIES policies
CREATE POLICY "categories_select_all" ON categories FOR SELECT USING (true);
CREATE POLICY "categories_admin_all" ON categories FOR ALL USING (is_admin());

-- PRODUCTS policies
CREATE POLICY "products_select_all" ON products FOR SELECT USING (status = 'active' OR is_admin());
CREATE POLICY "products_admin_all" ON products FOR ALL USING (is_admin());

-- INVENTORY policies
CREATE POLICY "inventory_select_all" ON inventory FOR SELECT USING (true);
CREATE POLICY "inventory_admin_all" ON inventory FOR ALL USING (is_admin());

-- AGENTS policies
CREATE POLICY "agents_admin_only" ON agents FOR ALL USING (is_admin());

-- ORDERS policies
CREATE POLICY "orders_user_select" ON orders FOR SELECT USING (user_id = auth.uid() OR is_admin());
CREATE POLICY "orders_user_insert" ON orders FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "orders_admin_all" ON orders FOR ALL USING (is_admin());

-- ORDER_ITEMS policies
CREATE POLICY "order_items_user_select" ON order_items 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND (orders.user_id = auth.uid() OR is_admin()))
);
CREATE POLICY "order_items_user_insert" ON order_items 
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "order_items_admin_all" ON order_items FOR ALL USING (is_admin());

-- TRANSACTIONS policies
CREATE POLICY "transactions_user_select" ON transactions 
FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = transactions.order_id AND (orders.user_id = auth.uid() OR is_admin()))
);
CREATE POLICY "transactions_admin_all" ON transactions FOR ALL USING (is_admin());

-- OFFERS policies
CREATE POLICY "offers_select_active" ON offers FOR SELECT USING (active = true OR is_admin());
CREATE POLICY "offers_admin_all" ON offers FOR ALL USING (is_admin());

-- BANNERS policies
CREATE POLICY "banners_select_active" ON banners FOR SELECT USING (active = true OR is_admin());
CREATE POLICY "banners_admin_all" ON banners FOR ALL USING (is_admin());

-- ADDRESSES policies
CREATE POLICY "addresses_user_select" ON addresses FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "addresses_user_insert" ON addresses FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "addresses_user_update" ON addresses FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "addresses_user_delete" ON addresses FOR DELETE USING (user_id = auth.uid());
CREATE POLICY "addresses_admin_all" ON addresses FOR ALL USING (is_admin());

-- REVIEWS policies
CREATE POLICY "reviews_select_all" ON reviews FOR SELECT USING (true);
CREATE POLICY "reviews_user_insert" ON reviews FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "reviews_user_update" ON reviews FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "reviews_user_delete" ON reviews FOR DELETE USING (user_id = auth.uid());
CREATE POLICY "reviews_admin_all" ON reviews FOR ALL USING (is_admin());

-- ACTIVITY_LOGS policies
CREATE POLICY "activity_logs_user_select" ON activity_logs FOR SELECT USING (user_id = auth.uid() OR is_admin());
CREATE POLICY "activity_logs_insert_own" ON activity_logs FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "activity_logs_admin_all" ON activity_logs FOR ALL USING (is_admin());