// import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

// const ThemeContext = createContext();

// export const ThemeProvider = ({ children }) => {
//   const [highContrast, setHighContrast] = useState(() => localStorage.getItem('highContrast') === '1');
//   const [largeText, setLargeText] = useState(() => localStorage.getItem('largeText') === '1');

//   useEffect(() => {
//     const root = document.documentElement;
//     if (highContrast) root.classList.add('theme-high-contrast'); else root.classList.remove('theme-high-contrast');
//     if (largeText) root.classList.add('theme-large-text'); else root.classList.remove('theme-large-text');
//   }, [highContrast, largeText]);

//   const value = useMemo(() => ({
//     highContrast,
//     largeText,
//     toggleHighContrast: () => {
//       setHighContrast((v) => {
//         const nv = !v; localStorage.setItem('highContrast', nv ? '1' : '0'); return nv;
//       });
//     },
//     toggleLargeText: () => {
//       setLargeText((v) => {
//         const nv = !v; localStorage.setItem('largeText', nv ? '1' : '0'); return nv;
//       });
//     }
//   }), [highContrast, largeText]);

//   return (
//     <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
//   );
// };

// export const useTheme = () => {
//   const ctx = useContext(ThemeContext);
//   if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
//   return ctx;
// };

// export default ThemeContext;





import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [highContrast, setHighContrast] = useState(() => 
    localStorage.getItem('eci_highContrast') === 'true'
  );
  const [largeText, setLargeText] = useState(() => 
    localStorage.getItem('eci_largeText') === 'true'
  );
  const [theme, setTheme] = useState(() => 
    localStorage.getItem('eci_theme') || 'default'
  );

  useEffect(() => {
    const root = document.documentElement;
    
    // Apply high contrast
    if (highContrast) {
      root.classList.add('eci-high-contrast');
    } else {
      root.classList.remove('eci-high-contrast');
    }
    
    // Apply large text
    if (largeText) {
      root.classList.add('eci-large-text');
    } else {
      root.classList.remove('eci-large-text');
    }
    
    // Apply theme
    root.setAttribute('data-theme', theme);
    
  }, [highContrast, largeText, theme]);

  const toggleHighContrast = () => {
    setHighContrast((prev) => {
      const newValue = !prev;
      localStorage.setItem('eci_highContrast', newValue.toString());
      return newValue;
    });
  };

  const toggleLargeText = () => {
    setLargeText((prev) => {
      const newValue = !prev;
      localStorage.setItem('eci_largeText', newValue.toString());
      return newValue;
    });
  };

  const setThemePreference = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('eci_theme', newTheme);
  };

  const resetToDefaults = () => {
    setHighContrast(false);
    setLargeText(false);
    setTheme('default');
    localStorage.removeItem('eci_highContrast');
    localStorage.removeItem('eci_largeText');
    localStorage.removeItem('eci_theme');
  };

  const value = useMemo(() => ({
    // State
    highContrast,
    largeText,
    theme,
    
    // Actions
    toggleHighContrast,
    toggleLargeText,
    setThemePreference,
    resetToDefaults,
    
    // Theme configurations
    themes: [
      { id: 'default', name: 'ECI Default', colors: { primary: '#FF9933', secondary: '#138808' } },
      { id: 'accessible', name: 'High Accessibility', colors: { primary: '#005EB8', secondary: '#FFB81C' } },
      { id: 'dark', name: 'Dark Mode', colors: { primary: '#FF9933', secondary: '#138808' } }
    ],
    
    // Accessibility features
    features: {
      screenReader: false, // Can be extended later
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
    }
  }), [highContrast, largeText, theme]);

  return (
    <ThemeContext.Provider value={value}>
      <div className={`eci-theme-provider ${theme} ${highContrast ? 'high-contrast' : ''} ${largeText ? 'large-text' : ''}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export default ThemeContext;