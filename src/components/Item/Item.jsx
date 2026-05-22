import React from 'react';
import { assets } from '../../assets/assets';
import './item.css';

const Item = ({ id, name, price, description, image }) => {
  return (
    <div className='food-item'>
      {image ? (
        <div className="food-item-image-container">
          <img className='food-item-image' src={image} alt={name} />
        </div>
      ) : null}
      <div className='food-item-info'>
        <div className="food-item-name-rating">
          <p>{name}</p>
          <img src={assets.rating_starts} alt=""/>
        </div>
        <p className="food-item-desc">{description}</p>
        <p className="food-item-price">${price}</p>
      </div>
    </div>
  );
}

export default Item;
