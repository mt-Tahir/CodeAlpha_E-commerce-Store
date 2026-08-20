const express = require("express");

const router = express.Router();

const db = require("../database/database");


// GET ALL PRODUCTS
router.get("/", (req, res) => {

    try {

        const products = db
            .prepare(`
                SELECT *
                FROM products
                ORDER BY id DESC
            `)
            .all();

        res.json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            error: "Failed to fetch products."
        });
    }
});


// GET PRODUCT BY ID
router.get("/:id", (req, res) => {

    try {

        const product = db
            .prepare(`
                SELECT *
                FROM products
                WHERE id = ?
            `)
            .get(req.params.id);

        if (!product) {

            return res.status(404).json({
                success: false,
                error: "Product not found."
            });
        }

        res.json({
            success: true,
            product
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            error: "Failed to fetch product."
        });
    }
});


module.exports = router;