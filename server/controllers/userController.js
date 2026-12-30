 const User = require("../models/User");
const Post = require("../models/Post");

 const getProfile = (req,res)=>{
    res.status(200).json({
        message:"Profile fetched Successfully",
        use:req.user
    })
 }

 const getUserById =async(req,res)=>{
    try{ 
       const { user_id } = req.params;
        const user = await User.findById(user_id);
        if (!user) {
        return res.status(404).json({
            message: "User not found",
        });
        }
        const postCount = await Post.countDocuments({
          author: user._id,
        });
        return res.status(200).json({
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          postCount,
        });

    }catch(error){
        console.error("Get user error:", error);
        return res.status(500).json({
            message:"Server error"
            
        })
    }
 }

 const getMyProfile = async(req,res)=>{
    try{
        const user = await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
              message:"User not found"
            })
        }
        const postCount = await Post.countDocuments({
          author: user._id,
        });
        return res.status(200).json({
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          postCount,
        });

    }catch(error){
        console.error("Get my profile error:", error);
        return res.status(500).json({
            message:"Server error"

        })
    }
 }

 const updateMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const { name, email, avatar } = req.body;

        // Check if at least one field is provided
        if (!name && !email && !avatar) {
            return res.status(400).json({
                message: "Please provide at least one field to update"
            });
        }

        // Validate data types
        if (name !== undefined && typeof name !== "string") {
            return res.status(400).json({
                message: "Name must be a string"
            });
        }

        if (email !== undefined && typeof email !== "string") {
            return res.status(400).json({
                message: "Email must be a string"
            });
        }

        // Validate email format
        if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: "Please provide a valid email address"
            });
        }

        // Check duplicate email
        if (email !== undefined) {
            const existingUser = await User.findOne({
                email: email.trim(),
                _id: { $ne: user._id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }
        }

        // Update provided fields
        if (name !== undefined) {
            user.name = name.trim();
        }

        if (email !== undefined) {
            user.email = email.trim();
        }

        if (avatar !== undefined) {
            user.avatar = avatar;
        }

        await user.save();

        return res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar
        });

    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      author: req.user.id,
    }).sort({ createdAt: -1 });

    const TotalPosts = posts.length;

    return res.status(200).json({
      message: "User posts fetched successfully",
      posts,
      TotalPosts,
    });

  } catch (error) {
    console.error("Get my posts error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

 module.exports = { getProfile , getUserById, getMyProfile, updateMyProfile, getMyPosts}