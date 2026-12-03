// src/admin/components/shared/AdminPagination.jsx
import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';

const AdminPagination = memo(function AdminPagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  pageSize = 5,
  totalItems = 0,
  showInfo = true,
  showPageSizeSelector = true,
  pageSizeOptions = [5, 10, 20, 50],
  onPageSizeChange,
  className = '',
  size = 'medium',
  variant = 'outlined',
  color = 'primary',
  shape = 'rounded'
}) {
  const { t } = useTranslation();
  
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const handleChange = (event, value) => {
    onPageChange(value);
  };

  const handlePageSizeChange = (event) => {
    const newPageSize = Number(event.target.value);
    if (onPageSizeChange) {
      onPageSizeChange(newPageSize);
    }
  };

  return (
    <Box 
      className={className}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        flexWrap: 'wrap',
        py: 2
      }}
    >
      {/* Info section */}
      {showInfo && totalItems > 0 && (
        <Typography variant="body2" color="text.secondary">
          {t('common.showing')} {startItem}-{endItem} {t('common.of')} {totalItems} {t('common.items')}
        </Typography>
      )}

      {/* Controls section */}
      <Stack
        direction="row"
        spacing={2}
        sx={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}
      >
        {/* Page size selector */}
        {showPageSizeSelector && onPageSizeChange && (
          <FormControl size="small" variant="outlined">
            <Select
              value={pageSize}
              onChange={handlePageSizeChange}
              sx={{ minWidth: 80 }}
            >
              {pageSizeOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {option} {t('common.perPage')}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {/* Pagination */}
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={handleChange}
          size={size}
          variant={variant}
          color={color}
          shape={shape}
          sx={{
            '& .MuiPaginationItem-root': {
              fontWeight: 500,
            },
            '& .MuiPaginationItem-page.Mui-selected': {
              fontWeight: 600,
              backgroundColor: '#ff9800',
              color: '#fff',
              '&:hover': {
                backgroundColor: '#f57c00',
              },
            },
          }}
        />
      </Stack>
    </Box>
  );
});

export default AdminPagination;
