-- Ensure RLS policies allow admins to insert/update products
CREATE POLICY IF NOT EXISTS "products_admin_insert" 
ON public.products 
FOR INSERT 
WITH CHECK (is_admin());

CREATE POLICY IF NOT EXISTS "products_admin_update" 
ON public.products 
FOR UPDATE 
USING (is_admin());

-- Ensure storage policies for product-images bucket
CREATE POLICY IF NOT EXISTS "product_images_admin_upload" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'product-images' AND is_admin());

CREATE POLICY IF NOT EXISTS "product_images_admin_update" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'product-images' AND is_admin());

CREATE POLICY IF NOT EXISTS "product_images_admin_delete" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'product-images' AND is_admin());