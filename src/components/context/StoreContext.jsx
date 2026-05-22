import { createContext, useEffect, useState } from "react";
import supabase from "../../lib/supabaseClient";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
    const [plantList, setPlantList] = useState([]);
    const [loadingPlants, setLoadingPlants] = useState(true);
    const [plantError, setPlantError] = useState("");

    const [categoryList, setCategoryList] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [categoryError, setCategoryError] = useState("");

    // Fetch plants with their category data
    useEffect(() => {
        let isMounted = true;

        const loadPlants = async () => {
            try {
                setLoadingPlants(true);
                setPlantError("");

                const { data, error } = await supabase
                    .from("plants")
                    .select("*, categories(*)")
                    .order("created_at", { ascending: false });

                if (error) throw error;

                if (isMounted) {
                    setPlantList(data || []);
                }
            } catch (error) {
                if (isMounted) {
                    setPlantError(error.message || "Failed to load plants");
                    setPlantList([]);
                }
            } finally {
                if (isMounted) {
                    setLoadingPlants(false);
                }
            }
        };

        loadPlants();

        return () => {
            isMounted = false;
        };
    }, []);

    // Fetch categories
    useEffect(() => {
        let isMounted = true;

        const loadCategories = async () => {
            try {
                setLoadingCategories(true);
                setCategoryError("");

                const { data, error } = await supabase
                    .from("categories")
                    .select("*")
                    .order("name", { ascending: true });

                if (error) throw error;

                if (isMounted) {
                    setCategoryList(data || []);
                }
            } catch (error) {
                if (isMounted) {
                    setCategoryError(error.message || "Failed to load categories");
                    setCategoryList([]);
                }
            } finally {
                if (isMounted) {
                    setLoadingCategories(false);
                }
            }
        };

        loadCategories();

        return () => {
            isMounted = false;
        };
    }, []);

    const contextValue = {
        plantList,
        loadingPlants,
        plantError,
        categoryList,
        loadingCategories,
        categoryError,
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;