import { useEffect, useState } from 'react';

function useApi(load) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    load()
      .then((result) => active && setData(result))
      .catch(() => active && setError('Could not load data. Please try again later.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [load]);

  return { data, loading, error };
}

export default useApi;
