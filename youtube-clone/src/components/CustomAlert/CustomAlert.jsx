import React from 'react';
import './CustomAlert.css';

function CustomAlert({ message, type, onClose }) {
  return (
    <div className={`alert alert-${type}`}>
      <div className="alert-content">
        <span>{message}</span>
        <button className="close-btn" onClick={onClose} style={{ fontSize: "2rem" }}>x</button>
      </div>
    </div>
  );
}

export default CustomAlert;
