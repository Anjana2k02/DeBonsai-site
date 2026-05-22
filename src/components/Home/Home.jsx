import React from 'react';
import Header from '../Header/Header';
import Display from '../Display/Display';

const Home = () => {
  return (
    <>
      <Header />
      <div className="w-[90%] max-w-[1400px] mx-auto">
        <Display />
      </div>
    </>
  );
};

export default Home;

