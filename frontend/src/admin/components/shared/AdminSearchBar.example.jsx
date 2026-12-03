// Example usage of AdminSearchBar component
import React, { useState } from 'react';
import AdminSearchBar from './AdminSearchBar';

// Basic usage
function BasicExample() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <AdminSearchBar
      placeholder="Rechercher..."
      value={searchTerm}
      onChange={setSearchTerm}
    />
  );
}

// With custom debounce
function CustomDebounceExample() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <AdminSearchBar
      placeholder="Rechercher avec délai..."
      value={searchTerm}
      onChange={setSearchTerm}
      debounceMs={500}
    />
  );
}

// With clear callback
function WithClearCallbackExample() {
  const [searchTerm, setSearchTerm] = useState('');

  const handleClear = () => {
    console.log('Search cleared');
    // Additional logic when search is cleared
  };

  return (
    <AdminSearchBar
      placeholder="Rechercher..."
      value={searchTerm}
      onChange={setSearchTerm}
      onClear={handleClear}
    />
  );
}

// Disabled state
function DisabledExample() {
  return (
    <AdminSearchBar
      placeholder="Recherche désactivée..."
      value=""
      onChange={() => {}}
      disabled
    />
  );
}

// Auto-focus
function AutoFocusExample() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <AdminSearchBar
      placeholder="Rechercher..."
      value={searchTerm}
      onChange={setSearchTerm}
      autoFocus
    />
  );
}

// Custom className
function CustomClassExample() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <AdminSearchBar
      placeholder="Rechercher..."
      value={searchTerm}
      onChange={setSearchTerm}
      className="my-custom-search-bar"
    />
  );
}

// Integration with AdminToolbar
function WithToolbarExample() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="admin-toolbar">
      <AdminSearchBar
        placeholder="Rechercher un produit..."
        value={searchTerm}
        onChange={setSearchTerm}
      />
      {/* Other toolbar elements */}
    </div>
  );
}

export {
  BasicExample,
  CustomDebounceExample,
  WithClearCallbackExample,
  DisabledExample,
  AutoFocusExample,
  CustomClassExample,
  WithToolbarExample,
};
