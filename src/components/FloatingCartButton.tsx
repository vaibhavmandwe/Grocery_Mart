import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCartStore } from '@/store/cartStore';
import { Badge } from '@/components/ui/badge';

const FloatingCartButton = () => {
  const { getTotalItems } = useCartStore();
  const totalItems = getTotalItems();

  if (totalItems === 0) return null;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      className="fixed bottom-6 right-6 z-50 md:hidden"
    >
      <Link to="/cart">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="relative bg-primary text-primary-foreground rounded-full p-4 shadow-lg hover:shadow-xl transition-shadow"
        >
          <ShoppingCart className="w-6 h-6" />
          <Badge 
            variant="destructive" 
            className="absolute -top-2 -right-2 h-6 w-6 flex items-center justify-center rounded-full p-0 text-xs"
          >
            {totalItems}
          </Badge>
        </motion.button>
      </Link>
    </motion.div>
  );
};

export default FloatingCartButton;
