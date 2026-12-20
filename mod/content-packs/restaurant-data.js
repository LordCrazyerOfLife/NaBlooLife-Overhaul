/* [mod] Restaurateur data (restaurant-data.js) for NaBlooLife.
 *
 * 16 cuisines, 433 dishes (starter / main / dessert / drink), concepts (ingredients),
 * foodie trends, amenities, suppliers and staff names. Loaded by restaurant.js.
 * window.FL_REST_DATA = { CUISINES, DISH_COUNT, TRENDS, AMENITIES, SUPPLIERS, TYPES, COSTS, NAMES }.
 */
(() => {
  "use strict";
  if (window.FL_REST_DATA) return;

  const CUISINES = [
    {
      id: "it", name: "Italian", hex: "1f35d", art: "restaurant/cuisine-it.png",
      ingredients: ["Tomato", "Basil", "Olive Oil", "Parmesan", "Garlic", "Pasta", "Mozzarella", "Truffle"],
      dishes: {
        s: ["Bruschetta al Pomodoro", "Caprese Salad", "Arancini", "Burrata & Prosciutto", "Minestrone", "Antipasto Board", "Vitello Tonnato"],
        m: ["Spaghetti Carbonara", "Tagliatelle al Ragu", "Lasagna alla Bolognese", "Risotto ai Funghi", "Margherita Pizza", "Pepperoni Pizza", "Penne all'Arrabbiata", "Gnocchi al Pesto", "Osso Buco", "Chicken Parmigiana", "Linguine alle Vongole", "Ravioli di Ricotta"],
        d: ["Tiramisu", "Panna Cotta", "Cannoli", "Gelato Affogato", "Lemon Granita"],
        b: ["Aperol Spritz", "Espresso", "Cappuccino", "Chianti Glass"],
      },
    },
    {
      id: "fr", name: "French", hex: "1f950", art: "restaurant/cuisine-fr.png",
      ingredients: ["Butter", "Cream", "Wine", "Shallot", "Brie", "Thyme", "Baguette", "Dijon"],
      dishes: {
        s: ["French Onion Soup", "Escargots de Bourgogne", "Salade Niçoise", "Steak Tartare", "Gougères", "Quiche Lorraine"],
        m: ["Coq au Vin", "Beef Bourguignon", "Ratatouille", "Duck Confit", "Croque Monsieur", "Bouillabaisse", "Steak Frites", "Sole Meunière", "Cassoulet", "Blanquette de Veau", "Croque Madame"],
        d: ["Crème Brûlée", "Tarte Tatin", "Chocolate Mousse", "Éclair au Chocolat", "Profiteroles", "Madeleines"],
        b: ["Café au Lait", "Kir Royale", "Bordeaux Glass", "Pastis"],
      },
    },
    {
      id: "us", name: "American", hex: "1f354", art: "restaurant/cuisine-us.png",
      ingredients: ["Cheddar", "Bacon", "Beef", "Pickles", "BBQ Sauce", "Maple", "Corn", "Jalapeño"],
      dishes: {
        s: ["Buffalo Wings", "Loaded Nachos", "Clam Chowder", "Caesar Salad", "Mac & Cheese Bites", "Corn Dog"],
        m: ["Classic Cheeseburger", "BBQ Ribs", "Smash Burger", "NY Strip Steak", "Fried Chicken", "Pulled Pork Sandwich", "Philly Cheesesteak", "Lobster Roll", "Hot Dog", "Chili con Carne", "Turkey Club"],
        d: ["New York Cheesecake", "Apple Pie", "Brownie Sundae", "Chocolate Chip Cookies", "Key Lime Pie", "Cinnamon Roll"],
        b: ["Root Beer Float", "Iced Latte", "Craft IPA", "Lemonade"],
      },
    },
    {
      id: "cu", name: "Cuban", hex: "1f96a", art: "restaurant/cuisine-cu.png",
      ingredients: ["Pork", "Plantain", "Black Beans", "Rice", "Lime", "Garlic", "Oregano", "Rum"],
      dishes: {
        s: ["Croquetas de Jamón", "Tostones", "Empanadas Cubanas", "Tamal en Hoja", "Yucca Fries", "Papas Rellenas"],
        m: ["Ropa Vieja", "Lechón Asado", "Cuban Sandwich", "Picadillo", "Vaca Frita", "Pollo a la Plancha", "Moros y Cristianos", "Camarones al Ajillo", "Bistec de Palomilla", "Fricase de Pollo", "Masitas de Puerco"],
        d: ["Flan Cubano", "Arroz con Leche", "Tres Leches", "Guava Pastelitos", "Natilla", "Churros con Chocolate"],
        b: ["Cafecito", "Mojito", "Daiquirí", "Malta"],
      },
    },
    {
      id: "cn", name: "Chinese", hex: "1f35c", art: "restaurant/cuisine-cn.png",
      ingredients: ["Ginger", "Soy Sauce", "Scallion", "Rice", "Pork", "Chili Oil", "Tofu", "Noodles"],
      dishes: {
        s: ["Spring Rolls", "Pork Dumplings", "Egg Rolls", "Hot & Sour Soup", "Scallion Pancakes", "Crispy Wontons"],
        m: ["Kung Pao Chicken", "Sweet & Sour Pork", "Beef & Broccoli", "Mapo Tofu", "Peking Duck", "Char Siu Pork", "Chow Mein", "Fried Rice", "General Tso's Chicken", "Szechuan Beef", "Steamed Fish with Ginger"],
        d: ["Egg Custard Tart", "Sesame Balls", "Mooncake", "Mango Pudding", "Almond Cookies", "Red Bean Buns"],
        b: ["Jasmine Tea", "Bubble Tea", "Plum Wine", "Oolong Tea"],
      },
    },
    {
      id: "mx", name: "Mexican", hex: "1f32e", art: "restaurant/cuisine-mx.png",
      ingredients: ["Corn Tortilla", "Lime", "Chili", "Avocado", "Beef", "Cheese", "Beans", "Cilantro"],
      dishes: {
        s: ["Guacamole & Chips", "Elote", "Queso Fundido", "Chicken Quesadilla", "Tortilla Soup", "Ceviche Tostadas"],
        m: ["Crunchy Beef Tacos", "Carne Asada", "Chicken Enchiladas", "Chile Relleno", "Carnitas", "Barbacoa", "Fish Tacos", "Beef Burrito", "Pozole Rojo", "Mole Poblano", "Al Pastor Tacos"],
        d: ["Churros", "Flan Mexicano", "Tres Leches Cake", "Sopapillas", "Buñuelos", "Chocolate Tamal"],
        b: ["Margarita", "Horchata", "Michelada", "Agua de Jamaica"],
      },
    },
    {
      id: "jp", name: "Japanese", hex: "1f363", emojiFallback: "1f35c", art: "restaurant/cuisine-jp.png",
      ingredients: ["Rice", "Salmon", "Tuna", "Miso", "Soy Sauce", "Nori", "Matcha", "Mirin"],
      dishes: {
        s: ["Miso Soup", "Edamame", "Gyoza", "Seaweed Salad", "Tuna Tataki", "Tempura Shrimp"],
        m: ["Salmon Nigiri", "Tuna Sashimi", "Tonkotsu Ramen", "Chicken Teriyaki", "Chicken Katsu Curry", "Unagi Don", "Beef Sukiyaki", "Okonomiyaki", "Yakisoba", "Dragon Roll", "Tempura Udon"],
        d: ["Mochi Ice Cream", "Matcha Cheesecake", "Dorayaki", "Taiyaki", "Daifuku", "Castella Cake"],
        b: ["Matcha Latte", "Sake", "Ramune Soda", "Cold Green Tea"],
      },
    },
    {
      id: "de", name: "German", hex: "1f968", art: "restaurant/cuisine-de.png",
      ingredients: ["Pork", "Potato", "Sauerkraut", "Mustard", "Pretzel", "Beer", "Sausage", "Apple"],
      dishes: {
        s: ["Soft Pretzel", "Bratwurst Bites", "Currywurst", "Potato Pancakes", "Bavarian Obatzda", "Lentil Soup"],
        m: ["Wiener Schnitzel", "Schweinshaxe", "Bratwurst Plate", "Rouladen", "Sauerbraten", "Kohlrouladen", "Spätzle with Cheese", "Currywurst Plate", "Königsberger Klopse", "Jaeger Schnitzel", "Nürnberger Rostbratwurst"],
        d: ["Black Forest Cake", "Apple Strudel", "Berliner Donut", "Kaiserschmarrn", "Lebkuchen", "Apfelkuchen"],
        b: ["Helles Lager", "Weissbier", "Glühwein", "Apple Schorle"],
      },
    },
    {
      id: "in", name: "Indian", hex: "1f35b", emojiFallback: "1f372", art: "restaurant/cuisine-in.png",
      ingredients: ["Curry", "Basmati", "Yogurt", "Ginger", "Lamb", "Lentils", "Paneer", "Garam Masala"],
      dishes: {
        s: ["Vegetable Samosa", "Onion Bhaji", "Chicken Tikka", "Papadum & Chutney", "Aloo Tikki", "Paneer Pakora"],
        m: ["Butter Chicken", "Chicken Tikka Masala", "Lamb Rogan Josh", "Palak Paneer", "Chicken Biryani", "Dal Makhani", "Chana Masala", "Tandoori Chicken", "Lamb Vindaloo", "Saag Gosht", "Fish Curry"],
        d: ["Gulab Jamun", "Mango Kulfi", "Jalebi", "Rasmalai", "Gajar Halwa", "Kheer"],
        b: ["Mango Lassi", "Masala Chai", "Sweet Lassi", "Rose Lassi"],
      },
    },
    {
      id: "br", name: "Brazilian", hex: "1f969", art: "restaurant/cuisine-br.png",
      ingredients: ["Picanha", "Black Beans", "Cassava", "Coconut", "Lime", "Garlic", "Coffee", "Chocolate"],
      dishes: {
        s: ["Coxinha", "Pão de Queijo", "Pastel de Carne", "Bolinho de Bacalhau", "Farofa", "Mandioca Frita"],
        m: ["Picanha Steak", "Feijoada", "Churrasco Skirt Steak", "Moqueca de Peixe", "Galinhada", "Bobó de Camarão", "Escondidinho de Carne", "Linguiça Grelhada", "Costela Assada", "Acarajé", "Vatapá"],
        d: ["Brigadeiro", "Quindim", "Açaí na Tigela", "Bolo de Rolo", "Beijinho", "Curau"],
        b: ["Caipirinha", "Guaraná", "Suco de Maracujá", "Cafezinho"],
      },
    },
    {
      id: "gr", name: "Greek", hex: "1f957", art: "restaurant/cuisine-gr.png",
      ingredients: ["Olive Oil", "Feta", "Lamb", "Oregano", "Lemon", "Phyllo", "Yogurt", "Olives"],
      dishes: {
        s: ["Greek Salad", "Spanakopita", "Tzatziki & Pita", "Saganaki", "Dolmades", "Fava Dip"],
        m: ["Chicken Souvlaki", "Pork Gyros", "Moussaka", "Pastitsio", "Lamb Kleftiko", "Grilled Octopus", "Gemista", "Chicken Gyros", "Bifteki", "Stifado", "Grilled Sea Bream"],
        d: ["Baklava", "Galaktoboureko", "Loukoumades", "Greek Yogurt with Honey", "Kourabiedes", "Portokalopita"],
        b: ["Ouzo", "Frappé", "Greek Wine", "Freddo Espresso"],
      },
    },
    {
      id: "ar", name: "Argentine", hex: "1f95f", emojiFallback: "1f969", art: "restaurant/cuisine-ar.png",
      ingredients: ["Beef", "Chimichurri", "Dulce de Leche", "Empanada Dough", "Corn", "Provolone", "Malbec", "Mate"],
      dishes: {
        s: ["Beef Empanadas", "Provoleta", "Chorizo Sandwich", "Fainá", "Humita", "Matambre"],
        m: ["Asado Ribeye", "Bife de Chorizo", "Milanesa Napolitana", "Choripán", "Beef Lomo", "Pollo al Spiedo", "Bondiola Sandwich", "Matambre a la Pizza", "Locro", "Puchero", "Sorrentinos"],
        d: ["Dulce de Leche Flan", "Alfajores", "Churros con Dulce de Leche", "Panqueques con Dulce de Leche", "Rogel", "Facturas"],
        b: ["Malbec Glass", "Fernet con Coca", "Mate", "Torrontés Glass"],
      },
    },
    {
      id: "ma", name: "Moroccan", hex: "1f372", art: "restaurant/cuisine-ma.png",
      ingredients: ["Cumin", "Preserved Lemon", "Olives", "Lamb", "Chickpeas", "Couscous", "Saffron", "Mint"],
      dishes: {
        s: ["Harira Soup", "Zaalouk", "Moroccan Carrot Salad", "Briouates", "Msemen", "Merguez Sausage"],
        m: ["Chicken Tagine", "Lamb Tagine", "Couscous Royale", "Kefta Tagine", "Pastilla", "Rfissa", "Tanjia", "Fish Chermoula", "Couscous Tfaya", "Mechoui Lamb", "Berber Omelette"],
        d: ["Sfenj", "Chebakia", "Kaab el Ghazal", "Sellou", "Ghriba Cookies", "Amlou Dip"],
        b: ["Mint Tea", "Avocado Juice", "Orange Blossom Lemonade", "Spiced Coffee"],
      },
    },
    {
      id: "th", name: "Thai", hex: "1f35c", art: "restaurant/cuisine-th.png",
      ingredients: ["Coconut Milk", "Lemongrass", "Fish Sauce", "Chilies", "Rice", "Tamarind", "Basil", "Galangal"],
      dishes: {
        s: ["Chicken Satay", "Fresh Spring Rolls", "Tom Yum Soup", "Papaya Salad", "Fish Cakes", "Crab Rangoon"],
        m: ["Pad Thai", "Green Curry", "Red Curry", "Massaman Curry", "Pad See Ew", "Drunken Noodles", "Khao Soi", "Basil Chicken", "Pineapple Fried Rice", "Panang Curry", "Moo Ping"],
        d: ["Mango Sticky Rice", "Coconut Ice Cream", "Banana Roti", "Khanom Chan", "Bua Loy", "Thai Tea Panna Cotta"],
        b: ["Thai Iced Tea", "Young Coconut Water", "Singha Beer", "Tamarind Soda"],
      },
    },
    {
      id: "tr", name: "Turkish", hex: "1f959", art: "restaurant/cuisine-tr.png",
      ingredients: ["Lamb", "Yogurt", "Pita", "Pistachio", "Eggplant", "Sumac", "Honey", "Mint"],
      dishes: {
        s: ["Hummus & Pita", "Yaprak Sarma", "Sigara Böreği", "Ezme", "Lentil Soup", "Cacık"],
        m: ["Chicken Shish Kebab", "Doner Kebab", "Adana Kebab", "Iskender Kebab", "Beef Köfte", "Lahmacun", "Pide with Cheese", "Hunkar Begendi", "Karniyarik", "Manti", "Grilled Sea Bass"],
        d: ["Baklava", "Künefe", "Turkish Delight", "Sütlaç", "Kadayif", "Revani"],
        b: ["Turkish Tea", "Ayran", "Turkish Coffee", "Boza"],
      },
    },
    {
      id: "vn", name: "Vietnamese", hex: "1f35c", art: "restaurant/cuisine-vn.png",
      ingredients: ["Fish Sauce", "Lime", "Rice Noodles", "Herbs", "Pork", "Coffee", "Star Anise", "Coconut"],
      dishes: {
        s: ["Gỏi Cuốn", "Chả Giò", "Bánh Xèo", "Vietnamese Chicken Salad", "Bò Lá Lốt", "Bánh Cuốn"],
        m: ["Beef Pho", "Chicken Pho", "Bánh Mì", "Bun Cha", "Bun Bo Hue", "Cơm Tấm", "Cao Lầu", "Chicken Curry with Rice", "Thịt Kho", "Bún Bò Xào", "Mi Quang"],
        d: ["Chè Ba Màu", "Fried Banana", "Coconut Sticky Rice", "Bánh Flan", "Pandan Waffle", "Bánh Bò Nướng"],
        b: ["Vietnamese Iced Coffee", "Sugarcane Juice", "Lotus Tea", "Saigon Beer"],
      },
    },
  ];

  // 16 cuisines, 433 dishes in total (28 Italian + 15 x 27).
  const DISH_COUNT = CUISINES.reduce((n, c) => n + c.dishes.s.length + c.dishes.m.length + c.dishes.d.length + c.dishes.b.length, 0);

  // Foodie trends: one every 2 years. A venue matches if its cuisine, one of its 3 concept
  // ingredients or its venue type is on the trend.
  const TRENDS = [
    { id: "truffle", name: "Truffle Mania", cu: "it", ing: "Truffle" },
    { id: "natural-wine", name: "Natural Wine Bars", type: "bar", ing: "Wine" },
    { id: "smash", name: "Smash Burger Craze", cu: "us", ing: "Beef" },
    { id: "sushi", name: "Sushi Boom", cu: "jp", ing: "Salmon" },
    { id: "plant", name: "Plant-Based Wave", ing: "Chickpeas" },
    { id: "brunch", name: "Brunch Culture", type: "cafe", ing: "Baguette" },
    { id: "street", name: "Street Food Tour", cu: "mx", ing: "Corn Tortilla" },
    { id: "spicy", name: "Spicy Heat", cu: "th", ing: "Chilies" },
    { id: "espresso", name: "Espresso Revival", type: "cafe", ing: "Coffee" },
    { id: "churrasco", name: "Churrasco Fire", cu: "br", ing: "Picanha" },
    { id: "mediterranean", name: "Mediterranean Diet", cu: "gr", ing: "Olive Oil" },
    { id: "matcha", name: "Matcha Everything", ing: "Matcha" },
    { id: "pho", name: "Pho Season", cu: "vn", ing: "Star Anise" },
    { id: "tapas", name: "Small Plates Night", type: "restaurant", ing: "Olives" },
  ];

  const TYPES = {
    cafe: { id: "cafe", name: "Café", plural: "cafés", hex: "2615", art: "restaurant/local-cafe.png", cost: 50000, base: 50000, bonusText: "3 cafés: +2 popularity · 5 cafés: +3 popularity" },
    bar: { id: "bar", name: "Bar", plural: "bars", hex: "1f37a", art: "restaurant/local-bar.png", cost: 90000, base: 90000, bonusText: "3 bars: 1.25x income · 5 bars: 1.5x income" },
    restaurant: { id: "restaurant", name: "Restaurant", plural: "restaurants", hex: "1f37d-fe0f", art: "restaurant/local-restaurante.png", cost: 150000, base: 170000, bonusText: "3 restaurants: 1.1x income & +1 popularity · 5: 1.25x & +2 popularity" },
  };

  // Cost of opening venue number 1..5 (the first one uses the type cost instead).
  const OPEN_COSTS = [0, 200000, 750000, 1500000, 4500000];
  const DESTINATION_VALUE = 4500000; // every one of the first four venues must be worth this for the 5th (Destination Restaurant)
  const MAX_VENUES = 5;
  const MAX_EXPANSIONS = 2;
  const EXPAND_COST = [60000, 240000];
  const EXPAND_NAMES = ["Bigger dining room", "Second floor & kitchen"];
  const REBRAND_COST = 25000;
  const RECIPE_COST = [0, 25000, 100000];
  const RECIPE_CAP = [0, 6, 12, 24]; // dishes on the menu per recipe book level (1..3)
  const CLASS_COST = 500;
  const SUPPLIER_YEARS = 5;

  const AMENITIES = [
    { id: "billiards", name: "Billiards table", art: "restaurant/mesa-billar.png", hex: "1f3b2", cost: 3000, upkeep: 300, pop: 3, inc: 0.04, qual: 0 },
    { id: "dessert-display", name: "Dessert display", art: "restaurant/vitrina-postres.png", hex: "1f370", cost: 4000, upkeep: 400, pop: 4, inc: 0.05, qual: 0 },
    { id: "bar-counter", name: "Bar counter", art: "restaurant/barra.png", hex: "1f37a", cost: 6000, upkeep: 500, pop: 3, inc: 0.06, qual: 0 },
    { id: "patio", name: "Patio terrace", art: "restaurant/terraza.png", hex: "1f33b", cost: 8000, upkeep: 700, pop: 5, inc: 0.05, qual: 0 },
    { id: "karaoke", name: "Karaoke stage", art: "restaurant/escenario-karaoke.png", hex: "1f3a4", cost: 7000, upkeep: 600, pop: 5, inc: 0.04, qual: 0 },
    { id: "sports-tv", name: "Sports TV wall", art: "restaurant/tv-deportiva.png", hex: "1f4fa", cost: 5000, upkeep: 500, pop: 4, inc: 0.03, qual: 0 },
    { id: "espresso", name: "Espresso machine", art: "restaurant/maquina-cafe.png", hex: "2615", cost: 2500, upkeep: 250, pop: 2, inc: 0.03, qual: 0 },
    { id: "open-kitchen", name: "Open kitchen", art: "restaurant/cocina-abierta.png", hex: "1f373", cost: 10000, upkeep: 900, pop: 4, inc: 0.03, qual: 5 },
    { id: "neon", name: "Neon sign", art: "restaurant/letrero-neon.png", hex: "2728", cost: 2000, upkeep: 150, pop: 3, inc: 0.02, qual: 0 },
    { id: "garden", name: "Beer garden", art: "restaurant/jardin.png", hex: "1f33b", cost: 9000, upkeep: 800, pop: 4, inc: 0.05, qual: 0 },
  ];

  const SUPPLIERS = [
    { id: "budget", name: "Budget Depot", cost: 1500, qual: -6, desc: "Cheap ingredients. It shows on the plate." },
    { id: "standard", name: "City Fresh", cost: 3500, qual: 0, desc: "Reliable produce at a fair price." },
    { id: "premium", name: "Prime Reserve", cost: 8000, qual: 8, desc: "Top cuts, rare spices and same-day delivery." },
  ];

  // Countries where alcohol is illegal: no bars there.
  const NO_BAR = ["sa", "ir", "kw", "pk", "bd", "ly", "sd", "so", "af", "bn", "ye", "mv", "mr"];

  const NAMES = {
    first: ["Alicia", "Bert", "Camila", "Dmitri", "Esther", "Farid", "Grace", "Hector", "Ines", "Jonas", "Keiko", "Luis", "Maeve", "Nabil", "Olga", "Pablo", "Ruth", "Samir", "Tessa", "Victor"],
    last: ["Bennett", "Castillo", "Duarte", "Fischer", "Gill", "Haddad", "Ito", "Jensen", "Kaur", "Lombardi", "Moreau", "Nakamura", "Okafor", "Petrov", "Quinn", "Ramos", "Silva", "Tan", "Vargas", "Whitfield"],
    placeA: ["Golden", "Little", "Casa", "Blue", "Old", "Royal", "Urban", "Green", "Lucky", "Corner", "Silver", "Grand", "Moonlight", "Red", "Daily", "Sunny"],
    placeB: ["Fork", "Spoon", "Table", "Kitchen", "Bistro", "Olive", "Plate", "Lantern", "Pantry", "House", "Oven", "Garden", "Barrel", "Cup", "Hearth", "Deli"],
  };

  // Award names.
  const AWARDS = {
    michelin: "Michelin Star",
    pinnacle: "Pinnacle Award",
    bean: "Golden Bean",
  };

  window.FL_REST_DATA = { CUISINES, DISH_COUNT, TRENDS, TYPES, OPEN_COSTS, DESTINATION_VALUE, MAX_VENUES, MAX_EXPANSIONS, EXPAND_COST, EXPAND_NAMES, REBRAND_COST, RECIPE_COST, RECIPE_CAP, CLASS_COST, SUPPLIER_YEARS, AMENITIES, SUPPLIERS, NO_BAR, NAMES, AWARDS };
})();
