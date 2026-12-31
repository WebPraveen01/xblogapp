const Post = require("../models/Post");

const adminDeletePost = async (req, res) => {
    try {
        const { id } = req.params;

        const post = await Post.findById(id);

        if (!post) {
          return res.status(404).json({
            message: "Post not found",
          });
        }
        await post.deleteOne();

        return res.status(200).json({
          message: "Post deleted successfully by admin",
        });

    } catch (error) {
        console.error("Admin delete post error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

const adminDeleteComment = async (req, res) => {
    try {
        const { comment_id } = req.params;

        const post = await Post.findOne({
            "comments._id": comment_id
        });

        if (!post) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        const comment = post.comments.id(comment_id);
        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        if (comment.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to delete this comment"
            });
        }

        post.comments.pull(comment_id);

        await post.save();

        return res.status(200).json({
            message: "Comment deleted successfully"
        });

    } catch (error) {
        console.error("Admin delete comment error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = { adminDeletePost ,adminDeleteComment };