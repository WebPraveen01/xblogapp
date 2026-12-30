import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./CreatePost.css";


const CreatePost = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    tags: "",
    image: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange=(event)=>{
    const  {name,value} = event.target;
   
    setFormData((prevData)=>({
        ...prevData,[name]:value,
    }))
  }
   const handleSubmit = async (event) => {
     event.preventDefault();

     try {
       setLoading(true);
       setError("");

       const postData = {
         title: formData.title.trim(),
         content: formData.content.trim(),
         image: formData.image.trim(),
         tags: formData.tags
           .split(",")
           .map((tag) => tag.trim())
           .filter((tag) => tag !== ""),
       };

       await API.post("/posts", postData);

       navigate("/dashboard");
     } catch (error) {
       setError(error.response?.data?.message || "Failed to create post");
     } finally {
       setLoading(false);
     }
   };
  return (
    <main className="create-post-container">
      <div className="create-post-card">
        <h1>Create New Post</h1>

        <form onSubmit={handleSubmit}>
          <div className="create-post-form-group">
            <label htmlFor="title">Title</label>
            <input type="text" id="title" name="title" value={formData.title}
              onChange={handleChange}
              placeholder="Enter post title"
              required
            />
          </div>

          <div className="create-post-form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Write your post content..."
              rows="6"
              required
            />
          </div>

          <div className="create-post-form-group">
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

          <div className="create-post-form-group">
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

          {error && <p className="create-post-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating Post..." : "Create Post"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default CreatePost;