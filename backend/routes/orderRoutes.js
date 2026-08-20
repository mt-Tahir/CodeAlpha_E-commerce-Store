const express = require("express");

const db = require("../database/database");

const authenticateToken =
    require("../middleware/authMiddleware");

const router = express.Router();


// ===============================
// CREATE ORDER
// ===============================

router.post(
    "/",
    authenticateToken,
    (req, res) => {

        try {

            const {
                items,
                shippingAddress
            } = req.body;


            if (
                !Array.isArray(items) ||
                items.length === 0
            ) {

                return res.status(400).json({
                    success: false,
                    error: "Your cart is empty."
                });
            }


            if (
                !shippingAddress ||
                !shippingAddress.trim()
            ) {

                return res.status(400).json({
                    success: false,
                    error:
                        "Shipping address is required."
                });
            }


            let totalAmount = 0;

            const orderItems = [];


            // =========================
            // Validate Products
            // =========================

            for (const item of items) {

                const product =
                    db.prepare(`
                        SELECT *
                        FROM products
                        WHERE id = ?
                    `).get(item.id);


                if (!product) {

                    return res.status(400).json({
                        success: false,
                        error:
                            `Product ${item.id} not found.`
                    });
                }


                const quantity =
                    Number(item.quantity);


                if (
                    !Number.isInteger(quantity) ||
                    quantity <= 0
                ) {

                    return res.status(400).json({
                        success: false,
                        error:
                            "Invalid product quantity."
                    });
                }


                if (
                    quantity > product.stock
                ) {

                    return res.status(400).json({
                        success: false,
                        error:
                            `${product.name} does not have enough stock.`
                    });
                }


                totalAmount +=
                    product.price *
                    quantity;


                orderItems.push({

                    productId:
                        product.id,

                    quantity,

                    price:
                        product.price

                });
            }


            // Shipping
            const shipping =
                totalAmount >= 5000
                    ? 0
                    : 250;


            totalAmount += shipping;


            // =========================
            // Database Transaction
            // =========================

            const createOrder =
                db.transaction(() => {

                    const orderResult =
                        db.prepare(`
                            INSERT INTO orders
                            (
                                user_id,
                                total_amount,
                                status,
                                shipping_address
                            )
                            VALUES
                            (
                                ?,
                                ?,
                                ?,
                                ?
                            )
                        `).run(
                            req.user.userId,
                            totalAmount,
                            "Pending",
                            shippingAddress.trim()
                        );


                    const orderId =
                        orderResult.lastInsertRowid;


                    const insertItem =
                        db.prepare(`
                            INSERT INTO order_items
                            (
                                order_id,
                                product_id,
                                quantity,
                                price
                            )
                            VALUES
                            (
                                ?,
                                ?,
                                ?,
                                ?
                            )
                        `);


                    const updateStock =
                        db.prepare(`
                            UPDATE products
                            SET stock = stock - ?
                            WHERE id = ?
                        `);


                    for (const item of orderItems) {

                        insertItem.run(
                            orderId,
                            item.productId,
                            item.quantity,
                            item.price
                        );


                        updateStock.run(
                            item.quantity,
                            item.productId
                        );
                    }


                    return orderId;
                });


            const orderId =
                createOrder();


            res.status(201).json({

                success: true,

                message:
                    "Order placed successfully.",

                orderId,

                totalAmount

            });

        } catch (error) {

            console.error(
                "Order error:",
                error
            );

            res.status(500).json({

                success: false,

                error:
                    "Failed to process order."

            });
        }
    }
);


// ===============================
// GET USER ORDERS
// ===============================

router.get(
    "/my-orders",
    authenticateToken,
    (req, res) => {

        try {

            const orders =
                db.prepare(`
                    SELECT
                        id,
                        total_amount,
                        status,
                        shipping_address,
                        created_at
                    FROM orders
                    WHERE user_id = ?
                    ORDER BY created_at DESC
                `).all(
                    req.user.userId
                );


            res.json({

                success: true,

                orders

            });

        } catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                error:
                    "Failed to load orders."

            });
        }
    }
);


module.exports = router;