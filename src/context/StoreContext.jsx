import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import supabase from '../lib/supabaseClient';
import { computePricing, isOfferRunning } from '../lib/pricing';

const StoreContext = createContext(null);

export const useStore = () => useContext(StoreContext);

const StoreContextProvider = ({ children }) => {
  const [rawPlants, setRawPlants] = useState([]);
  const [loadingPlants, setLoadingPlants] = useState(true);
  const [plantError, setPlantError] = useState('');
  const [categoryList, setCategoryList] = useState([]);
  const [offerList, setOfferList] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      if (!supabase) {
        setPlantError('The store is not connected yet. Please try again later.');
        setLoadingPlants(false);
        return;
      }

      const [plants, categories, offers] = await Promise.all([
        supabase.from('plants').select('*, categories(*)').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('name', { ascending: true }),
        // The offers table is optional: if it does not exist yet the shop still works.
        supabase.from('offers').select('*').order('priority', { ascending: false }),
      ]);

      if (!isMounted) return;

      if (plants.error) {
        setPlantError(plants.error.message || 'Failed to load plants');
        setRawPlants([]);
      } else {
        setRawPlants((plants.data || []).filter((p) => p.is_active !== false));
      }

      const cats = categories.error ? [] : categories.data || [];
      setCategoryList([...cats].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || String(a.name).localeCompare(b.name)));
      setOfferList(offers.error ? [] : (offers.data || []).filter((o) => isOfferRunning(o)));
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

  // Attach the final price (sale price / best running offer) to every plant.
  const plantList = useMemo(
    () => rawPlants.map((p) => ({ ...p, pricing: computePricing(p, offerList) })),
    [rawPlants, offerList]
  );

  return (
    <StoreContext.Provider value={{ plantList, loadingPlants, plantError, categoryList, offerList }}>
      {children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
