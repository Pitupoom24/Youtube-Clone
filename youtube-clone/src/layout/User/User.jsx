import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import './UserStyle.css';
import CustomAlert from '../../components/CustomAlert/CustomAlert';

function User() {
  const [user, setUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [alert, setAlert] = useState({ message: '', type: '', visible: false });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/user', {
          headers: {
            'x-access-token': token,
          },
        });
        setUser(res.data);
        setEditUser(res.data);
      } catch (err) {
        setError('Failed to fetch user. You might not be logged in.');
        console.error(err);
      }
    };

    fetchUser();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const res = await axios.patch('http://localhost:3000/user-update', editUser, {
        headers: {
          'x-access-token': token,
          'Content-Type': 'application/json',
        },
      });

      setEditUser({ ...res.data, user_created_at: user.user_created_at });
      setUser(editUser);

      setEditMode(false);

      // Show success message with custom alert
      setAlert({ message: 'User information updated successfully!', type: 'success', visible: true });

      setTimeout(() => {
        setAlert({ ...alert, visible: false }); // Hide alert after 3 seconds
      }, 3000);
    } catch (err) {
      console.error(err);

      // Show error message with custom alert
      setAlert({ message: 'Failed to update user information.', type: 'error', visible: true });

      setTimeout(() => {
        setAlert({ ...alert, visible: false }); // Hide alert after 3 seconds
      }, 3000);
    }
  };

  const haveEditted = useMemo(() => {
    return (
      editMode &&
      (
        user.first_name !== editUser.first_name ||
        user.last_name !== editUser.last_name ||
        user.user_name !== editUser.user_name
      )
    );
  }, [editMode, user, editUser]);

  if (error) return <p>{error}</p>;
  if (!user) return <p>Loading user info...</p>;

  return (
    <section id='user-profile'>
      <div className="container">
        <a href="/">
          <img src='/images/Google_logo.png' alt='Google Logo' className='logo' />
        </a>
        <h2 className="header">User Profile</h2>
        {user.user_profile_picture && (
          <img
            src={user.user_profile_picture}
            alt="Profile"
            className="profile-picture"
          />
        )}
        <div className="row">
          <div className="title">First Name:</div>
          {editMode ? (
            <input
              className="edit-detail"
              type="text"
              value={editUser.first_name}
              onChange={e => setEditUser({ ...editUser, first_name: e.target.value })}
            />
          ) : (
            <div className="detail">{user.first_name}</div>
          )}
        </div>

        <div className="row">
          <div className="title">Last Name:</div>
          {editMode ? (
            <input
              className="edit-detail"
              type="text"
              value={editUser.last_name}
              onChange={e => setEditUser({ ...editUser, last_name: e.target.value })}
            />
          ) : (
            <div className="detail">{user.last_name}</div>
          )}
        </div>

        <div className="row">
          <div className="title">Email:</div>
          <div className="detail">{user.user_email}</div>
        </div>
        <div className="row">

          <div className="title">User Name:</div>
          {editMode ? (
            <input
              className="edit-detail"
              type="text"
              value={editUser.user_name}
              onChange={e => setEditUser({ ...editUser, user_name: e.target.value })}
            />
          ) : (
            <div className="detail">{user.user_name || <p>-</p>}</div>
          )}
        </div>

        <div className="row">
          <div className="title">User Since: </div>
          <div className="detail">{new Date(user.user_created_at).toLocaleDateString()}</div>
        </div>

        <div className="buttons">
          <button
            className={`edit-button ${editMode ? 'editing' : ''}`}
            onClick={() => setEditMode(!editMode)}
          >
            {editMode ? 'Cancel' : 'Edit Profile'}
          </button>

          <button
            className="save-button"
            onClick={handleSubmit}
            disabled={!haveEditted}
            style={{
              opacity: (haveEditted) ? 1 : 0.5,
              cursor: (haveEditted) ? 'pointer' : 'not-allowed'
            }}
          >
            Save Changes
          </button>
        </div>

      </div>
      {alert.visible && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ ...alert, visible: false })} />}
    </section>
  );
}
export default User;