import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./navbar";
import Footer from "./footer";
import NoticeTicker from "./noticeticker";

// Wraps every public-facing page — admin routes use adminlayout.jsx instead
const PublicLayout = () => (
  <>
    <Navbar />
    <NoticeTicker />
    <main className="min-h-screen bg-background-light dark:bg-background-dark">
      <Outlet />
    </main>
    <Footer />
  </>
);

export default PublicLayout;