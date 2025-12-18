import { useState } from "react";
import Clock from "../utils/Clock";
import ProfileDropdown from "../utils/ProfileDropdown";
import Logo from "../assets/images/bhayangkara.png";
import "../style/Navbar.css";

const Navbar = ({ onToggleSidebar }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="navbar">
      {/* <button className="mobile-toggle" onClick={onToggleSidebar}>
        ☰
      </button> */}

      <a href="/dashboard" className="logo">
        <img alt="Logo" src={Logo} />
        <span>RSBI</span>
      </a>

      <div className="desktop-menu">
        <div className="clock">
          <Clock />
        </div>
        <ProfileDropdown />
      </div>

      <button className="mobile-toggle" onClick={() => setIsOpen(!isOpen)}>
        ☰
      </button>

      {isOpen && (
        <div className="mobile-menu">
          {/* <a>Components</a>
          <a>GitHub</a> */}
          <div className="clock">
            <Clock />
          </div>
          <ProfileDropdown />
        </div>
      )}
    </nav>
  );
};

export default Navbar;
