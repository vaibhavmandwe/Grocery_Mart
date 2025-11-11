import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Plus, Minus, Star, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/components/ProductCard";
import FloatingCartButton from "@/components/FloatingCartButton";
import ProductImageCarousel from "@/components/ProductImageCarousel";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from 'framer-motion';

const ProductDetail = () => {
  const { productId } = useParams<{ productId: string }>();
  const [quantity, setQuantity] = useState(1);
  const { items, addItem, getTotalItems } = useCartStore();
  const { toast } = useToast();
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  
  const cartItem = items.find(item => item.id === productId);
  const inCart = !!cartItem;
  
  if (!productId) {
    return <div>Product not found</div>;
  }

  if (productsLoading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="container mx-auto">
          <Skeleton className="h-10 w-32 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            <Skeleton className="aspect-square rounded-lg" />
            <div className="space-y-6">
              <div>
                <Skeleton className="h-6 w-20 mb-2" />
                <Skeleton className="h-8 w-3/4 mb-2" />
                <Skeleton className="h-6 w-40 mb-4" />
                <Skeleton className="h-10 w-32" />
              </div>
              <div>
                <Skeleton className="h-6 w-24 mb-2" />
                <Skeleton className="h-20 w-full" />
              </div>
              <Skeleton className="h-40 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const product = products.find(p => p.id === productId);
  
  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <Link to="/">
            <Button>Return to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const productCategory = categories.find(c => c.id === product.category_id);
  const relatedProducts = products
    .filter(p => p.category_id === product.category_id && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.images?.[0] || '/placeholder.svg',
      quantity: quantity,
    });

    toast({
      title: "Added to cart",
      description: `${quantity} x ${product.name} added to your cart.`,
    });
  };

  const incrementQuantity = () => setQuantity(q => q + 1);
  const decrementQuantity = () => setQuantity(q => Math.max(1, q - 1));

  return (
    <>
      <FloatingCartButton />
      
      <div className="min-h-screen py-4 md:py-8 px-3 md:px-4 pb-24 md:pb-8">
        <div className="container mx-auto max-w-7xl">
        {/* Navigation */}
        <Link to={productCategory ? `/category/${productCategory.id}` : "/"}>
          <Button variant="ghost" className="mb-4 md:mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to {productCategory?.name || 'Home'}
          </Button>
        </Link>

        {/* Product Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 mb-12 md:mb-16">
          {/* Product Images Carousel */}
          <div className="space-y-4">
            <div className="w-full aspect-square overflow-hidden rounded-lg bg-muted shadow-product">
              <ProductImageCarousel
                images={product.images}
                productName={product.name}
                showControls={true}
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-4 md:space-y-6">
            <div>
              <Badge variant="secondary" className="mb-2">
                {productCategory?.name}
              </Badge>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                {product.name}
              </h1>
              <div className="flex items-center flex-wrap gap-2 mb-3 md:mb-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className="w-4 h-4 fill-orange-accent text-orange-accent" 
                    />
                  ))}
                </div>
                <span className="text-xs md:text-sm text-muted-foreground">(4.8) • 127 reviews</span>
              </div>
              <p className="text-3xl md:text-4xl font-bold text-primary mb-3 md:mb-4">
                ${Number(product.price).toFixed(2)}
              </p>
            </div>

            <div>
              <h3 className="text-base md:text-lg font-semibold mb-2">Description</h3>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Quantity and Add to Cart */}
            <Card>
              <CardContent className="p-4 md:p-6">
                <div className="space-y-3 md:space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Quantity
                    </label>
                    <div className="flex items-center space-x-2 md:space-x-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={decrementQuantity}
                        disabled={quantity <= 1}
                        className="h-9 w-9"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="text-lg md:text-xl font-semibold w-10 text-center">
                        {quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={incrementQuantity}
                        className="h-9 w-9"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="border-t pt-3 md:pt-4">
                    <div className="flex justify-between items-center mb-3 md:mb-4">
                      <span className="text-base md:text-lg">Total:</span>
                      <span className="text-xl md:text-2xl font-bold text-primary">
                        ${(Number(product.price) * quantity).toFixed(2)}
                      </span>
                    </div>
                    
                    <AnimatePresence mode="wait">
                      {!inCart ? (
                        <motion.div
                          key="add-button"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <Button 
                            onClick={handleAddToCart}
                            className="w-full bg-gradient-fresh hover:bg-fresh-dark transition-all duration-200"
                            size="lg"
                          >
                            <ShoppingCart className="w-5 h-5 mr-2" />
                            Add to Cart
                          </Button>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="view-cart"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <Link to="/cart" className="block">
                            <Button 
                              className="w-full bg-primary hover:bg-primary/90"
                              size="lg"
                            >
                              View Cart ({getTotalItems()} items)
                            </Button>
                          </Link>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6">
              Related Products
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
        </div>
      </div>
      
      {/* Sticky Bottom CTA for Mobile */}
      {inCart && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="md:hidden fixed bottom-0 left-0 right-0 p-3 bg-background/95 backdrop-blur-sm border-t shadow-lg z-40 safe-bottom"
        >
          <Link to="/cart" className="block">
            <Button className="w-full bg-gradient-fresh hover:bg-fresh-dark text-sm md:text-base" size="lg">
              View Cart ({getTotalItems()}) • ${(cartItem?.price * cartItem?.quantity).toFixed(2)}
            </Button>
          </Link>
        </motion.div>
      )}
    </>
  );
};

export default ProductDetail;