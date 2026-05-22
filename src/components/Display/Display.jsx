import React, { useContext, useState } from 'react';
import { StoreContext } from '../context/StoreContext';
import Item from '../Item/Item';

const Display = () => {
  const { plantList, loadingPlants, plantError, categoryList } = useContext(StoreContext);
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("date-desc"); // "date-desc", "date-asc", "price-asc", "price-desc"

  const filteredPlants = plantList.filter(item =>
    category === "All" || item.categories?.name === category
  );

  const getPriceValue = (price) => {
    const numericPrice = Number(String(price).replace(/[^\d.-]/g, ""));
    return Number.isFinite(numericPrice) ? numericPrice : 0;
  };

  const getDateValue = (createdAt) => {
    const timestamp = new Date(createdAt).getTime();
    return Number.isFinite(timestamp) ? timestamp : 0;
  };

  const sortedPlants = [...filteredPlants].sort((a, b) => {
    if (sortBy === "price-asc") {
      return getPriceValue(a.price) - getPriceValue(b.price);
    }

    if (sortBy === "price-desc") {
      return getPriceValue(b.price) - getPriceValue(a.price);
    }

    if (sortBy === "date-asc") {
      return getDateValue(a.created_at) - getDateValue(b.created_at);
    }

    return getDateValue(b.created_at) - getDateValue(a.created_at);
  });

  return (
    <div className="mt-16 pb-5" id='display'>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[34px] font-extrabold text-gray-900 tracking-tight">Our Collection</h2>
          <p className="text-gray-500 text-base leading-relaxed max-w-[600px]">
            Each bonsai is individually cultivated and selected for its character, balance, and living beauty.
          </p>
        </div>

        {/* Filter and Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-4 w-full md:w-auto">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
            <label htmlFor="category-select" className="text-sm font-medium text-gray-700 whitespace-nowrap">Category:</label>
            <select
              id="category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full sm:min-w-[180px] p-2.5 outline-none transition-all cursor-pointer"
            >
              <option value="All">All Categories</option>
              {categoryList && categoryList.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
            <label htmlFor="sort-select" className="text-sm font-medium text-gray-700 whitespace-nowrap">Sort by:</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full sm:min-w-[200px] p-2.5 outline-none transition-all cursor-pointer"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-7">
        {loadingPlants && (
          <div className="col-span-full flex items-center justify-center gap-3 py-16 text-gray-500 text-[15px] font-medium">
            <span className="w-6 h-6 rounded-full border-[3px] border-[#d9d0c2] border-t-green-700 animate-spin flex-shrink-0" />
            Loading collection...
          </div>
        )}
        {!loadingPlants && plantError && (
          <div className="col-span-full flex items-center justify-center py-16 text-red-500 text-[15px]">
            {plantError}
          </div>
        )}
        {!loadingPlants && !plantError && sortedPlants.length === 0 && (
          <div className="col-span-full flex items-center justify-center py-16 text-gray-500 text-[15px]">
            No plants available matching your criteria.
          </div>
        )}
        {!loadingPlants && !plantError && sortedPlants.map((item, index) => (
          <Item
            key={item.id || index}
            id={item.id}
            name={item.name}
            description={item.description}
            price={item.price}
            image={item.images && item.images.length > 0 ? item.images[0] : null}
          />
        ))}
      </div>

      <hr className="border-none h-px bg-[#d9d0c2] mt-10 mb-5" />
    </div>
  );
};

export default Display;

