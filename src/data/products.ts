import applesImg from "@/assets/apples.jpg";
import bananasImg from "@/assets/bananas.jpg";
import broccoliImg from "@/assets/broccoli.jpg";
import milkImg from "@/assets/milk.jpg";

// Legacy product interface for backward compatibility
export interface LegacyProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description?: string;
}

export const products: LegacyProduct[] = [
  // Fruits
  {
    id: "1",
    name: "Red Apples",
    price: 3.99,
    image: applesImg,
    category: "fruits",
    description: "Fresh, crisp red apples perfect for snacking or baking. Rich in fiber and vitamin C."
  },
  {
    id: "2", 
    name: "Bananas",
    price: 2.49,
    image: bananasImg,
    category: "fruits",
    description: "Sweet, ripe bananas packed with potassium and natural energy. Great for smoothies and breakfast."
  },
  {
    id: "3",
    name: "Fresh Oranges",
    price: 4.99,
    image: applesImg, // Using apple image as placeholder
    category: "fruits", 
    description: "Juicy Valencia oranges bursting with vitamin C. Perfect for fresh juice or healthy snacking."
  },

  // Vegetables
  {
    id: "4",
    name: "Broccoli",
    price: 2.99,
    image: broccoliImg,
    category: "vegetables",
    description: "Fresh broccoli crowns packed with vitamins and minerals. Perfect for steaming, roasting, or stir-frying."
  },
  {
    id: "5",
    name: "Carrots",
    price: 1.99,
    image: broccoliImg, // Using broccoli image as placeholder
    category: "vegetables",
    description: "Sweet, crunchy carrots rich in beta-carotene. Great for snacking, cooking, or juicing."
  },
  {
    id: "6",
    name: "Bell Peppers",
    price: 3.49,
    image: broccoliImg, // Using broccoli image as placeholder  
    category: "vegetables",
    description: "Colorful bell peppers in red, yellow, and green. Perfect for salads, stir-fries, and grilling."
  },

  // Dairy
  {
    id: "7",
    name: "Whole Milk",
    price: 3.29,
    image: milkImg,
    category: "dairy",
    description: "Fresh whole milk from local farms. Rich in calcium and protein for strong bones and muscles."
  },
  {
    id: "8",
    name: "Greek Yogurt",
    price: 5.99,
    image: milkImg, // Using milk image as placeholder
    category: "dairy", 
    description: "Creamy Greek yogurt with live probiotics. High in protein and perfect for breakfast or snacks."
  },
  {
    id: "9",
    name: "Cheddar Cheese",
    price: 4.79,
    image: milkImg, // Using milk image as placeholder
    category: "dairy",
    description: "Sharp aged cheddar cheese. Perfect for sandwiches, melting, or enjoying with crackers."
  },

  // Snacks
  {
    id: "10",
    name: "Mixed Nuts",
    price: 8.99,
    image: applesImg, // Using apple image as placeholder
    category: "snacks",
    description: "Premium mixed nuts including almonds, cashews, and walnuts. Great for healthy snacking."
  },
  {
    id: "11", 
    name: "Granola Bars",
    price: 6.49,
    image: applesImg, // Using apple image as placeholder
    category: "snacks",
    description: "Wholesome granola bars with oats, honey, and dried fruit. Perfect for on-the-go energy."
  },
  {
    id: "12",
    name: "Potato Chips",
    price: 3.99,
    image: applesImg, // Using apple image as placeholder
    category: "snacks", 
    description: "Crispy kettle-cooked potato chips with sea salt. Made from premium potatoes."
  }
];

export const categories = [
  {
    id: "fruits",
    name: "Fruits",
    description: "Fresh, seasonal fruits",
    image: applesImg
  },
  {
    id: "vegetables", 
    name: "Vegetables",
    description: "Farm-fresh vegetables",
    image: broccoliImg
  },
  {
    id: "dairy",
    name: "Dairy",
    description: "Fresh dairy products", 
    image: milkImg
  },
  {
    id: "snacks",
    name: "Snacks",
    description: "Healthy snack options",
    image: applesImg
  }
];

export const getProductsByCategory = (categoryId: string) => {
  return products.filter(product => product.category === categoryId);
};

export const getProductById = (id: string) => {
  return products.find(product => product.id === id);
};