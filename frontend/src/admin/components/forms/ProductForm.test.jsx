import { render, screen } from '@testing-library/react';
import ProductForm from '../products/ProductForm';

vi.mock('@ckeditor/ckeditor5-react', () => ({
  CKEditor: ({ data, onChange }) => (
    <textarea
      aria-label="rich text editor"
      value={data}
      onChange={(event) => onChange?.(event, { getData: () => event.target.value })}
    />
  ),
}));

vi.mock('@ckeditor/ckeditor5-build-classic', () => ({
  __esModule: true,
  default: {},
}));

describe('ProductForm wizard', () => {
  it('renders an accessible multi-step stepper navigation for admin product creation', () => {
    render(
      <ProductForm
        categories={[]}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByText(/étape 1 sur 5/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /suivant/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /informations générales/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /prix & stock/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /seo & publication/i })).toBeInTheDocument();
  });
});
