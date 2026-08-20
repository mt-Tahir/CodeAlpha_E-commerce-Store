const db = require("./database");

const products = [
    {
        name: "Wireless Headphones",
        description: "Comfortable wireless headphones with clear sound and long battery life.",
        price: 4999,
        image: "headphones.jpg",
        category: "Electronics",
        stock: 25
    },
    {
        name: "Smart Watch",
        description: "Modern smartwatch with fitness tracking and notification support.",
        price: 7999,
        image: "smartwatch.jpg",
        category: "Electronics",
        stock: 15
    },
    {
        name: "Running Shoes",
        description: "Lightweight running shoes designed for everyday comfort.",
        price: 6499,
        image: "running-shoes.jpg",
        category: "Fashion",
        stock: 30
    },
    {
        name: "Backpack",
        description: "Durable everyday backpack with multiple storage compartments.",
        price: 2999,
        image: "backpack.jpg",
        category: "Accessories",
        stock: 40
    },
    {
        name: "Mechanical Keyboard",
        description: "RGB mechanical keyboard suitable for gaming and productivity.",
        price: 5999,
        image: "keyboard.jpg",
        category: "Electronics",
        stock: 20
    },
    {
        name: "Sports T-Shirt",
        description: "Breathable sports t-shirt suitable for workouts and outdoor activities.",
        price: 1999,
        image: "sports-shirt.jpg",
        category: "Fashion",
        stock: 50
    },
    {
        name: "Laptop Stand",
        description: "Adjustable laptop stand for a comfortable working position.",
        price: 2499,
        image: "laptop-stand.jpg",
        category: "Accessories",
        stock: 35
    },
    {
        name: "Bluetooth Speaker",
        description: "Portable Bluetooth speaker with powerful sound and compact design.",
        price: 3999,
        image: "bluetooth-speaker.jpg",
        category: "Electronics",
        stock: 22
    }
];

const insertProduct = db.prepare(`
    INSERT INTO products
    (
        name,
        description,
        price,
        image,
        category,
        stock
    )
    VALUES
    (
        @name,
        @description,
        @price,
        @image,
        @category,
        @stock
    )
`);

const insertMany = db.transaction((products) => {
    for (const product of products) {
        insertProduct.run(product);
    }
});

const existingProducts = db
    .prepare("SELECT COUNT(*) AS count FROM products")
    .get();

if (existingProducts.count === 0) {

    insertMany(products);

    console.log(
        `${products.length} products added successfully.`
    );

} else {

    console.log(
        "Products already exist. Nothing was added."
    );
}

db.close();