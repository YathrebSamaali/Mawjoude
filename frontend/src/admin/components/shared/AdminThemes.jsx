// src/admin/components/shared/AdminThemes.jsx
// Presets visuels pour différents types de pages admin

export const AdminThemes = {
  // Thème pour la page Dashboard - Moderne et coloré
  dashboard: {
    card: {
      variant: 'glassmorphism',
      hoverEffect: true,
      accentColor: '#4a90d9'
    },
    button: {
      variant: 'primary',
      shape: 'pill',
      gradient: true,
      shadow: true
    },
    input: {
      variant: 'modern',
      size: 'md'
    }
  },

  // Thème pour la page Users - Minimaliste et épuré
  users: {
    card: {
      variant: 'minimalist',
      hoverEffect: false,
      accentColor: '#6366f1'
    },
    button: {
      variant: 'secondary',
      shape: 'rounded',
      gradient: false,
      shadow: false
    },
    input: {
      variant: 'underlined',
      size: 'md'
    }
  },

  // Thème pour la page Products - Élevé et professionnel
  products: {
    card: {
      variant: 'elevated',
      hoverEffect: true,
      accentColor: '#10b981'
    },
    button: {
      variant: 'success',
      shape: 'rounded',
      gradient: false,
      shadow: true
    },
    input: {
      variant: 'outlined',
      size: 'lg'
    }
  },

  // Thème pour la page Orders - Bordered et structuré
  orders: {
    card: {
      variant: 'bordered',
      hoverEffect: true,
      accentColor: '#f59e0b'
    },
    button: {
      variant: 'warning',
      shape: 'square',
      gradient: false,
      shadow: false
    },
    input: {
      variant: 'filled',
      size: 'md'
    }
  },

  // Thème pour la page Analytics - Gradient et moderne
  analytics: {
    card: {
      variant: 'gradient',
      hoverEffect: true,
      accentColor: '#8b5cf6'
    },
    button: {
      variant: 'primary',
      shape: 'pill',
      gradient: true,
      shadow: true
    },
    input: {
      variant: 'modern',
      size: 'md'
    }
  },

  // Thème pour la page Settings - Default et classique
  settings: {
    card: {
      variant: 'default',
      hoverEffect: true,
      accentColor: '#64748b'
    },
    button: {
      variant: 'secondary',
      shape: 'rounded',
      gradient: false,
      shadow: false
    },
    input: {
      variant: 'outlined',
      size: 'md'
    }
  },

  // Thème pour la page Categories - Coloré et dynamique
  categories: {
    card: {
      variant: 'glassmorphism',
      hoverEffect: true,
      accentColor: '#ec4899'
    },
    button: {
      variant: 'primary',
      shape: 'pill',
      gradient: true,
      shadow: true
    },
    input: {
      variant: 'modern',
      size: 'md'
    }
  },

  // Thème pour la page Security - Sérieux et structuré
  security: {
    card: {
      variant: 'bordered',
      hoverEffect: false,
      accentColor: '#ef4444'
    },
    button: {
      variant: 'danger',
      shape: 'rounded',
      gradient: false,
      shadow: true
    },
    input: {
      variant: 'outlined',
      size: 'md'
    }
  }
};

// Hook pour utiliser un thème
export const useAdminTheme = (themeName) => {
  return AdminThemes[themeName] || AdminThemes.settings;
};

// Fonction pour appliquer un thème à un composant
export const applyTheme = (component, theme, componentType) => {
  const themeConfig = theme[componentType] || {};
  return { ...component, ...themeConfig };
};
