import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import API from "../services/api";
import "./Profile.css";

const Profile = () => {
  const { user } = useSelector((state) => state.auth);

  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalPosts, setTotalPosts] = useState(0);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");
  const [editForm,setEditForm] = useState({
     name:user?.name || "",
     avatar:user?.avatar || ""
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/users/me");

        const fetchedProfile = response.data.user || response.data;

        setProfile(fetchedProfile);

        setEditForm({
          name: fetchedProfile.name || "",
          avatar: fetchedProfile.avatar || "",
        });
        const postsResponse = await API.get("/users/me/posts");

        setTotalPosts(
          Array.isArray(postsResponse.data)
            ? postsResponse.data.length
            : postsResponse.data.TotalPosts ??
              postsResponse.data.posts?.length ??
              0,
        );
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            "Failed to fetch profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleEditChange  =(event)=>{
    const {name,value} = event.target;

    setEditForm((prevData)=>({
        ...prevData,[name]:value

    }))

  }

  const handleUpdateProfile = async (event) => {
  event.preventDefault();

  try {
    setUpdating(true);
    setUpdateError("");
    setUpdateSuccess("");

    const response = await API.put("/users/me", {
      name: editForm.name.trim(),
      avatar: editForm.avatar.trim(),
    });

    const updatedProfile =
      response.data.user ||
      response.data.profile ||
      response.data;

    setProfile(updatedProfile);

    setEditForm({
      name: updatedProfile.name || "",
      avatar: updatedProfile.avatar || "",
    });

    setUpdateSuccess(
      response.data.message || "Profile updated successfully"
    );
  } catch (error) {
    setUpdateError(
      error.response?.data?.message || "Failed to update profile"
    );
  } finally {
    setUpdating(false);
  }
};

  // Loading state
  if (loading) {
    return (
      <main className="profile-container">
        <p>Loading profile...</p>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="profile-container">
        <p className="profile-error">{error}</p>
      </main>
    );
  }

  // Empty profile state
  if (!profile) {
    return (
      <main className="profile-container">
        <p>Profile information not available.</p>
      </main>
    );
  }

  // Main profile content
  return (
    <main className="profile-container">
      <div className="profile-card">
        <h1>My Profile</h1>

        {profile.avatar ? (
          <img
            src={profile.avatar}
            alt={`${profile.name}'s avatar`}
            className="profile-avatar"
          />
        ) : (
          <div className="profile-avatar-placeholder">
            {profile.name?.charAt(0).toUpperCase() || "U"}
          </div>
        )}

        <h2>{profile.name}</h2>
        <p>{profile.email}</p>
        <div className="profile-stats">
          <div className="profile-stat">
            <h3>{totalPosts}</h3>
            <p>Total Posts: {totalPosts}</p>
          </div>
        </div>
        <form onSubmit={handleUpdateProfile} className="profile-edit-form">
          <h3>Edit Profile</h3>

          <div className="profile-form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={editForm.name}
              onChange={handleEditChange}
              required
            />
          </div>

          <div className="profile-form-group">
            <label htmlFor="avatar">Avatar URL</label>
            <input
              type="url"
              id="avatar"
              name="avatar"
              value={editForm.avatar}
              onChange={handleEditChange}
              placeholder="Enter avatar image URL"
            />
          </div>

          {updateError && <p className="profile-error">{updateError}</p>}

          {updateSuccess && <p className="profile-success">{updateSuccess}</p>}

          <button type="submit" disabled={updating}>
            {updating ? "Updating..." : "Update Profile"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default Profile;