import { createContext, useEffect, useState } from "react";
export const StoreContext = createContext(null)


const StoreContextProvider = (props) => {
    const [plantList, setPlantList] = useState([])
    const [loadingPlants, setLoadingPlants] = useState(true)
    const [plantError, setPlantError] = useState("")

    useEffect(() => {
        const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || ""
        const plantsPath = import.meta.env.VITE_PLANTS_ENDPOINT || "/api/plants"
        const controller = new AbortController()

        const loadPlants = async () => {
            try {
                setLoadingPlants(true)
                setPlantError("")

                const response = await fetch(`${apiBaseUrl}${plantsPath}`, {
                    signal: controller.signal,
                })

                if (!response.ok) {
                    throw new Error(`Failed to load plants (${response.status})`)
                }

                const payload = await response.json()
                const nextPlants = Array.isArray(payload)
                    ? payload
                    : Array.isArray(payload?.data)
                        ? payload.data
                        : []

                setPlantList(nextPlants)
            } catch (error) {
                if (error.name !== "AbortError") {
                    setPlantError(error.message || "Failed to load plants")
                    setPlantList([])
                }
            } finally {
                setLoadingPlants(false)
            }
        }

        loadPlants()

        return () => controller.abort()
    }, [])

    const contextValue = {
        plantList,
        loadingPlants,
        plantError,
    }
    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    )
}

export default StoreContextProvider