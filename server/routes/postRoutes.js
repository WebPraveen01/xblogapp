const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { createPost, getAllPosts, getPostById, updatePost, deletePost, likePost ,unlikePost,addComment , getAllComments } = require("../controllers/postController");

router.post("/", authMiddleware, createPost);
router.get("/", getAllPosts);
router.get("/:id", getPostById);
router.put("/:id", authMiddleware, updatePost);
router.delete("/:id", authMiddleware, deletePost);
router.post("/:id/like", authMiddleware, likePost);
router.post("/:id/unlike", authMiddleware, unlikePost);
router.post("/:post_id/comments", authMiddleware, addComment);
router.get("/:post_id/comments", getAllComments);
module.exports = router;
