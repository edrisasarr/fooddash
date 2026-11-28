const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const MenuItem = require("./models/MenuItem");
const User = require("./models/User");

const uri = process.argv[2];

if (!uri) {
  console.log("Please give the connection address after the file name.");
  process.exit(1);
}

const R = "FoodDash Kitchen";

const items = [
  { name: "Margherita Pizza", description: "Fresh mozzarella, basil, tomato sauce", price: 249, category: "Pizza" },
  { name: "Farmhouse Pizza", description: "Onion, capsicum, mushroom, sweet corn", price: 329, category: "Pizza" },
  { name: "Paneer Tikka Pizza", description: "Spiced paneer, onion, green chutney drizzle", price: 349, category: "Pizza" },
  { name: "Classic Veg Burger", description: "Crispy veg patty, lettuce, tomato, sauce", price: 149, category: "Burgers" },
  { name: "Chicken Burger", description: "Juicy chicken patty with cheese and mayo", price: 199, category: "Burgers" },
  { name: "Cheese Burger", description: "Double cheese slice with crunchy onions", price: 179, category: "Burgers" },
  { name: "Chicken Biryani", description: "Slow-cooked rice with spiced chicken", price: 299, category: "Biryani" },
  { name: "Veg Biryani", description: "Fragrant rice with garden vegetables", price: 229, category: "Biryani" },
  { name: "Egg Biryani", description: "Spiced rice layered with boiled eggs", price: 249, category: "Biryani" },
  { name: "Butter Chicken", description: "Creamy tomato gravy with tender chicken", price: 329, category: "North Indian" },
  { name: "Paneer Butter Masala", description: "Soft paneer in rich buttery gravy", price: 279, category: "North Indian" },
  { name: "Dal Makhani", description: "Slow-simmered black lentils with cream", price: 219, category: "North Indian" },
  { name: "Butter Naan", description: "Soft tandoor bread brushed with butter", price: 49, category: "North Indian" },
  { name: "Veg Hakka Noodles", description: "Wok-tossed noodles with crunchy vegetables", price: 169, category: "Chinese" },
  { name: "Chilli Paneer", description: "Crispy paneer in a spicy, tangy sauce", price: 219, category: "Chinese" },
  { name: "Peri Peri French Fries", description: "Crispy fries dusted with peri peri spice", price: 119, category: "Snacks" },
  { name: "Veg Spring Rolls", description: "Crunchy rolls with vegetable filling and dip", price: 139, category: "Snacks" },
  { name: "Chocolate Brownie", description: "Warm, fudgy brownie with chocolate sauce", price: 129, category: "Desserts" },
  { name: "Gulab Jamun", description: "Two soft dumplings in sugar syrup", price: 99, category: "Desserts" },
  { name: "Ice Cream Sundae", description: "Vanilla ice cream with nuts and syrup", price: 149, category: "Desserts" },
  { name: "Mango Lassi", description: "Chilled yoghurt drink with sweet mango", price: 89, category: "Drinks" },
  { name: "Cold Coffee", description: "Creamy iced coffee", price: 119, category: "Drinks" },
  { name: "Fresh Lime Soda", description: "Sweet or salted, served chilled", price: 69, category: "Drinks" },
].map((i) => ({ ...i, restaurant: R }));

mongoose
  .connect(uri)
  .then(async () => {
    await MenuItem.deleteMany({});
    await MenuItem.insertMany(items);
    console.log("Added " + items.length + " menu items");

    const exists = await User.findOne({ email: "admin@fooddash.com" });
    if (!exists) {
      const hashed = await bcrypt.hash("admin123", 10);
      await User.create({
        name: "Admin",
        email: "admin@fooddash.com",
        password: hashed,
        role: "admin",
      });
      console.log("Created the admin account");
    } else {
      console.log("Admin account already exists");
    }
    process.exit(0);
  })
  .catch((err) => {
    console.error("Error:", err.message);
    process.exit(1);
  });