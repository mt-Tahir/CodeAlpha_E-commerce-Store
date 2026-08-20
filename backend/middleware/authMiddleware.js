const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {

    const authHeader =
        req.headers.authorization;

    console.log("========== AUTH CHECK ==========");
    console.log(
        "Authorization header exists:",
        !!authHeader
    );
    console.log(
        "JWT_SECRET exists:",
        !!process.env.JWT_SECRET
    );

    if (!authHeader) {

        console.log("ERROR: No Authorization header");

        return res.status(401).json({
            success: false,
            error: "Authentication required."
        });
    }

    const token =
        authHeader.startsWith("Bearer ")
            ? authHeader.substring(7)
            : null;

    if (!token) {

        console.log("ERROR: Invalid Authorization format");

        return res.status(401).json({
            success: false,
            error: "Invalid authentication token."
        });
    }

    try {

        const decoded =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );

        console.log(
            "JWT valid for user:",
            decoded.userId
        );

        req.user = decoded;

        next();

    } catch (error) {

        console.log(
            "JWT ERROR:",
            error.name,
            error.message
        );

        return res.status(401).json({
            success: false,
            error: "Invalid or expired token."
        });
    }
}

module.exports = authenticateToken;