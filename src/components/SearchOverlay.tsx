import { useState, useEffect, useRef } from "react";
import { Search, X, TrendingUp, Clock, ArrowRight } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useProducts } from "@/hooks/useProducts";
import { Skeleton } from "@/components/ui/skeleton";

interface SearchOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SearchOverlay = ({ open, onOpenChange }: SearchOverlayProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { data: products = [], isLoading } = useProducts();

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Focus input when dialog opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
      const saved = localStorage.getItem("recentSearches");
      if (saved) setRecentSearches(JSON.parse(saved));
    }
  }, [open]);

  // Filter products based on search
  const filteredProducts = debouncedQuery
    ? products.filter((product) => {
        const query = debouncedQuery.toLowerCase();
        return (
          product.name.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query) ||
          product.sku.toLowerCase().includes(query) ||
          product.tags?.some((tag) => tag.toLowerCase().includes(query))
        );
      }).slice(0, 10)
    : [];

  const trendingCategories = ["Fruits", "Vegetables", "Dairy", "Snacks"];

  const handleProductClick = (productId: string) => {
    const searchTerm = searchQuery.trim();
    if (searchTerm) {
      const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem("recentSearches", JSON.stringify(updated));
    }
    navigate(`/product/${productId}`);
    onOpenChange(false);
    setSearchQuery("");
  };

  const handleRecentSearchClick = (search: string) => {
    setSearchQuery(search);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-primary/20 text-primary font-semibold">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 rounded-2xl overflow-hidden max-h-[90vh]">
        {/* Search Input */}
        <div className="sticky top-0 bg-background border-b border-border p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, e.g., ragi, basmati rice"
              className="pl-12 pr-12 h-12 text-base rounded-xl border-0 bg-muted/50 focus-visible:ring-2 focus-visible:ring-primary/20"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Search Results */}
        <div className="overflow-y-auto max-h-[calc(90vh-80px)] p-4">
          {debouncedQuery ? (
            <>
              {/* Live Suggestions */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground px-2 mb-3">
                  Search Results
                </h3>
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-3 p-3 rounded-xl">
                      <Skeleton className="w-12 h-12 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))
                ) : filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => handleProductClick(product.id)}
                      className="flex items-center space-x-3 p-3 rounded-xl hover:bg-muted/50 transition-colors w-full text-left"
                    >
                      <img
                        src={product.images?.[0] || "/placeholder.svg"}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover bg-muted"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {highlightMatch(product.name, debouncedQuery)}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {product.unit}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-primary">₹{Number(product.price).toFixed(2)}</p>
                        <Badge variant="secondary" className="text-xs mt-1">
                          {product.category_id}
                        </Badge>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                    <p className="text-sm text-muted-foreground">No products found</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Try different keywords or browse categories
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between px-2 mb-3">
                    <h3 className="text-sm font-semibold text-muted-foreground">Recent Searches</h3>
                    <button
                      onClick={clearRecentSearches}
                      className="text-xs text-primary hover:underline"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="space-y-1">
                    {recentSearches.map((search, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleRecentSearchClick(search)}
                        className="flex items-center space-x-3 p-3 rounded-xl hover:bg-muted/50 transition-colors w-full text-left"
                      >
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground flex-1">{search}</span>
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending Categories */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground px-2 mb-3">
                  Trending Categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {trendingCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSearchQuery(category)}
                      className="flex items-center space-x-2 px-4 py-2 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors"
                    >
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-primary">{category}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SearchOverlay;
