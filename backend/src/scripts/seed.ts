import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from '../models/User';
import { Product } from '../models/Product';
import { Interaction } from '../models/Interaction';

dotenv.config();

const categories = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Toys',
  'Food',
  'Beauty',
  'Automotive',
  'Health',
];

const productNames = [
  'Wireless Headphones',
  'Smart Watch',
  'Laptop Stand',
  'USB-C Cable',
  'Phone Case',
  'Bluetooth Speaker',
  'Tablet',
  'Keyboard',
  'Mouse',
  'Monitor',
  'T-Shirt',
  'Jeans',
  'Sneakers',
  'Jacket',
  'Hat',
  'Sunglasses',
  'Backpack',
  'Wallet',
  'Belt',
  'Socks',
  'Novel',
  'Textbook',
  'Cookbook',
  'Biography',
  'Mystery',
  'Science Fiction',
  'Fantasy',
  'History',
  'Poetry',
  'Comic Book',
  'Garden Tools',
  'Plant Pot',
  'Lawn Mower',
  'Grill',
  'Furniture',
  'Lamp',
  'Rug',
  'Curtains',
  'Pillow',
  'Blanket',
  'Basketball',
  'Tennis Racket',
  'Yoga Mat',
  'Dumbbells',
  'Bicycle',
  'Running Shoes',
  'Golf Clubs',
  'Soccer Ball',
  'Baseball Bat',
  'Swimming Goggles',
  'Action Figure',
  'Board Game',
  'Puzzle',
  'LEGO Set',
  'Doll',
  'RC Car',
  'Art Supplies',
  'Musical Instrument',
  'Video Game',
  'Stuffed Animal',
];

const adjectives = [
  'Premium',
  'Professional',
  'Deluxe',
  'Classic',
  'Modern',
  'Vintage',
  'Elegant',
  'Stylish',
  'Durable',
  'Lightweight',
  'Compact',
  'Portable',
  'Advanced',
  'Smart',
  'Wireless',
];

async function generateRandomEmail(): Promise<string> {
  const random = Math.random().toString(36).substring(7);
  return `user${random}@example.com`;
}

async function generateRandomName(): Promise<string> {
  const firstNames = ['John', 'Jane', 'Bob', 'Alice', 'Charlie', 'Diana', 'Eve', 'Frank'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller'];
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${firstName} ${lastName}`;
}

async function seedDatabase() {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Product.deleteMany({});
    await Interaction.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    console.log('Creating admin user...');
    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const adminUser = new User({
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      name: 'Admin User',
      isAdmin: true,
    });
    await adminUser.save();
    console.log('✅ Admin user created:');
    console.log('   Email: admin@example.com');
    console.log('   Password: admin123');

    // Generate users
    const numUsers = 500;
    console.log(`Creating ${numUsers} regular users...`);
    const users = [];
    const passwordHash = await bcrypt.hash('password123', 10);

    for (let i = 0; i < numUsers; i++) {
      const user = new User({
        email: await generateRandomEmail(),
        passwordHash,
        name: await generateRandomName(),
        age: Math.floor(Math.random() * 50) + 18,
        gender: Math.random() > 0.5 ? 'male' : 'female',
        interests: categories
          .sort(() => Math.random() - 0.5)
          .slice(0, Math.floor(Math.random() * 5) + 1),
        // Make the first user (index 0) an admin
        isAdmin: i === 0,
      });
      users.push(user);
    }

    await User.insertMany(users);
    console.log(`Created ${users.length} users`);
    if (users[0]?.isAdmin) {
      console.log('✅ First regular user is also an admin');
    }

    // Generate products
    const numProducts = 1000;
    console.log(`Creating ${numProducts} products...`);
    const products = [];

    for (let i = 0; i < numProducts; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const baseName = productNames[Math.floor(Math.random() * productNames.length)];
      const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
      const name = `${adjective} ${baseName}`;

      const product = new Product({
        name,
        description: `High-quality ${name.toLowerCase()} perfect for everyday use. Features premium materials and excellent craftsmanship.`,
        category,
        price: Math.round((Math.random() * 500 + 10) * 100) / 100,
        imageUrl: `https://picsum.photos/400/400?random=${i}`,
      });
      products.push(product);
    }

    await Product.insertMany(products);
    console.log(`Created ${products.length} products`);

    // Generate interactions
    console.log('Creating interactions...');
    const interactions = [];
    const interactionTypes: Array<'view' | 'like' | 'purchase' | 'rating'> = [
      'view',
      'like',
      'purchase',
      'rating',
    ];

    // Each user interacts with 10-50 products
    for (const user of users) {
      const numInteractions = Math.floor(Math.random() * 40) + 10;
      const userProducts = products
        .sort(() => Math.random() - 0.5)
        .slice(0, numInteractions);

      for (const product of userProducts) {
        const type = interactionTypes[Math.floor(Math.random() * interactionTypes.length)];
        const interaction = new Interaction({
          userId: user._id,
          productId: product._id,
          type,
          ratingValue: type === 'rating' ? Math.floor(Math.random() * 5) + 1 : undefined,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date in last 30 days
        });
        interactions.push(interaction);
      }
    }

    // Insert interactions in batches
    const batchSize = 1000;
    for (let i = 0; i < interactions.length; i += batchSize) {
      const batch = interactions.slice(i, i + batchSize);
      await Interaction.insertMany(batch);
      console.log(`Inserted ${Math.min(i + batchSize, interactions.length)}/${interactions.length} interactions`);
    }

    console.log(`Created ${interactions.length} interactions`);

    // Performance test
    console.log('\n=== Performance Test ===');
    const testUser = users[0];

    // Test recommendations endpoint
    console.time('Recommendations query');
    const recommendations = await Interaction.aggregate([
      {
        $match: {
          userId: testUser._id,
          type: { $in: ['like', 'purchase', 'rating'] },
        },
      },
    ]);
    console.timeEnd('Recommendations query');
    console.log(`Test user has ${recommendations.length} interactions`);

    // Test search
    console.time('Search query');
    const searchResults = await Product.find({
      $or: [
        { name: { $regex: 'Premium', $options: 'i' } },
        { description: { $regex: 'Premium', $options: 'i' } },
      ],
    }).limit(20);
    console.timeEnd('Search query');
    console.log(`Search returned ${searchResults.length} products`);

    // Test product list with pagination
    console.time('Product list query');
    const productList = await Product.find({})
      .sort({ createdAt: -1 })
      .skip(0)
      .limit(20);
    console.timeEnd('Product list query');
    console.log(`Product list returned ${productList.length} products`);

    console.log('\n✅ Seeding completed successfully!');
    console.log(`\nSummary:`);
    console.log(`- Admin Users: 1 (admin@example.com / admin123)`);
    console.log(`- Regular Users: ${users.length} (password: password123)`);
    console.log(`- Products: ${products.length}`);
    console.log(`- Interactions: ${interactions.length}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seedDatabase();

