import React from "react";
import { FaHome, FaUser, FaSignOutAlt } from "react-icons/fa";
import { IoLibrary } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import { MdOutlineAddCircle } from "react-icons/md";
import { FaClipboardList } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import { setUser, setToken } from "../slices/userSlice";
import toast from "react-hot-toast";

const NavBar = () => {
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(setUser(null));
    dispatch(setToken(null));
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <div className="bg-richYellow">
      <div className="my-56 flex flex-col items-center px-2 gap-4 font-saira text-3xl font-bold text-richBlue-100">
        <Link to={"/"}>
          <button className="hover:text-blue-600" title="Home">
            <FaHome />
          </button>
        </Link>

        {user && user.role === "Borrower" && (
          <Link to={"/books"} className="hover:text-blue-600" title="Book Catalog">
            <IoLibrary />
          </Link>
        )}

        {user && user.role === "Borrower" && (
          <Link to={"/profile"} title="Profile">
            <button className="hover:text-blue-600">
              <FaUser />
            </button>
          </Link>
        )}

        {user && user.role === "Librarian" && (
          <Link to={"/addBook"} className="hover:text-blue-600" title="Add Book">
            <MdOutlineAddCircle />
          </Link>
        )}

        {user && user.role === "Librarian" && (
          <Link to={"/allBooks"} className="hover:text-blue-600" title="All Books">
            <FaClipboardList />
          </Link>
        )}

        {user && (
          <button
            onClick={handleLogout}
            className="hover:text-red-600"
            title="Logout"
          >
            <FaSignOutAlt />
          </button>
        )}
      </div>
    </div>
  );
};

export default NavBar;
