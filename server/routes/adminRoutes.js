const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const { adminDeletePost, adminDeleteComment } = require("../controllers/adminController");
router.delete(
    "/posts/:id",
    authMiddleware,
    roleMiddleware("admin"),
    adminDeletePost
);
router.delete(
    "/:comment_id",
    authMiddleware,
    roleMiddleware("admin"),
    adminDeleteComment
);
module.exports = router;