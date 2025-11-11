import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { Skeleton } from '@/components/ui/skeleton';

const Category = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const { data: products = [], isLoading: productsLoading } = useProducts(categoryId);
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  
  const currentCategory = categories.find(cat => cat.id === categoryId);

  if (!categoryId) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-destructive mb-4">Category Not Found</h2>
          <p className="text-muted-foreground mb-6">The category you're looking for doesn't exist.</p>
          <Link to="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">
                {categoriesLoading ? (
                  <Skeleton className="h-6 w-32" />
                ) : (
                  currentCategory?.name || 'Category'
                )}
              </h1>
              {!categoriesLoading && currentCategory && (
                <p className="text-sm text-muted-foreground">
                  {products.length} products
                </p>
              )}
            </div>
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Category Navigation */}
      <div className="p-4 border-b bg-white">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categoriesLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-24 rounded-full flex-shrink-0" />
            ))
          ) : (
            categories.map((category) => (
              <Link
                key={category.id}
                to={`/category/${category.id}`}
                className="flex-shrink-0"
              >
                <Button
                  variant={category.id === categoryId ? 'default' : 'outline'}
                  size="sm"
                  className="rounded-full"
                >
                  {category.name}
                </Button>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div className="p-4">
        {productsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex justify-between items-center">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-8 w-8 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📦</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No products found</h3>
            <p className="text-muted-foreground mb-6">
              This category doesn't have any products yet.
            </p>
            <Link to="/">
              <Button>Browse All Categories</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Category;