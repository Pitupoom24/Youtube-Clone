import { useEffect, useState } from 'react';
import axios from 'axios';

function User() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/user', {
          headers: {
            'x-access-token': token
          }
        });
        setUser(res.data);
      } catch (err) {
        setError('Failed to fetch user. You might not be logged in.');
        console.error(err);
      }
    };

    fetchUser();
  }, []);

  if (error) return <p>{error}</p>;
  if (!user) return <p>Loading user info...</p>;

  return (
    <div style={{ padding: '1rem' }}>
      <h2>User Profile</h2>
      <p><strong>Name:</strong> {user.first_name} {user.last_name}</p>
      <p><strong>Email:</strong> {user.user_email}</p>
      {user.user_name && <p><strong>Username:</strong> {user.user_name}</p>}
      {user.user_profile_picture && (
        <img
          src={user.user_profile_picture}
          alt="Profile"
          style={{ width: '100px', height: '100px', borderRadius: '50%' }}
        />
      )}
      <p><strong>Joined:</strong> {new Date(user.user_created_at).toLocaleDateString()}</p>
    </div>
  );
}

export default User;
