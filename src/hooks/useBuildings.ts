import { useState, useEffect } from 'react';
import { collection, getDocs, onSnapshot, query, orderBy } from 'firebase/firestore';
import Fuse from 'fuse.js';
import { db } from '../firebase/config';
import { Building } from '../types';

export const useBuildings = () => {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'buildings'));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Building));
      setBuildings(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const search = (term: string): Building[] => {
    if (!term.trim()) return buildings;
    const fuse = new Fuse(buildings, {
      keys: ['name', 'nicknames', 'category', 'services', 'description'],
      threshold: 0.35,
      includeScore: true,
    });
    return fuse.search(term).map((r) => r.item);
  };

  const getByCategory = (category: string): Building[] =>
    buildings.filter((b) => b.category === category);

  const getLandmarks = (): Building[] => buildings.filter((b) => b.isLandmark);

  return { buildings, loading, search, getByCategory, getLandmarks };
};
