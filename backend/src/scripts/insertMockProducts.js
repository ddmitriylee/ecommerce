// MongoDB script to insert mock products
// Run this in MongoDB shell or MongoDB Compass
// Usage: mongosh your_database_name < insertMockProducts.js
// Or copy-paste into MongoDB Compass query tab

db.products.insertMany([
  {
    name: "Premium Wireless Headphones",
    description: "High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
    category: "Electronics",
    price: 199.99,
    imageUrl: "https://picsum.photos/400/400?random=1",
    createdAt: new Date()
  },
  {
    name: "Smart Watch Pro",
    description: "Advanced smartwatch with fitness tracking, heart rate monitor, and smartphone notifications. Water-resistant design.",
    category: "Electronics",
    price: 299.99,
    imageUrl: "https://picsum.photos/400/400?random=2",
    createdAt: new Date()
  },
  {
    name: "Classic Denim Jeans",
    description: "Comfortable and stylish denim jeans made from premium cotton. Perfect fit for everyday wear.",
    category: "Clothing",
    price: 79.99,
    imageUrl: "https://picsum.photos/400/400?random=3",
    createdAt: new Date()
  },
  {
    name: "Running Sneakers",
    description: "Lightweight running shoes with cushioned sole and breathable mesh upper. Ideal for jogging and workouts.",
    category: "Clothing",
    price: 129.99,
    imageUrl: "https://picsum.photos/400/400?random=4",
    createdAt: new Date()
  },
  {
    name: "The Great Novel",
    description: "A captivating fiction novel that takes you on an unforgettable journey through time and space.",
    category: "Books",
    price: 24.99,
    imageUrl: "https://picsum.photos/400/400?random=5",
    createdAt: new Date()
  },
  {
    name: "Programming Cookbook",
    description: "Comprehensive guide to modern programming techniques with practical examples and best practices.",
    category: "Books",
    price: 49.99,
    imageUrl: "https://picsum.photos/400/400?random=6",
    createdAt: new Date()
  },
  {
    name: "Garden Tool Set",
    description: "Complete set of professional garden tools including shovel, rake, pruners, and gloves. Durable steel construction.",
    category: "Home & Garden",
    price: 89.99,
    imageUrl: "https://picsum.photos/400/400?random=7",
    createdAt: new Date()
  },
  {
    name: "Modern Coffee Table",
    description: "Sleek and modern coffee table with glass top and wooden legs. Perfect for any living room.",
    category: "Home & Garden",
    price: 249.99,
    imageUrl: "https://picsum.photos/400/400?random=8",
    createdAt: new Date()
  },
  {
    name: "Yoga Mat Premium",
    description: "Non-slip yoga mat with extra cushioning. Eco-friendly materials and easy to clean.",
    category: "Sports",
    price: 39.99,
    imageUrl: "https://picsum.photos/400/400?random=9",
    createdAt: new Date()
  },
  {
    name: "Basketball Official Size",
    description: "Professional-grade basketball with excellent grip and durability. Suitable for indoor and outdoor play.",
    category: "Sports",
    price: 29.99,
    imageUrl: "https://picsum.photos/400/400?random=10",
    createdAt: new Date()
  },
  {
    name: "LEGO Architecture Set",
    description: "Build iconic landmarks with this detailed LEGO architecture set. Perfect for collectors and builders.",
    category: "Toys",
    price: 79.99,
    imageUrl: "https://picsum.photos/400/400?random=11",
    createdAt: new Date()
  },
  {
    name: "Board Game Collection",
    description: "Classic board game collection including chess, checkers, and backgammon. Beautiful wooden pieces.",
    category: "Toys",
    price: 59.99,
    imageUrl: "https://picsum.photos/400/400?random=12",
    createdAt: new Date()
  },
  {
    name: "Organic Coffee Beans",
    description: "Premium organic coffee beans from sustainable farms. Rich flavor and aromatic blend.",
    category: "Food",
    price: 19.99,
    imageUrl: "https://picsum.photos/400/400?random=13",
    createdAt: new Date()
  },
  {
    name: "Gourmet Chocolate Box",
    description: "Luxury chocolate box with assorted flavors. Perfect gift for chocolate lovers.",
    category: "Food",
    price: 34.99,
    imageUrl: "https://picsum.photos/400/400?random=14",
    createdAt: new Date()
  },
  {
    name: "Skincare Set",
    description: "Complete skincare routine set with cleanser, toner, moisturizer, and serum. Natural ingredients.",
    category: "Beauty",
    price: 89.99,
    imageUrl: "https://picsum.photos/400/400?random=15",
    createdAt: new Date()
  },
  {
    name: "Perfume Collection",
    description: "Elegant perfume collection with three signature scents. Long-lasting fragrance.",
    category: "Beauty",
    price: 129.99,
    imageUrl: "https://picsum.photos/400/400?random=16",
    createdAt: new Date()
  },
  {
    name: "Car Phone Mount",
    description: "Universal car phone mount with strong grip and adjustable angle. Easy installation.",
    category: "Automotive",
    price: 24.99,
    imageUrl: "https://picsum.photos/400/400?random=17",
    createdAt: new Date()
  },
  {
    name: "Car Cleaning Kit",
    description: "Professional car cleaning kit with microfiber towels, wax, and interior cleaner.",
    category: "Automotive",
    price: 49.99,
    imageUrl: "https://picsum.photos/400/400?random=18",
    createdAt: new Date()
  },
  {
    name: "Vitamin D Supplements",
    description: "High-quality vitamin D3 supplements. Supports bone health and immune system.",
    category: "Health",
    price: 14.99,
    imageUrl: "https://picsum.photos/400/400?random=19",
    createdAt: new Date()
  },
  {
    name: "Fitness Tracker",
    description: "Wearable fitness tracker that monitors steps, calories, sleep, and heart rate.",
    category: "Health",
    price: 79.99,
    imageUrl: "https://picsum.photos/400/400?random=20",
    createdAt: new Date()
  },
  {
    name: "Laptop Stand Ergonomic",
    description: "Adjustable laptop stand that improves posture and reduces neck strain. Aluminum construction.",
    category: "Electronics",
    price: 49.99,
    imageUrl: "https://picsum.photos/400/400?random=21",
    createdAt: new Date()
  },
  {
    name: "Mechanical Keyboard",
    description: "RGB mechanical keyboard with Cherry MX switches. Perfect for gaming and typing.",
    category: "Electronics",
    price: 149.99,
    imageUrl: "https://picsum.photos/400/400?random=22",
    createdAt: new Date()
  },
  {
    name: "Winter Jacket",
    description: "Warm and waterproof winter jacket with insulated lining. Perfect for cold weather.",
    category: "Clothing",
    price: 179.99,
    imageUrl: "https://picsum.photos/400/400?random=23",
    createdAt: new Date()
  },
  {
    name: "Designer Sunglasses",
    description: "Stylish sunglasses with UV protection and polarized lenses. Multiple frame colors available.",
    category: "Clothing",
    price: 99.99,
    imageUrl: "https://picsum.photos/400/400?random=24",
    createdAt: new Date()
  },
  {
    name: "Science Fiction Trilogy",
    description: "Award-winning science fiction trilogy in a beautiful box set. Epic space adventure.",
    category: "Books",
    price: 39.99,
    imageUrl: "https://picsum.photos/400/400?random=25",
    createdAt: new Date()
  },
  {
    name: "Mystery Novel Bestseller",
    description: "Gripping mystery novel that keeps you guessing until the very end. Page-turner.",
    category: "Books",
    price: 16.99,
    imageUrl: "https://picsum.photos/400/400?random=26",
    createdAt: new Date()
  },
  {
    name: "Indoor Plant Collection",
    description: "Set of three easy-care indoor plants with decorative pots. Perfect for home or office.",
    category: "Home & Garden",
    price: 64.99,
    imageUrl: "https://picsum.photos/400/400?random=27",
    createdAt: new Date()
  },
  {
    name: "LED Desk Lamp",
    description: "Modern LED desk lamp with adjustable brightness and color temperature. USB charging port.",
    category: "Home & Garden",
    price: 44.99,
    imageUrl: "https://picsum.photos/400/400?random=28",
    createdAt: new Date()
  },
  {
    name: "Tennis Racket Pro",
    description: "Professional tennis racket with carbon fiber frame. Lightweight and powerful.",
    category: "Sports",
    price: 199.99,
    imageUrl: "https://picsum.photos/400/400?random=29",
    createdAt: new Date()
  },
  {
    name: "Dumbbell Set",
    description: "Adjustable dumbbell set with weights from 5 to 50 lbs. Space-saving design.",
    category: "Sports",
    price: 249.99,
    imageUrl: "https://picsum.photos/400/400?random=30",
    createdAt: new Date()
  }
]);

print("✅ Successfully inserted 30 mock products!");

