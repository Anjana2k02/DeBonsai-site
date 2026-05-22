import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
    const [menu, setMenu] = useState("home");

    const linkClass = (name) =>
        `text-[15px] pb-0.5 border-b-2 transition-colors duration-200 ${
            menu === name
                ? 'text-green-600 font-semibold border-green-600'
                : 'text-gray-500 font-medium border-transparent hover:text-green-600'
        }`;

    return (
        <div className="flex justify-between items-center px-8 py-4 bg-[#faf5ec]/90 backdrop-blur-md border border-[#e8ddd0]/70 rounded-2xl sticky top-5 z-50 shadow-sm mt-4 transition-all">
            <span className="text-[22px] font-extrabold text-gray-900 tracking-tight cursor-pointer select-none hover:text-green-600 transition-colors duration-200">
                De Bonsai
            </span>
            <ul className="hidden sm:flex list-none items-center gap-9">
                <li>
                    <Link to='/' onClick={() => setMenu("home")} className={linkClass("home")}>Home</Link>
                </li>
                <li>
                    <a href='#display' onClick={() => setMenu("menu")} className={linkClass("menu")}>Collection</a>
                </li>
                <li>
                    <a href='#instructions' onClick={() => setMenu("instructions")} className={linkClass("instructions")}>Care Guide</a>
                </li>
                <li>
                    <a href='#footer' onClick={() => setMenu("contact-us")} className={linkClass("contact-us")}>Contact</a>
                </li>
            </ul>
        </div>
    );
};

export default Navbar;
