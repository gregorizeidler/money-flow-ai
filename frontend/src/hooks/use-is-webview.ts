import { useEffect, useState } from 'react';

export function useIsWebview() {
  const [isWebview, setIsWebview] = useState(false);

  useEffect(() => {
    const userAgent = window.navigator.userAgent;
    if (userAgent.includes('MoneyFlowMobile')) {
      setIsWebview(true);
    }
  }, []);

  return isWebview;
}

