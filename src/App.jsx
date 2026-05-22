import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Home from './components/Home/Home';
import Footer from './components/Footer/Footer';
import Instructions from './components/Instructions/Instructions';

const App = () => {
    return (
        <>
            <div className="w-[90%] max-w-[1400px] mx-auto">
                <Navbar />
            </div>
            <Routes>
                <Route path="/" element={<Home />} />
            </Routes>
            <div className="w-[90%] max-w-[1400px] mx-auto">
                <Instructions />
            </div>
            <Footer />
        </>
    );
};

export default App;
