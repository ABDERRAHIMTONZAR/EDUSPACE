// CommunityContext.js
import React, { createContext, useState, useContext } from 'react';

const CommunityContext = createContext();

export const useCommunity = () => useContext(CommunityContext);

export const CommunityProvider = ({ children }) => {
    const [joinedCommunities, setJoinedCommunities] = useState({});

    const toggleJoin = (id) => {
        setJoinedCommunities(prev => ({
        ...prev,
        [id]: !prev[id],
        }));
    };

    const isJoined = (id) => !!joinedCommunities[id];

    return (
        <CommunityContext.Provider value={{ toggleJoin, isJoined }}>
            {children}
        </CommunityContext.Provider>
    );
};
