(function () {
  "use strict";

  const foodImages = {
    pizza: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80",
    burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
    biryani: "https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=900&q=80",
    chinese: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=80",
    dessert: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=80",
    dosa: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80",
    salad: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
    drinks: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80",
    cafe: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
    street: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80",
    sushi: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80",
    curry: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80"
  };

  const categories = [
    ["Pizza", foodImages.pizza, "Cheesy slices"],
    ["Burgers", foodImages.burger, "Stacked cravings"],
    ["Biryani", foodImages.biryani, "Royal dum pots"],
    ["Chinese", foodImages.chinese, "Wok-fired plates"],
    ["Desserts", foodImages.dessert, "Sweet endings"],
    ["South Indian", foodImages.dosa, "Crisp dosas"],
    ["Healthy Food", foodImages.salad, "Clean bowls"],
    ["Drinks", foodImages.drinks, "Cool sips"],
    ["Cafe", foodImages.cafe, "Coffee corners"],
    ["Street Food", foodImages.street, "Local legends"]
  ].map(([name, image, description], index) => ({ id: index + 1, name, image, description }));

  const restaurants = [
    { id: 1, name: "Masala Ministry", cuisine: "North Indian, Biryani", rating: 4.8, time: 26, price: 650, offer: 35, veg: true, image: foodImages.biryani, tags: ["Trending Restaurants", "Top Rated Near You", "Recommended For You"], featured: true },
    { id: 2, name: "Nomad Napoli", cuisine: "Pizza, Italian", rating: 4.6, time: 32, price: 900, offer: 25, veg: true, image: foodImages.pizza, tags: ["Popular This Week", "Luxury Dining", "Featured Brands"], featured: true },
    { id: 3, name: "Bao & Beyond", cuisine: "Chinese, Asian", rating: 4.5, time: 22, price: 720, offer: 20, veg: false, image: foodImages.chinese, tags: ["Quick Delivery", "Popular This Week", "Best Food Deals"], featured: false },
    { id: 4, name: "Burger Baron", cuisine: "Burgers, American", rating: 4.4, time: 19, price: 520, offer: 40, veg: false, image: foodImages.burger, tags: ["Quick Delivery", "Best Food Deals", "Recently Viewed"], featured: true },
    { id: 5, name: "The Saffron Table", cuisine: "Mughlai, Fine Dining", rating: 4.9, time: 41, price: 1800, offer: 15, veg: false, image: foodImages.curry, tags: ["Luxury Dining", "Top Rated Near You", "Featured Brands"], featured: false },
    { id: 6, name: "Green Fork Studio", cuisine: "Healthy Food, Salads", rating: 4.7, time: 21, price: 610, offer: 18, veg: true, image: foodImages.salad, tags: ["Recommended For You", "Quick Delivery", "Top Rated Near You"], featured: false },
    { id: 7, name: "Madras Filter House", cuisine: "South Indian, Cafe", rating: 4.6, time: 24, price: 420, offer: 30, veg: true, image: foodImages.dosa, tags: ["Trending Restaurants", "Recently Viewed", "Best Food Deals"], featured: true },
    { id: 8, name: "Midnight Mochi", cuisine: "Desserts, Ice Cream", rating: 4.3, time: 28, price: 380, offer: 22, veg: true, image: foodImages.dessert, tags: ["Popular This Week", "Best Food Deals", "Recommended For You"], featured: false },
    { id: 9, name: "Sushi Skyline", cuisine: "Japanese, Sushi", rating: 4.7, time: 36, price: 1400, offer: 12, veg: false, image: foodImages.sushi, tags: ["Luxury Dining", "Featured Brands", "Top Rated Near You"], featured: true },
    { id: 10, name: "Chowpatty Social", cuisine: "Street Food, Chaat", rating: 4.2, time: 18, price: 300, offer: 45, veg: true, image: foodImages.street, tags: ["Quick Delivery", "Trending Restaurants", "Best Food Deals"], featured: false },
    { id: 11, name: "Bean Scene Reserve", cuisine: "Cafe, Desserts", rating: 4.5, time: 25, price: 550, offer: 16, veg: true, image: foodImages.cafe, tags: ["Recently Viewed", "Featured Brands", "Recommended For You"], featured: false },
    { id: 12, name: "Fizz & Fork", cuisine: "Drinks, Continental", rating: 4.4, time: 29, price: 780, offer: 20, veg: true, image: foodImages.drinks, tags: ["Popular This Week", "Luxury Dining", "Trending Restaurants"], featured: false }
  ];

  const menuItems = [
    { id: 101, restaurantId: 1, name: "Dum Biryani Royale", price: 349, veg: false, image: foodImages.biryani, description: "Long-grain basmati, saffron, caramelized onion, cooling raita." },
    { id: 102, restaurantId: 1, name: "Paneer Lababdar Bowl", price: 289, veg: true, image: foodImages.curry, description: "Smoky tomato gravy with soft paneer and butter naan crisps." },
    { id: 103, restaurantId: 2, name: "Truffle Margherita", price: 499, veg: true, image: foodImages.pizza, description: "San Marzano tomato, mozzarella, basil, truffle finish." },
    { id: 104, restaurantId: 3, name: "Crystal Veg Dimsum", price: 275, veg: true, image: foodImages.chinese, description: "Steamed parcels with chilli oil and scallion crunch." },
    { id: 105, restaurantId: 4, name: "Baron Smash Burger", price: 325, veg: false, image: foodImages.burger, description: "Double patty, cheddar, pickle relish, house sauce." },
    { id: 106, restaurantId: 6, name: "Avocado Millet Bowl", price: 310, veg: true, image: foodImages.salad, description: "Millets, greens, avo, seeds, lemon tahini dressing." },
    { id: 107, restaurantId: 7, name: "Ghee Podi Dosa", price: 210, veg: true, image: foodImages.dosa, description: "Crisp dosa with podi butter and three chutneys." },
    { id: 108, restaurantId: 8, name: "Belgian Lava Sundae", price: 240, veg: true, image: foodImages.dessert, description: "Warm cake, vanilla bean gelato, glossy chocolate." },
    { id: 109, restaurantId: 9, name: "Skyline Salmon Roll", price: 620, veg: false, image: foodImages.sushi, description: "Salmon, avocado, tobiko, wasabi mayo." },
    { id: 110, restaurantId: 10, name: "Bombay Sev Puri", price: 150, veg: true, image: foodImages.street, description: "Crunch, chutney, potato, onion, coriander." }
  ];

  const reviews = [
    { name: "Ira", rating: 5, text: "The packaging, portions, and flavors all felt premium." },
    { name: "Kabir", rating: 4.5, text: "Quick delivery and the recommendations were spot on." },
    { name: "Naina", rating: 4.8, text: "Loved the menu cards and restaurant gallery experience." }
  ];

  const offers = [
    { code: "CRAVEO30", label: "30% off up to ₹180" },
    { code: "FIRSTBITE", label: "Free delivery on your first order" },
    { code: "LUXE12", label: "12% off luxury dining picks" }
  ];

  window.ZD_DATA = { categories, restaurants, menuItems, reviews, offers, foodImages };
})();
