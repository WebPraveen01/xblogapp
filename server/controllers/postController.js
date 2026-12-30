const Post = require("../models/Post");
const { findById } = require("../models/User");

const createPost = async (req, res) => {
    try {
        const { title, content, image, tags } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const post = await Post.create({
            title,
            content,
            image,
            tags,
            author: req.user.id
        });

        return res.status(201).json({
            message: "Post created successfully",
            post
        });

    } catch (error) {
        console.error("Create post error:", error);

        return res.status(500).json({
            message: "Server Error"
        });
    }
};

const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .populate("author", "name avatar")
            .sort({ createdAt: -1 });

        const TotalPosts = posts.length;

        return res.status(200).json({
            message: "Posts fetched successfully",
            posts,
            TotalPosts,
        });

    } catch (error) {
        console.error("Get posts error:", error);

        return res.status(500).json({
            message: "Server error",
        });
    }
};

const getPostById  =async(req,res)=>{
    try{
        const { id } = req.params;
        const post = await Post.findById(id);
        if (!post) {
          return res.status(404).json({
            message: "Post not found",
          });
        }
        return res.status(200).json({
          message: "Post fetched successfully",
          post,
        });

    }catch(error){
        console.error("Get post error:", error);
        return res.status(500).json({
            message:"Server Error"
        })
    }
}

const updatePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to update this post",
      });
    }

    const { title, content, image, tags } = req.body;

    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (image !== undefined) post.image = image;
    if (tags !== undefined) post.tags = tags;

    await post.save();

    return res.status(200).json({
      message: "Post updated successfully",
      post,
    });

  } catch (error) {
    console.error("Update post error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

const deletePost  = async(req,res)=>{
    try{
      const { id } = req.params;
      const post = await Post.findById(id)
      if (!post) {
        return res.status(404).json({
          message: "Post not found",
        });
      }
      if (post.author.toString() !== req.user.id) {
        return res.status(403).json({
          message: "You are not authorized to delete this post",
        });
      }
      await post.deleteOne();
      return res.status(200).json({
        message: "Post deleted successfully",
      });
    }catch(error){
        return res.status(500).json({
            message:"Server error"
        })
    }
}

const likePost  = async(req,res)=>{
    try{
        const {id} = req.params;
        const post = await Post.findById(id);
        if(!post){
            return res.status(404).json({
                message:"Post not found"
            })
        }

        const alreadyLiked =post.likes.some(
            userId=>userId.toString()===req.user.id)
        if(alreadyLiked){
            return res.status(400).json({
                message:"You have already liked this post"
            })
        }    
        post.likes.push(req.user.id);
        await post.save();
        return res.status(200).json({
          message: "Post liked successfully",
          likesCount: post.likes.length,
        });
  
    }catch(error){
        console.error("Like post error:", error);
        return res.status(500).json({
            message:"Server error"
        })
    }
}

const unlikePost =async(req,res)=>{
    try{
        const {id} = req.params;
        const post = await Post.findById(id);
        if(!post){
            return res.status(404).json({
                message:"Post not found"
            })
        }
        const alreadyLiked =  post.likes.some(userId=>userId.toString()===req.user.id)
        if(!alreadyLiked ){
            return res.status(400).json({
                message:"You have not liked this post yet"
            })
        }
        post.likes = post.likes.filter(
          (userId) => userId.toString() !== req.user.id,
        );
        await post.save();
        return res.status(200).json({
          message: "Post Unliked successfully",
          likesCount: post.likes.length,

        })


    }catch(error){
        console.log("Unlike post error:",error)
        return res.status(500).json({
            message:"Server error"
        })
    }
}
const addComment = async (req, res) => {
    try {
        const { post_id } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Comment text is required"
            });
        }

        const post = await Post.findById(post_id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const comment = {
            text: text.trim(),
            post: post._id,
            author: req.user.id
        };

        post.comments.push(comment);
        await post.save();

        const newComment = post.comments[post.comments.length - 1];

        return res.status(201).json(newComment);

    } catch (error) {
        console.error("Add comment error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getAllComments =async(req,res)=>{
    try{
        const {post_id}  = req.params;
        const post = await Post.findById(post_id).populate("comments.author","name email")
        if(!post){
            return res.status(404).json({
                 message:"Post not found"
            })
        }
        return res.status(200).json(post.comments)

    }catch(error){
        console.error("Get comments error:", error);
        return res.status(500).json({
            message:"Server error"
        })
    }
}
module.exports = { createPost , getAllPosts , getPostById, updatePost, deletePost,likePost,unlikePost,addComment, getAllComments};