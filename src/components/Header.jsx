import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { PiAirplaneTaxiingBold } from "react-icons/pi";
import { HiOutlineUser, HiOutlineMenu } from "react-icons/hi";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";
import "../styles/header.scss";

const Header = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      alert("로그아웃 되었습니다.");
      navigate("/");
    } catch (error) {
      console.error("로그아웃 실패:", error);
    }
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <h1 className="logo">
          <Link to="/">
            <PiAirplaneTaxiingBold className="logo-icon" />
            <span>TripMate</span>
          </Link>
        </h1>

        <nav className="gnb">
          <ul>
            <li>
              <NavLink to="/" end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/explore">Explore</NavLink>
            </li>
            <li>
              <NavLink to="/mytrip">My Trip</NavLink>
            </li>
            <li>
              <NavLink to="/community">Community</NavLink>
            </li>
            <li>
              <NavLink to="/profile">Profile</NavLink>
            </li>
          </ul>
        </nav>

        <div className="header-user">
          {user ? (
            <div className="user-box">
              <div className="user-info">
                <HiOutlineUser />
                <span>{user.displayName || user.email}</span>
              </div>
              <button onClick={handleLogout} className="logout-btn">
                로그아웃
              </button>
            </div>
          ) : (
            <div className="guest-links">
              <Link to="/login">로그인</Link>
              <Link to="/signup" className="signup-btn">
                회원가입
              </Link>
            </div>
          )}
        </div>

        <button className="mobile-menu-btn" type="button" aria-label="메뉴 열기">
          <HiOutlineMenu />
        </button>
      </div>
    </header>
  );
};

export default Header;