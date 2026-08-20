const express = require("express");
const path = require("path");
require("dotenv").config();

const db = require("./database/database");

const productRoutes =
    require("./routes/productRoutes");

const authRoutes =
    require("./routes/authRoutes");

const orderRoutes =
    require("./routes/orderRoutes");

const app = express();

const PORT = process.env.PORT || 3000;


// ===============================
// Middleware
// ===============================

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);


// ===============================
// API ROUTES
// ===============================

app.use(
    "/api/products",
    productRoutes
);

app.use(
    "/api/auth",
    authRoutes
);

app.use(
    "/api/orders",
    orderRoutes
);


// ===============================
// Test API
// ===============================

app.get(
    "/api/test",
    (req, res) => {

        res.json({
            success: true,
            message:
                "E-commerce backend is working!"
        });

    }
);


// ===============================
// FRONTEND
// ===============================

app.use(
    express.static(
        path.join(
            __dirname,
            "../frontend"
        )
    )
);


// ===============================
// START SERVER
// ===============================

app.listen(
    PORT,
    () => {

        console.log(
            `E-commerce Store running at http://localhost:${PORT}`
        );

    }
);