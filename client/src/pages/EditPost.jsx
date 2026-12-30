import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import "./EditPost.css";

const EditPost = () => {
  const { postId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    tags: "",
    image: "",
  });
    
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
      const fetchPost = async () => {
        try {
          setLoading(true);
          setError("");

          const response = await API.get(`/posts/${postId}`);

          const fetchedPost = response.data.post || response.data;

          setFormData({
            title: fetchedPost.title || "",
            content: fetchedPost.content || "",
            tags: fetchedPost.tags?.join(", ") || "",
            image: fetchedPost.image || "",
          });
        } catch (error) {
          setError(error.response?.data?.message || "Failed to fetch post");
        } finally {
          setLoading(false);
        }
      };

      fetchPost();
    }, [postId]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  
   const handleUpdatePost = async (event) => {
     event.preventDefault();

     try {
       setUpdating(true);
       setError("");

       const updatedData = {
         title: formData.title.trim(),
         content: formData.content.trim(),
         image: formData.image.trim(),
         tags: formData.tags
           .split(",")
           .map((tag) => tag.trim())
           .filter((tag) => tag !== ""),
       };

       await API.put(`/posts/${postId}`, updatedData);

       navigate("/dashboard");
     } catch (error) {
       setError(error.response?.data?.message || "Failed to update post");
     } finally {
       setUpdating(false);
     }
   };
    // Loading state
    if (loading) {
    return (
        <main className="edit-post-container">
        <p>Loading post...</p>
        </main>
    );
    }

    // Error state
    if (error && !formData.title && !formData.content) {
    return (
        <main className="edit-post-container">
        <p className="edit-post-error">{error}</p>
        </main>
    );
    }
    return (
      <main className="edit-post-container">
        <div className="edit-post-card">
          <h1>Edit Post</h1>

          <form onSubmit={handleUpdatePost}>
            <div className="edit-post-form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-post-form-group">
              <label htmlFor="content">Content</label>
              <textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                rows="6"
                required
              />
            </div>

            <div className="edit-post-form-group">
              <label htmlFor="tags">Tags</label>
              <input
                type="text"
                id="tags"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="React, Node.js, MongoDB"
              />
            </div>

            <div className="edit-post-form-group">
              <label htmlFor="image">Image URL</label>
              <input
                type="url"
                id="image"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="Enter image URL"
              />
            </div>

            {error && <p className="edit-post-error">{error}</p>}

            <button type="submit" disabled={updating}>
              {updating ? "Updating..." : "Update Post"}
            </button>
          </form>
        </div>
      </main>
    );
};

export default EditPost;