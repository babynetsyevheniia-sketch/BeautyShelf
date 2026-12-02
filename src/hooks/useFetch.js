import { useState, useEffect } from 'react';

const STORAGE_KEY = 'beautyshelf_cosmetics_backup';

const INITIAL_COSMETICS = [
  { id: 1, name: 'Зволожувальний крем CeraVe', category: 'Крем', date: '15.05.2027' },
  { id: 2, name: 'Сироватка з ніацинамідом The Ordinary', category: 'Сироватка', date: '20.08.2027' },
  { id: 3, name: 'Сонцезахисний флюїд La Roche-Posay SPF 50+', category: 'Сонцезахист', date: '10.11.2027' },
];

export function useFetch(url) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Помилка: ${res.status}`);
        return res.json();
      })
      .then((result) => {
        if (isMounted) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!isMounted) return;

        const isProduction =
          typeof window !== 'undefined' &&
          window.location.hostname !== 'localhost' &&
          window.location.hostname !== '127.0.0.1';

        if (isProduction) {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            setData(JSON.parse(saved));
          } else {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_COSMETICS));
            setData(INITIAL_COSMETICS);
          }
          setError(null);
        } else {
          setError(err.message || 'Не вдалося завантажити дані');
        }
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [url]);

  const addItem = async (newItem) => {
    const itemWithId = { ...newItem, id: Date.now() };
    setData((prev) => {
      const updated = [itemWithId, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    try {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
    } catch (err) {
      console.log('Локальне збереження (сервер недоступний):', err);
    }
  };

  const deleteItem = (targetId) => {
    setData((prev) => {
      const updated = prev.filter((item) => String(item.id) !== String(targetId));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    fetch(`${url}/${targetId}`, { method: 'DELETE' }).catch((err) =>
      console.log('Локальне видалення (сервер недоступний):', err)
    );
  };

  return { data, loading, error, addItem, deleteItem };
}