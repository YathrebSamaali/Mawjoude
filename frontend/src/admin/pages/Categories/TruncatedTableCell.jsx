import React from 'react';
import PropTypes from 'prop-types';
import './Categories.css';

export function TruncatedTableCell({ value, className = '' }) {
  return (
    <div className={`table-cell-text ${className}`} title={String(value ?? '')} aria-label={String(value ?? '')}>
      {value}
    </div>
  );
}

TruncatedTableCell.propTypes = {
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string,
};

export default TruncatedTableCell;
