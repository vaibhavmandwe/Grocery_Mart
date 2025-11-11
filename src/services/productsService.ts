import { supabase } from '@/integrations/supabase/client';

export interface ProductPayload {
  name: string;
  sku: string;
  description?: string;
  category_id: string;
  price: number;
  mrp?: number;
  unit: string;
  images: string[];
  tags: string[];
  status: string;
}

export interface InventoryPayload {
  product_id: string;
  stock: number;
  reorder_threshold: number;
  variant: Record<string, any>;
}

/**
 * Upload multiple files to the product-images bucket
 * Returns array of public URLs for uploaded files
 */
export const uploadFilesToBucket = async (
  files: File[],
  onProgress?: (progress: number, currentFile: string) => void
): Promise<string[]> => {
  const uploadedUrls: string[] = [];
  const totalFiles = files.length;

  try {
    // Use Promise.allSettled to handle partial failures
    const uploadPromises = files.map(async (file, index) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `products/${fileName}`;

      onProgress?.(((index) / totalFiles) * 100, file.name);

      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(data.path);

      onProgress?.(((index + 1) / totalFiles) * 100, file.name);
      
      return urlData.publicUrl;
    });

    const results = await Promise.allSettled(uploadPromises);
    
    // Check for failures and cleanup if needed
    const failures = results.filter(result => result.status === 'rejected');
    if (failures.length > 0) {
      // Cleanup successfully uploaded files
      const successfulUrls = results
        .filter((result): result is PromiseFulfilledResult<string> => result.status === 'fulfilled')
        .map(result => result.value);
      
      await cleanupUploadedFiles(successfulUrls);
      
      throw new Error(`Failed to upload ${failures.length} out of ${totalFiles} files`);
    }

    return results.map(result => (result as PromiseFulfilledResult<string>).value);
  } catch (error) {
    // Cleanup any uploaded files on error
    if (uploadedUrls.length > 0) {
      await cleanupUploadedFiles(uploadedUrls);
    }
    throw error;
  }
};

/**
 * Clean up uploaded files from storage
 */
const cleanupUploadedFiles = async (urls: string[]): Promise<void> => {
  try {
    const paths = urls.map(url => {
      const urlObj = new URL(url);
      return urlObj.pathname.split('/storage/v1/object/public/product-images/')[1];
    }).filter(Boolean);

    if (paths.length > 0) {
      await supabase.storage
        .from('product-images')
        .remove(paths);
    }
  } catch (error) {
    console.error('Failed to cleanup uploaded files:', error);
  }
};

/**
 * Create a new product with inventory
 */
export const createProduct = async (
  productPayload: ProductPayload,
  inventoryPayload: Omit<InventoryPayload, 'product_id'>
): Promise<any> => {
  // Insert product
  const { data: product, error: productError } = await supabase
    .from('products')
    .insert([productPayload])
    .select()
    .single();

  if (productError) throw productError;

  // Add inventory record
  const { error: inventoryError } = await supabase
    .from('inventory')
    .insert([{
      ...inventoryPayload,
      product_id: product.id
    }]);

  if (inventoryError) {
    // Rollback product creation
    await supabase.from('products').delete().eq('id', product.id);
    throw inventoryError;
  }

  return product;
};

/**
 * Normalize images data to always be an array
 */
export const normalizeImages = (images: any): string[] => {
  if (Array.isArray(images)) {
    return images.filter(img => img && typeof img === 'string' && img.trim() !== '');
  }
  if (typeof images === 'string' && images.trim() !== '') {
    return [images.trim()];
  }
  return [];
};