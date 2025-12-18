import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";
import "../style/Layout.css";

const Layout = ({ children }) => {
  return (
    <>
      <Navbar />
      <div className="main-layout" style={{ minHeight: "100vh" }}>
        <div className="sidebar-col">
          <Sidebar />
        </div>
        <div className="content-col has-background-light">
          <main>
            {/* <Outlet /> */}
            {children}
          </main>
        </div>
      </div>
    </>
  );
};

export default Layout;

// INI RESPONSIVE
// import Navbars from "./Navbars";
// import Sidebars from "./Sidebars";
// import { useState } from "react";
// import "../style/Layout.css";

// const Layout = ({ children }) => {
//   const [collapsed, setCollapsed] = useState(false);

//   return (
//     <div className="layout-wrapper">
//       <Sidebars
//         isCollapsed={collapsed}
//         onToggleCollapse={() => setCollapsed(!collapsed)}
//       />
//       <div className="right-section">
//         <Navbars />
//         <main className="main-content">{children}</main>
//       </div>
//     </div>
//   );
// };

// export default Layout;
