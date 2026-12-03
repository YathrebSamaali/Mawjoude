import { getNoProductsMessage, getProductLoadErrorMessage } from '../utils/errorMessages'

describe('error message helpers', () => {
  it('returns a clear message when no product is found for a search', () => {
    expect(getNoProductsMessage('smartphone')).toBe(
      'Aucun produit trouvé pour cette recherche. Essayez une autre combinaison de filtres.'
    )
  })

  it('returns a session-expired message for 401 errors', () => {
    expect(getProductLoadErrorMessage({ response: { status: 401 } })).toBe(
      'Votre session a expiré. Veuillez vous reconnecter.'
    )
  })

  it('returns a network error message for other failures', () => {
    expect(getProductLoadErrorMessage(new Error('network'))).toBe(
      'Erreur réseau – vérifiez votre connexion et réessayez.'
    )
  })
})
