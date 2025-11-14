# MongoDB Query for Mock Products

## Quick Copy-Paste Query

Here's a ready-to-use MongoDB query you can run directly in MongoDB Compass or MongoDB shell:

```javascript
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
  }
]);
```

## How to Use

### Option 1: MongoDB Compass
1. Open MongoDB Compass
2. Connect to your database
3. Select the `ecommerce` database (or your database name)
4. Click on the `products` collection
5. Click on the "Documents" tab
6. Click "INSERT DOCUMENT"
7. Paste the query above
8. Click "Insert"

### Option 2: MongoDB Shell (mongosh)
```bash
# Connect to your database
mongosh mongodb://localhost:27017/ecommerce

# Then paste and run the insertMany query above
```

### Option 3: Using the Script File
```bash
cd backend
mongosh mongodb://localhost:27017/ecommerce < src/scripts/insertMockProducts.js
```

### Option 4: Node.js Script
You can also create a simple Node.js script:

```javascript
const mongoose = require('mongoose');
const { Product } = require('./src/models/Product');

mongoose.connect('mongodb://localhost:27017/ecommerce')
  .then(async () => {
    // Paste the products array here
    const products = [/* ... products array ... */];
    await Product.insertMany(products);
    console.log('Products inserted!');
    process.exit(0);
  });
```

## Categories Included

- Electronics (4 products)
- Clothing (4 products)
- Books (3 products)
- Home & Garden (3 products)
- Sports (3 products)
- Toys (2 products)
- Food (2 products)
- Beauty (2 products)
- Automotive (2 products)
- Health (2 products)

**Total: 30 products**

## Notes

- All products have placeholder images from `picsum.photos`
- Prices range from $14.99 to $299.99
- All products have realistic descriptions
- `createdAt` is set to the current date/time

