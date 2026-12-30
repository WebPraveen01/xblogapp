import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import API from "../services/api";
import "./Admin.css";

const Admin = () => {
  const { isAuthenticated, user } = useSelector(
    (state) => state.auth
  );

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingPostId, setDeletingPostId] = useState(null);

  // Fetch all posts
  useEffect(() => {
    const fetchAllPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/posts");

        setPosts(response.data.posts || []);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to fetch posts"
        );
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && user?.role === "admin") {
      fetchAllPosts();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, user?.role]);

  // Delete any post as admin
  const handleDeletePost = async (postId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingPostId(postId);
      setDeleteError("");

      await API.delete(`/admin/posts/${postId}`);

      // Remove deleted post from local state
      setPosts((prevPosts) =>
        prevPosts.filter((post) => post._id !== postId)
      );

    } catch (error) {
      setDeleteError(
        error.response?.data?.message || "Failed to delete post"
      );
    } finally {
      setDeletingPostId(null);
    }
  };

  // Authentication check
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Admin authorization check
  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="admin-container">
      <div className="admin-header">
        <h1>Admin Panel - All Posts</h1>
      </div>

      {deleteError && (
        <p className="admin-error">{deleteError}</p>
      )}

      {loading ? (
        <p className="admin-message">Loading posts...</p>
      ) : error ? (
        <p className="admin-error">{error}</p>
      ) : posts.length === 0 ? (
        <p className="admin-message">No posts found.</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-posts-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Likes</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {posts.map((post) => (
                <tr key={post._id}>
                  <td>{post.title}</td>

                  <td>{post.author?.name || "Unknown"}</td>

                  <td>{post.likes?.length || 0}</td>

                  <td>
                    {new Date(post.createdAt).toLocaleDateString()}
                  </td>

                  <td className="admin-actions">
                    <Link
                      to={`/posts/${post._id}`}
                      className="admin-view-button"
                    >
                      View
                    </Link>

                    <button
                      type="button"
                      className="admin-delete-button"
                      onClick={() => handleDeletePost(post._id)}
                      disabled={deletingPostId === post._id}
                    >
                      {deletingPostId === post._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default Admin;