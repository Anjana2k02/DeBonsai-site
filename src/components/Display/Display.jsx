import React, { useContext } from 'react';
import './Display.css';
import { StoreContext } from '../context/StoreContext';
import Item from '../Item/Item';

const Display = ({ category }) => {
  const { plantList, loadingPlants, plantError } = useContext(StoreContext);
  const filteredPlants = plantList.filter(item => category === "All" || item.category === category);

  return (
    <div className='display' id='display'>
      <h2>Top Plants</h2>
      <div className="food-display-list">
        {loadingPlants && <p>Loading plants...</p>}
        {!loadingPlants && plantError && <p>{plantError}</p>}
        {!loadingPlants && !plantError && filteredPlants.length === 0 && <p>No plants available.</p>}
        {!loadingPlants && !plantError && filteredPlants.map((item, index) => (
          <Item
            key={item._id || item.id || index}
            id={item._id || item.id}
            name={item.name}
            description={item.description}
            price={item.price}
            image={item.image || item.imageUrl || item.photoUrl}
          />
        ))}
      </div>
      <hr/>
    </div>
  );
}

export default Display;
