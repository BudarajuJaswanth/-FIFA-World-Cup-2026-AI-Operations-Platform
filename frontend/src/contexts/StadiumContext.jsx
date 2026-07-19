import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const StadiumContext = createContext();

export function StadiumProvider({ children }) {
  const [stadiums, setStadiums] = useState([]);
  const [selectedStadiumId, setSelectedStadiumIdState] = useState(() => {
    const saved = localStorage.getItem('fifa2026-stadium-id');
    return saved ? Number(saved) : 1; // Default to MetLife Stadium (ID 1)
  });
  const [selectedStadium, setSelectedStadium] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch all stadiums on mount
  useEffect(() => {
    setLoading(true);
    api.get('/stadiums')
      .then(data => {
        setStadiums(data);
        if (data.length > 0) {
          // If the saved ID is not in the list, default to the first one
          const ids = data.map(s => s.id);
          if (!ids.includes(selectedStadiumId)) {
            setSelectedStadiumId(data[0].id);
          }
        }
      })
      .catch(err => {
        console.error('Failed to fetch stadiums:', err);
      });
  }, []);

  // Fetch detailed stadium info when selectedStadiumId changes
  useEffect(() => {
    if (!selectedStadiumId) return;
    setLoading(true);
    api.get(`/stadiums/${selectedStadiumId}`)
      .then(data => {
        setSelectedStadium(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(`Failed to fetch stadium details for ID ${selectedStadiumId}:`, err);
        setLoading(false);
      });
  }, [selectedStadiumId]);

  const setSelectedStadiumId = (id) => {
    setSelectedStadiumIdState(id);
    localStorage.setItem('fifa2026-stadium-id', id);
  };

  return (
    <StadiumContext.Provider
      value={{
        stadiums,
        selectedStadiumId,
        selectedStadium,
        setSelectedStadiumId,
        loading
      }}
    >
      {children}
    </StadiumContext.Provider>
  );
}

export function useStadium() {
  const context = useContext(StadiumContext);
  if (!context) throw new Error('useStadium must be used within StadiumProvider');
  return context;
}
