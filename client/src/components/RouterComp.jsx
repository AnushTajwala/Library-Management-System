import React from "react";
import Navbar from "./common/Navbar";
import Footer from "./common/Footer";
import { Outlet } from "react-router-dom";

/**
 * PublicLayout — Used by all Borrower / Public-facing pages.
 * Renders the top Navbar, the current page (Outlet), and the Footer.
 */
const RouterComp = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EE]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default RouterComp;
