import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import API from "../services/api";
import "./PostDetails.css";

const PostDetails = () => {
  const { postId } = useParams();
  const { user } = useSelector((state) => state.auth);

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [likeLoading, setLikeLoading] = useState(false);
  const [likeError, setLikeError] = useState("");
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState("");

 const [commentText, setCommentText] = useState("");
 const [submittingComment, setSubmittingComment] = useState(false);
 const [commentSubmitError, setCommentSubmitError] = useState("");

    const currentUserId = user?._id ?? user?.id;

     const hasLiked = Boolean(
       currentUserId &&
       post?.likes?.some((userId) => String(userId) === String(currentUserId)),
     );

    const handleLikeToggle = async () => {
      if (!currentUserId || !post || likeLoading) return;

      try {
        setLikeLoading(true);
        setLikeError("");

        const endpoint = hasLiked ? `/posts/${postId}/unlike`: `/posts/${postId}/like`;

        await API.post(endpoint);

        setPost((prevPost) => {
          const currentLikes = prevPost.likes || [];

          return {
            ...prevPost,
            likes: hasLiked
              ? currentLikes.filter(
                  (id) => String(id) !== String(currentUserId),
                )
              : [...currentLikes, currentUserId],
          };
        });
      } catch (error) {
        setLikeError(error.response?.data?.message || "Failed to update like");
      } finally {
        setLikeLoading(false);
      }
    };

    useEffect(()=>{
        const fetchPostDetails =async ()=>{
            try{
                setLoading(true)
                setError("")
                const response =await API.get(`/posts/${postId}`) 
                setPost(response.data.post || response.data)

            }catch(error){
                setError(error.response?.data?.message || "Failed to fetch post details")
            }finally{
                setLoading(false)
            }
        }
        fetchPostDetails()
    },[postId])
     
    useEffect(() => {
      const fetchComments = async () => {
        try {
          setCommentsLoading(true);
          setCommentsError("");

          const response = await API.get(`/posts/${postId}/comments`);

          setComments(response.data);
        } catch (error) {
          setCommentsError(
            error.response?.data?.message || "Failed to fetch comments",
          );
        } finally {
          setCommentsLoading(false);
        }
      };

      fetchComments();
    }, [postId]);
     
    const handleAddComment = async (event) => {
      event.preventDefault();

      if (!commentText.trim()) {
        setCommentSubmitError("Comment cannot be empty");
        return;
      }

      try {
        setSubmittingComment(true);
        setCommentSubmitError("");

        await API.post(`/posts/${postId}/comments`, {
          text: commentText.trim(),
        });

        setCommentText("");

        // Fetch updated comments with populated author details
        const response = await API.get(`/posts/${postId}/comments`);

        setComments(response.data);
      } catch (error) {
        setCommentSubmitError(
          error.response?.data?.message || "Failed to add comment",
        );
      } finally {
        setSubmittingComment(false);
      }
    };
    // Loading state
        if (loading) {
        return (
            <main className="post-details-container">
            <p>Loading post...</p>
            </main>
        );
        }

        // Error state
        if (error) {
        return (
            <main className="post-details-container">
            <p className="post-details-error">{error}</p>
            </main>
        );
        }

        // Empty post state
        if (!post) {
        return (
            <main className="post-details-container">
            <p>Post not found.</p>
            </main>
        );
        }

   return (
     <main className="post-details-container">
       <article className="post-details-card">
         <h1>{post.title}</h1>

         {post.image && (
           <img
             src={post.image}
             alt={post.title}
             className="post-details-image"
           />
         )}

         <div className="post-details-content">
           <p>{post.content}</p>
         </div>

         <div className="post-details-tags">
           {post.tags?.map((tag) => (
             <span key={tag}>{tag}</span>
           ))}
         </div>

         <div className="post-details-stats">
           <span>❤️ {post.likes?.length || 0} Likes</span>
           <span>💬 {comments.length || 0} Comments</span>
         </div>

         {likeError && <p className="post-details-error">{likeError}</p>}

         <button
           type="button"
           onClick={handleLikeToggle}
           disabled={likeLoading}
           className="post-like-button"
         >
           {likeLoading ? "Please wait..." : hasLiked ? "Unlike" : "Like"}
         </button>
         <section className="post-comments">
           <h2>Comments</h2>

           <form onSubmit={handleAddComment} className="comment-form">
             <textarea
               value={commentText}
               onChange={(event) => setCommentText(event.target.value)}
               placeholder="Write your comment..."
               rows="3"
               required
             />

             {commentSubmitError && (
               <p className="post-details-error">{commentSubmitError}</p>
             )}

             <button type="submit" disabled={submittingComment}>
               {submittingComment ? "Posting..." : "Add Comment"}
             </button>
           </form>

           <div className="comments-list">
             {commentsLoading ? (
               <p>Loading comments...</p>
             ) : commentsError ? (
               <p className="post-details-error">{commentsError}</p>
             ) : comments.length === 0 ? (
               <p>No comments yet. Be the first to comment!</p>
             ) : (
               comments.map((comment) => (
                 <div className="comment-card" key={comment._id}>
                   <h4>{comment.author?.name || "Unknown User"}</h4>
                   <p>{comment.text}</p>
                 </div>
               ))
             )}
           </div>
         </section>
       </article>
     </main>
   );
};

export default PostDetails;