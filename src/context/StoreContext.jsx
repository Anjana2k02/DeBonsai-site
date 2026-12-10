import { createContext, useContext, useEffect, useState } from 'react';
import supabase from '../lib/supabaseClient';

const StoreContext = createContext(null);

export const useStore = () => useContext(StoreContext);

const StoreContextProvider = ({ children }) => {
  const [plantList, setPlantList] = useState([]);
  const [loadingPlants, setLoadingPlants] = useState(true);
  const [plantError, setPlantError] = useState('');
  const [categoryList, setCategoryList] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      if (!supabase) {
        setPlantError('The store is not connected yet. Please try again later.');
        setLoadingPlants(false);
        return;
      }

      const [plants, categories] = await Promise.all([
        supabase.from('plants').select('*, categories(*)').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('name', { ascending: true }),
      ]);

      if (!isMounted) return;

      if (plants.error) {
        setPlantError(plants.error.message || 'Failed to load plants');
        setPlantList([]);
      } else {
        setPlantList(plants.data || []);
      }
      setCategoryList(categories.error ? [] : categories.data || []);
      setLoadingPlants(false);
    };

    load().catch((error) => {
      if (!isMounted) return;
      setPlantError(error?.message || 'Failed to load plants');
      setLoadingPlants(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <StoreContext.Provider value={{ plantList, loadingPlants, plantError, categoryList }}>
      {children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
