import { useEffect, useState } from 'react';

export function useGreeting() {
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const getGreetingText = () => {
      const hrs = new Date().getHours();
      if (hrs < 12) return 'Good morning';
      if (hrs < 18) return 'Good afternoon';
      return 'Good evening';
    };

    setGreeting(getGreetingText());
    
    // Update every minute in case time changes
    const timer = setInterval(() => {
      setGreeting(getGreetingText());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  return greeting;
}
