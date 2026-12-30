import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

const Dashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  useEffect(()=>{
    const fetchMyPost = async()=>{
        try{
            setLoading(true);
            setError("");
            const response =await API.get("/users/me/posts");
            setPosts(
              Array.isArray(response.data)
                ? response.data
                : response.data.posts || [],
            );
        }catch(error){
            setError(error.response?.data?.message || "Failed to fetch your posts")
        }finally{
            setLoading(false)
        }
    }
    fetchMyPost()
  },[])
    const handleDeletePost = async (postId) => {
      const confirmed = window.confirm(
        "Are you sure you want to delete this post?",
      );

      if (!confirmed) return;

      try {
        setDeleteError("");

        await API.delete(`/posts/${postId}`);

        setPosts((prevPosts) =>
          prevPosts.filter((post) => post._id !== postId),
        );
      } catch (error) {
        setDeleteError(
          error.response?.data?.message || "Failed to delete post",
        );
      }
    };
   // Loading state
    if (loading) {
    return (
        <main className="dashboard-container">
        <p>Loading your posts...</p>
        </main>
    );
    }

    // Error state
    if (error) {
    return (
        <main className="dashboard-container">
        <p className="dashboard-error">{error}</p>
        </main>
    );
    }

    return (
      <main className="dashboard-container">
        <div className="dashboard-header">
          <h1>My Dashboard</h1>

          <Link to="/create-post" className="create-post-button">
            Create Post
          </Link>
        </div>
        {deleteError && <p className="dashboard-error">{deleteError}</p>}

        {posts.length === 0 ? (
          <div className="dashboard-empty">
            <p>You haven't created any posts yet.</p>
            <p>Start sharing your thoughts with the world!</p>
          </div>
        ) : (
          <section className="dashboard-posts">
            {posts.map((post) => (
              <article className="dashboard-post-card" key={post._id}>
                {post.image && (
                  <img
                    src={post.image}
                    alt={post.title}
                    className="dashboard-post-image"
                  />
                )}

                <div className="dashboard-post-content">
                  <h2>{post.title}</h2>

                  <p>{post.content}</p>

                  <div className="dashboard-post-stats">
                    <span>❤️ {post.likes?.length || 0} Likes</span>
                    <span>💬 {post.comments?.length || 0} Comments</span>
                  </div>
                </div>

                <div className="dashboard-post-actions">
                  <Link to={`/posts/${post._id}`} className="view-post-button">
                    View Post
                  </Link>

                  <Link
                    to={`/posts/${post._id}/edit`}
                    className="edit-post-button"
                  >
                    Edit Post
                  </Link>
                  <button
                    type="button"
                    className="delete-post-button"
                    onClick={() => handleDeletePost(post._id)}
                  >
                    Delete Post
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    );
};

export default Dashboard;