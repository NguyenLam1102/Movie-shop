import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="movie-genres">
          <h4>Được làm bởi Lâm & Hoàng</h4>
          <h4>Hotline: 0865816482</h4>
          {/* Thêm danh sách thể loại phim */}
        </div>
        <div className="contact-info">
          <h4>Email: LamHoangShop@gmail.com</h4>
          <h4>© Copyright 2025. All rights reserved.</h4>
          {/* Thêm thông tin liên hệ */}
        </div>
        {/* Thêm các thành phần khác */}
      </div>
    </footer>
  );
};

export default Footer;
