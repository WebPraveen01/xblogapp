const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { getProfile, getUserById,getMyProfile,updateMyProfile,getMyPosts  } = require("../controllers/userController");


router.get("/profile", authMiddleware, getProfile);

router.get("/admin", authMiddleware, roleMiddleware("admin"), (req, res) => {
    res.status(200).json({
        message: "Welcome Admin! Access granted."
    });
});

// Keep /me before /:user_id
router.get("/me", authMiddleware, getMyProfile);
router.get("/:user_id", getUserById);
router.put("/me", authMiddleware, updateMyProfile);
router.get("/me/posts", authMiddleware, getMyPosts);
module.exports = router;