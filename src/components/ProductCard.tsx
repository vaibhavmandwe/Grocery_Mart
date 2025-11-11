import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCartStore } from '@/store/cartStore';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import type { Product } from '@/services/supabase';
import ProductImageCarousel from '@/components/ProductImageCarousel';

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, showAddToCart = true }) => {
  const { items, addItem, updateQuantity, removeItem } = useCartStore();
  const { toast } = useToast();

  const cartItem = items.find(item => item.id === product.id);
  const quantity = cartItem?.quantity || 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.images?.[0] || '/placeholder.svg',
      quantity: 1,
    });
    
    toast({
      title: "Added to Cart",
      description: `${product.name} added to cart.`,
    });
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartItem) {
      updateQuantity(product.id, quantity + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartItem) {
      if (quantity === 1) {
        removeItem(product.id);
      } else {
        updateQuantity(product.id, quantity - 1);
      }
    }
  };

  const productPrice = Number(product.price);
  const originalPrice = product.mrp ? Number(product.mrp) : null;
  const hasDiscount = originalPrice && originalPrice > productPrice;

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-105 cursor-pointer bg-background border-0 shadow-sm">
      <Link to={`/product/${product.id}`}>
        <CardContent className="p-0">
          <div className="aspect-square overflow-hidden bg-gradient-to-br from-muted/30 to-muted/60 relative">
            <ProductImageCarousel
              images={product.images}
              productName={product.name}
              showControls={false}
              className="transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute top-3 left-3 bg-accent text-accent-foreground text-xs font-bold px-2 py-1 rounded-full z-10">
              Fresh
            </div>
            {product.inventory && product.inventory.stock <= product.inventory.reorder_threshold && (
              <div className="absolute top-3 right-3 bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded-full z-10">
                Low Stock
              </div>
            )}
          </div>
          <div className="p-4 space-y-3">
            <div>
              <h3 className="font-semibold text-foreground mb-1 text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {product.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {product.unit || '1 kg'}
                {product.inventory && (
                  <span className="ml-2">
                    {product.inventory.stock} in stock
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-lg font-bold text-primary">
                  ${productPrice.toFixed(2)}
                </p>
                {hasDiscount && (
                  <p className="text-xs text-muted-foreground line-through">
                    ${originalPrice.toFixed(2)}
                  </p>
                )}
              </div>
              {showAddToCart && (
                <AnimatePresence mode="wait">
                  {quantity === 0 ? (
                    <motion.div
                      key="add-button"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Button 
                        onClick={handleAddToCart}
                        size="sm"
                        className="h-9 px-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-all duration-200 hover:scale-105 active:scale-95"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="stepper"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2 bg-primary/10 rounded-lg p-1"
                    >
                      <Button
                        onClick={handleDecrement}
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 hover:bg-primary/20 rounded-md"
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="text-sm font-semibold min-w-[20px] text-center">
                        {quantity}
                      </span>
                      <Button
                        onClick={handleIncrement}
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 hover:bg-primary/20 rounded-md"
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
};

export default ProductCard;