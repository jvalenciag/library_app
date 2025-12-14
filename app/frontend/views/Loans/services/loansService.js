import api from '../../../services/api'

export const loansService = {
  async getAll() {
    const res = await api.get('/loans')
    return res.data.loans || []
  },

  async create(bookId) {
    const res = await api.post('/loans', { book_id: bookId })
    return res.data
  },

  async returnLoan(id) {
    const res = await api.patch(`/loans/${id}/return`)
    return res.data
  },
}

export default loansService
