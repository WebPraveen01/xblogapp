import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPosts } from "../features/posts/postsSlice";
import "./Home.css";

const Home = () => {
    const dispatch = useDispatch();
    const {posts,loading,error,totalPosts} =useSelector(
        (state)=>state.posts
    )
    useEffect(()=>{
        dispatch(fetchPosts())
    },[dispatch])
    if(loading){
        return <p>Loading posts...</p>
    }
    if(error){
        return <p>{error}</p>
    }
  return (
    <main className="home-container">
      <section className="home-header">
        <h1>Explore Posts</h1>
      </section>

      <section className="filters-container">
        <input type="text" placeholder="Search by keyword..." />

        <input type="text" placeholder="Filter by tags (comma-separated)" />
      </section>

      <section className="posts-container">
        {posts.length === 0 ? (
          <p>No posts found.</p>
        ) : (
          posts.map((post) => (
            <article key={post._id} className="post-card">
              <h2>{post.title}</h2>

              <p>{post.content}</p>

              {post.image && <img src={post.image} alt={post.title} />}

              <div className="post-tags">
                {post.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <div className="post-author">
                {post.author?.avatar && (
                  <img src={post.author.avatar} alt={post.author.name} />
                )}
                <span>{post.author?.name || "Unknown author"}</span>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
};

export default Home;