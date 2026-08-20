const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("../database/database");

const router = express.Router();


// ===============================
// REGISTER
// ===============================

router.post("/register", async (req, res) => {

    try {

        const {
            name,
            email,
            password
        } = req.body;


        // Validate fields
        if (
            !name ||
            !email ||
            !password
        ) {

            return res.status(400).json({

                success: false,

                error:
                    "Name, email and password are required."

            });

        }


        // Validate password length
        if (password.length < 6) {

            return res.status(400).json({

                success: false,

                error:
                    "Password must be at least 6 characters."

            });

        }


        // Check existing user
        const existingUser =
            db.prepare(`
                SELECT id
                FROM users
                WHERE email = ?
            `).get(email);


        if (existingUser) {

            return res.status(409).json({

                success: false,

                error:
                    "An account with this email already exists."

            });

        }


        // Hash password
        const hashedPassword =
            await bcrypt.hash(
                password,
                10
            );


        // Insert user
        const result =
            db.prepare(`
                INSERT INTO users
                (
                    name,
                    email,
                    password
                )
                VALUES
                (
                    ?,
                    ?,
                    ?
                )
            `).run(
                name,
                email,
                hashedPassword
            );


        res.status(201).json({

            success: true,

            message:
                "Registration successful.",

            userId:
                result.lastInsertRowid

        });


    } catch (error) {

        console.error(
            "Registration error:",
            error
        );

        res.status(500).json({

            success: false,

            error:
                "Registration failed."

        });

    }

});


// ===============================
// LOGIN
// ===============================

router.post("/login", async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;


        // Validate
        if (
            !email ||
            !password
        ) {

            return res.status(400).json({

                success: false,

                error:
                    "Email and password are required."

            });

        }


        // Find user
        const user =
            db.prepare(`
                SELECT *
                FROM users
                WHERE email = ?
            `).get(email);


        if (!user) {

            return res.status(401).json({

                success: false,

                error:
                    "Invalid email or password."

            });

        }


        // Compare password
        const passwordMatch =
            await bcrypt.compare(
                password,
                user.password
            );


        if (!passwordMatch) {

            return res.status(401).json({

                success: false,

                error:
                    "Invalid email or password."

            });

        }


        // Create JWT
        const token =
            jwt.sign(

                {
                    userId: user.id,

                    email: user.email

                },

                process.env.JWT_SECRET,

                {
                    expiresIn: "1d"
                }

            );


        res.json({

            success: true,

            message:
                "Login successful.",

            token,

            user: {

                id: user.id,

                name: user.name,

                email: user.email

            }

        });


    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        res.status(500).json({

            success: false,

            error:
                "Login failed."

        });

    }

});


module.exports = router;